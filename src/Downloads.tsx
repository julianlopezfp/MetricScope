import { useRef, useState } from 'react';
import { comparisonJson, detailCsv, filenames } from './export.ts';
import type { ComparisonReply, Configuration } from './comparison.worker.ts';

declare const __ENGINE_COMMIT__: string | null;

export function Downloads({ reply, configuration, file, size }: {
  reply: Extract<ComparisonReply, { kind: 'success' }>;
  configuration: Configuration; file: string; size: number;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  async function download(format: keyof typeof filenames) {
    setFailed(false);
    setBusy(true);
    try {
      const content = format === 'csv' ? detailCsv(reply)
        : await comparisonJson(reply, configuration, file, size, __ENGINE_COMMIT__);
      // A new comparison or an edit unmounts this result while the digest is pending.
      if (!container.current) return;
      const link = document.createElement('a');
      const type = format === 'csv' ? 'text/csv' : 'application/json';
      const url = URL.createObjectURL(new Blob([content], { type: type + ';charset=utf-8' }));
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      link.href = url;
      link.download = filenames[format];
      link.click();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return <div ref={container}>
    <h3>Exportar comparación</h3>
    <p>Conserva el archivo original junto con ambas descargas. El CSV incluye todos los pedidos y sus datos originales. Impórtalo como texto para evitar conversiones y fórmulas.</p>
    {!__ENGINE_COMMIT__ && <p>Versión de desarrollo sin revisión verificable. Para reproducir la comparación usa una compilación limpia desde Git.</p>}
    <div className="pages">
      <button disabled={busy} onClick={() => download('csv')}>Descargar detalle completo CSV</button>
      <button disabled={busy} onClick={() => download('json')}>Descargar comparación JSON</button>
    </div>
    {failed && <p role="alert">OP-006 · No se ha podido preparar la descarga. El resultado sigue disponible. Vuelve a intentarlo.</p>}
  </div>;
}
