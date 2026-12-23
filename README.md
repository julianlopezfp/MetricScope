# MetricScope

Compara dos definiciones de una métrica sobre los mismos datos y explica sus diferencias con trazabilidad por pedido.

[**Abrir demostración**](https://julianlopezfp.github.io/MetricScope/) · [Versión v0.1.0](https://github.com/julianlopezfp/MetricScope/releases/tag/v0.1.0) · [Pruebas](https://github.com/julianlopezfp/MetricScope/actions/workflows/engine.yml)

## El problema

Dos equipos pueden publicar cifras diferentes de pedidos porque utilizan fechas, políticas de devolución o criterios de atribución distintos. MetricScope busca hacer explícitas esas reglas y mostrar las operaciones que explican la discrepancia.

La aplicación compara recuentos de pedidos por fecha de compra o entrega, tratamiento de devoluciones completas y atribución por canal o tienda. Cada discrepancia puede consultarse hasta llegar a los pedidos que la componen, sin contarlos dos veces.

## Demostración S02

Pulsa **Usar demostración** y después **Comparar**. Puedes probarla sin cuenta, credenciales ni datos propios. El ejemplo cubre noviembre de 2026 con corte el 10 de diciembre.

Sobre una misma instantánea, una definición cuenta 120 pedidos comprados en el periodo. Otra cuenta 103 pedidos entregados y no devueltos: 12 pedidos salen por devolución y 5 por estar pendientes. Son datos sintéticos.

| Definición o cambio | Pedidos |
|---|---:|
| A · Compra, incluidas devoluciones | 120 |
| Salidas por devolución | −12 |
| Salidas por fecha | −5 |
| B · Entrega o recogida, sin devoluciones | 103 |

Abre «Ver pedidos» en la fila de devolución y despliega S02-104. Se compró el día 1, se entregó el 2 y se devolvió el 3. Ambas fechas están en noviembre. La regla de devolución explica el paso de 1 a 0. Descarga el CSV completo y el JSON para repetir el análisis.

El sistema también muestra entradas desde otros periodos, motivos solapados y reasignaciones de categoría que no alteran el total global.

## Documentación

- [Especificación del MVP](docs/MVP.md): reglas, contrato de datos, cálculo y escenarios de aceptación.
- [Contrato CSV y errores](docs/datos/CONTRATO-CSV.md): formato de entrada y ejemplos válidos e inválidos.
- [Escenarios S01–S14](docs/datos/escenarios/README.md): datos sintéticos y resultados esperados por pedido.
- [Arquitectura y flujo de pantalla](docs/arquitectura/README.md): tecnologías, límites, exportación y bocetos.
- [Backlog y fases](docs/BACKLOG.md): tareas, dependencias y definición de terminado.
- [Tareas y criterios de aceptación](docs/tasks/README.md): un Markdown por tarea.

- [Lanzamiento de v0.1.0](docs/RELEASE-v0.1.0.md) · [Historial de publicaciones y vídeo de la demo](docs/comunicacion/README.md)

## Alcance inicial

- CSV local con una fila por pedido y datos sintéticos de demostración.
- Dos definiciones sobre el mismo archivo, corte y periodo.
- Aportaciones 0/1 por pedido y explicación de entradas y salidas.
- Comparación por canal o tienda de recogida.
- Exploración del detalle y exportación reproducible.

Quedan fuera importes, ratios, devoluciones parciales, conectores, SQL libre, IA, autenticación y reconstrucción histórica.

## Hitos completados en v0.1.0

1. **M0 · Contrato del producto:** especificación, datos de referencia y decisiones de diseño.
2. **M1 · Motor verificable:** validación, evaluación y reconciliación.
3. **M2 · Flujo completo:** configuración, exploración y exportación.
4. **M3 · MVP público:** documentación, demo y versión reproducible.


## Posicionamiento

MetricScope es un proyecto de portfolio técnico. Explora una experiencia especializada de reconciliación de definiciones; su novedad y oportunidad comercial no están validadas.

Existen herramientas relacionadas: [MetricFlow](https://docs.getdbt.com/docs/build/about-metricflow), [Datafold](https://www.datafold.com/data-diff/), [Recce](https://docs.reccehq.com/what-you-can-explore/data-diffing/) y [SQLMesh](https://sqlmesh.readthedocs.io/en/stable/guides/tablediff/). La hipótesis del proyecto es que reglas legibles, grupos excluyentes y evidencia por pedido pueden facilitar la explicación entre equipos. No se afirma exclusividad frente a esos productos.

## Desarrollo público

Los avances se documentarán mediante tareas, decisiones y entregas verificables. Los hitos podrán compartirse en LinkedIn enlazando a evidencia del repositorio. No se utilizarán datos privados en ejemplos o demostraciones.

## Licencia

MetricScope se distribuye bajo la [licencia MIT](LICENSE). Copyright © 2026 Julián López Jiménez. Los componentes de terceros conservan sus propios [avisos de licencia](public/THIRD_PARTY_NOTICES.txt).

## Ejecución y comprobaciones

Usa Git, Node.js 24 y pnpm 11.25.0. Desde una carpeta nueva ejecuta lo siguiente.

```sh
git clone --branch v0.1.0 https://github.com/julianlopezfp/MetricScope.git
cd MetricScope
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:browser
pnpm preview
```

Abre el enlace de localhost que imprime Vite. En Linux puede hacer falta instalar las bibliotecas de Chromium con `pnpm exec playwright install --with-deps chromium`. Usa `pnpm dev` para desarrollo. La vista previa necesita HTTP en localhost o HTTPS para Web Crypto.

React y React DOM renderizan la interfaz. csv-parse interpreta el CSV. TypeScript, Vite y Playwright cubren tipos, compilación y pruebas de navegador. Las versiones se fijan en [package.json](package.json) y [pnpm-lock.yaml](pnpm-lock.yaml). Consulta los [avisos de terceros](public/THIRD_PARTY_NOTICES.txt).

## Datos y limitaciones

- CSV UTF-8 de hasta 5 MiB y 10 000 pedidos. Se muestran hasta 100 diagnósticos. El procesamiento se cancela tras 10 segundos en el worker.
- GitHub Pages sirve recursos estáticos, incluido el worker. El navegador calcula la comparación en memoria. La aplicación no envía pedidos, nombres de archivo, reglas ni huellas al servidor. El alojamiento puede registrar las peticiones HTTP de los recursos.
- Recargar borra la sesión. Las descargas quedan en tu dispositivo. Usa datos sintéticos en la demo. La herramienta no comprueba si el archivo cubre ambos criterios ni corrige datos ausentes.
- Pruebas de navegador en Chromium. No se garantiza funcionamiento sin conexión ni compatibilidad con todos los navegadores. El recuento refleja una instantánea con devoluciones completas conocidas al corte.

## Repetir una comparación exportada

Guarda el original sin volver a grabarlo y descarga los dos archivos desde «Exportar comparación». Incluso desde un grupo filtrado, **metricscope-detail.csv** contiene todos los pedidos y sus campos originales. Trátalo como información sensible si usas datos reales. Importa las columnas como texto para evitar fórmulas o cambios en identificadores. **metricscope-comparison.json** guarda el resumen, las reglas y las dos huellas. También puede contener nombres de tiendas o canales.

1. Abre el JSON y localiza `engine.commit`. En otra carpeta, ejecuta `git clone https://github.com/julianlopezfp/MetricScope.git reproduccion`, entra en `reproduccion` y ejecuta `git switch --detach <SHA>` sustituyendo el marcador por ese valor. Si vale `null`, la revisión no está acreditada. Genera la comparación desde una copia limpia del repositorio para obtener un SHA verificable.
2. Con Node.js 24 y la versión de pnpm indicada en package.json, ejecuta `pnpm install --frozen-lockfile`, `pnpm build` y `pnpm preview`. Abre la dirección de localhost. El servidor de desarrollo no fija una revisión.
3. Selecciona el mismo CSV con el mismo nombre o pulsa «Usar demostración» si el origen era la demo S02. Copia manualmente el corte, el periodo y ambas definiciones de `configuration`, incluidos los nombres. El MVP no importa JSON.
4. Pulsa «Comparar» y abre «Huella SHA-256». Debe coincidir con `source.sha256`. La huella identifica bytes. Cambiar LF por CRLF o añadir un BOM la modifica aunque los totales sigan iguales. Renombrar el archivo solo cambia el nombre en el JSON.
5. Descarga ambos archivos en otra carpeta. Compara los resúmenes y verifica que el SHA-256 del detalle coincide con `detail.sha256` de la primera exportación. En PowerShell usa `Get-FileHash -Algorithm SHA256 metricscope-detail.csv` e ignora las diferencias entre mayúsculas y minúsculas. Con la misma revisión, origen y configuración, cada descarga debe coincidir byte a byte con su primera copia.

Consulta el [contrato de exportación](docs/arquitectura/DATOS-Y-EXPORTACION.md) para interpretar las 18 columnas y los códigos.
