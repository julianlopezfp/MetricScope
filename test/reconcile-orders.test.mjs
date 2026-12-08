import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'csv-parse/browser/esm/sync';
import { validateOrders } from '../src/validate-orders.ts';
import { reconcileOrders } from '../src/reconcile-orders.ts';

const scenarios = 'docs/datos/escenarios';
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);
for (const entry of json(scenarios + '/indice.json').cases) {
  if (entry.status !== 'accepted') continue;

  test('reconciliation ' + entry.path, () => {
    const path = scenarios + '/' + entry.path;
    const config = json(path + '/configuracion.json');
    const validated = validateOrders(readFileSync(path + '/pedidos.csv'), config);
    assert.equal(validated.status, 'accepted', JSON.stringify(validated));

    const { detail, summary } = reconcileOrders(validated.orders, config.definitions, config);
    const expected = parse(readFileSync(path + '/esperado-por-pedido.csv', 'utf8'), { columns: true });
    assert.deepEqual(detail.map(row => ({
      order_id: row.order_id,
      date_ok_A: String(Number(row.A.date_ok)),
      return_ok_A: String(Number(row.A.return_ok)),
      contribution_A: String(row.A.contribution),
      category_A: row.A.category,
      date_ok_B: String(Number(row.B.date_ok)),
      return_ok_B: String(Number(row.B.return_ok)),
      contribution_B: String(row.B.contribution),
      category_B: row.B.category,
      delta: String(row.delta),
      population: row.population,
      reason_group: row.reason_group,
      transfer: String(Number(row.transfer)),
    })), expected);
    assert.deepEqual(summary, json(path + '/esperado-resumen.json'));
    assert.equal(sum(detail, 'delta'), summary.delta);
    assert.equal(summary.entries - summary.exits, summary.delta);
    assert.equal(sum(summary.reason_groups, 'count'), summary.discrepant_orders);
    assert.equal(sum(summary.reason_groups, 'delta'), summary.delta);
    assert.equal(sum(summary.categories, 'total_A'), summary.total_A);
    assert.equal(sum(summary.categories, 'total_B'), summary.total_B);
    assert.equal(sum(summary.transfer_matrix, 'count'), summary.transfers);
  });
}
