# Especificación del MVP

Versión de la especificación: 0.4. Fecha de revisión: 2026-12-01.

Estado: alcance de producto definido para planificación; implementación no iniciada. Las decisiones técnicas de MS-04 están en [arquitectura](arquitectura/README.md); su implementación está pendiente.

## 1. Objetivo y usuario

Permitir que una persona que trabaja con datos explique por qué dos definiciones de un recuento de pedidos producen resultados diferentes sobre la misma instantánea. El sistema expone reglas y evidencia; no decide cuál política de negocio es correcta.

### Problema y resultado observable

El usuario dispone del detalle de pedidos y dos políticas que hoy contrasta manualmente. Tiene éxito cuando puede justificar la diferencia neta y sus movimientos compensados mediante identificadores concretos, y repetir el resultado con el mismo archivo, reglas y versión del motor. El MVP no descubre políticas a partir de dos totales agregados.

### Glosario

| Término | Significado en el MVP |
|---|---|
| Instantánea | Archivo con el estado conocido al cierre de una fecha de corte declarada. |
| Periodo | Intervalo inclusivo que se aplica a la fecha elegida por cada definición. |
| Corte | Última fecha de eventos admitida; no es una fecha de extracción verificada por el sistema. |
| Definición | Fecha de inclusión, política de devolución y atribución; su nombre no cambia el cálculo. |
| Aportación | Valor 0 o 1 de un pedido bajo una definición. |
| Entrada / salida | Pedido solo en B / solo en A; la dirección siempre es de A hacia B. |
| Traslado | Cambio de categoría de un pedido incluido en ambas definiciones. |
| Motivo | Condición cuyo cumplimiento difiere entre A y B; no una causa comercial inferida. |

### Flujo principal

1. Cargar CSV o abrir una demostración sintética.
2. Declarar fecha de corte y revisar validaciones.
3. Seleccionar periodo y configurar A y B.
4. Consultar totales, entradas, salidas y grupos de discrepancia.
5. Explorar categorías y pedidos.
6. Exportar detalle y configuración para repetir la comparación.

## 2. Unidad y alcance

Una fila representa un pedido completo con identidad única. Cada definición aporta 0 o 1 por pedido. No se calculan euros, unidades o movimientos contables. La interfaz utiliza «pedidos» en lugar de «ventas».

Incluye fechas de compra y entrega/recogida, devoluciones completas y atribución por canal o tienda de recogida.

Excluye devoluciones parciales, cancelaciones como regla propia, importes, ratios, divisas, calendarios fiscales, imputación de devoluciones a otra tienda, repartos porcentuales, SQL libre, IA, conectores, autenticación, colaboración y almacenamiento histórico.

### Universo admitido y preparación previa

El CSV debe representar pedidos con una única fecha de compra y una única entrega completa. Una compra puede estar pendiente. Las entregas parciales, los pedidos divididos y las devoluciones parciales requieren preparación fuera de MetricScope y quedan fuera de la demostración del MVP. No se agregan automáticamente líneas o eventos.

Los pedidos cancelados deben quedar fuera del archivo preparado: el esquema no permite identificarlos y la aplicación no puede detectarlos. No se debe representar una cancelación como entrega pendiente para obtener una supuesta métrica contable.

Un identificador de tienda puede estar informado antes de la recogida como tienda asignada. No acredita que se haya completado la entrega: solo lo hace `fulfilled_on`. El campo vacío conserva el significado de ausencia de tienda aplicable o informada.

## 3. Contrato de datos

Contrato detallado: [Contrato CSV](datos/CONTRATO-CSV.md), [catálogo de errores](datos/ERRORES.md) y [ejemplos con resultados esperados](datos/ejemplos/README.md). Estos documentos detallan esta sección; no constituyen una implementación.

Un CSV representa el estado conocido de los pedidos en una fecha de corte declarada por quien lo carga. La fecha de corte se registra fuera del archivo y se aplica a A y B.

| Campo | Obligatorio | Regla |
|---|---|---|
| `order_id` | Sí | Texto único y no vacío. |
| `purchased_on` | Sí | Fecha de compra. |
| `fulfilled_on` | No | Fecha de entrega o recogida completada; vacío significa pendiente al corte. |
| `fully_returned_on` | No | Fecha de devolución completa; vacío significa que no consta al corte. |
| `purchase_channel` | Sí | Canal de origen no vacío. |
| `fulfillment_store_id` | No | Identificador de tienda de recogida cuando corresponde. |

### Formato cerrado para el MVP

