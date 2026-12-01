# Flujo de pantalla y bocetos

Fecha: 2026-12-01. Bocetos documentales, no capturas de una aplicación existente. No se ha implementado HTML, CSS o componentes.

## Recorrido

Carga → validación → configuración A/B → comparar → resumen → detalle o categorías → descargar.

Los pasos viven en una única aplicación, sin navegación que recargue y pierda la sesión. Los estados de archivo y configuración siempre son visibles. No se añade editor de SQL, importador de sesiones, cuentas o gráficos de atribución causal.

## 1. Carga y configuración

```text
MetricScope                       Estado: sin comparación

Datos
[Elegir CSV]  [Usar demostración]
Archivo: pedidos.csv · tamaño · registros cuando se conozcan
Corte: [AAAA-MM-DD]
Los datos se procesan en este navegador.
El archivo debe cubrir ambas definiciones; su completitud no se verifica.

Periodo común
Desde [AAAA-MM-DD]  Hasta [AAAA-MM-DD]

Definición A                        Definición B
Nombre [A]                          Nombre [B]
Fecha  [Compra v]                   Fecha  [Compra v]
Devoluciones [Incluir v]            Devoluciones [Incluir v]
Atribución [Canal v]                Atribución [Canal v]

Excluir devoluciones elimina las conocidas al corte,
aunque hayan ocurrido después del periodo.

[Comparar]  (solo habilitado con entrada y configuración válidas)
```

La carga puede comprobar estructura antes de tener corte; no se anuncia que todo el archivo es válido hasta completar las validaciones dependientes del corte. La demostración precarga S02, corte 2026-12-10, periodo de noviembre y A compra/incluir/canal frente a B entrega/excluir/canal, mostrando estos valores.

El archivo, corte, periodo o reglas pueden cambiarse. El cambio retira los resultados previos de la vista vigente y deshabilita su descarga. El mensaje es «La configuración ha cambiado. Vuelve a comparar». No se exige otra confirmación para comparar.

## 2. Resumen de S02

```text
Comparación vigente
Archivo · SHA-256 · corte 2026-12-10 · 01/11/2026–30/11/2026
Reglas A y B visibles

A: 120     B: 103     Diferencia B−A: −17
Entradas: 0          Salidas: 17         Traslados: 0

Motivos excluyentes de cambio de población
Dirección     Motivo                  Pedidos     Delta
Salida        Devolución              12          −12  [Ver pedidos]
Salida        Fecha                    5           −5  [Ver pedidos]

[Todos los pedidos] [Categorías]
[Descargar detalle CSV] [Descargar comparación JSON]
```

Los motivos se muestran como tabla exacta antes que como cascada. El combinado «Fecha y devolución» es una sola fila cuando exista, como en S04. No se asigna un efecto causal único a cada regla. El hash completo puede consultarse sin saturar el resumen.

## 3. Detalle por pedido

```text
Pedidos · Grupo: salida / devolución  [Ver todos]
12 pedidos · Página 1 de 1

Pedido      A  B  Delta   Población    Motivo
S02-104     1  0   −1     Solo A       Devolución    [Detalle]
...

Detalle S02-104
Compra 01/11 · Entrega 02/11 · Devolución 03/11
A: fecha sí · política devolución sí · aporte 1 · Canal: online
B: fecha sí · política devolución no  · aporte 0 · Canal: online

[Anterior] [Siguiente]  (50 pedidos por página)
```

El detalle general permite consultar también los pedidos en ambos y en ninguno. Abrir un grupo limita la vista, no cambia el cálculo. La exportación sigue incluyendo todo el detalle; el botón debe expresarlo para no confundirlo con una exportación del grupo. No se añaden búsqueda libre ni filtros de negocio al MVP.

## 4. Categorías y traslados: S06

```text
Categorías
Categoría           A      B      Delta
Canal: online       1      0       −1
Tienda: A           0      1       +1
Total               1      1        0

Traslados de pedidos incluidos en ambas
Origen              Destino             Pedidos
Canal: online       Tienda: A            1        [Ver pedidos]

Entradas y salidas de población: ninguna
```

Una tabla origen/destino expresa la matriz de traslados, sin requerir un Sankey. Solo se incluyen pedidos con aportación 1 en ambos. Las entradas y salidas se consultan en sus grupos del resumen. En S09 aparece Sin tienda de recogida, nunca se descarta la fila por ausencia de categoría.

## 5. Errores y límites

```text
No se puede comparar
El archivo contiene errores. No se han calculado resultados.

Código       Registro  Línea  Campo          Motivo
VAL-003      2         3      order_id       Identificador repetido
Primera aparición: registro 1, línea 2.

[Elegir otro CSV]
```

Si se alcanzan 100 diagnósticos: «Se muestran 100 errores; la revisión se ha detenido y puede haber más. Corrige el archivo y vuelve a cargarlo». No se afirma que esos sean todos. Campos de configuración incorrectos se señalan junto al control y en el resumen de errores, sin fila ficticia.

Los errores OP muestran límite y acción conforme a [datos y exportación](DATOS-Y-EXPORTACION.md). El fallo de descarga permite reintentar sin borrar la comparación vigente. El fallo de procesamiento nunca muestra totales parciales.

## 6. Estados vacíos y compensaciones

| Situación | Mensaje y comportamiento |
|---|---|
| Sin archivo | Elegir CSV o usar demostración; sin cifras de ejemplo presentadas como resultados propios. |
| Leyendo / comparando | Estado en curso; evitar repetir trabajos iguales. Elegir otro archivo invalida y sustituye el trabajo actual. |
| Archivo vacío o solo cabecera | CSV-001: error bloqueante, no totales 0/0. |
| S10: archivo válido, todo fuera del periodo | A=0/B=0 y «Ningún pedido cumple las definiciones en este periodo»; detalle de los dos excluidos disponible. |
| S13: cero en ambos con condiciones diferentes | Ninguna entrada/salida; condiciones visibles por pedido. No etiquetar sin más como todo fuera del periodo. |
| S01: misma población y categorías | «No hay diferencias de inclusión ni de atribución»; conservar totales y detalle. |
| S05: delta cero con una entrada y una salida | Mostrar ambas y dos pedidos discrepantes. No decir «sin diferencias». |
| S06: delta cero con traslado | Mostrar traslado; no decir «sin diferencias». |
| Grupo sin filas | «No hay pedidos en este grupo»; volver al detalle general. |

## Accesibilidad y adaptación

Controles nativos con etiquetas, estructura de encabezados y foco visible. Los estados de carga y resultado se anuncian de forma moderada; errores con resumen accesible. Las cifras llevan texto y signo, no solo color. Al abrir un detalle se conserva un camino de vuelta y el foco de teclado.

A/B se apilan en pantallas estrechas. Las tablas densas pueden desplazarse horizontalmente dentro de una región identificada; no se recorta contenido ni se reduce el texto hasta hacerlo ilegible. Se verificará desde 320 px y con teclado en MS-10/MS-12. No se afirma que estos bocetos hayan pasado una prueba visual de una interfaz implementada.

## Correspondencia con tareas

MS-09: carga y configuración. MS-10: resumen, detalle, categorías y estados. MS-11: descargas del resultado vigente. MS-08: referencias e invariantes; MS-12: recorrido de demo y accesibilidad. Los bocetos no modifican las reglas de cálculo de MS-01–MS-03.
