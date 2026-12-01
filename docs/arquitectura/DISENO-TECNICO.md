# Diseño técnico y decisiones

Fecha: 2026-12-01. Estado: decidido para el MVP; implementación pendiente.

## Responsabilidades

```mermaid
flowchart TD
  UI[Interfaz y estado de sesión] --> IO[Carga de bytes y huella]
  IO --> W[Worker de procesamiento]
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

Estados previstos: sin archivo, leyendo, inválido, listo para comparar, comparando, resultado vigente y fallo operativo. Cambiar archivo, corte, periodo o reglas invalida el resultado y deshabilita su exportación hasta volver a comparar. Cambiar solo el grupo o página consultados no invalida el resultado.

Cada trabajo tiene un identificador de ejecución. La UI descarta respuestas de trabajos sustituidos. Un único worker se encarga de decodificación, parsing, validación, evaluación y reconciliación; se termina y reemplaza al cancelar/cambiar archivo o agotar el tiempo. Los bytes se transfieren sin copias innecesarias; la huella se obtiene antes de liberar su referencia. La UI no muestra un resultado de una configuración anterior como si fuera actual.

## Registro de decisiones

| ID | Decisión | Motivo y alternativa |
|---|---|---|
| D01 | Aplicación estática, procesamiento local en navegador. | Un archivo pequeño y sin cuentas no requiere backend. Se descarta API Python y base de datos para esta versión; añadirían despliegue y tratamiento remoto sin resolver otra necesidad del MVP. |
| D02 | TypeScript en modo estricto, React y Vite; CSS propio sencillo. | Compartir tipos entre interfaz y núcleo y construir controles semánticos. JavaScript sin tipos reduce herramientas, pero hace menos explícitos resultados y estados. Next.js/SSR no aporta una necesidad actual. |
| D03 | csv-parse, distribución Browser ESM, tras un adaptador estricto. | Reutilizar parsing documentado y mantener semántica y posiciones bajo control. No escribir un parser CSV completo propio. Papa Parse es alternativa viable; no se elige porque primero se prioriza el contrato estricto y los diagnósticos de csv-parse. Ninguna biblioteca se considera conforme sin ejecutar los ejemplos. |
| D04 | Núcleo TypeScript en worker; sin DuckDB ni pandas. | El cálculo es lineal por pedido y no requiere consultas SQL o joins. DuckDB-Wasm permite SQL local, pero suma motor y límites de memoria sin necesidad actual. |
| D05 | Vitest para núcleo y adaptadores; Playwright para recorridos esenciales. | Las 19 variantes serán referencias independientes, sin regenerar expectativas con el código probado. Pruebas exclusivamente visuales no garantizan aritmética. No se crea una suite en esta tarea. |
| D06 | GitHub Pages para demo estática; ejecución local mediante Vite. | Aprovechar el repositorio público, sin servidor ni secretos. Streamlit sería rápido para análisis, pero no se elige porque el diseño adoptado procesa datos localmente. |
| D07 | Exportación de dos archivos locales y huella de bytes originales. | Evitar almacenamiento o cuentas. No añadir importación de sesiones, enlaces compartidos o ZIP al MVP. Reproducir requiere archivo original, configuración y versión correspondiente. |

React permite organizar la UI en componentes; TypeScript comprueba tipos estáticamente, no valida por sí solo un archivo de usuario. Las versiones concretas de paquetes se fijarán mediante lockfile al empezar la implementación y se comprobará su compatibilidad entonces. No se anuncian versiones instaladas que todavía no existen.

### Adaptador CSV

Se utilizarán opciones equivalentes a: coma explícita, sin casteo, sin recortes, sin omitir líneas o registros vacíos, sin relajar comillas, sin comentarios. Se leerán arrays para validar cabeceras repetidas antes de mapear objetos. La cantidad de campos se diagnosticará conforme a CSV-005, sin descartar registros. El adaptador traducirá los errores de biblioteca a los códigos estables del catálogo.

La decodificación UTF-8 estricta y SHA-256 se aplican sobre los bytes originales; quitar el BOM para interpretar cabecera no cambia la huella. Las posiciones deben distinguir línea física de registro lógico. Se aprovecharán metadatos y texto raw del parser, con seguimiento explícito del comienzo de registro; no se supondrá que su contador de líneas representa el inicio. Si no puede localizarse una sintaxis rota se informa la posición disponible, no una fila inventada.

MS-05 debe comprobar especialmente comillas sueltas, texto tras cierre, saltos internos, cabeceras duplicadas y registro vacío intermedio. Si la biblioteca no cumple un caso, se revisa el adaptador o esta decisión; no se relaja el contrato para aprobar el ejemplo.

## Ejecución y despliegue previstos

Cuando exista implementación: instalar dependencias desde lockfile con npm ci, ejecutar desarrollo con npm run dev, comprobaciones con npm test y construir con npm run build. Serán scripts de paquete a crear más adelante; hoy esos comandos no existen en el repositorio. npm run preview servirá el build para revisión local. Usar localhost o HTTPS, no abrir index.html con file://.

La demo será un build estático con base /MetricScope/ en GitHub Pages. Se publicará mediante GitHub Actions en MS-12 tras las comprobaciones, sin activar ahora Pages ni crear workflows. Node.js solo se necesita para desarrollo/build; no para el cálculo en un servidor. Se fijará una versión LTS compatible con las dependencias elegidas al implementar.

## Verificación futura y riesgos abiertos

- MS-05: validar ejemplos CSV y errores; demostrar fidelidad de posiciones y ausencia de normalización.
- MS-06/MS-07: producir las referencias S01–S14, incluidas compensaciones y traslados.
- MS-08: probar referencias e invariantes; añadir límites operativos justo en el valor admitido y una unidad por encima.
- MS-09/MS-10: estados, teclado, invalidación y respuestas asíncronas obsoletas.
- MS-11: correspondencia exacta pantalla/exportación y huellas con LF/CRLF/BOM.
- MS-12: build limpio, demo, compatibilidad y tratamiento de datos comprobados.

Objetivo de soporte: Chrome, Edge y Firefox de escritorio en sus versiones estables disponibles al validar la versión. Registrar entonces versiones exactas y pruebas; no se afirma compatibilidad probada hoy. El diseño debe seguir legible a 320 px y permitir teclado. Safari/móviles no tienen soporte verificado comprometido en el MVP.

Los límites de tiempo/memoria y el coste de transportar el detalle desde el worker requieren medición futura. Si el máximo admitido no resulta viable, se corrige el diseño o se revisa explícitamente el límite antes de publicar, nunca se anuncia un benchmark inventado.

## Fuentes oficiales consultadas (2026-12-01)

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro): comprobación estática de tipos.
- [React: componentes](https://react.dev/learn/your-first-component).
- [Vite: despliegue estático](https://vite.dev/guide/static-deploy): build y GitHub Pages.
- [csv-parse: distribuciones](https://csv.js.org/parse/distributions/), [opciones](https://csv.js.org/parse/options/), [metadatos](https://csv.js.org/parse/info/) y [errores](https://csv.js.org/parse/errors/).
- [Papa Parse](https://www.papaparse.com/docs): alternativa considerada.
- [DuckDB-Wasm](https://duckdb.org/docs/clients/wasm/overview): SQL en navegador y restricciones de memoria.
- [Vitest](https://vitest.dev/guide/) y [Playwright](https://playwright.dev/docs/intro): herramientas elegidas para comprobaciones futuras.

Las fuentes verifican capacidades de herramientas; no prueban que MetricScope funcione ni garantizan que el adaptador cumpla el contrato.
