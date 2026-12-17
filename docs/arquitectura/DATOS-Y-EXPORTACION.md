# Datos, límites, huella y exportación

Diseño de MS-04. Exportación implementada en MS-11 el 2026-12-17.

## Procesamiento y persistencia

El archivo elegido se lee con las APIs del navegador y se procesa en memoria, en un worker local. No se envían su contenido, nombre, huella o configuración a un servidor. La demo y sus datos sintéticos se sirven como recursos estáticos del mismo origen. Las dependencias se empaquetan en el build, sin CDN en tiempo de ejecución, analítica, telemetría o servicios de IA.

La carga inicial de la página sí requiere red y el alojamiento puede registrar las peticiones HTTP normales. No se promete anonimato ni se confunde procesamiento local con ausencia de conexión. Una revisión de red en MS-12 debe confirmar que seleccionar y comparar un CSV no genera envíos de datos. El modo sin conexión y una PWA no forman parte del alcance.

No se guardan pedidos, resultados o configuración en localStorage, IndexedDB, cookies ni un backend. Al recargar se reinicia la sesión. Cambiar archivo descarta las referencias al anterior y termina el worker activo; no se promete borrado físico inmediato de la memoria gestionada por el navegador. Los archivos que el usuario descarga permanecen en la carpeta elegida por su navegador.

La demostración usa S02 como entrada y las definiciones explícitas de su configuración. La UI ejecutará el futuro motor sobre esos datos; no mostrará el esperado-resumen.json como si fuera un resultado calculado. Los resultados esperados quedan como referencias de verificación.

## Límites operativos adoptados

| Recurso | Máximo admitido o comportamiento | Al superar o alcanzar el límite |
|---|---|---|
| Tamaño de entrada | 5 MiB = 5 242 880 bytes, incluido BOM y terminadores. | Más bytes: OP-001 antes de leer el archivo. |
| Pedidos | 10 000 registros de datos, cabecera excluida. | Registro 10 001: OP-002; no comparar las primeras 10 000 filas. |
| Diagnósticos de contenido/configuración | Hasta 100 diagnósticos; detener al alcanzar 100. | Mostrar que la revisión quedó incompleta y puede haber más; comparación bloqueada. No es un nuevo error de datos. |
| Trabajo de procesamiento | 10 segundos por trabajo desde su envío al worker, excluido elegir archivo y descargar. | OP-003; terminar el worker, sin resultado parcial. No se promete terminar todo archivo válido en ese tiempo. |
| Filas visibles | 50 pedidos por página de detalle. | Navegación entre páginas; la exportación incluye todo el detalle, no solo la página o grupo visible. |

Los máximos de bytes y registros son inclusivos. El tiempo es un mecanismo de cancelación, no una garantía de rendimiento. No se añaden límites arbitrarios de categorías o longitudes de campo: quedan acotados por los bytes y registros del archivo.

La lista de errores se ordenará por fase, registro y columna de cabecera; configuración tras estructura y antes de evaluación temporal dependiente. Si una fase no permite continuar con seguridad, se informa el bloqueo sin inventar errores posteriores. Esta ordenación concreta el catálogo, no cambia el significado de sus códigos.

### Errores operativos

| Código | Mensaje al usuario | Localización / acción |
|---|---|---|
| OP-001 | El archivo supera el máximo de 5 MiB (5 242 880 bytes). | Archivo y tamaño observado; elegir otro archivo. |
| OP-002 | El archivo supera el máximo de 10 000 pedidos. No se ha calculado la comparación. | Registro 10 001 y línea inicial disponible. |
| OP-003 | El procesamiento ha superado 10 segundos y se ha cancelado. No hay un resultado válido. | Trabajo; permitir volver a intentar o cambiar archivo. |
| OP-004 | No se ha podido completar el procesamiento. No se ha calculado la comparación. | Fallo de lectura o worker; no exponer datos del archivo en logs remotos. |
| OP-005 | Este navegador o contexto no permite calcular la huella SHA-256 requerida. | No comparar ni exportar sin huella; usar HTTPS o localhost y un navegador compatible. |
| OP-006 | No se ha podido preparar la descarga. El resultado sigue disponible. | Exportación; permitir reintentar sin recalcular si el resultado sigue vigente. |

