# Diseño técnico y decisiones

Diseño de 2026-12-01, actualizado el 2026-12-23 para v0.1.0.

## Responsabilidades

```mermaid
flowchart TD
  UI[Interfaz y estado de sesión] --> IO[Carga de bytes]
  IO --> W[Worker de procesamiento y huella SHA-256]
  W --> CSV[Adaptador CSV y posiciones]
  CSV --> V[Validación de datos y configuración]
  V --> E[Evaluación A y B por pedido]
  E --> R[Reconciliación y agregación]
  R --> UI
  UI --> X[Exportación del resultado vigente]
```

La interfaz orquesta el trabajo; el núcleo no accede al DOM, red, almacenamiento o descargas. Todas las capas calculan sobre la misma instantánea y corte. Los datos se validan completos antes de evaluar definiciones.

| Componente | Entrada y salida | Responsabilidad |
|---|---|---|
| Carga | File → bytes originales, nombre y tamaño | Comprobar tamaño antes de leer; conservar bytes para huella. |
| Adaptador CSV | Bytes → registros de texto y posiciones, o error estructural | Decodificación UTF-8 estricta, comillas, cabeceras, seis campos y líneas. No convertir valores automáticamente. |
| Validación | Registros + corte/periodo/definiciones → pedido válido o diagnósticos | Catálogo CSV/VAL/DATE/CFG; no corrige ni deduplica. |
| Evaluación | Pedidos válidos + A/B → dos evaluaciones por pedido | Condiciones de fecha/devolución, aporte 0/1 y categoría. |
| Reconciliación | Evaluaciones → detalle y resumen | Poblaciones, deltas, motivos excluyentes, categorías y traslados. |
| Presentación | Estado y resultado → tablas y navegación | Renderizar y explorar; no recalcular reglas en componentes. |
| Exportación | Resultado vigente + configuración + metadatos → CSV y JSON | Serializar la misma comparación mostrada; sin ejecutar otro cálculo. |

## Contratos de diseño

Un diagnóstico lleva código, severidad, campo y posiciones disponibles; una comparación es resultado válido o bloqueo, nunca una mezcla. Se representan explícitamente los pedidos en ninguno. Los textos se conservan como texto, incluidas identidades con ceros iniciales.

Las fechas se validan como calendario gregoriano y se comparan como fechas civiles, sin convertirlas a instantes UTC ni depender del huso del equipo. No se utiliza la conversión permisiva de fechas del navegador para aceptar formatos fuera del contrato.

El núcleo tiene funciones deterministas y sin efectos externos. La evaluación se hace en una pasada por los pedidos y la reconciliación agrega por claves mediante mapas. No se incorpora SQL para estos recuentos. El detalle conserva orden de entrada; los totales y pertenencias no dependen de él. Las categorías se ordenan lexicográficamente por puntos de código Unicode, sin fusionar mayúsculas o normalizar Unicode ni depender del idioma del navegador.

## Estados y concurrencia

Estados del flujo: sin archivo, leyendo, inválido, listo para comparar, comparando, resultado vigente y fallo operativo. Cambiar archivo, corte, periodo o reglas invalida el resultado y deshabilita su exportación hasta volver a comparar. Cambiar solo el grupo o página consultados no invalida el resultado.

La interfaz identifica cada trabajo por su instancia de worker. La UI descarta respuestas de trabajos sustituidos. Un único worker se encarga de decodificación, parsing, validación, evaluación y reconciliación; se termina y reemplaza al cancelar/cambiar archivo o agotar el tiempo. Los bytes se transfieren sin copias innecesarias; la huella se obtiene antes de liberar su referencia. La UI no muestra un resultado de una configuración anterior como si fuera actual.

## Registro de decisiones