- CSV UTF-8, con BOM opcional, separador coma y primera fila de cabeceras.
- Las seis columnas deben existir; el orden puede variar. Se rechazan cabeceras repetidas y columnas adicionales para evitar ignorar información silenciosamente.
- Comillas dobles para campos que contengan comas, comillas o saltos de línea; comillas internas duplicadas.
- Fechas `YYYY-MM-DD`, sin hora, como fechas de negocio en Europe/Madrid.
- Solo un campo vacío representa ausencia. Los textos `null`, `NULL` o `N/A` no son marcadores de ausencia.
- Se rechazan espacios al principio o final de identificadores, canales y fechas; no se normalizan silenciosamente.
- Los identificadores conservan ceros iniciales y distinguen mayúsculas de minúsculas.
- Se admiten LF y CRLF, con terminación final opcional. Los registros vacíos intermedios se rechazan. Las reglas completas de comillas, cabeceras e identidad están en el contrato detallado.
- Un archivo sin pedidos se rechaza con un error de archivo vacío. Un archivo válido puede producir cero pedidos dentro del periodo.

### Validaciones bloqueantes

- Columnas incorrectas, filas mal formadas o campos obligatorios vacíos.
- Identificadores duplicados: no se deduplican automáticamente.
- Fechas inexistentes o con formato distinto.
- Fechas de eventos posteriores al corte.
- Entrega anterior a compra.
- Devolución sin entrega, o anterior a entrega.
- Periodo invertido o fecha final posterior al corte.

Los errores deben identificar campo y registro cuando proceda. El identificador ausente no impide señalar el número de registro. No se presentan resultados parciales como una comparación válida.

### Completitud y límites

El archivo debe incluir todos los pedidos relevantes para las dos definiciones. Para comparar noviembre por compra y entrega hacen falta también compras anteriores entregadas en noviembre. La aplicación no puede verificar esa completitud ni la veracidad del corte declarado.

No filtra primero por fecha de compra. Evalúa ambas definiciones sobre todas las filas válidas del archivo.

## 4. Configuración de las definiciones

| Propiedad | Valores |
|---|---|
| Nombre | Texto no vacío; A y B por defecto. |
| Fecha de inclusión | `purchased_on` / `fulfilled_on`. |
| Devoluciones completas | Incluir / excluir las conocidas al corte. |
| Atribución | Canal de compra / tienda de recogida. |

El periodo y el corte son comunes y deben ser fechas válidas en el mismo formato que los eventos. Los extremos del periodo son inclusivos. Se permite un periodo de un solo día. Compra, entrega y devolución pueden coincidir en una fecha; no se infiere su orden dentro del día. Un evento en la propia fecha de corte está admitido.

Al abrir una comparación, ambas definiciones parten de compra, incluir devoluciones y canal de compra; solo difieren sus nombres A/B. No se elige un periodo o corte sin intervención del usuario. La demostración puede precargarlos mostrando explícitamente los valores. Se admiten nombres iguales y siempre se conserva el identificador A/B para distinguir las definiciones.

Un pedido pendiente no cumple una definición basada en entrega. No se añade otra opción independiente de pendientes.

Excluir devoluciones significa excluir cualquier devolución completa conocida al corte, aunque suceda después del periodo. El MVP no ofrece la alternativa «devoluciones ocurridas dentro del periodo».

Las categorías tienen espacios separados: `Canal: online`, `Tienda: A` y `Sin tienda de recogida`. Un pedido sin tienda conserva su aportación en esa categoría explícita. No se infiere una tienda a partir del canal ni se utiliza una tienda de devolución.

## 5. Evaluación y reconciliación

Para cada pedido y definición se conservan:

- Cumplimiento de la condición de fecha: existe y pertenece al periodo.
- Cumplimiento de la política de devolución: verdadero si incluye devoluciones o no consta devolución completa.
- Aportación: 1 si cumple ambas condiciones; 0 en otro caso.
- Categoría según la atribución elegida.

Por pedido: `delta = aportación B − aportación A`.

### Poblaciones

| Grupo | A | B | Delta |
|---|---|---|---|
| En ambos | 1 | 1 | 0 |
| Solo A / salida | 1 | 0 | −1 |
| Solo B / entrada | 0 | 1 | +1 |
| En ninguno | 0 | 0 | 0 |

### Motivos sin doble conteo

Solo para pedidos con aportaciones distintas se comparan las condiciones de A y B:

- Fecha: sus condiciones de fecha difieren.
- Devolución: sus condiciones de devolución difieren.
- Fecha y devolución: difieren ambas condiciones.

Se agrupa por dirección (entrada/salida) y combinación exacta de condiciones discrepantes. Cada pedido discrepante aparece una vez. Las evaluaciones completas de A y B siguen disponibles en el detalle.

Estas etiquetas describen condiciones discrepantes, no una atribución causal única. Los pedidos excluidos en ambos no aportan diferencia aunque incumplan condiciones distintas; permanecen consultables en el detalle general.

