# Datos sintéticos y resultados esperados S01–S14

Fecha de revisión: **2026-12-01**. Entrega documental de [MS-03](../../tasks/MS-03.md). Referencias: [MVP 0.3](../../MVP.md), [contrato CSV 0.1](../CONTRATO-CSV.md) y [catálogo de errores](../ERRORES.md).

Todos los identificadores, fechas, canales y tiendas son inventados para estos ejemplos. No se han importado datos de clientes, comercios o personas. Los CSV de esta carpeta y sus expectativas son material de referencia para el futuro motor; todavía no hay una aplicación ni pruebas del producto ejecutadas.

## Organización y alcance

Hay **14 escenarios, desarrollados en 19 casos independientes: 14 aceptados y 5 rechazados**. No se mezclan los CSV entre escenarios. Los identificadores son únicos dentro de cada archivo aceptado; la repetición de S08 es deliberada.

Cada caso aceptado contiene:

- `pedidos.csv`: entrada de seis columnas según el contrato.
- `configuracion.json`: corte, periodo y reglas completas A/B.
- `esperado-por-pedido.csv`: anotación de cada operación, incluidas las excluidas en ambas.
- `esperado-resumen.json`: sumas, poblaciones, grupos excluyentes, categorías y traslados.
- `README.md`: explicación aritmética que permite revisar el resultado a mano.

Cada caso rechazado contiene entrada, configuración, explicación y `esperado-errores.json`. No contiene un detalle de aportaciones ni totales: comparar esos archivos debe bloquearse. `comparison: null` significa que no hay resultado válido, no que los totales sean cero.

El [índice JSON](indice.json) permite localizar todos los casos y sus resultados principales. Su formato de referencia **no es el formato final de configuración o exportación de la aplicación**. No tiene versión del motor porque todavía no existe; esa decisión pertenece a MS-04/MS-11. No se añaden columnas de diagnóstico a los archivos de entrada.

## Configuración explícita

Salvo las variaciones indicadas en cada caso: corte 2026-12-10, periodo 2026-11-01 a 2026-11-30, ambas definiciones por compra, incluyendo devoluciones y atribuyendo al canal. Todos los JSON repiten esos valores de manera explícita: no hay que deducirlos de este párrafo.

`date_field`: purchased_on o fulfilled_on. `returns`: include o exclude. `attribution`: purchase_channel o fulfillment_store_id. Las claves A/B identifican la definición, aunque sus nombres coincidan. El periodo y el corte son comunes.

## Diccionario del resultado por pedido

| Campo | Significado |
|---|---|
| `order_id` | Mismo texto que en la entrada; ceros y mayúsculas preservados. |
| `date_ok_A`, `date_ok_B` | 1 si la fecha elegida existe y está en el periodo; 0 en otro caso. |
| `return_ok_A`, `return_ok_B` | 1 si la política incluye devoluciones o el pedido no consta completamente devuelto; 0 en otro caso. |
| `contribution_A`, `contribution_B` | Aportación 0/1 previamente anotada para cada definición. |
| `category_A`, `category_B` | Categoría según la atribución; se conserva aunque la aportación sea cero. |
| `delta` | B menos A. |
| `population` | both (en ambos), only_A (salida), only_B (entrada) o neither (en ninguno). |
| `reason_group` | date, return, date_and_return; none cuando las aportaciones coinciden. |
| `transfer` | 1 solo si aporta 1 en ambas y las categorías difieren; 0 en otro caso. |

Un pedido con dos condiciones discrepantes ocupa un único grupo combinado. En S13 ambas condiciones difieren, pero A=B=0: el grupo es none. Los traslados son independientes de los grupos de entradas y salidas.

En el resumen, `categories` contiene la unión de las categorías del detalle, incluidas las que tengan cero en ambas. Cada lado suma solo sus aportaciones. `transfer_matrix` contiene únicamente los traslados entre categorías distintas de los pedidos incluidos en ambas. Los movimientos de población no aparecen como traslados.

## Índice de casos

