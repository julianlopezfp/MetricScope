# S12 · posterior-al-corte

Datos sintéticos. Caso independiente de error bloqueante.

- [Pedidos](pedidos.csv).
- [Configuración](configuracion.json).
- [Errores esperados](esperado-errores.json).

Cambiar únicamente la devolución al 11 de diciembre vuelve inválido el archivo. No corresponde devolver A=1/B=0 ni ningún otro total.

Diagnóstico esperado: DATE-002, registro 1, línea 2, campo `fully_returned_on`. No hay aportaciones ni totales esperados: `comparison` es null porque no se debe ejecutar la reconciliación.

Ver [catálogo de errores](../../../ERRORES.md) y [diccionario de resultados](../../README.md).
