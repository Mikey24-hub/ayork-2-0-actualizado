# AYORK 2.0

Aplicación web independiente de prediseño y documentación eléctrica, lista para ejecutarse desde cualquier navegador mediante **GitHub Pages** o de forma local sin instalación ni servidor.

## Ejecutar en línea

- **Esta copia (GitHub Pages):** https://mikey24-hub.github.io/ayork-2-0-actualizado/
- **Repositorio nuevo:** https://github.com/Mikey24-hub/ayork-2-0-actualizado

## Ejecutar localmente

1. Clona o descarga este repositorio.
2. Abre [`index.html`](index.html) (o [`AYORK.html`](AYORK.html)) en Chrome, Edge o Firefox.
3. Los proyectos se guardan localmente en el navegador usando `localStorage`.
4. Usa **Respaldo JSON** dentro de la app para exportar e importar tus proyectos en cualquier equipo.

## Novedades implementadas (módulos B a M)

- **B. Datos del proyecto y zonas**: selector de departamento/municipio de Colombia (temperatura, altitud, salinidad, operador de red, todo editable), confirmación con factura, transformador (kVA), Icc disponible, cuentas y fecha de inicio de obra.
- **C. Cuadro de cargas**: desglose de demanda por tipo de carga con factor y sustento, reserva para ampliaciones (%), duplicar circuito e importación CSV/Excel.
- **D. Equilibrio de fases**: rebalanceo automático respetando circuitos fijos, comparativa antes/después, reparto de apartamentos por fase y armónicos en el neutro.
- **E. Conductores y canalizaciones**: explicación automática de por qué se descarta cada calibre.
- **F. Protecciones**: matriz orientativa GFCI, AFCI, diferenciales y DPS.
- **G. Puesta a tierra**: medición Wenner multi-separación con suelo por capas, animación SVG, tensiones de paso/contacto IEEE 80 y comparativa de electrodos.
- **H. Unifilar**: exportación a AutoCAD (`.dxf`).
- **I. Armados BT y MT**: resumen consolidado y referencia a los 13 PDF locales en `docs/normas/`.
- **J. Otros cálculos**: iluminación RETILAP, riesgo de rayos y presupuesto preliminar.
- **K. Informes y Excel**: exportación a Excel (`.xls`).
- **L. Diseño y uso**: barra de avance global del proyecto, modo claro/oscuro y funcionamiento sin internet.
- **M. Calidad y seguridad**: pruebas automáticas en `tests/ayork_tests.js` y autodiagnóstico en la app.

## Contenido del repositorio

- `index.html` / `AYORK.html`: aplicación web independiente (sin librerías externas).
- `AYORK_logo.svg`: logotipo SVG de la aplicación.
- `CodePen_HTML.html`, `CodePen_CSS.css`, `CodePen_JS.js`: archivos separados listos para CodePen.
- `ROADMAP.md`: hoja de ruta con casillas de verificación (B a M).
- `tests/ayork_tests.js`: pruebas automáticas contra casos hechos a mano.
- `Diseno_Electrico_Plantilla_CORREGIDA.xlsx`: plantilla Excel corregida sin datos de ejemplo en verificaciones.
- `Diseno_Electrico_Ejemplo_MARCADO.xlsx`: libro ilustrativo marcado expresamente como ejemplo.
- `registro_normativo.json`: base normativa, alcance y limitaciones.
- `LEEME.txt`: notas de entrega original.
- `INFORME_QA.txt`: comprobaciones automatizadas y pruebas funcionales recomendadas.

## Criterios y seguridad

- RETIE consultado: Resolución 40284 del 23-jun-2026, publicada en el Diario Oficial el 1-jul-2026.
- AYORK es una herramienta de apoyo de prediseño y documentación; **no declara «CUMPLE RETIE»**.
- El diseño, construcción, declaración de cumplimiento y certificación deben estar a cargo de las personas y organismos competentes conforme al RETIE y a la legislación profesional aplicable.
