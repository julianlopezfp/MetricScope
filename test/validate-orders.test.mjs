import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { validateOrders } from '../src/validate-orders.ts';

const examples = 'docs/datos/ejemplos';
const scenarios = 'docs/datos/escenarios';
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const config = json(scenarios + '/S01/base/configuracion.json');
const validate = (path, cfg = config) => validateOrders(readFileSync(path), cfg);

for (const name of readdirSync(examples + '/validos')) {
  test(name, () => {
    const result = validate(examples + '/validos/' + name);
    assert.equal(result.status, 'accepted', JSON.stringify(result));
    if (name === 'texto-y-comillas.csv') assert.deepEqual(result.orders.map(order => order.order_id), ['001', '1', 'A', 'a']);
  });
}

const index = readFileSync(examples + '/README.md', 'utf8');
for (const [, path, code] of index.matchAll(/\((invalidos\/[^)]+)\) \| ([A-Z]+-\d+) \|/g)) {
  test(path, () => {
    const result = validate(examples + '/' + path);
    assert.equal(result.status, 'rejected');
    assert.equal(result.errors[0].code, code);
    assert.equal('orders' in result, false);
  });
}

for (const entry of json(scenarios + '/indice.json').cases) {
  test(entry.path, () => {
    const path = scenarios + '/' + entry.path;
    const result = validate(path + '/pedidos.csv', json(path + '/configuracion.json'));
    assert.equal(result.status, entry.status);
    if (result.status === 'accepted') assert.equal(result.orders.length, entry.input_records);
    else {
      const expected = json(path + '/esperado-errores.json').errors[0];
      for (const key of ['code', 'record', 'line', 'field', 'first_record', 'first_line']) {
        assert.equal(result.errors[0][key], expected[key], key);
      }
    }
  });
}

const encoder = new TextEncoder();
const header = readFileSync(examples + '/validos/minimo.csv', 'utf8').split('\n')[0] + '\n';
test('exact file size and one byte over', () => {
  const prefix = header + '1,2026-11-01,,,';
  const exact = prefix + 'x'.repeat(5 * 1024 * 1024 - prefix.length - 1) + ',';
  assert.equal(validateOrders(encoder.encode(exact), config).status, 'accepted');
  assert.equal(validateOrders(encoder.encode(exact + 'x'), config).errors[0].code, 'OP-001');
});
test('exact record limit and one record over', () => {
  const csv = header + Array.from({ length: 10_000 }, (_, i) => i + ',2026-11-01,,,online,\n').join('');
  assert.equal(validateOrders(encoder.encode(csv), config).orders.length, 10_000);
  assert.equal(validateOrders(encoder.encode(csv + 'extra,2026-11-01,,,online,'), config).errors[0].record, 10_001);
});
test('diagnostic limit and no partial results', () => {
  const csv = header + ',2026-11-01,,,online,\n'.repeat(105);
  const result = validateOrders(encoder.encode(csv), config);
  assert.equal(result.errors.length, 100);
  assert.equal(result.truncated, true);
  assert.equal('orders' in result, false);
});
test('physical line after a quoted multiline field', () => {
  const csv = header + '001,2026-11-01,,,"web\nEspaña",A\n001,2026-11-02,,,online,\n';
  const result = validateOrders(encoder.encode(csv), config);
  assert.equal(result.errors[0].line, 4);
  assert.equal(result.errors[0].record, 2);
});

for (const [label, change, code, field] of [
  ['missing cutoff', cfg => cfg.cutoff = '', 'CFG-001', 'cutoff'],
  ['local start format', cfg => cfg.period.start = '30/11/2026', 'CFG-001', 'start'],
  ['reversed period', cfg => cfg.period.start = '2026-12-01', 'CFG-002', 'period.start'],
  ['period after cutoff', cfg => cfg.period.end = '2026-12-11', 'CFG-003', 'period.end'],
  ['empty name', cfg => cfg.definitions.A.name = ' ', 'CFG-004', 'A.name'],
  ['invalid date field', cfg => cfg.definitions.B.date_field = 'returned_on', 'CFG-004', 'B.date_field'],
  ['invalid return policy', cfg => cfg.definitions.A.returns = 'parcial', 'CFG-004', 'A.returns'],
  ['invalid attribution', cfg => cfg.definitions.B.attribution = 'tienda de devolución', 'CFG-004', 'B.attribution'],
]) {
  test(label, () => {
    const cfg = structuredClone(config);
    change(cfg);
    const result = validate(examples + '/validos/minimo.csv', cfg);
    assert.equal(result.status, 'rejected');
    assert.equal(result.errors[0].code, code);
    assert.equal(result.errors[0].field, field);
  });
}