No se usa una cascada por regla con orden oculto ni se implementa Shapley.

### Atribución por categoría

Se calcula por categoría la aportación A, la aportación B y su diferencia. Cambiar atribución no altera el total global.

Los pedidos incluidos en ambos con categorías distintas forman traslados origen–destino. Las entradas y salidas de población se presentan separadas. La suma de todas las categorías coincide con el total de su definición.

### Invariantes

- `sum(delta por pedido) = total B − total A`.
- `entradas − salidas = total B − total A`.
- Los grupos excluyentes suman entradas y salidas sin duplicados.
- Cada definición suma sus categorías hasta su total global.
- Intercambiar A y B invierte deltas y traslados.
- Reordenar filas no altera los resultados.
- Cambiar solo la atribución conserva las aportaciones globales.

## 6. Presentación y exportación

La pantalla muestra archivo, corte, periodo, reglas, totales, entradas, salidas, diferencia neta, grupos de motivos y comparación por categoría. Permite consultar el detalle por pedido y sus evaluaciones.

Debe distinguir errores, cero pedidos en el periodo y ausencia de diferencias. Una diferencia neta cero no oculta movimientos compensados.

Exportación prevista: detalle CSV y configuración JSON con versión del esquema, versión del motor, corte, periodo, definiciones y huella del contenido del archivo. La huella identifica bytes, no equivalencia semántica. El archivo original es necesario para reproducir el resultado; no se reconstruye a partir de la huella. La versión del motor se incorporará cuando exista una implementación.

El diseño de MS-04 establece procesamiento en memoria en el navegador, sin persistencia entre sesiones. La [política de datos, límites y exportación](arquitectura/DATOS-Y-EXPORTACION.md) fija las descargas, versiones y SHA-256; su comportamiento aún debe implementarse y verificarse.

## 7. Escenarios de aceptación

Los [datos sintéticos y resultados esperados S01–S14](datos/escenarios/README.md) se prepararon en MS-03 (2026-12-01). Incluyen variantes inválidas sin totales y una revisión razonada independiente de un motor. Sus reglas de cálculo siguen vigentes; la revisión 0.4 añade decisiones técnicas, sin cambiar estas expectativas.

Periodo de referencia: 2026-11-01 a 2026-11-30. Corte de referencia: 2026-12-10. Cada escenario usa un conjunto independiente salvo que se indique lo contrario. Salvo cambios expresos en la fila, A y B utilizan fecha de compra, incluyen devoluciones y atribuyen al canal. Todos los campos obligatorios están informados con identificadores únicos y valores válidos. Estos resultados son referencias documentales; todavía no son resultados ejecutados contra software.

| ID | Caso | Resultado esperado |
|---|---|---|
| S01 | Definiciones idénticas. | Iguales aportaciones y categorías; sin entradas, salidas o traslados. |
| S02 | 103 comprados y entregados en noviembre sin devolución; 12 comprados y entregados en noviembre devueltos antes del corte; 5 comprados en noviembre pendientes al corte. A: compra e incluir. B: entrega y excluir. | A=120, B=103; 12 salidas solo por devolución y 5 solo por fecha. Sin entradas. |
| S03 | Compra 2026-10-30, entrega 2026-11-02, sin devolución. A por compra, B por entrega; ambas incluyen devoluciones. | A=0, B=1; entrada por fecha. |
| S04 | Compra 2026-11-28, entrega 2026-12-02, devolución 2026-12-05. A por compra e incluir; B por entrega y excluir. | A=1, B=0; una salida en fecha y devolución, nunca dos. |
| S05 | Una compra de octubre entregada en noviembre y una compra de noviembre entregada en diciembre; sin devoluciones. A por compra, B por entrega. | A=1, B=1; una entrada y una salida; delta neto cero. |
| S06 | Compra online y recogida en tienda A, ambas fechas en noviembre. Solo cambia canal frente a tienda. | Total 1 en ambas; traslado Canal: online → Tienda: A. |
| S07 | Compra y entrega en noviembre; devolución 2026-12-05. A incluye devoluciones, B excluye. | Con corte 2026-12-10: A=1, B=0; salida por devolución posterior al periodo. |
| S08 | Duplicado, fecha inválida, entrega anterior a compra o evento posterior al corte. | Comparación bloqueada; error localizable en cada variante. |
| S09 | Pedido incluido sin tienda de recogida. | Atribución por tienda bajo Sin tienda de recogida; conserva aportación 1. |
| S10 | Datos válidos sin pedidos que cumplan las definiciones en el periodo. | Totales cero y estado comprensible; no se confunde con archivo inválido. |

### Casos complementarios de frontera

