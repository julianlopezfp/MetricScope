# Backlog y fases

Estado a 2026-12-23: MS-01 a MS-04 completadas mediante documentación, datos de referencia y diseño revisados; MS-05 a MS-08 completadas y verificadas (M1). MS-09 a MS-11 completadas (M2). MS-12 completa M3 con la demo pública y la versión v0.1.0 bajo licencia MIT. Las referencias MS-01 a MS-12 son identificadores de planificación, no números de GitHub Issues.

## Hitos

| Hito | Entrega | Condición de cierre |
|---|---|---|
| M0 · Contrato del producto | MS-01 a MS-04 | Reglas revisadas, datos de referencia y decisiones documentadas. |
| M1 · Motor verificable | MS-05 a MS-08 | Cálculo independiente de la interfaz y escenarios verificados automáticamente. |
| M2 · Flujo completo | MS-09 a MS-11 | Cargar, configurar, explorar y exportar de principio a fin. |
| M3 · MVP público | MS-12 | Demo reproducible, documentación y versión publicada. |

No hay fechas comprometidas. El alcance funcional de referencia está en [MVP.md](MVP.md). La programación corresponde a fases futuras; preparar estos documentos no inicia esas tareas.

## Tareas

| ID | Tarea | Hito | Dependencias |
|---|---|---|---|
| [MS-01](tasks/MS-01.md) · [#1](https://github.com/julianlopezfp/MetricScope/issues/1) | Publicar especificación y límites del MVP | M0 | Ninguna |
| [MS-02](tasks/MS-02.md) · [#2](https://github.com/julianlopezfp/MetricScope/issues/2) | Documentar contrato CSV y catálogo de errores | M0 | MS-01 |
| [MS-03](tasks/MS-03.md) · [#3](https://github.com/julianlopezfp/MetricScope/issues/3) | Diseñar datos sintéticos y resultados de referencia | M0 | MS-02 |
| [MS-04](tasks/MS-04.md) · [#4](https://github.com/julianlopezfp/MetricScope/issues/4) | Documentar arquitectura y flujo de pantalla | M0 | MS-01, MS-02 |
| [MS-05](tasks/MS-05.md) · [#5](https://github.com/julianlopezfp/MetricScope/issues/5) | Validar archivos de pedidos | M1 | MS-02, MS-04 |
| [MS-06](tasks/MS-06.md) · [#6](https://github.com/julianlopezfp/MetricScope/issues/6) | Evaluar una definición por pedido | M1 | MS-03, MS-05 |
| [MS-07](tasks/MS-07.md) · [#7](https://github.com/julianlopezfp/MetricScope/issues/7) | Reconciliar definiciones sin doble conteo | M1 | MS-06 |
| [MS-08](tasks/MS-08.md) · [#8](https://github.com/julianlopezfp/MetricScope/issues/8) | Verificar invariantes y casos límite automáticamente | M1 | MS-07 |
| [MS-09](tasks/MS-09.md) · [#9](https://github.com/julianlopezfp/MetricScope/issues/9) | Crear carga y configuración de comparación | M2 | MS-04, MS-05 |
| [MS-10](tasks/MS-10.md) · [#10](https://github.com/julianlopezfp/MetricScope/issues/10) | Mostrar resultados y evidencia por pedido | M2 | MS-07, MS-09 |
| [MS-11](tasks/MS-11.md) · [#11](https://github.com/julianlopezfp/MetricScope/issues/11) | Exportar una comparación reproducible | M2 | MS-10 |
| [MS-12](tasks/MS-12.md) · [#12](https://github.com/julianlopezfp/MetricScope/issues/12) | Preparar y publicar la versión inicial | M3 | MS-08, MS-11 |

Los escenarios S01–S14 de la especificación 0.2 son la referencia para MS-03 y MS-08. Las menciones iniciales a S01–S10 en las tareas son un mínimo, no excluyen los casos complementarios.

Las tareas MS-05–MS-12 deben seguir las decisiones de MS-04, incluidas las comprobaciones de límites, estados y exportación. El cierre de M0 no implica que el MVP funcione.

## Orden de trabajo

Comenzar por MS-01 → MS-02. Después pueden prepararse MS-03 y MS-04. El motor sigue MS-05 → MS-06 → MS-07 → MS-08. La interfaz MS-09 necesita MS-04 y MS-05; integrar MS-10 cuando esté disponible MS-07. Completar exportación y revisión de versión al final.

## Definición común de terminado

- Todos los criterios de aceptación están satisfechos con evidencia revisable.
- La documentación afectada refleja el comportamiento final.
- Los cambios de cálculo tienen comprobaciones significativas contra resultados independientes.
- Los cambios de interfaz se revisan en su flujo principal y estados relevantes.
- No se incorporan requisitos fuera de alcance sin actualizar especificación, escenarios y tareas.

## Traslado a GitHub

Cada archivo de [tasks/](tasks/README.md) es el cuerpo de una issue y su encabezado es el título propuesto. Crear los hitos y etiquetas sugeridos, y relacionar dependencias usando los números reales asignados por GitHub. Los enlaces relativos son navegables en el repositorio; al pegar el cuerpo en una issue conviene reemplazarlos por enlaces absolutos a los archivos del repositorio.

Los cuatro hitos y las doce issues ya están creados. Consulta los enlaces en el índice de tareas. MS-01 tiene evidencia de revisión en la sección 10 de la especificación. MS-02 incorpora el [contrato CSV, catálogo y ejemplos](datos/CONTRATO-CSV.md); MS-03 incorpora los [datos sintéticos S01–S14 y sus expectativas](datos/escenarios/README.md); MS-04 aporta el [diseño técnico y el flujo de pantalla](arquitectura/README.md). MS-05 entrega el validador, MS-06 la evaluación por pedido y MS-07 la reconciliación. MS-08 verifica el motor en GitHub Actions. MS-09 entrega carga y configuración. MS-10 permite explorar los resultados por pedido. MS-11 añade exportación reproducible y completa M2. MS-12 completa M3 con la demo pública y la versión v0.1.0 bajo licencia MIT.

## Comunicación del progreso

Compartir aprendizajes y evidencia al cerrar hitos: alcance y decisiones (M0), cálculo sin doble conteo (M1), exploración completa (M2) y demo reproducible (M3). Las publicaciones en LinkedIn son opcionales y no bloquean el desarrollo. No presentar capacidades previstas como implementadas.

El [plan de publicaciones](comunicacion/README.md) relaciona cada avance publicable con los hitos y las issues. Incluye una revisión semanal orientativa y una revisión al cierre de cada hito; ninguna publicación bloquea el cierre técnico.

## Después del MVP

Validar con posibles usuarios la frecuencia del problema, el trabajo que ahorra y los límites de la experiencia. Registrar observaciones antes de decidir ampliaciones. No se incluyen compromisos de nuevas funcionalidades en esta versión.
