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

function runScenario(id) {
  const path = scenarios + '/' + id + '/base';
  const config = json(path + '/configuracion.json');
  const input = validateOrders(readFileSync(path + '/pedidos.csv'), config);
  assert.equal(input.status, 'accepted');
  return { orders: input.orders, config };
}

test('swapping A and B reverses deltas, populations, groups and transfers', () => {
  for (const id of ['S02', 'S04', 'S05', 'S06']) {
    const { orders, config } = runScenario(id);
    const { A, B } = config.definitions;
    const original = reconcileOrders(orders, { A, B }, config);
    const swapped = reconcileOrders(orders, { A: B, B: A }, config);
    const a = original.summary;
    const b = swapped.summary;
    assert.equal(b.delta, 0 - a.delta);
    assert.deepEqual([b.total_A, b.total_B, b.entries, b.exits], [a.total_B, a.total_A, a.exits, a.entries]);
    for (const [index, row] of original.detail.entries()) {
      assert.equal(swapped.detail[index].delta, 0 - row.delta);
      assert.equal(swapped.detail[index].reason_group, row.reason_group);
    }
    for (const group of a.reason_groups) {
      const opposite = group.population === 'only_A' ? 'only_B' : 'only_A';
      assert.deepEqual(b.reason_groups.find(g => g.population === opposite && g.reason === group.reason),
        { ...group, population: opposite, delta: -group.delta });
    }
    assert.equal(b.reason_groups.length, a.reason_groups.length);
    assert.equal(b.transfers, a.transfers);
    assert.deepEqual(b.transfer_matrix, a.transfer_matrix.map(pair => ({ from: pair.to, to: pair.from, count: pair.count })));
  }
});

test('reordering the input changes only the order of the detail', () => {
  const { orders, config } = runScenario('S02');
  const original = reconcileOrders(orders, config.definitions, config);
  const reversed = reconcileOrders([...orders].reverse(), config.definitions, config);
  assert.deepEqual(reversed.summary, original.summary);
  assert.deepEqual(reversed.detail, [...original.detail].reverse());
});

test('changing only attribution retains individual contributions and global totals', () => {
  const { orders, config } = runScenario('S02');
  const original = reconcileOrders(orders, config.definitions, config);
  const changed = reconcileOrders(orders, {
    ...config.definitions,
    B: { ...config.definitions.B, attribution: 'fulfillment_store_id' },
  }, config);
  assert.deepEqual(changed.detail.map(row => row.B.contribution), original.detail.map(row => row.B.contribution));
  for (const field of ['total_A', 'total_B', 'delta', 'entries', 'exits']) {
    assert.equal(changed.summary[field], original.summary[field]);
  }
  assert.equal(changed.summary.transfers, 103);
});