Estos casos forman parte de la verificación futura de MS-03 y MS-08, además de S01–S10.

| ID | Caso | Resultado esperado |
|---|---|---|
| S11 | Tres pedidos sin devolución comprados el 2026-10-31, 2026-11-01 y 2026-11-30; definiciones por defecto. | A=B=2; se incluyen ambos extremos, no el día anterior. |
| S12 | Compra y entrega el 2026-11-30; devolución el corte 2026-12-10. A incluye, B excluye. | Archivo válido; A=1, B=0, salida por devolución. Una devolución 2026-12-11 se rechaza, no se ignora. |
| S13 | Compra 2026-10-30, entrega 2026-11-02, devolución 2026-11-03. A compra/incluir; B entrega/excluir. | A=B=0, en ninguno; difieren ambas condiciones, pero no se registra entrada, salida ni grupo de discrepancia. |
| S14 | Compra y entrega el 2026-11-01. Periodo de un día 2026-11-01; solo cambian los nombres de A/B. | A=B=1; el periodo de un día y los nombres iguales son válidos y no cambian aportaciones. |

## 8. Definición de MVP terminado

Todos los escenarios y las invariantes están verificados; el flujo completo permite cargar, comparar, explorar y exportar; otra persona reproduce la demo siguiendo el README. La versión tiene documentación, licencia elegida y limitaciones visibles.

## 9. Hipótesis y decisiones pendientes

La utilidad comercial y la diferenciación no están validadas. Se contrastarán posteriormente con posibles usuarios. No se afirmará que las capacidades son únicas.

MS-04 ha documentado arquitectura, tecnologías, límites, identidad de versión, ejecución de demo y política de datos. Quedan pendientes instalar y fijar versiones concretas de dependencias, implementar y medir el comportamiento y verificar compatibilidad y tratamiento de datos antes de publicar la demo. Cualquier cambio funcional actualiza esta especificación y los escenarios afectados.


## 10. Revisión MS-01 y trazabilidad

Revisión documental realizada el 2026-11-30. Completar MS-01 significa cerrar la especificación como referencia del trabajo posterior; no significa haber implementado o probado el producto.

| Criterio de MS-01 | Evidencia | Resultado de la revisión |
|---|---|---|
| Usuario, problema, flujo, alcance y exclusiones | Secciones 1–2 y flujo principal. | Documentado, incluido el universo de pedidos admitido. |
| Corte, periodo, granularidad, categorías y ausencias | Glosario y secciones 2–5. | Definidos; fronteras inclusivas y limitaciones de completitud explícitas. |
| S01–S10 e invariantes | Secciones 5 y 7. | Referencias manuales revisadas; añadidos S11–S14. Verificación ejecutable pendiente de MS-03/MS-08. |
| Diferenciación comercial como hipótesis | Sección 9 y posicionamiento del README. | No se afirma novedad ni validación comercial. |
| Coherencia con backlog y registro de cambios | Sección 9, esta sección y BACKLOG.md. | Responsabilidades posteriores asignadas sin iniciar implementación. |

### Revisión del backlog

- MS-02 detalla ejemplos de CSV y catálogo de errores dentro del contrato aquí fijado.
- MS-03 prepara datos y resultados manuales para S01–S14; MS-08 verifica los mismos escenarios y las invariantes cuando exista motor.
- MS-04 resuelve tecnologías, límites operativos, tratamiento de datos y diseño. Esas decisiones técnicas no se presentan como resueltas por MS-01.
- MS-05–MS-07 implementan las reglas; MS-09–MS-11 construyen el flujo y la exportación; MS-12 verifica la entrega pública.
- La revisión editorial es opcional; esta tarea no autoriza otra publicación en LinkedIn.

### Registro de cambios

| Versión | Fecha | Cambio y efecto |
|---|---|---|
| 0.1 | 2026-11-29 | Especificación inicial y escenarios S01–S10. |
| 0.2 | 2026-11-30 | Revisión MS-01: glosario, resultado observable, universo admitido, valores iniciales, fechas límite y escenarios S11–S14. No añade nuevas familias de métricas o funcionalidades. |
| 0.3 | 2026-11-30 | MS-02: contrato CSV 0.1, catálogo de errores y ejemplos documentales. Precisa registros vacíos, UTF-8, valores literales, localización y precedencia de errores, sin implementar validación. |
| 0.4 | 2026-12-01 | MS-04: arquitectura, decisiones tecnológicas, flujo, límites, procesamiento local y formatos de exportación. No cambia las aportaciones esperadas de S01–S14. |

Los cambios posteriores deben registrar motivo, secciones y escenarios afectados, y actualizar las tareas relacionadas antes de implementarse. Una ampliación de alcance requiere una decisión explícita, no queda aprobada por este registro.
