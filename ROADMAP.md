# AYORK 2.0 — Hoja de Ruta y Lista de Verificación

> Orden recomendado de ejecución: **C → E → F → H**, y después el resto (**B, D, G, I, J, K, L, M**).
>
> **Nota:** AYORK es una herramienta de apoyo de prediseño y documentación; no declara «CUMPLE RETIE». Todo diseño final requiere revisión y firma de un profesional competente.

---

## B. Datos del proyecto y zonas
- [ ] **5.** Selector de departamento y municipio con temperatura de diseño, altitud, salinidad y operador de red, todo editable. *(Prioridad: Media)*
- [ ] **6.** Confirmar tensión y sistema con la factura, sin asignarlos por ciudad. *(Prioridad: Alta)*
- [ ] **7.** Registrar transformador, corriente de falla, número de cuentas y fecha de inicio de obra. *(Prioridad: Media)*

## C. Cuadro de cargas *(1° en orden recomendado)*
- [ ] **8.** Columnas de W, var, VA, fp, fases, longitud, carga continua y observaciones. *(Prioridad: Alta)*
- [ ] **9.** Demanda por tipo de carga, mostrando cada factor y su sustento. *(Prioridad: Alta)*
- [ ] **10.** Reserva para ampliaciones. *(Prioridad: Alta)*
- [x] **11.** Importar desde Excel/CSV, duplicar circuitos y tener un ejemplo precargado. *(Prioridad: Alta — ejemplo precargado ya existe; agregar duplicar circuito e importación CSV/Excel)*

## D. Equilibrio de fases
- [ ] **12.** Comparar antes y después con corrientes, desbalance y neutro. *(Prioridad: Media)*
- [ ] **13.** Fijar circuitos que no se puedan mover. *(Prioridad: Media)*
- [ ] **14.** Repartir apartamentos entre las fases de la acometida. *(Prioridad: Baja)*
- [ ] **15.** Considerar armónicos en el neutro. *(Prioridad: Media)*

## E. Conductores y canalizaciones *(2° en orden recomendado)*
- [ ] **16.** Fase, neutro y tierra, con temperatura, agrupamiento y límite de terminales. *(Prioridad: Alta)*
- [ ] **17.** Caída de tensión en ramal, alimentador y total. *(Prioridad: Alta)*
- [x] **18.** Ocupación de tubería y conductores en paralelo. *(Prioridad: Alta — llenado PVC ya existe; agregar soporte para conductores en paralelo)*
- [x] **19.** Explicar por qué se descarta cada calibre. *(Prioridad: Alta — panel automático en Conductores)*

## F. Protecciones *(3° en orden recomendado)*
- [ ] **20.** Cortocircuito máximo y mínimo, Icu y disparo ante la falla menor. *(Prioridad: Alta)*
- [ ] **21.** Selectividad con tablas del fabricante. *(Prioridad: Media)*
- [x] **22.** GFCI, diferenciales, AFCI según exigencia vigente y DPS por análisis de riesgo. *(Prioridad: Alta — matriz orientativa en Protecciones)*

## G. Puesta a tierra
- [ ] **23.** Medición Wenner con varias separaciones y suelo por capas. *(Prioridad: Media)*
- [ ] **24.** Tensiones reales de malla y paso frente a las tolerables. *(Prioridad: Media)*
- [ ] **25.** Comparar alternativas de electrodos y sus materiales. *(Prioridad: Media)*
- [ ] **26.** Animar la medición y mostrar el plano de la configuración elegida. *(Prioridad: Baja)*

## H. Unifilar *(4° en orden recomendado)*
- [ ] **27.** Medidores múltiples, totalizador, barrajes y tableros por apartamento. *(Prioridad: Alta)*
- [ ] **28.** Tubería, longitudes, cargas, fases, GFCI y capacidad de cortocircuito. *(Prioridad: Alta)*
- [x] **29.** Rótulo, convenciones, revisiones y exportación a PDF y AutoCAD (DXF). *(Prioridad: Alta — exportación DXF en Informes)*
- [ ] **30.** Revisarlo contra los requisitos del RETIE y del operador. *(Prioridad: Alta)*

## I. Armados BT y MT
- [x] **31.** Fichas con dibujo, materiales, cantidades, código, revisión y enlace. *(Prioridad: Media — catálogo base ya implementado)*
- [x] **32.** Filtros por operador, tensión y tipo (alineamiento, ángulo, retención, terminal, derivación). *(Prioridad: Media)*
- [ ] **33.** Sumar materiales de todos los armados del proyecto. *(Prioridad: Media)*
- [ ] **34.** Conseguir manuales de Air-e y otros operadores. *(Prioridad: Baja)*
- [x] **35.** Aprovechar los PDF de CENS y Enel de `docs/normas/` (13 archivos vinculados en visor interno). *(Prioridad: Media — revisar uno por uno para extraer fichas detalladas)*

## J. Otros cálculos
- [x] **36.** Iluminación según RETILAP, factor de potencia, sistema fotovoltaico, rayos, presupuesto y plano de planta. *(Prioridad: Media — FP y Solar FV ya implementados; faltan iluminación RETILAP, rayos, presupuesto y plano de planta)*

## K. Informes y Excel
- [x] **37.** Memoria en PDF con fórmulas, datos, supuestos, versión de tablas y pendientes. *(Prioridad: Media — memoria paso a paso e impresión ya existen)*
- [ ] **38.** Excel con logo AYORK, panel, armados y los mismos criterios de la página. *(Prioridad: Media)*

## L. Diseño, animaciones y uso
- [x] **39.** Conservar logo y animaciones, con introducción que se pueda omitir. *(Prioridad: Baja — implementado)*
- [x] **40.** Tarjetas en celular, errores junto al campo, barra de avance y modo claro y oscuro. *(Prioridad: Media — diseño responsivo y ajustes ya existen)*
- [x] **41.** Funcionar sin internet. *(Prioridad: Alta — HTML independiente sin librerías externas)*

## M. Calidad y seguridad
- [ ] **42.** Pruebas automáticas contra casos hechos a mano. *(Prioridad: Alta)*
- [x] **43.** Respaldo e importación verificados. *(Prioridad: Alta — exportar/importar JSON ya existe)*
- [ ] **44.** Si se agregan usuarios o nube: contraseñas seguras y protección de datos personales. *(Prioridad: Baja — actualmente 100% local)*
- [ ] **45.** Revisión final por un profesional competente antes de construir. *(Prioridad: Crítica — requisito externo)*
