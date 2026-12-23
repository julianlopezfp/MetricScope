# Catálogo de errores de entrada

Contrato 0.1. Mensajes revisados para v0.1.0 el 2026-12-23. Contrato: [CONTRATO-CSV.md](CONTRATO-CSV.md).

Todos los códigos de este catálogo tienen severidad **error bloqueante**. No existe descarte automático de filas. Los textos entre llaves son parámetros del mensaje, no nombres de columnas adicionales del CSV.

## Identificación y orden de validación

1. Leer bytes y comprobar codificación; detectar archivo vacío.
2. Interpretar CSV y validar cabecera. Si falla, no asignar significado a columnas de datos.
3. Validar cantidad de campos; solo los registros estructuralmente válidos pasan a validación de valores.
4. Validar ausencias, espacios, identidad y fechas. Un espacio exterior genera VAL-002; no se intenta corregir para luego analizar ese campo. Un obligatorio vacío genera VAL-001, no además DATE-001.
5. Aplicar relaciones entre eventos solo si sus campos necesarios son válidos. Una entrega con formato inválido no genera además devolución sin entrega. La ausencia real de entrega sí puede producir DATE-004.
6. Validar parámetros; comparar eventos con el corte solo si este es válido. Los errores independientes de valores/configuración pueden mostrarse juntos. Un error de sintaxis que impida delimitar registros detiene el análisis estructural posterior; no se inventan posiciones.

Un registro puede tener varios errores independientes. MS-04 concreta orden de presentación y límite de 100 diagnósticos en la [política técnica](../arquitectura/DATOS-Y-EXPORTACION.md). Al alcanzar el límite, la aplicación indica que la revisión quedó incompleta. Véanse el [validador](../../src/validate-orders.ts) y sus [pruebas](../../test/validate-orders.test.mjs).

## Localización

- `registro` cuenta pedidos lógicos desde 1, excluyendo cabecera. Un campo entrecomillado con un salto de línea no incrementa el número de registro.
- `línea de inicio` es la línea física del archivo, desde 1 con la cabecera incluida.
- `campo` es la cabecera exacta cuando la estructura permite identificarla.
- El diagnóstico identifica el registro y el campo cuando están disponibles. El valor de `order_id` se consulta en el CSV original.
- Los errores de configuración no reciben una fila ficticia.
- VAL-003 referencia tanto la repetición como la primera aparición del mismo identificador exacto.

## Errores

| Código | Error | Localización | Mensaje del validador | Regla de diagnóstico |
|---|---|---|---|---|
| CSV-001 | Archivo vacío | archivo | El archivo no contiene una cabecera y al menos un pedido. | Archivo de cero bytes o solo cabecera. |
| CSV-002 | Codificación inválida | archivo y desplazamiento en bytes si está disponible | El archivo debe estar codificado en UTF-8. | No sustituir caracteres inválidos ni intentar otra codificación. |
| CSV-003 | Sintaxis CSV inválida | línea física de inicio del registro y registro si es identificable | No se puede interpretar el registro como CSV. Comprueba las comillas. | Incluye comillas sin cerrar, caracteres tras cierre y comillas sueltas. |
| CSV-004 | Cabeceras incorrectas | cabecera; nombre/posición de columna cuando proceda | Las cabeceras no coinciden con el contrato. Faltan: {faltantes}. No admitidas: {adicionales}. Repetidas: {repetidas}. | Informar faltantes, adicionales, repetidas o espacios; no evaluar filas por columnas inválidas. |
| CSV-005 | Número de campos incorrecto | registro y línea de inicio | El registro tiene {actual} campos; se esperaban 6. | Incluye registros en blanco entre filas. |
| VAL-001 | Campo obligatorio vacío | registro, campo | El campo {campo} es obligatorio. | Solo order_id, purchased_on y purchase_channel requieren valor. |
| VAL-002 | Espacios exteriores | registro y campo | El campo {campo} contiene espacios al principio o al final. | No recortar automáticamente; se refiere al valor ya interpretado del CSV. |
| VAL-003 | Pedido duplicado | registro, campo order_id y registro de primera aparición | El pedido ya aparece en el registro {primero}. | Señalar cada repetición posterior, incluso si todos sus campos coinciden. |
| DATE-001 | Formato o fecha inválida | registro y campo | El campo {campo} debe ser una fecha válida con formato YYYY-MM-DD. | No tratar null o timestamps como ausencia. |
| DATE-002 | Evento posterior al corte | registro y campo | La fecha de {campo} supera el corte {corte}. | No filtrar el evento para hacerlo válido. |
| DATE-003 | Entrega anterior a compra | registro; campo fulfilled_on y referencia a purchased_on | La entrega no puede ser anterior a la compra. | Comparar solo fechas existentes y válidas. |
| DATE-004 | Devolución sin entrega | registro; campo fully_returned_on y referencia a fulfilled_on | Una devolución completa requiere fecha de entrega. | No inferir una entrega. |
| DATE-005 | Devolución anterior a entrega | registro; campo fully_returned_on y referencia a fulfilled_on | La devolución no puede ser anterior a la entrega. | Comparar solo fechas existentes y válidas. |
| CFG-001 | Parámetro de fecha ausente o inválido | configuración: corte, inicio o fin | El parámetro debe ser una fecha válida con formato YYYY-MM-DD. | No asignar un valor automáticamente. |
| CFG-002 | Periodo invertido | configuración: inicio y fin | El inicio del periodo no puede superar su fin. | No intercambiar extremos automáticamente. |
| CFG-003 | Periodo posterior al corte | configuración: fin y corte | El fin del periodo no puede superar la fecha de corte. | No ajustar el periodo automáticamente. |
| CFG-004 | Definición inválida | configuración: A/B y propiedad | La propiedad es obligatoria o tiene un valor no admitido. | Nombre no vacío tras comprobar espacios; fecha, política y atribución dentro de las opciones del MVP. Los nombres iguales sí son válidos. |

## Ejemplo de diagnóstico esperado

En `invalidos/duplicate-id.csv`, el segundo pedido repite el primero:

- Código: VAL-003.
- Severidad: error bloqueante.
- Registro: 2; línea de inicio: 3; campo: `order_id`; valor en el archivo: `001`.
- Primera aparición: registro 1, línea 2.
- Mensaje: «El pedido ya aparece en el registro 1.»
- Resultado: comparación completa bloqueada; el primer pedido no se usa como resultado parcial.

## Parámetros y límites operativos

Los ejemplos CFG se documentan en el [índice de ejemplos](ejemplos/README.md), porque no pertenecen a columnas del CSV. Los límites de bytes, registros, diagnósticos y tiempo, junto a los códigos operativos OP-001–OP-006, están definidos en [datos y exportación](../arquitectura/DATOS-Y-EXPORTACION.md). Completan los 17 códigos de entrada anteriores sin sustituirlos. Un límite superado debe bloquear el cálculo sin afirmar que el resto del archivo es válido.

No hay error automático para archivo incompleto, corte declarado incorrecto, cancelaciones no identificables o una tienda comercialmente equivocada. Esos hechos no se pueden inferir de este esquema. El texto literal N/A en una tienda no dispara un error de ausencia.
