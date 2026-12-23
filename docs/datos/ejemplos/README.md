# Ejemplos documentales de entrada

Datos exclusivamente sintéticos. Fecha de corte común: **2026-12-10**. Periodo: **2026-11-01 a 2026-11-30**, salvo variantes de configuración indicadas abajo. Las [pruebas del validador](../../../test/validate-orders.test.mjs) usan estos ejemplos del contrato de entrada. Los [escenarios de reconciliación](../escenarios/README.md) se documentan aparte.

## Archivos válidos

Todos deben aceptarse estructural y semánticamente con el corte indicado. Un archivo válido puede tener pedidos fuera del periodo y no implica que ambas definiciones cuenten todos sus registros.

| Archivo | Qué demuestra |
|---|---|
| [minimo.csv](validos/minimo.csv) | Un pedido completo; devolución ausente. Registro 1, línea 2. |
| [ausencias-y-corte.csv](validos/ausencias-y-corte.csv) | Tres pedidos: pendiente con tienda asignada; entregado sin tienda; devolución exactamente al corte. |
| [cabeceras-reordenadas.csv](validos/cabeceras-reordenadas.csv) | Mismos campos con cabeceras reordenadas. |
| [texto-y-comillas.csv](validos/texto-y-comillas.csv) | Cuatro identidades distintas: 001, 1, A y a. Coma y comillas escapadas; Unicode; vacío entrecomillado; N/A y null como textos literales. |
| [texto-multilinea.csv](validos/texto-multilinea.csv) | Dos registros: registro 1 comienza en línea 2 y abarca líneas 2–3; registro 2 empieza en línea 4. El salto interno pertenece al canal. |
| [mismo-dia.csv](validos/mismo-dia.csv) | Compra, entrega y devolución el mismo día; última línea sin terminación. |
| [bom-crlf.csv](validos/bom-crlf.csv) | BOM UTF-8 inicial y terminaciones CRLF. |

## Archivos inválidos

Cada archivo contiene un defecto intencionado y debe bloquear toda la comparación. Los diagnósticos son resultados esperados revisados documentalmente, no salidas de un validador implementado. Los archivos con sintaxis o bytes inválidos no deben «repararse» al editarlos.

