# S01 · Definiciones idénticas

Variante: `base`. Referencia documental, sin ejecución de MetricScope.

## Archivos

- [Pedidos](pedidos.csv): 3 registros sintéticos.
- [Configuración completa](configuracion.json): sin valores implícitos.
- [Esperado por pedido](esperado-por-pedido.csv): condiciones, aportaciones, categorías, delta y clasificación.
- [Resumen esperado](esperado-resumen.json): totales, poblaciones, grupos y matriz de traslados.

## Comprobación razonada

Tres compras en noviembre aportan 1 en ambas definiciones. Incluir devoluciones conserva la devuelta y usar compra conserva la pendiente. 3 − 3 = 0.

A=3; B=3; delta=0; entradas=0; salidas=0; traslados=0.

Ver el [diccionario de resultados](../../README.md). Las categorías del detalle se conservan incluso si el pedido aporta cero; los traslados solo incluyen pedidos con aportación 1 en ambas.
