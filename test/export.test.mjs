import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { parse } from 'csv-parse/browser/esm/sync';
import { validateOrders } from '../src/validate-orders.ts';
import { reconcileOrders } from '../src/reconcile-orders.ts';
import { comparisonJson, detailCsv, sha256 } from '../src/export.ts';

const root = 'docs/datos/escenarios/';
const json = path => JSON.parse(readFileSync(root + path, 'utf8'));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

for (const entry of json('indice.json').cases.filter(item => item.status === 'accepted')) {
  test('export ' + entry.path, async () => {
    const dir = entry.path + '/';
    const bytes = readFileSync(root + dir + 'pedidos.csv');
    const config = json(dir + 'configuracion.json');
    const validation = validateOrders(bytes, config);
    assert.equal(validation.status, 'accepted');
    const { orders } = validation;
    const result = reconcileOrders(orders, config.definitions, config);
    const reply = { kind: 'success', orders, result, sha256: hash(bytes) };
    const csv = detailCsv(reply);
    const expected = parse(readFileSync(root + dir + 'esperado-por-pedido.csv', 'utf8'));
    const original = parse(bytes.toString('utf8'), { bom: true });
    assert.deepEqual(parse(csv), original.map((row, i) => [...row, ...expected[i].slice(1)]));
    assert.ok(csv.startsWith('order_id,') && csv.endsWith('\n') && !csv.includes('\r\n'));

    const { cutoff, period, definitions } = config;
    const { status, ...summary } = json(dir + 'esperado-resumen.json');
    const commit = 'a'.repeat(40);
    const output = await comparisonJson(reply, config, 'pedidos.csv', bytes.length, commit);
    assert.equal(output, JSON.stringify({
      export_schema_version: '1.0.0', configuration_schema_version: '1.0.0', input_contract_version: '0.1',
      engine: { version: '0.1.0', commit },
      source: { name: 'pedidos.csv', size_bytes: bytes.length, sha256: hash(bytes) },
      configuration: { cutoff, period, definitions },
      summary,
      detail: { filename: 'metricscope-detail.csv', row_count: orders.length, sha256: hash(csv) },
    }, null, 2) + '\n');
  });
}

test('CSV preserves text, Unicode, commas and quotes', () => {
  const config = json('S01/base/configuracion.json');
  const { orders } = validateOrders(readFileSync(root + 'S01/base/pedidos.csv'), config);
  orders[0].order_id = ' 001,"Ñ" ';
  const result = reconcileOrders(orders, config.definitions, config);
  assert.equal(parse(detailCsv({ orders, result }))[1][0], orders[0].order_id);
});

test('SHA-256 distinguishes LF, CRLF and BOM', async () => {
  const variants = ['a\n', 'a\r\n', '\uFEFFa\n'];
  const hashes = await Promise.all(variants.map(s => sha256(new TextEncoder().encode(s).buffer)));
  assert.deepEqual(hashes, variants.map(hash));
  assert.equal(new Set(hashes).size, 3);
});