| ID | Decisión | Motivo y alternativa |
|---|---|---|
| D01 | Aplicación estática, procesamiento local en navegador. | Un archivo pequeño y sin cuentas no requiere backend. Se descarta API Python y base de datos para esta versión; añadirían despliegue y tratamiento remoto sin resolver otra necesidad del MVP. |
| D02 | TypeScript en modo estricto, React y Vite; CSS propio sencillo. | Compartir tipos entre interfaz y núcleo y construir controles semánticos. JavaScript sin tipos reduce herramientas, pero hace menos explícitos resultados y estados. Next.js/SSR no aporta una necesidad actual. |
| D03 | csv-parse, distribución Browser ESM, tras un adaptador estricto. | Reutilizar parsing documentado y mantener semántica y posiciones bajo control. No escribir un parser CSV completo propio. Papa Parse es alternativa viable; no se elige porque primero se prioriza el contrato estricto y los diagnósticos de csv-parse. Ninguna biblioteca se considera conforme sin ejecutar los ejemplos. |
| D04 | Núcleo TypeScript en worker; sin DuckDB ni pandas. | El cálculo es lineal por pedido y no requiere consultas SQL o joins. DuckDB-Wasm permite SQL local, pero suma motor y límites de memoria sin necesidad actual. |
| D05 | Node.js 24 con `node:test` para el núcleo y Playwright para Chromium. | El ejecutor integrado cubre las [pruebas del motor](../../test/) sin instalar Vitest. Las 19 variantes conservan expectativas independientes. Los [recorridos de navegador](../../e2e/) comprueban la interacción. |
| D06 | GitHub Pages para demo estática; ejecución local mediante Vite. | Aprovechar el repositorio público, sin servidor ni secretos. Streamlit sería rápido para análisis, pero no se elige porque el diseño adoptado procesa datos localmente. |
| D07 | Exportación de dos archivos locales y huella de bytes originales. | Evitar almacenamiento o cuentas. No añadir importación de sesiones, enlaces compartidos o ZIP al MVP. Reproducir requiere archivo original, configuración y versión correspondiente. |

Las versiones directas están en [package.json](../../package.json) y el árbol de dependencias en [pnpm-lock.yaml](../../pnpm-lock.yaml).

### Adaptador CSV

El [adaptador](../../src/validate-orders.ts) aplica estas reglas: coma explícita, sin casteo, sin recortes, sin omitir líneas o registros vacíos, sin relajar comillas, sin comentarios. Se leen arrays para validar cabeceras repetidas antes de mapear objetos. La cantidad de campos se diagnostica conforme a CSV-005, sin descartar registros. El adaptador traduce los errores de biblioteca a los códigos estables del catálogo.

El adaptador decodifica UTF-8 en modo estricto. Para distinguir línea física y registro lógico cuenta los saltos de línea del texto original de cada registro (`raw`). La huella se calcula sobre los bytes originales, incluido el BOM si existe.

Las [pruebas de validación](../../test/validate-orders.test.mjs) cubren los ejemplos de entrada y sus diagnósticos.

## Ejecución y despliegue en MS-12

Node.js 24 y pnpm 11.25.0 con lockfile. Sigue el [README](../../README.md) para ejecutar las comprobaciones y la demo local.

El flujo Engine checks valida cada cambio en main y cada pull request. Para desplegar, ejecutar manualmente el mismo flujo en main. Solo después de pasar las pruebas se empaqueta dist y se publica en GitHub Pages desde el trabajo deploy. La base relativa conserva la ruta /MetricScope/. La revisión de la demo puede cambiar con cada despliegue. Para repetir una versión anterior, usar el commit del JSON.

## Plan de verificación original

- MS-05: validar ejemplos CSV y errores; demostrar fidelidad de posiciones y ausencia de normalización.
- MS-06/MS-07: producir las referencias S01–S14, incluidas compensaciones y traslados.
- MS-08: probar referencias e invariantes; añadir límites operativos justo en el valor admitido y una unidad por encima.
- MS-09/MS-10: estados, teclado, invalidación y respuestas asíncronas obsoletas.
- MS-11: correspondencia exacta pantalla/exportación y huellas con LF/CRLF/BOM.
- MS-12: build limpio, demo, compatibilidad y tratamiento de datos comprobados.

La [verificación de v0.1.0](../tasks/MS-12.md) cubre Chromium, navegación por teclado y una ventana de 320 px. No se acredita compatibilidad con otros navegadores ni dispositivos móviles reales.

Los límites de tamaño y número de pedidos se prueban en sus fronteras. El tiempo máximo de trabajo es un umbral de cancelación. No se ha establecido una garantía de rendimiento o consumo de memoria.

## Fuentes oficiales consultadas (2026-12-01)

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro): comprobación estática de tipos.
- [React: componentes](https://react.dev/learn/your-first-component).
- [Vite: despliegue estático](https://vite.dev/guide/static-deploy): build y GitHub Pages.
- [csv-parse: distribuciones](https://csv.js.org/parse/distributions/), [opciones](https://csv.js.org/parse/options/), [metadatos](https://csv.js.org/parse/info/) y [errores](https://csv.js.org/parse/errors/).
- [Papa Parse](https://www.papaparse.com/docs): alternativa considerada.
- [DuckDB-Wasm](https://duckdb.org/docs/clients/wasm/overview): SQL en navegador y restricciones de memoria.
- [Vitest](https://vitest.dev/guide/) y [Playwright](https://playwright.dev/docs/intro): herramientas evaluadas en MS-04. Solo Playwright se incorporó de estas dos.

Las fuentes verifican capacidades de herramientas; no prueban que MetricScope funcione ni garantizan que el adaptador cumpla el contrato.
