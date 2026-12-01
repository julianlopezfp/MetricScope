# S08 · fecha-invalida

Datos sintéticos. Caso independiente de error bloqueante.

- [Pedidos](pedidos.csv).
- [Configuración](configuracion.json).
- [Errores esperados](esperado-errores.json).

El día 30 de febrero no existe; no se interpreta ni se corrige.

Diagnóstico esperado: DATE-001, registro 1, línea 2, campo `purchased_on`. No hay aportaciones ni totales esperados: `comparison` es null porque no se debe ejecutar la reconciliación.

Ver [catálogo de errores](../../../ERRORES.md) y [diccionario de resultados](../../README.md).
