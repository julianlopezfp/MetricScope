import { reconcileOrders } from './reconcile-orders.ts';
import { validateOrders, type Order } from './validate-orders.ts';
import type { Definition, EvaluationWindow } from './evaluate-orders.ts';

export type Configuration = EvaluationWindow & { definitions: { A: Definition; B: Definition } };
export type ComparisonJob = { bytes: ArrayBuffer; configuration: Configuration };
export type ComparisonReply =
  | { kind: 'success'; orders: Order[]; result: ReturnType<typeof reconcileOrders>; sha256: string }
  | { kind: 'invalid'; validation: Extract<ReturnType<typeof validateOrders>, { status: 'rejected' }> }
  | { kind: 'error'; message: string };

async function compare({ bytes, configuration }: ComparisonJob): Promise<ComparisonReply> {
  const validation = validateOrders(new Uint8Array(bytes), configuration);
  if (validation.status === 'rejected') return { kind: 'invalid', validation };
  if (!globalThis.crypto?.subtle) {
    return { kind: 'error', message: 'OP-005 · No se puede calcular SHA-256. Usa HTTPS o localhost.' };
  }
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const sha256 = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  return { kind: 'success', orders: validation.orders, result: reconcileOrders(validation.orders, configuration.definitions, configuration), sha256 };
}

self.onmessage = async (event: MessageEvent<ComparisonJob>) => {
  try {
    self.postMessage(await compare(event.data));
  } catch {
    self.postMessage({ kind: 'error', message: 'OP-004 · No se ha podido completar el procesamiento.' } satisfies ComparisonReply);
  }
};
