# S08 · duplicado

Datos sintéticos. Caso independiente de error bloqueante.

- [Pedidos](pedidos.csv).
- [Configuración](configuracion.json).
- [Errores esperados](esperado-errores.json).

El segundo registro repite exactamente el identificador del primero. Ninguna fila produce una comparación parcial.

Diagnóstico esperado: VAL-003, registro 2, línea 3, campo `order_id`. No hay aportaciones ni totales esperados: `comparison` es null porque no se debe ejecutar la reconciliación.

Ver [catálogo de errores](../../../ERRORES.md) y [diccionario de resultados](../../README.md).