Los códigos operativos no sustituyen CSV/VAL/DATE/CFG. Una sintaxis rota sigue siendo CSV-003 y una fecha incorrecta DATE-001. En una comparación bloqueada no se habilita exportación de resultados. La UI muestra los errores; exportar diagnósticos es una función fuera del MVP.

### Comprobaciones que deberán implementarse

Aceptar exactamente 5 242 880 bytes si el contenido es válido y rechazar un byte más. Aceptar 10 000 registros válidos y rechazar el 10 001. Comprobar archivo pequeño y truncamiento de diagnósticos, cancelación por tiempo con reloj controlado, sustitución de worker y paginación sin pérdida de detalle. Estas comprobaciones complementan MS-03: no alteran las expectativas de sus casos, que quedan por debajo de los límites.

## Identidad y huella

Algoritmo: SHA-256 de todos los bytes originales, calculado con Web Crypto. Representación: 64 caracteres hexadecimales en minúsculas. Se obtiene antes de decodificar, quitar BOM, interpretar CSV o normalizar terminadores. Un archivo con LF y su copia CRLF tienen huellas distintas aunque produzcan las mismas aportaciones.

El nombre y tamaño ayudan a reconocer un archivo, pero no son su identidad. La huella no prueba autoría, completitud o corrección comercial. No se calcula una firma digital. El build debe usar HTTPS o localhost para las APIs requeridas; si no están disponibles se informa OP-005.

## Versiones

| Identificador | Valor inicial decidido | Qué versiona |
|---|---|---|
| input_contract_version | 0.1 | Contrato CSV vigente. |
| configuration_schema_version | 1.0.0 | Estructura de configuración del producto definida aquí. |
| export_schema_version | 1.0.0 | Estructura de los archivos exportados. |
| engine_version | 0.1.0 | Reglas de cálculo del motor. |
| engine_commit | SHA Git completo incorporado al build | Revisión exacta del código que produjo el resultado. |

La configuración y exportación no comparten versión con reference_format_version 0.1 de las referencias de MS-03. No se modificarán aquellas expectativas para fingir que son exportaciones actuales. MS-11 antepone los seis campos del original a las columnas de esperado-por-pedido.csv posteriores a order_id. Del resumen se omite status porque solo se exportan resultados aceptados. La configuración excluye scenario, variant y reference_format_version.

Un cambio incompatible de estructura incrementa versión mayor; una ampliación compatible, menor; una corrección sin cambio de estructura, parche. Un cambio de reglas actualiza versión de motor y revisa especificación, escenarios y documentación. En desarrollo, sin Git o con cambios locales, engine.commit vale null y la interfaz advierte de la falta de una revisión verificable. Un build de desarrollo sin revisión identificable no debe presentarse como una entrega reproducible.

## Formatos de descarga

Dos acciones sobre el mismo resultado vigente: descargar detalle CSV y descargar comparación JSON. No se añade ZIP, importación de sesiones o enlaces compartidos. El JSON incluye configuración completa y resumen; el CSV contiene el detalle de todas las filas válidas de entrada, incluidas las excluidas en ambas.

### Detalle CSV: metricscope-detail.csv

UTF-8 sin BOM, coma, terminadores LF, última línea terminada; comillas dobles y escape según el contrato. Identificadores y valores originales preservados, sin recortes ni conversiones. El formato CSV conserva contenido textual, no impone tipos a una hoja de cálculo al abrirlo.

Columnas exactas en este orden:

| Posiciones | Columnas |
|---|---|
| 1–6 | order_id, purchased_on, fulfilled_on, fully_returned_on, purchase_channel, fulfillment_store_id |
| 7–10 | date_ok_A, return_ok_A, contribution_A, category_A |
| 11–14 | date_ok_B, return_ok_B, contribution_B, category_B |
| 15–18 | delta, population, reason_group, transfer |

