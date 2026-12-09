import { parse } from 'csv-parse/browser/esm/sync';

const columns = ['order_id', 'purchased_on', 'fulfilled_on', 'fully_returned_on', 'purchase_channel', 'fulfillment_store_id'] as const;
type Field = typeof columns[number];
export type Order = Record<Field, string>;
type Location = { record?: number; line?: number; field?: string; first_record?: number; first_line?: number };
type Diagnostic = Location & { code: string; message: string; severity: 'error' };
type Validation = { status: 'accepted'; orders: Order[] } |
  { status: 'rejected'; errors: Diagnostic[]; truncated: boolean };

export const limits = { bytes: 5 * 1024 * 1024, records: 10_000, diagnostics: 100 } as const;

function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || value.length !== 10 || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function object(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? value as Record<string, unknown> : {};
}

export function validateConfiguration(configuration: unknown): Diagnostic[] {
  const errors: Diagnostic[] = [];
  const report = (code: string, message: string, location: Location) =>
    errors.push({ code, message, severity: 'error', ...location });
  const cfg = object(configuration);
  const period = object(cfg.period);
  const { cutoff } = cfg;
  const { start, end } = period;
  for (const [field, value] of Object.entries({ cutoff, start, end })) {
    if (!validDate(value)) report('CFG-001', 'El parámetro debe ser una fecha válida con formato YYYY-MM-DD.', { field });
  }
  if (validDate(start) && validDate(end) && start > end) report('CFG-002', 'El inicio del periodo no puede superar su fin.', { field: 'period.start' });
  if (validDate(end) && validDate(cutoff) && end > cutoff) report('CFG-003', 'El fin del periodo no puede superar la fecha de corte.', { field: 'period.end' });
  for (const side of ['A', 'B']) {
    const definition = object(object(cfg.definitions)[side]);
    const checks = {
      name: typeof definition.name === 'string' && definition.name.trim().length > 0,
      date_field: ['purchased_on', 'fulfilled_on'].some(value => value === definition.date_field),
      returns: ['include', 'exclude'].some(value => value === definition.returns),
      attribution: ['purchase_channel', 'fulfillment_store_id'].some(value => value === definition.attribution),
    };
    for (const [field, ok] of Object.entries(checks)) {
      if (!ok) report('CFG-004', 'La propiedad es obligatoria o tiene un valor no admitido.', { field: side + '.' + field });
    }
  }

  return errors;
}

