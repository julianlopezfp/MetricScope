import type { Order } from './validate-orders.ts';

export type Definition = {
  readonly name: string;
  readonly date_field: 'purchased_on' | 'fulfilled_on';
  readonly returns: 'include' | 'exclude';
  readonly attribution: 'purchase_channel' | 'fulfillment_store_id';
};

export type EvaluationWindow = {
  readonly cutoff: string;
  readonly period: { readonly start: string; readonly end: string };
};

export type OrderEvaluation = {
  order_id: string;
  date_ok: boolean;
  return_ok: boolean;
  contribution: 0 | 1;
  category: string;
};

/** Evaluate a validated snapshot for one definition, preserving input order. */
export function evaluateOrders(
  orders: readonly Readonly<Order>[],
  definition: Definition,
  { cutoff, period }: EvaluationWindow,
): OrderEvaluation[] {
  return orders.map(order => {
    const date = order[definition.date_field];
    const date_ok = date !== '' && date >= period.start && date <= period.end;
    const returnedAt = order.fully_returned_on;
    const returnedAtCutoff = returnedAt !== '' && returnedAt <= cutoff;
    const return_ok = definition.returns === 'include' || !returnedAtCutoff;
    const category = definition.attribution === 'purchase_channel'
      ? 'Canal: ' + order.purchase_channel
      : order.fulfillment_store_id
        ? 'Tienda: ' + order.fulfillment_store_id
        : 'Sin tienda de recogida';

    return {
      order_id: order.order_id,
      date_ok,
      return_ok,
      contribution: date_ok && return_ok ? 1 : 0,
      category,
    };
  });
}