| Escenario / variante | Registros de entrada | Estado | A | B | Delta / error |
|---|---|---|---|---|---|
| [S01 / base](S01/base/README.md) | 3 | Aceptado | 3 | 3 | 0 |
| [S02 / base](S02/base/README.md) | 120 | Aceptado | 120 | 103 | -17 |
| [S03 / base](S03/base/README.md) | 1 | Aceptado | 0 | 1 | 1 |
| [S04 / base](S04/base/README.md) | 1 | Aceptado | 1 | 0 | -1 |
| [S05 / base](S05/base/README.md) | 2 | Aceptado | 1 | 1 | 0 |
| [S06 / base](S06/base/README.md) | 1 | Aceptado | 1 | 1 | 0 |
| [S07 / base](S07/base/README.md) | 1 | Aceptado | 1 | 0 | -1 |
| [S08 / duplicado](S08/duplicado/README.md) | 2 | Bloqueado | — | — | VAL-003 |
| [S08 / entrega-anterior](S08/entrega-anterior/README.md) | 1 | Bloqueado | — | — | DATE-003 |
| [S08 / evento-posterior](S08/evento-posterior/README.md) | 1 | Bloqueado | — | — | DATE-002 |
| [S08 / fecha-invalida](S08/fecha-invalida/README.md) | 1 | Bloqueado | — | — | DATE-001 |
| [S09 / base](S09/base/README.md) | 1 | Aceptado | 1 | 1 | 0 |
| [S10 / base](S10/base/README.md) | 2 | Aceptado | 0 | 0 | 0 |
| [S11 / base](S11/base/README.md) | 3 | Aceptado | 2 | 2 | 0 |
| [S12 / base](S12/base/README.md) | 1 | Aceptado | 1 | 0 | -1 |
| [S12 / posterior-al-corte](S12/posterior-al-corte/README.md) | 1 | Bloqueado | — | — | DATE-002 |
| [S13 / base](S13/base/README.md) | 1 | Aceptado | 0 | 0 | 0 |
| [S14 / base](S14/base/README.md) | 1 | Aceptado | 1 | 1 | 0 |
| [S14 / nombres-iguales](S14/nombres-iguales/README.md) | 1 | Aceptado | 1 | 1 | 0 |

## Cómo se fijaron los resultados

Las operaciones se diseñaron por casos de negocio y se anotaron explícitamente sus condiciones y aportaciones. Para S02 se expandieron tres bloques homogéneos ya definidos: 103 coincidencias, 12 devoluciones y 5 pendientes. No se ha implementado una función que reciba fechas y políticas y devuelva una métrica para producir estas expectativas.

La preparación de los archivos se asistió con herramientas de escritura y comprobación estructural. Las sumas del resumen se obtienen de las aportaciones ya anotadas y se contrastan con los totales fijados en el diseño. Eso ayuda a detectar errores de transcripción, pero no sustituye la revisión razonada de cada caso ni demuestra que exista un motor correcto.

### Auditoría de S02

| Identificadores | Cantidad | Condiciones A (fecha, devolución) | Condiciones B (fecha, devolución) | Aportación A/B | Efecto |
|---|---|---|---|---|---|
| S02-001 a S02-103 | 103 | 1, 1 | 1, 1 | 1 / 1 | Coincidencias. |
| S02-104 a S02-115 | 12 | 1, 1 | 1, 0 | 1 / 0 | Salidas por devolución. |
| S02-116 a S02-120 | 5 | 1, 1 | 0, 1 | 1 / 0 | Salidas por fecha ausente. |

Los rangos no se solapan y cubren 120 identificadores. A = 103 + 12 + 5 = 120. B = 103. Entradas = 0; salidas = 17; delta = −17. Todos pertenecen a Canal: online en ambas configuraciones: la atribución no introduce otro efecto en este ejemplo.

### Comprobaciones razonadas de los casos pequeños

- S01: tres compras en el periodo; incluir devoluciones y usar compra conserva devuelta y pendiente: 3/3.
- S03: compra fuera y entrega dentro: 0/1, una entrada.
- S04: un pedido falla fecha y devolución en B: 1/0, una salida combinada, no dos.
- S05: +1 y −1 se compensan: 1/1, pero dos pedidos discrepan.
- S06: 1/1; Canal: online tiene delta −1 y Tienda: A tiene +1; un traslado.
- S07: devolución posterior a noviembre pero anterior al corte: 1/0.
- S08: cuatro archivos inválidos independientes; ninguno produce una comparación parcial.
- S09: la tienda ausente no elimina la aportación: 1/1 en Sin tienda de recogida.
- S10: dos registros fuera del periodo: 0/0, ambos en neither.
- S11: 31 de octubre fuera, 1 y 30 de noviembre dentro: 2/2.
- S12: devolución exactamente al corte aceptada, 1/0; al día siguiente, archivo bloqueado.
- S13: A falla fecha y B devolución: 0/0 sin grupo de discrepancia.
- S14: un día de periodo y misma lógica: 1/1 con nombres distintos y también iguales.

## Verificación realizada y uso posterior

Se revisaron cabeceras, identidades, enlaces y formato de los archivos. Para los casos aceptados se contrastaron sumas del detalle con resumen, grupos excluyentes, poblaciones, categorías y matriz de traslados. Los diagnósticos de los rechazados se contrastaron con el catálogo, con registro y línea explícitos. Los CSV conservan sus bytes mediante `.gitattributes`.

MS-05/MS-08 deberán ejecutar la futura validación y reconciliación contra estas referencias, incluyendo errores. No deben regenerar automáticamente las expectativas a partir del mismo motor que se está comprobando. Un cambio de política requiere revisar primero la especificación, el razonamiento y los resultados afectados.

MS-04 sigue pendiente. No se ha programado una aplicación, un validador o una suite de pruebas, ni se ha publicado nada en LinkedIn.

El detalle de las comprobaciones y sus límites está en [VERIFICACION.md](VERIFICACION.md).
