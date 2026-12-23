# Arquitectura y flujo del MVP

Diseño original de [MS-04](../tasks/MS-04.md), revisado el 2026-12-23 para [v0.1.0](../RELEASE-v0.1.0.md).

## Documentos

- [Diseño técnico y decisiones](DISENO-TECNICO.md): capas, tecnologías, ejecución, alternativas y estrategia de verificación.
- [Datos, límites y exportación](DATOS-Y-EXPORTACION.md): privacidad del procesamiento, límites operativos, huella y formatos.
- [Flujo de pantalla](FLUJO-DE-PANTALLA.md): bocetos de configuración, resultados, detalle, categorías y estados.

La referencia funcional sigue siendo el [MVP](../MVP.md); la entrada se rige por el [contrato CSV](../datos/CONTRATO-CSV.md) y las expectativas de cálculo por [S01–S14](../datos/escenarios/README.md).

## Cierre de MS-04

| Criterio | Evidencia |
|---|---|
| Separación entre validación, evaluación, reconciliación y presentación | Diseño técnico: responsabilidades, contratos entre capas y estados. |
| Tecnología y ejecución justificadas | Diseño técnico: registro de decisiones y alternativas. |
| Huella, versiones y exportación | Datos y exportación: SHA-256, versiones y formatos 1.0.0. |
| Límites y mensajes | Datos y exportación: límites inclusivos, errores operativos y criterios de verificación. |
| Procesamiento, persistencia y carga/descarga | Datos y exportación: navegador, memoria, solicitudes de red y descargas locales. |
| Bocetos y estados | Flujo de pantalla: seis vistas/estados y recorrido de S02, S05, S06 y S08. |
| Decisiones y alternativas sin implementación | Diseño técnico: decisiones D01–D07 y riesgos pendientes. |

## Verificación documental de M0

Se contrastaron las decisiones con el contrato, las 19 variantes de MS-03 y las tareas MS-05–MS-12. Se revisaron enlaces, estados, límites y consistencia de versiones. No se instalaron dependencias ni se crearon código fuente, manifiestos de paquetes, workflows o infraestructura.

M0 cerró el diseño. La implementación posterior se puede revisar en [src](../../src/), las [pruebas del motor](../../test/) y los [recorridos de navegador](../../e2e/).
