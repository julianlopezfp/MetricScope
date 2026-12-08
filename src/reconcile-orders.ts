import { evaluateOrders } from './evaluate-orders.ts';
import type { Definition, EvaluationWindow, OrderEvaluation } from './evaluate-orders.ts';
import type { Order } from './validate-orders.ts';

type Population = 'both' | 'only_A' | 'only_B' | 'neither';
type Direction = 'only_A' | 'only_B';
type Reason = 'date' | 'return' | 'date_and_return';
type ReasonGroup = { population: Direction; reason: Reason; count: number; delta: number };
type Category = { category: string; total_A: number; total_B: number; delta: number };
type Transfer = { from: string; to: string; count: number };

function compareText(left: string, right: string): number {
  const a = Array.from(left);
  const b = Array.from(right);
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    const difference = a[i].codePointAt(0)! - b[i].codePointAt(0)!;
    if (difference) return difference;
  }
  return a.length - b.length;
}

function reasonFor(a: OrderEvaluation, b: OrderEvaluation): Reason {
  if (a.date_ok === b.date_ok) return 'return';
  return a.return_ok === b.return_ok ? 'date' : 'date_and_return';
}

/** Reconcile two definitions against the same validated snapshot and window. */
export function reconcileOrders(
  orders: readonly Readonly<Order>[],
  definitions: Readonly<{ A: Definition; B: Definition }>,
  window: EvaluationWindow,
) {
  const left = evaluateOrders(orders, definitions.A, window);
  const right = evaluateOrders(orders, definitions.B, window);
  const populations: Record<Population, number> = { both: 0, only_A: 0, only_B: 0, neither: 0 };
  const reasons = new Map<string, ReasonGroup>();
  const categories = new Map<string, Category>();
  const transfers = new Map<string, Transfer>();
  let total_A = 0;
  let total_B = 0;
  let transferCount = 0;

  function addCategory(category: string, side: 'total_A' | 'total_B', contribution: number) {
    const totals = categories.get(category) ?? { category, total_A: 0, total_B: 0, delta: 0 };
    totals[side] += contribution;
    totals.delta = totals.total_B - totals.total_A;
    categories.set(category, totals);
  }

  const detail = left.map((A, index) => {
    const B = right[index];
    const delta = B.contribution - A.contribution;
    const direction = delta === -1 ? 'only_A' : delta === 1 ? 'only_B' : undefined;
    const population: Population = direction ?? (A.contribution ? 'both' : 'neither');
    const reason_group = direction ? reasonFor(A, B) : 'none';
    const transfer = population === 'both' && A.category !== B.category;
    populations[population]++;
    total_A += A.contribution;
    total_B += B.contribution;
    addCategory(A.category, 'total_A', A.contribution);
    addCategory(B.category, 'total_B', B.contribution);

    if (direction && reason_group !== 'none') {
      const key = direction + ':' + reason_group;
      const group = reasons.get(key) ?? { population: direction, reason: reason_group, count: 0, delta: 0 };
      group.count++;
      group.delta += delta;
      reasons.set(key, group);
    }
    if (transfer) {
      const key = JSON.stringify([A.category, B.category]);
      const pair = transfers.get(key) ?? { from: A.category, to: B.category, count: 0 };
      pair.count++;
      transferCount++;
      transfers.set(key, pair);
    }
    return { order_id: A.order_id, A, B, delta, population, reason_group, transfer };
  });

  return {
    detail,
    summary: {
      status: 'accepted' as const,
      total_A,
      total_B,
      delta: total_B - total_A,
      entries: populations.only_B,
      exits: populations.only_A,
      discrepant_orders: populations.only_A + populations.only_B,
      transfers: transferCount,
      populations,
      reason_groups: [...reasons.values()].sort((a, b) =>
        compareText(a.population, b.population) || compareText(a.reason, b.reason)),
      categories: [...categories.values()].sort((a, b) => compareText(a.category, b.category)),
      transfer_matrix: [...transfers.values()].sort((a, b) =>
        compareText(a.from, b.from) || compareText(a.to, b.to)),
    },
  };
}
