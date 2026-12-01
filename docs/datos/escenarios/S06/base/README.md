# S06 · Traslado de canal a tienda

Variante: `base`. Referencia documental, sin ejecución de MetricScope.

## Archivos

- [Pedidos](pedidos.csv): 1 registros sintéticos.
- [Configuración completa](configuracion.json): sin valores implícitos.
- [Esperado por pedido](esperado-por-pedido.csv): condiciones, aportaciones, categorías, delta y clasificación.
- [Resumen esperado](esperado-resumen.json): totales, poblaciones, grupos y matriz de traslados.

## Comprobación razonada

El pedido aporta 1 en ambas. Canal: online pasa de 1 a 0 y Tienda: A de 0 a 1. Un traslado; diferencia global cero.

A=1; B=1; delta=0; entradas=0; salidas=0; traslados=1.

Ver el [diccionario de resultados](../../README.md). Las categorías del detalle se conservan incluso si el pedido aporta cero; los traslados solo incluyen pedidos con aportación 1 en ambas.
