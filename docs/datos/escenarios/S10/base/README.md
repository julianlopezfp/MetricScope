# S10 · Cero pedidos en el periodo

Variante: `base`. Referencia documental, sin ejecución de MetricScope.

## Archivos

- [Pedidos](pedidos.csv): 2 registros sintéticos.
- [Configuración completa](configuracion.json): sin valores implícitos.
- [Esperado por pedido](esperado-por-pedido.csv): condiciones, aportaciones, categorías, delta y clasificación.
- [Resumen esperado](esperado-resumen.json): totales, poblaciones, grupos y matriz de traslados.

## Comprobación razonada

Dos registros válidos, ambos fuera de noviembre. Totales 0/0; no es archivo vacío ni error de validación.

A=0; B=0; delta=0; entradas=0; salidas=0; traslados=0.

Ver el [diccionario de resultados](../../README.md). Las categorías del detalle se conservan incluso si el pedido aporta cero; los traslados solo incluyen pedidos con aportación 1 en ambas.
