# Plan de publicaciones de MetricScope

Actualizado el 2026-12-23. La serie de lanzamiento se cerró con seis publicaciones. P06 queda condicionada a recibir comentarios concretos de usuarios.

## Objetivo y cadencia

Compartir decisiones, avances verificables y aprendizajes del proyecto. Publicar por avances significativos, con una revisión semanal para decidir si hay algo útil que contar. Como orientación inicial: una publicación cada una o dos semanas, siempre que haya evidencia suficiente. No publicar por cumplir una cuota ni convertir cada issue en una publicación.

Ajustar la frecuencia después de las primeras tres o cuatro publicaciones. No se fija día u hora ni se crean recordatorios o publicaciones programadas.

## Historial de publicaciones

| Fecha | Hito y tema | Publicación en LinkedIn |
|---|---|---|
| 2026-11-29 | Presentación | [Problema y alcance del MVP](https://www.linkedin.com/feed/update/urn:li:activity:7532882881128366080/) |
| 2026-12-01 | M0 · P01 y P02 | [Un pedido con dos motivos y una sola salida](https://www.linkedin.com/feed/update/urn:li:activity:7533481463619436544/) |
| 2026-12-08 | M1 · P03 | [Motor verificado y ejemplo de 120 a 103 pedidos](https://www.linkedin.com/feed/update/urn:li:activity:7536026027555229696/) |
| 2026-12-14 | M2 · P04 · MS-10 | [Exploración del detalle por pedido](https://www.linkedin.com/feed/update/urn:li:activity:7538201483326947328/) |
| 2026-12-22 | M2 · P04 · MS-11 | [Trazabilidad y reproducción de una comparación](https://www.linkedin.com/feed/update/urn:li:activity:7541177162763046914/) |
| 2026-12-23 | M3 · P05 | [Lanzamiento de v0.1.0 con vídeo de la aplicación](https://www.linkedin.com/feed/update/urn:li:activity:7541583967423037440/) |

## Plan original y trazabilidad

| ID | Momento o condición | Tema | Evidencia necesaria | Hito y tareas |
|---|---|---|---|---|
| P01 | Reglas del MVP revisadas y cerradas | Qué significa contar un pedido y por qué se acotan fechas y devoluciones. Posible enfoque: pedidos completos frente a devoluciones parciales. | Especificación revisada y ejemplo pequeño de una decisión concreta. | [M0](https://github.com/julianlopezfp/MetricScope/milestone/1): [MS-01 / #1](https://github.com/julianlopezfp/MetricScope/issues/1), [MS-02 / #2](https://github.com/julianlopezfp/MetricScope/issues/2), [MS-04 / #4](https://github.com/julianlopezfp/MetricScope/issues/4). |
| P02 | Datos de referencia preparados y comprobados | Diseñar casos que pongan a prueba la idea: entradas desde otro mes, devoluciones y compensaciones. | Dataset sintético y resultados esperados comprobables manualmente. | [M0](https://github.com/julianlopezfp/MetricScope/milestone/1): [MS-03 / #3](https://github.com/julianlopezfp/MetricScope/issues/3). |
| P03 | Motor verificado | Explicar varios motivos sin contar dos veces un pedido. | Ejemplo reproducible y pruebas superadas, incluyendo solapamiento y compensación. | [M1](https://github.com/julianlopezfp/MetricScope/milestone/2): [MS-05 / #5](https://github.com/julianlopezfp/MetricScope/issues/5), [MS-06 / #6](https://github.com/julianlopezfp/MetricScope/issues/6), [MS-07 / #7](https://github.com/julianlopezfp/MetricScope/issues/7), [MS-08 / #8](https://github.com/julianlopezfp/MetricScope/issues/8). |
| P04 | Flujo completo disponible | Del total discrepante al pedido que lo explica. | Captura o vídeo breve de la aplicación real y exportación comprobada. | [M2](https://github.com/julianlopezfp/MetricScope/milestone/3): [MS-09 / #9](https://github.com/julianlopezfp/MetricScope/issues/9), [MS-10 / #10](https://github.com/julianlopezfp/MetricScope/issues/10), [MS-11 / #11](https://github.com/julianlopezfp/MetricScope/issues/11). |
| P05 | MVP publicado y reproducible | Qué funciona, cómo probarlo y cuáles son sus límites. | Demo, versión etiquetada, instrucciones y repositorio. | [M3](https://github.com/julianlopezfp/MetricScope/milestone/4): [MS-12 / #12](https://github.com/julianlopezfp/MetricScope/issues/12). |
| P06 | Feedback suficiente de posibles usuarios | Qué supuestos se confirmaron y qué cambiaría. | Observaciones concretas; permiso si se identifica a alguien. | Posterior al MVP; sin hito ni issue de implementación asignados por ahora. |

P01 y P02 se combinaron en el cierre de M0. P04 se dividió entre exploración y exportación. La única propuesta abierta es P06, sin fecha comprometida.

## Estructura de cada publicación

1. Problema concreto: por ejemplo, un pedido discrepa por fecha y devolución.
2. Decisión y motivo: solución elegida y alternativa considerada.
3. Evidencia: ejemplo, captura, prueba o enlace a una issue, commit o versión.
4. Estado real: qué está terminado y qué sigue pendiente.
5. Pregunta específica, cuando ayude a contrastar una hipótesis.

Incluir el [repositorio](https://github.com/julianlopezfp/MetricScope) o un enlace más preciso a la evidencia. No presentar capacidades previstas como implementadas, afirmar novedad no validada ni usar datos privados.

## Revisión editorial

Revisar semanalmente si existe un avance publicable y realizar una revisión al cerrar cada hito. La revisión no implica una publicación automática y no bloquea el trabajo técnico.

- ¿Qué cambió desde la última publicación?
- ¿Qué aprendí o qué decisión puedo explicar?
- ¿Qué evidencia pública podemos enlazar o mostrar?
- ¿Aporta algo distinto y merece una publicación?
- ¿Refleja fielmente el estado actual?

Si procede, preparar un borrador en esta carpeta con identificador P01–P06, enlaces a la evidencia y estado «borrador». Registrar la fecha y el enlace solo después de publicar realmente. La aprobación de este plan no autoriza publicaciones futuras: cada texto se prepara y se publica cuando el usuario lo solicite.

## Relación con la planificación técnica

Consultar el [backlog](../BACKLOG.md) y la [especificación](../MVP.md). Las tareas y los hitos mantienen sus criterios técnicos. La revisión editorial aprovecha sus resultados sin añadir condiciones para cerrarlos.