Los indicadores se serializan 0/1 y delta como −1, 0 o 1 usando signo menos ASCII cuando proceda. Los códigos de población son both, only_A, only_B, neither. Motivos: date, return, date_and_return, none. transfer=1 solo para incluidos en ambos con categoría distinta. Orden de filas igual al de entrada. Las categorías exactas coinciden con la UI.

### Comparación JSON: metricscope-comparison.json

UTF-8 sin BOM, objeto JSON con estas claves obligatorias; las fechas se mantienen como cadenas YYYY-MM-DD. No se incluyen filas del archivo original.

| Clave | Contenido |
|---|---|
| export_schema_version | Cadena 1.0.0. |
| configuration_schema_version | Cadena 1.0.0. |
| input_contract_version | Cadena 0.1. |
| engine | Objeto version y commit con valores reales del build. |
| source | Objeto name (texto), size_bytes (entero), sha256 (hex minúscula). |
| configuration | Objeto cutoff, period {start,end}, definitions {A,B}. |
| summary | Resultado agregado definido debajo. |
| detail | Objeto filename = metricscope-detail.csv, row_count y sha256 del CSV exportado. Permite vincular ambas descargas. |

Cada definición tiene name, date_field, returns y attribution, con los mismos valores explícitos de MS-03. No hay defaults omitidos en una exportación. La configuración no incluye estado visual como página o grupo seleccionado.

summary contiene total_A, total_B, delta, entries, exits, discrepant_orders y transfers, todos enteros; populations con both/only_A/only_B/neither; reason_groups con population/reason/count/delta; categories con category/total_A/total_B/delta; transfer_matrix con from/to/count. Los nombres y significados coinciden con las referencias de MS-03. Los arrays vacíos se conservan; no se sustituyen por null. Categorías: unión de las del detalle, incluidas las de cero en ambos. Los motivos y matrices se ordenan de manera determinista, por población/motivo y origen/destino respectivamente.

La serialización JSON usa sangría de dos espacios, terminadores LF y un salto final; las claves se emiten en el orden de las tablas anteriores, A antes de B y las poblaciones en orden both/only_A/only_B/neither. Las claves de cada definición siguen name/date_field/returns/attribution. Los textos se conservan en Unicode sin normalización. Las categorías y matrices se ordenan lexicográficamente por puntos de código Unicode, sin ordenación dependiente del idioma del navegador.

No se añaden marcas de tiempo variables al contenido: mismos bytes, configuración y motor producen el mismo contenido exportado. El nombre del archivo fuente queda explícito; renombrarlo cambia ese metadato, no su huella ni los cálculos.

La huella del detalle se calcula después de serializar su CSV; no es la huella del CSV original. Cambiar de archivo o reglas invalida los dos documentos preparados. Una descarga fallida no altera el cálculo vigente.

## Reproducir sin ampliar el alcance

1. Conservar archivo original, CSV de detalle y JSON de comparación.
2. Abrir la versión del código indicada por engine.commit, con sus dependencias fijadas.
3. Cargar el original y verificar su SHA-256.
4. Introducir el corte, periodo y reglas que contiene el JSON; no se necesita importar el JSON en la UI.
5. Comparar y contrastar detalle/resumen. La misma serialización debe producir la misma huella del detalle.

No se promete ejecutar versiones antiguas desde la demo pública actual; el [README](../../README.md#repetir-una-comparación-exportada) explica cómo obtenerlas desde Git. El export no contiene el archivo fuente y no permite reconstruirlo.

## Fuentes de las APIs

Consultadas el 2026-12-01: [SHA-256 con SubtleCrypto.digest](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest), [TextDecoder con errores fatales](https://developer.mozilla.org/en-US/docs/Web/API/TextDecoder/fatal) y [Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers). Son capacidades de plataforma; el comportamiento de MetricScope deberá comprobarse cuando se implemente.
