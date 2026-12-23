# MetricScope v0.1.0

Primera versión pública del MVP. [Abrir la demo](https://julianlopezfp.github.io/MetricScope/) y pulsar **Usar demostración → Comparar**. Se puede explorar el ejemplo sin cuenta ni datos propios.

## Qué permite comprobar

- Dos definiciones sobre un CSV local con periodo y corte comunes. En S02 se pasa de 120 a 103 pedidos por 12 devoluciones y 5 pendientes.
- Seguimiento de cada diferencia hasta el pedido, con motivos excluyentes, entradas, salidas y traslados entre categorías.
- Descarga del detalle CSV y del resumen JSON con reglas, revisión del motor y huellas SHA-256. Para repetir el cálculo se necesita el original y volver a introducir las reglas.

[Licencia MIT](https://github.com/julianlopezfp/MetricScope/blob/v0.1.0/LICENSE) · Copyright © 2026 Julián López Jiménez

## Alcance y verificación

El MVP cuenta pedidos completos. Quedan fuera importes, devoluciones parciales, importación de sesiones y conexiones a sistemas externos. Máximo 5 MiB y 10 000 pedidos. El cálculo ocurre en el navegador. El CSV descargado incluye las filas completas, incluso las que no se muestran en el filtro.

[Instrucciones de instalación y reproducción](https://github.com/julianlopezfp/MetricScope/blob/v0.1.0/README.md) · [Evidencia de MS-12](https://github.com/julianlopezfp/MetricScope/issues/12)
