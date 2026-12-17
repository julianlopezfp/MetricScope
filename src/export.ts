import type { ComparisonReply, Configuration } from './comparison.worker.ts';
import type { OrderEvaluation } from './evaluate-orders.ts';

type Success = Extract<ComparisonReply, { kind: 'success' }>;
export const filenames = { csv: 'metricscope-detail.csv', json: 'metricscope-comparison.json' };
const header = 'order_id,purchased_on,fulfilled_on,fully_returned_on,purchase_channel,fulfillment_store_id,' +
  'date_ok_A,return_ok_A,contribution_A,category_A,date_ok_B,return_ok_B,contribution_B,category_B,' +
  'delta,population,reason_group,transfer';

function cell(value: string | number) {
  return typeof value === 'string' && /[,"\r\n]/.test(value)
    ? '"' + value.replaceAll('"', '""') + '"' : String(value);
}

function evaluation(side: OrderEvaluation) {
  return [+side.date_ok, +side.return_ok, side.contribution, side.category];
}

export async function sha256(bytes: ArrayBuffer) {
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

export function detailCsv({ orders, result }: Success) {
  const rows = result.detail.map((row, index) => {
    const order = orders[index];
    if (order.order_id !== row.order_id) throw new Error('Unexpected order sequence');
    return [order.order_id, order.purchased_on, order.fulfilled_on, order.fully_returned_on,
      order.purchase_channel, order.fulfillment_store_id, ...evaluation(row.A), ...evaluation(row.B),
      row.delta, row.population, row.reason_group, +row.transfer].map(cell).join(',');
  });
  return [header, ...rows, ''].join('\n');
}

export async function comparisonJson(reply: Success, { cutoff, period, definitions }: Configuration,
  name: string, size: number, commit: string | null) {
  const { status, ...summary } = reply.result.summary;
  const csv = new TextEncoder().encode(detailCsv(reply));
  return JSON.stringify({
    export_schema_version: '1.0.0',
    configuration_schema_version: '1.0.0',
    input_contract_version: '0.1',
    engine: { version: '0.1.0', commit },
    source: { name, size_bytes: size, sha256: reply.sha256 },
    configuration: { cutoff, period, definitions },
    summary,
    detail: { filename: filenames.csv, row_count: reply.orders.length, sha256: await sha256(csv.buffer) },
  }, null, 2) + '\n';
}