| Archivo | Código esperado | Localización / motivo |
|---|---|---|
| [empty.csv](invalidos/empty.csv) | CSV-001 | Archivo vacío; sin registro. |
| [header-only.csv](invalidos/header-only.csv) | CSV-001 | Solo cabecera; sin pedidos. |
| [invalid-utf8.csv](invalidos/invalid-utf8.csv) | CSV-002 | Byte E9 aislado; archivo, sin interpretar campos. |
| [unclosed-quote.csv](invalidos/unclosed-quote.csv) | CSV-003 | Registro 1, línea 2; comilla sin cerrar. |
| [quote-in-unquoted.csv](invalidos/quote-in-unquoted.csv) | CSV-003 | Registro 1, línea 2; comilla suelta. |
| [text-after-quote.csv](invalidos/text-after-quote.csv) | CSV-003 | Registro 1, línea 2; texto tras comilla de cierre. |
| [missing-header.csv](invalidos/missing-header.csv) | CSV-004 | Cabecera: falta fulfillment_store_id. |
| [extra-header.csv](invalidos/extra-header.csv) | CSV-004 | Cabecera: amount no está admitida. |
| [duplicate-header.csv](invalidos/duplicate-header.csv) | CSV-004 | Cabecera: purchase_channel repetida y fulfillment_store_id ausente. |
| [header-space.csv](invalidos/header-space.csv) | CSV-004 | Cabecera, posición 1: espacio exterior; no se corrige. |
| [semicolon.csv](invalidos/semicolon.csv) | CSV-004 | Cabecera no reconocida; no detectar automáticamente punto y coma. |
| [field-count.csv](invalidos/field-count.csv) | CSV-005 | Registro 1, línea 2: cinco campos. |
| [blank-record.csv](invalidos/blank-record.csv) | CSV-005 | Registro 2, línea 3: registro vacío intermedio. |
| [required-empty.csv](invalidos/required-empty.csv) | VAL-001 | Registro 1, línea 2, order_id vacío. |
| [required-quoted-empty.csv](invalidos/required-quoted-empty.csv) | VAL-001 | Registro 1, línea 2, purchase_channel vacío entrecomillado. |
| [outer-space.csv](invalidos/outer-space.csv) | VAL-002 | Registro 1, línea 2, purchase_channel con espacio inicial. |
| [duplicate-id.csv](invalidos/duplicate-id.csv) | VAL-003 | Registro 2, línea 3, order_id; primera aparición en registro 1, línea 2. |
| [invalid-date.csv](invalidos/invalid-date.csv) | DATE-001 | Registro 1, línea 2, purchased_on: día inexistente. |
| [date-format.csv](invalidos/date-format.csv) | DATE-001 | Registro 1, línea 2, purchased_on: formato local. |
| [timestamp.csv](invalidos/timestamp.csv) | DATE-001 | Registro 1, línea 2, purchased_on: timestamp no admitido. |
| [null-date.csv](invalidos/null-date.csv) | DATE-001 | Registro 1, línea 2, fulfilled_on: null literal no es ausencia. |
| [after-cutoff.csv](invalidos/after-cutoff.csv) | DATE-002 | Registro 1, línea 2, fully_returned_on posterior al corte. |
| [delivery-before-purchase.csv](invalidos/delivery-before-purchase.csv) | DATE-003 | Registro 1, línea 2, fulfilled_on anterior a purchased_on. |
| [return-without-delivery.csv](invalidos/return-without-delivery.csv) | DATE-004 | Registro 1, línea 2, fully_returned_on sin fulfilled_on. |
| [return-before-delivery.csv](invalidos/return-before-delivery.csv) | DATE-005 | Registro 1, línea 2, fully_returned_on anterior a fulfilled_on. |

## Configuración inválida sobre minimo.csv

Aplicar cada variante por separado; el CSV sigue siendo válido. Si no se indica un cambio, usar los parámetros comunes y las definiciones por defecto de MVP.md.

| Variante | Parámetro modificado | Código esperado | Localización |
|---|---|---|---|
| C01 | Corte vacío. | CFG-001 | Configuración: corte; no ejecutar DATE-002 sin corte válido. |
| C02 | Inicio 30/11/2026. | CFG-001 | Configuración: inicio. |
| C03 | Inicio 2026-11-30; fin 2026-11-01. | CFG-002 | Configuración: inicio/fin. |
| C04 | Fin 2026-12-11. | CFG-003 | Configuración: fin/corte. |
| C05 | Nombre de A vacío. | CFG-004 | Definición A: nombre. |
| C06 | Fecha de inclusión de B = returned_on. | CFG-004 | Definición B: fecha de inclusión. |
| C07 | Política de A = parcial. | CFG-004 | Definición A: política de devolución. |
| C08 | Atribución de B = tienda de devolución. | CFG-004 | Definición B: atribución. |

## Criterios de validación

- Aceptar los siete archivos válidos sin modificar identidades, categorías o ausencias.
- Rechazar los 25 archivos inválidos con el código y localización indicados.
- Rechazar las ocho variantes de configuración de forma independiente.
- Informar repetición y primera aparición en duplicados.
- No ejecutar comparaciones sobre filas restantes de un archivo rechazado.
- Conservar el número de registro lógico frente a saltos de línea dentro de comillas.

Se comprobó la lectura estructural de los válidos con el lector CSV estándar y se revisaron las expectativas contra el contrato. El archivo invalid-utf8.csv contiene intencionadamente un byte no UTF-8; el resto son UTF-8, incluidos los ejemplos con sintaxis CSV inválida.

Los CSV conservan sus bytes mediante `.gitattributes` para que Git no transforme CRLF o los ejemplos de codificación al clonar. No cambiar estos archivos con conversiones automáticas de formato.