export function validateOrders(bytes: Uint8Array, configuration: unknown): Validation {
  const errors: Diagnostic[] = [];
  const report = (code: string, message: string, location: Location = {}) => {
    if (errors.length < limits.diagnostics) errors.push({ code, message, severity: 'error', ...location });
  };
  const rejected = (): Validation => ({ status: 'rejected', errors, truncated: errors.length === limits.diagnostics });
  const fail = (code: string, message: string, location?: Location): Validation => {
    report(code, message, location);
    return rejected();
  };

  if (bytes.length > limits.bytes) return fail('OP-001', 'El archivo supera el máximo de 5 MiB (5 242 880 bytes).');
  let content: string;
  try {
    content = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return fail('CSV-002', 'El archivo debe estar codificado en UTF-8.');
  }
  if (!content) return fail('CSV-001', 'El archivo no contiene una cabecera y al menos un pedido.');

  const rows: { values: string[]; line: number }[] = [];
  let line = 1;
  let hardFailure: Validation | undefined;
  class StopParsing extends Error {}
  try {
    parse(content, {
      delimiter: ',', record_delimiter: ['\r\n', '\n'], relax_column_count: true, raw: true,
      on_record: (entry: unknown) => {
        // With raw enabled the runtime wraps each record, despite the callback declaration.
        const { record, raw } = entry as { record: string[]; raw: string };
        if (rows.length === 0) {
          const missing = columns.filter(field => !record.includes(field));
          const extras = record.filter(field => !columns.some(column => column === field));
          const duplicates = record.filter((field, index) => record.indexOf(field) !== index);
          if (missing.length || extras.length || duplicates.length) {
            hardFailure = fail('CSV-004', 'Las cabeceras no coinciden con el contrato. Faltan: ' +
              JSON.stringify(missing) + '. No admitidas: ' + JSON.stringify(extras) +
              '. Repetidas: ' + JSON.stringify(duplicates) + '.', { line });
            throw new StopParsing();
          }
        }
        if (rows.length > limits.records) {
          hardFailure = fail('OP-002', 'El archivo supera el máximo de 10 000 pedidos.', { record: rows.length, line });
          throw new StopParsing();
        }
        rows.push({ values: record, line });
        line += raw.split('\n').length - 1;
        return null;
      },
    });
  } catch (error) {
    if (error instanceof StopParsing) return hardFailure!;
    if (typeof object(error).code !== 'string' || !['CSV_QUOTE_NOT_CLOSED', 'CSV_INVALID_CLOSING_QUOTE', 'INVALID_OPENING_QUOTE', 'CSV_NON_TRIMABLE_CHAR_AFTER_CLOSING_QUOTE'].includes(String(object(error).code))) throw error;
    return fail('CSV-003', 'No se puede interpretar el registro como CSV. Comprueba las comillas.',
      rows.length ? { record: rows.length, line } : { line });
  }
  if (rows.length < 2) return fail('CSV-001', 'El archivo no contiene una cabecera y al menos un pedido.');

  const header = rows[0].values as Field[];
  for (const [index, row] of rows.entries()) {
    if (index && row.values.length !== columns.length) {
      report('CSV-005', 'El registro tiene ' + row.values.length + ' campos; se esperaban 6.', { record: index, line: row.line });
    }
    if (errors.length === limits.diagnostics) return rejected();
  }

  for (const { code, message, ...location } of validateConfiguration(configuration)) {
    report(code, message, location);
  }
  const cutoff = object(configuration).cutoff;

  const identities = new Map<string, { record: number; line: number }>();
  const orders: Order[] = [];
  for (const [index, row] of rows.entries()) {
    if (!index || row.values.length !== columns.length) continue;
    if (errors.length === limits.diagnostics) return rejected();
    const location = { record: index, line: row.line };
    const order = Object.fromEntries(header.map((field, i) => [field, row.values[i]])) as Order;
    const valid = new Set<Field>();

    for (const field of header) {
      const value = order[field];
      const position = { ...location, field };
      if (!value && (field === 'order_id' || field === 'purchased_on' || field === 'purchase_channel')) {
        report('VAL-001', 'El campo ' + field + ' es obligatorio.', position);
      } else if (value !== value.trim() || /^\p{White_Space}|\p{White_Space}$/u.test(value)) {
        report('VAL-002', 'El campo ' + field + ' contiene espacios al principio o al final.', position);
      } else if (value && field.endsWith('_on') && !validDate(value)) {
        report('DATE-001', 'El campo ' + field + ' debe ser una fecha válida con formato YYYY-MM-DD.', position);
      } else {
        valid.add(field);
        if (value && field.endsWith('_on') && validDate(cutoff) && value > cutoff) {
          report('DATE-002', 'La fecha de ' + field + ' supera el corte ' + cutoff + '.', position);
        }
      }
    }

    if (valid.has('order_id')) {
      const first = identities.get(order.order_id);
      if (first) report('VAL-003', 'El pedido ya aparece en el registro ' + first.record + '.', {
        ...location, field: 'order_id', first_record: first.record, first_line: first.line,
      });
      else identities.set(order.order_id, location);
    }
    const { purchased_on: purchase, fulfilled_on: delivery, fully_returned_on: returned } = order;
    if (delivery && valid.has('fulfilled_on') && valid.has('purchased_on') && delivery < purchase) {
      report('DATE-003', 'La entrega no puede ser anterior a la compra.', { ...location, field: 'fulfilled_on' });
    }
    if (returned && valid.has('fully_returned_on') && valid.has('fulfilled_on')) {
      if (!delivery) report('DATE-004', 'Una devolución completa requiere fecha de entrega.', { ...location, field: 'fully_returned_on' });
      else if (returned < delivery) report('DATE-005', 'La devolución no puede ser anterior a la entrega.', { ...location, field: 'fully_returned_on' });
    }
    orders.push(order);
  }
  return errors.length ? rejected() : { status: 'accepted', orders };
}
