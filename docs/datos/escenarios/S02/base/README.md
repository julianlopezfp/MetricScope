# S02 · Ejemplo principal: 120 → 103

Variante: `base`. Referencia documental, sin ejecución de MetricScope.

## Archivos

- [Pedidos](pedidos.csv): 120 registros sintéticos.
- [Configuración completa](configuracion.json): sin valores implícitos.
- [Esperado por pedido](esperado-por-pedido.csv): condiciones, aportaciones, categorías, delta y clasificación.
- [Resumen esperado](esperado-resumen.json): totales, poblaciones, grupos y matriz de traslados.

## Comprobación razonada

S02-001 a S02-103: 103 coincidencias. S02-104 a S02-115: 12 salidas por devolución. S02-116 a S02-120: 5 salidas por fecha ausente. Rangos disjuntos: 103 + 12 + 5 = 120; 120 − 12 − 5 = 103; delta = −17. No hay entradas ni traslados.

A=120; B=103; delta=-17; entradas=0; salidas=17; traslados=0.

Ver el [diccionario de resultados](../../README.md). Las categorías del detalle se conservan incluso si el pedido aporta cero; los traslados solo incluyen pedidos con aportación 1 en ambas.
