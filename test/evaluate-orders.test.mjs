import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'csv-parse/browser/esm/sync';
import { validateOrders } from '../src/validate-orders.ts';
import { evaluateOrders } from '../src/evaluate-orders.ts';

const scenarios = 'docs/datos/escenarios';
const json = path => JSON.parse(readFileSync(path, 'utf8'));

for (const entry of json(scenarios + '/indice.json').cases) {
  if (entry.status !== 'accepted') continue;

  for (const side of ['A', 'B']) {
    test(entry.path + ' / definition ' + side, () => {
      const path = scenarios + '/' + entry.path;
      const cfg = json(path + '/configuracion.json');
      const validated = validateOrders(readFileSync(path + '/pedidos.csv'), cfg);
      assert.equal(validated.status, 'accepted', JSON.stringify(validated));

      const reference = parse(readFileSync(path + '/esperado-por-pedido.csv', 'utf8'), { columns: true });
      const expected = reference.map(row => ({
        order_id: row.order_id,
        date_ok: row['date_ok_' + side] === '1',
        return_ok: row['return_ok_' + side] === '1',
        contribution: Number(row['contribution_' + side]),
        category: row['category_' + side],
      }));
      const evaluated = evaluateOrders(validated.orders, cfg.definitions[side], cfg);
      assert.deepEqual(evaluated, expected);
      assert.equal(evaluated.reduce((sum, row) => sum + row.contribution, 0), entry['total_' + side]);
    });
  }
}
