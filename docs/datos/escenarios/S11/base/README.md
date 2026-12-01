# S11 · Extremos inclusivos

Variante: `base`. Referencia documental, sin ejecución de MetricScope.

## Archivos

- [Pedidos](pedidos.csv): 3 registros sintéticos.
- [Configuración completa](configuracion.json): sin valores implícitos.
- [Esperado por pedido](esperado-por-pedido.csv): condiciones, aportaciones, categorías, delta y clasificación.
- [Resumen esperado](esperado-resumen.json): totales, poblaciones, grupos y matriz de traslados.

## Comprobación razonada

Se excluye el 31 de octubre y se incluyen 1 y 30 de noviembre. 0 + 1 + 1 = 2 en ambas.

A=2; B=2; delta=0; entradas=0; salidas=0; traslados=0.

Ver el [diccionario de resultados](../../README.md). Las categorías del detalle se conservan incluso si el pedido aporta cero; los traslados solo incluyen pedidos con aportación 1 en ambas.
