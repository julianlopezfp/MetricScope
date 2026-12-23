# Revisión de las referencias de MS-03

Fecha: 2026-12-01. Resultado: **referencias documentales coherentes**. Esta revisión manual precedió a la implementación del motor.

## Alcance revisado

- 14 escenarios S01–S14, desarrollados en 19 casos independientes.
- 14 casos aceptados, con 139 registros de entrada y 139 anotaciones esperadas.
- 5 casos rechazados, con 6 registros de entrada en total. El duplicado intencionado ocupa dos registros.
- 19 archivos de configuración explícita, 14 detalles CSV, 14 resúmenes JSON y 5 listados JSON de errores.
- Datos enteramente sintéticos, sin fuente privada o datos comerciales reales.

## Revisión razonada

El [índice y auditoría](README.md) explica cada caso. S02 contiene tres rangos disjuntos: 103 coincidencias, 12 salidas por devolución y 5 por fecha. S04 descuenta una sola unidad aunque difieran dos condiciones. S05 conserva dos discrepancias con delta neto cero. S06 conserva el total y registra un traslado. S13 no genera discrepancias de población con aportación cero en ambos lados.

S08 y la variante posterior-al-corte de S12 bloquean el cálculo: no tienen ceros que puedan confundirse con una comparación válida. S14 contrasta nombres distintos e iguales con el mismo periodo de un día y resultado.

## Comprobaciones auxiliares realizadas

Se usaron herramientas de lectura de archivos, CSV/JSON estándar y comprobaciones aritméticas sobre las anotaciones. No se guardó un generador, un validador del producto ni una suite de pruebas en el repositorio.

- Coincidencia de escenarios y variantes con indice.json.
- Cabeceras de entrada y presencia de seis campos por registro.
- Identificadores únicos en aceptados y correspondencia entrada/detalle.
- Aportaciones 0/1 consistentes con las condiciones ya anotadas.
- Delta por pedido igual a B menos A.
- Totales del detalle iguales a los fijados en el diseño y en el resumen.
- Clasificación en las cuatro poblaciones, con conteos completos.
- Grupos excluyentes: cada discrepancia entra una vez; sus deltas suman el delta global.
- Entradas menos salidas igual al delta neto, incluso cuando es cero.
- Sumas de categorías iguales a los totales de A y B.
- Matriz de traslados consistente con los pedidos incluidos en ambos.
- Códigos, campos, registros y líneas de errores revisados contra el catálogo.
- Enlaces relativos válidos y bytes de CSV preservados mediante atributos de Git.

La coherencia interna no demuestra por sí sola corrección semántica. Por eso cada caso mantiene el razonamiento en lenguaje natural y las expectativas se fijaron antes de cualquier motor; no se derivan de una ejecución de este.

## Verificación automatizada posterior

[MS-08](../../tasks/MS-08.md) verificó las 19 variantes. Los cinco casos rechazados deben bloquear la comparación. Los 14 aceptados permiten comprobar las [aportaciones individuales](../../../test/evaluate-orders.test.mjs) y la [reconciliación](../../../test/reconcile-orders.test.mjs). Las [pruebas de exportación](../../../test/export.test.mjs) comprueban los archivos descargables.
