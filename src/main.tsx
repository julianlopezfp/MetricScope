import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { Definition } from './evaluate-orders.ts';
import { limits, validateConfiguration } from './validate-orders.ts';
import type { ComparisonJob, ComparisonReply, Configuration } from './comparison.worker.ts';
import demoCsv from '../docs/datos/escenarios/S02/base/pedidos.csv?raw';
import demoJson from '../docs/datos/escenarios/S02/base/configuracion.json?raw';
import './style.css';

const demoConfiguration: Configuration = JSON.parse(demoJson);
const defaults: Definition = {
  name: 'A', date_field: 'purchased_on', returns: 'include', attribution: 'purchase_channel',
};

type Side = 'A' | 'B';
type Source = { name: string; blob: Blob };
type ActiveJob = { worker: Worker; timeout?: number };
type View = ComparisonReply | { kind: 'busy' } | { kind: 'stale' } | null;

const fields = {
  cutoff: 'Fecha de corte', start: 'Desde', end: 'Hasta',
  'period.start': 'Desde', 'period.end': 'Hasta', 'A.name': 'Nombre de A', 'B.name': 'Nombre de B',
};

function App() {
  const [configuration, setConfiguration] = useState<Configuration>({
    cutoff: '', period: { start: '', end: '' },
    definitions: { A: defaults, B: { ...defaults, name: 'B' } },
  });
  const [source, setSource] = useState<Source>();
  const [view, setView] = useState<View>(null);
  const job = useRef<ActiveJob | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const errors = validateConfiguration(configuration);

  function stop() {
    if (!job.current) return;
    window.clearTimeout(job.current.timeout);
    job.current.worker.terminate();
    job.current = null;
  }

  useEffect(() => stop, []);

  function invalidate() {
    stop();
    setView(previous => previous?.kind === 'success' || previous?.kind === 'busy' || previous?.kind === 'stale'
      ? { kind: 'stale' } : null);
  }

  function update(next: Configuration) {
    invalidate();
    setConfiguration(next);
  }

  function updateDefinition<K extends keyof Definition>(side: Side, field: K, value: Definition[K]) {
    update({ ...configuration, definitions: {
      ...configuration.definitions, [side]: { ...configuration.definitions[side], [field]: value },
    } });
  }

  function loadDemo() {
    if (fileInput.current) fileInput.current.value = '';
    update(demoConfiguration);
    setSource({ name: 'Demostración S02', blob: new Blob([demoCsv]) });
  }

  async function runComparison() {
    if (!source || errors.length || job.current) return;
    if (source.blob.size > limits.bytes) {
      setView({ kind: 'error', message: 'OP-001 · El archivo supera el máximo de 5 MiB (5 242 880 bytes).' });
      return;
    }
    const failure = { kind: 'error', message: 'OP-004 · No se ha podido completar el procesamiento.' } as const;
    let worker: Worker;
    try {
      worker = new Worker(new URL('./comparison.worker.ts', import.meta.url), { type: 'module' });
    } catch {
      setView(failure);
      return;
    }
    setView({ kind: 'busy' });
    const finish = (reply: ComparisonReply) => {
      if (job.current?.worker !== worker) return;
      stop();
      setView(reply);
    };
    job.current = { worker };
    worker.onmessage = (event: MessageEvent<ComparisonReply>) => finish(event.data);
    worker.onerror = () => finish(failure);
    worker.onmessageerror = () => finish(failure);
    try {
      const bytes = await source.blob.arrayBuffer();
      if (job.current?.worker !== worker) return;
      job.current.timeout = window.setTimeout(() => finish({
        kind: 'error', message: 'OP-003 · El procesamiento ha superado 10 segundos y se ha cancelado.',
      }), 10_000);
      worker.postMessage({ bytes, configuration } satisfies ComparisonJob, [bytes]);
    } catch {
      finish(failure);
    }
  }

  const summary = view?.kind === 'success' ? view.result.summary : null;

  return <main>
    <header><h1>MetricScope</h1><p>Compara dos definiciones sobre el mismo archivo de pedidos.</p></header>
    <form onSubmit={event => { event.preventDefault(); void runComparison(); }}>
      <section aria-labelledby="data-heading">
        <h2 id="data-heading">Datos y periodo</h2>
        <div className="source">
          <label>Archivo CSV<input ref={fileInput} type="file" accept=".csv,text/csv" onChange={event => {
            const file = event.currentTarget.files?.[0];
            if (!file) return;
            invalidate();
            setSource({ name: file.name, blob: file });
            event.currentTarget.value = '';
          }} /></label>
          <button type="button" className="secondary" onClick={loadDemo}>Usar demostración</button>
        </div>
        <p className="current-file">Archivo seleccionado · {source?.name ?? 'Ninguno'}</p>
        <p>El CSV se procesa en este navegador. Debe contener los pedidos relevantes para ambas definiciones. MetricScope no puede comprobar si faltan pedidos.</p>
        <div className="dates">
          <label>Fecha de corte<input type="date" required value={configuration.cutoff}
            onChange={event => update({ ...configuration, cutoff: event.target.value })} /></label>
          <label>Desde<input type="date" required value={configuration.period.start}
            onChange={event => update({ ...configuration, period: { ...configuration.period, start: event.target.value } })} /></label>
          <label>Hasta<input type="date" required value={configuration.period.end}
            onChange={event => update({ ...configuration, period: { ...configuration.period, end: event.target.value } })} /></label>
        </div>
      </section>
      <section aria-labelledby="rules-heading">
        <h2 id="rules-heading">Definiciones</h2>
        <p>Si eliges excluir devoluciones, se excluyen las devoluciones completas conocidas al corte, incluso cuando ocurrieron después del periodo.</p>
        <div className="definitions">{(['A', 'B'] as const).map(side => {
          const definition = configuration.definitions[side];
          return <fieldset key={side}>
            <legend>Definición {side}</legend>
            <label>Nombre<input required value={definition.name}
              onChange={event => updateDefinition(side, 'name', event.target.value)} /></label>
            <label>Fecha de inclusión<select value={definition.date_field}
              onChange={event => updateDefinition(side, 'date_field', event.target.value as Definition['date_field'])}>
              <option value="purchased_on">Compra</option><option value="fulfilled_on">Entrega o recogida</option>
            </select></label>
            <label>Devoluciones<select value={definition.returns}
              onChange={event => updateDefinition(side, 'returns', event.target.value as Definition['returns'])}>
              <option value="include">Incluir</option><option value="exclude">Excluir</option>
            </select></label>
            <label>Atribución<select value={definition.attribution}
              onChange={event => updateDefinition(side, 'attribution', event.target.value as Definition['attribution'])}>
              <option value="purchase_channel">Canal de compra</option><option value="fulfillment_store_id">Tienda de recogida</option>
            </select></label>
          </fieldset>;
        })}</div>
      </section>
      {source && errors.length > 0 && <ul aria-label="Errores de configuración">{errors.map((error, index) =>
        <li key={index}>{fields[error.field as keyof typeof fields] ?? error.field} · {error.message}</li>)}</ul>}
      <button disabled={!source || errors.length > 0 || view?.kind === 'busy'}>Comparar</button>
    </form>
    <div role="status">
      {view?.kind === 'busy' && <p>Procesando el archivo…</p>}
      {view?.kind === 'stale' && <p>Los datos o la configuración han cambiado. Vuelve a comparar.</p>}
    </div>
    {view?.kind === 'error' && <p role="alert">{view.message}</p>}
    {view?.kind === 'invalid' && <section role="alert">
      <h2>No se puede comparar</h2>
      <ul>{view.validation.errors.map((error, index) => <li key={index}>
        {[error.code, error.record && 'Registro ' + error.record, error.line && 'Línea ' + error.line,
          error.field, error.message].filter(Boolean).join(' · ')}
      </li>)}</ul>
      {view.validation.truncated && <p>La revisión se detuvo al alcanzar 100 diagnósticos. Puede haber más.</p>}
    </section>}
    {summary && <section aria-labelledby="result-heading" aria-live="polite">
      <h2 id="result-heading">Comparación vigente</h2>
      <dl className="totals">
        <div><dt>A · {configuration.definitions.A.name}</dt><dd>{summary.total_A}</dd></div>
        <div><dt>B · {configuration.definitions.B.name}</dt><dd>{summary.total_B}</dd></div>
        <div><dt>Diferencia B − A</dt><dd>{summary.delta}</dd></div>
      </dl>
    </section>}
  </main>;
}

createRoot(document.getElementById('root')!).render(<App />);
