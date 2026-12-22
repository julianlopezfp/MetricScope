import { Downloads } from './Downloads.tsx';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { ComparisonReply, Configuration } from './comparison.worker.ts';
import type { Order } from './validate-orders.ts';

type Success = Extract<ComparisonReply, { kind: 'success' }>;
type Row = Success['result']['detail'][number];
type Group = { label: string; matches: (row: Row) => boolean };
const population = { both: 'Ambas', neither: 'Ninguna', only_A: 'Solo A', only_B: 'Solo B' };
const reasons: Record<string, string> = {
  date: 'Fecha', return: 'Devolución', date_and_return: 'Fecha y devolución', none: '—',
};
const signed = (n: number) => n > 0 ? '+' + n : String(n);
const pageSize = 50;

function Evidence({ row, order }: { row: Row; order: Order }) {
  return <details className="order">
    <summary>
      <strong>{row.order_id}</strong>
      <span>A {row.A.contribution} · B {row.B.contribution} · Δ {signed(row.delta)}</span>
      <span>{population[row.population]} · {row.transfer ? 'Traslado' : reasons[row.reason_group]}</span>
    </summary>
    <p>Compra {order.purchased_on} · Entrega o recogida {order.fulfilled_on || 'sin fecha'} · Devolución {order.fully_returned_on || 'sin fecha'}</p>
    <div className="definitions">{(['A', 'B'] as const).map(side => {
      const evaluation = row[side];
      return <div key={side}>
        <strong>{side} · Aporte {evaluation.contribution}</strong>
        <div>Fecha en periodo: {evaluation.date_ok ? 'sí' : 'no'}</div>
        <div>Cumple política de devolución: {evaluation.return_ok ? 'sí' : 'no'}</div>
        <div>{evaluation.category}</div>
      </div>;
    })}</div>
  </details>;
}

