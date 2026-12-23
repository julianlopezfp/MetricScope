# Contrato CSV de pedidos

Versión del contrato: 0.1. Revisión: 2026-11-30. Referencia funcional: [MVP vigente](../MVP.md). Aplicado por el [validador de v0.1.0](../../src/validate-orders.ts).

## Contexto de entrada

Una fila representa un pedido completo, no una línea de producto o un evento. Todas las filas pertenecen a la misma instantánea. El usuario declara fuera del CSV la fecha de corte y el periodo; no se añaden columnas para estos parámetros.

El archivo debe contener el universo relevante para ambas definiciones, incluidas compras anteriores entregadas dentro del periodo. No se prefiltra por compra. Cancelaciones, pedidos divididos, entregas o devoluciones parciales quedan fuera del universo admitido. Preparar ese universo es responsabilidad de quien aporta los datos.

## Diccionario

| Campo exacto | Tipo | Contenido obligatorio | Significado y restricciones |
|---|---|---|---|
| `order_id` | Texto | Sí | Identidad única exacta; conserva ceros iniciales y mayúsculas. |
| `purchased_on` | Fecha | Sí | Compra; no posterior al corte. |
| `fulfilled_on` | Fecha | No | Entrega/recogida completa; vacío significa pendiente al corte. No anterior a compra. |
| `fully_returned_on` | Fecha | No | Devolución completa; vacío significa que no consta al corte. Requiere entrega y no puede precederla. |
| `purchase_channel` | Texto | Sí | Categoría libre y no vacía, sin enumeración cerrada. `online` y `Online` son categorías distintas. |
| `fulfillment_store_id` | Texto | No | Tienda de recogida o tienda asignada antes de recoger; vacío se muestra como Sin tienda de recogida. No acredita entrega. |

Las seis cabeceras siempre son obligatorias aunque el contenido de algunas columnas sea opcional. Se admiten en cualquier orden, exactamente una vez, con ortografía y mayúsculas exactas. No se admiten columnas adicionales, cabeceras vacías ni espacios alrededor de ellas.

## Serialización

- Codificación UTF-8 estricta. Se admite un único BOM al comienzo; no forma parte de la primera cabecera. Una secuencia UTF-8 inválida bloquea la lectura.
- Separador coma, sin detección automática de punto y coma o tabulador.
- Cabecera en el primer registro, sin líneas previas, comentarios ni metadatos.
- Registros terminados con LF o CRLF; el último salto de línea es opcional. Una terminación final no crea un registro vacío adicional.
- Cada registro de datos tiene exactamente seis campos, una vez que la cabecera es válida. Una línea vacía entre registros se rechaza; no se omite silenciosamente.
- Un campo puede ir entre comillas dobles. Si contiene coma, comillas o salto de línea, debe ir entre comillas. Las comillas internas se duplican. No se admiten comillas sin cerrar, comillas sueltas en campos sin entrecomillar ni caracteres entre una comilla de cierre y el delimitador.
- Se admiten saltos de línea internos en campos de texto entrecomillados; cuentan como parte del valor y no como otro registro. No se convierten en espacios. Esto no hace válido un salto dentro de una fecha.
- Los ejemplos de esta carpeta usan LF salvo que se indique lo contrario.

## Ausencias y preservación de valores

Un campo de longitud cero después de interpretar el CSV representa ausencia: tanto dos delimitadores consecutivos como `""`. En campos obligatorios produce error. En campos opcionales aplica el significado del diccionario.

`null`, `NULL` y `N/A` son textos literales, nunca ausencia. En fechas no vacías son errores de fecha. En identificadores o canales son texto válido y pueden generar categorías con ese nombre; quien exporta debe dejar el campo realmente vacío si pretendía ausencia.

No se recortan espacios al principio o final de ningún valor no vacío, incluidos tabuladores y otros espacios Unicode: se rechaza el campo. Los espacios interiores y los caracteres Unicode se conservan. No se deduplican registros ni se convierten identificadores a números; no se cambian mayúsculas, no se normaliza Unicode ni se completan fechas o tiendas. `001` y `1`, o `A` y `a`, son identidades distintas.

## Fechas y parámetros

Formato exacto `YYYY-MM-DD` con dígitos ASCII y fecha gregoriana existente, años 0001–9999. No se admiten timestamps, zonas horarias en el campo ni formatos locales. Son fechas de negocio en Europe/Madrid; no hay conversión horaria.

Se exige `inicio <= fin <= corte`. Un periodo de un día es válido. Los extremos del periodo y el corte son inclusivos. Compra, entrega y devolución pueden coincidir en un día. Toda fecha de evento informada debe ser menor o igual al corte. Un evento futuro respecto al corte se rechaza: no se descarta para reconstruir una instantánea histórica.

Con fechas válidas: `compra <= entrega <= devolución` cuando las fechas opcionales existen. Una devolución exige entrega. Una tienda informada sin entrega es válida.

## Resultado de la validación

Cualquier error del [catálogo](ERRORES.md) bloquea la comparación completa. No se calcula con las filas restantes ni se muestra un resultado parcial como correcto. La aceptación del CSV no valida su completitud, el corte declarado ni la fidelidad comercial de sus valores.

Los [límites y la política técnica de MS-04](../arquitectura/DATOS-Y-EXPORTACION.md) establecen 5 MiB, 10 000 pedidos, procesamiento en memoria y mensajes operativos. El validador acepta ambos máximos y rechaza los archivos que los superan. El contrato de entrada permanece en versión 0.1.

## Criterios de aceptación del contrato

- [x] Los seis campos tienen tipo, obligatoriedad y semántica definida.
- [x] Cabeceras, codificación, comillas, separadores y registros vacíos están definidos.
- [x] Ausencias, identidad y ausencia de normalización silenciosa están documentadas.
- [x] Fechas, corte y coherencia entre eventos tienen reglas explícitas.
- [x] Cada error tiene mensaje, localización y comportamiento de bloqueo.
- [x] Los ejemplos válidos e inválidos tienen resultado esperado localizable.
- [x] Los límites de verificación del archivo están explícitos.

Estas casillas acreditan documentación revisada. Las [pruebas del validador](../../test/validate-orders.test.mjs) verifican el contrato. Los ejemplos de formato no sustituyen el dataset de reconciliación de MS-03.

## Evidencia

- [Catálogo de errores](ERRORES.md).
- [Ejemplos y resultados esperados](ejemplos/README.md).
- [MS-02](../tasks/MS-02.md).