function Table({ title, columns, children }: { title: string; columns: string[]; children: ReactNode }) {
  return <>
    <span className="table-hint">Desplaza la tabla horizontalmente para ver todas las columnas.</span>
    <div className="scroll" role="region" aria-label={title} tabIndex={0}>
      <table aria-label={title}>
        <thead><tr>{columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  </>;
}

export function Results({ reply, file, size, configuration }: {
  reply: Success; file: string; size: number; configuration: Configuration;
}) {
  const { summary: s, detail } = reply.result;
  const { definitions, cutoff, period } = configuration;
  const [group, setGroup] = useState<Group>();
  const [page, setPage] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);
  const orders = useMemo(() => new Map(reply.orders.map(order => [order.order_id, order])), [reply.orders]);
  const rows = useMemo(() => group ? detail.filter(group.matches) : detail, [detail, group]);
  const pages = Math.ceil(rows.length / pageSize);

  useEffect(() => { title.current?.focus(); }, []);

  function show(next?: Group, index = 0) {
    setGroup(next);
    setPage(index);
    requestAnimationFrame(() => document.getElementById('orders-heading')?.focus());
  }

  return <div className="results">
    <section aria-labelledby="result-heading">
      <h2 id="result-heading" ref={title} tabIndex={-1}>Comparación vigente</h2>
      <p>{file} · {detail.length} registros · Corte {cutoff} · Del {period.start} al {period.end}</p>
      <details><summary>Huella SHA-256</summary>{reply.sha256}</details>
      <dl className="totals">
        <div><dt>A · {definitions.A.name}</dt><dd>{s.total_A}</dd></div>
        <div><dt>B · {definitions.B.name}</dt><dd>{s.total_B}</dd></div>
        <div><dt>Diferencia B − A</dt><dd>{signed(s.delta)}</dd></div>
      </dl>
      {(['A', 'B'] as const).map(side => {
        const rule = definitions[side];
        return <div key={side}><strong>{side}</strong> · {rule.date_field === 'purchased_on' ? 'Compra' : 'Entrega o recogida'}
          {' · '}{rule.returns === 'include' ? 'Incluye' : 'Excluye'} devoluciones
          {' · '}{rule.attribution === 'purchase_channel' ? 'Canal de compra' : 'Tienda de recogida'}</div>;
      })}
      <p><strong>Entradas {s.entries} · Salidas {s.exits} · Traslados {s.transfers}</strong></p>
      {!s.total_A && !s.total_B ? <p>Ningún pedido cumple las definiciones en este periodo.</p>
        : !s.discrepant_orders && !s.transfers && <p>No hay diferencias de inclusión ni de atribución.</p>}
      <h3>Cambios de población · {s.discrepant_orders} pedidos</h3>
      {s.discrepant_orders > 0 ? <Table title="Motivos" columns={['Dirección', 'Motivo', 'Pedidos', 'B − A', 'Detalle']}>
        {s.reason_groups.map(g => {
          const direction = g.population === 'only_A' ? 'Salida' : 'Entrada';
          const label = direction + ' · ' + reasons[g.reason];
          return <tr key={label}>
            <td>{direction}</td><td>{reasons[g.reason]}</td><td>{g.count}</td><td>{signed(g.delta)}</td>
            <td><button aria-label={'Ver pedidos · ' + label} onClick={() => show({
              label, matches: row => row.population === g.population && row.reason_group === g.reason,
            })}>Ver pedidos</button></td>
          </tr>;
        })}
      </Table> : <p>Sin entradas ni salidas.</p>}
      <button className="secondary" onClick={() => show()}>Todos los pedidos</button>
      <Downloads reply={reply} configuration={configuration} file={file} size={size} />
    </section>
    <section aria-labelledby="categories-heading">
      <h2 id="categories-heading">Categorías</h2>
      <Table title="Totales por categoría" columns={['Categoría', 'A', 'B', 'B − A']}>
        {s.categories.map(c => <tr key={c.category}>
          <th scope="row">{c.category}</th><td>{c.total_A}</td><td>{c.total_B}</td><td>{signed(c.delta)}</td>
        </tr>)}
        <tr><th scope="row">Total</th><td>{s.total_A}</td><td>{s.total_B}</td><td>{signed(s.delta)}</td></tr>
      </Table>
      <h3>Traslados entre categorías</h3>
      {s.transfers ? <>
        <p>Estos pedidos cuentan en ambas definiciones. Cambian de categoría y mantienen el total global.</p>
        <Table title="Traslados" columns={['Origen A', 'Destino B', 'Pedidos', 'Detalle']}>
          {s.transfer_matrix.map(pair => {
            const label = pair.from + ' → ' + pair.to;
            return <tr key={JSON.stringify([pair.from, pair.to])}>
              <td>{pair.from}</td><td>{pair.to}</td><td>{pair.count}</td>
              <td><button aria-label={'Ver pedidos · ' + label} onClick={() => show({
                label, matches: row => row.transfer && row.A.category === pair.from && row.B.category === pair.to,
              })}>Ver pedidos</button></td>
            </tr>;
          })}
        </Table>
      </> : <p>Sin traslados.</p>}
    </section>
    <section aria-labelledby="orders-heading">
      <h2 id="orders-heading" tabIndex={-1}>Pedidos · {group?.label ?? 'Todos'}</h2>
      <div className="pages">
        {group && <button className="secondary" onClick={() => show()}>Ver todos</button>}
        <span>{rows.length} pedidos · Página {page + 1} de {pages}</span>
        {pages > 1 && <>
          <button disabled={!page} onClick={() => show(group, page - 1)}>Anterior</button>
          <button disabled={page + 1 === pages} onClick={() => show(group, page + 1)}>Siguiente</button>
        </>}
      </div>
      {rows.slice(page * pageSize, (page + 1) * pageSize).map(row =>
        <Evidence key={row.order_id} row={row} order={orders.get(row.order_id)!} />)}
      <a href="#result-heading">Volver a la comparación</a>
    </section>
  </div>;
}
