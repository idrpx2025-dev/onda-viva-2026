# Auditoría de Evolution Web — 30/11/2026

Base: Onda_Viva_Entrega_Oficial/app.html, previamente auditada. Se mantuvieron las reglas Radio y la interfaz original. Se integraron el chat e historial de Evolution, la descarga opcional de WebLLM, las propuestas de relevo y su validación al confirmar. Se corrigió el botón flotante del jurado que cubría el chat. No se publicó en GitHub ni se modificó el video.

## Evidencia de esta revisión

- 12/12 pruebas de reglas originales, ejecutadas en la nueva app (Node).
- 26/26 flujos de Chromium: 16 del asistente y modo jurado, 10 de regresión de las interfaces originales. Ver `pruebas/resultados_interfaz.json`.
- Cero excepciones JavaScript capturadas durante dichos flujos.
- El modelo y almacenamiento se simularon en las pruebas de navegador. Se ejecutaron las interfaces y las reglas reales, incluidas las escrituras de bitácora en el almacenamiento de prueba. No se simuló una inferencia real para afirmar que estaba verificada.
- La navegación HTTP/HTTPS está bloqueada en el entorno de prueba (ERR_BLOCKED_BY_ADMINISTRATOR); la descarga del CDN no pudo completarse (DNS bloqueado). No se verificó una GPU física ni un modelo descargado. La impresión se verificó como llamada al diálogo, no como archivo PDF final.

## Requisitos del concurso

| Nivel | Requisito | Evidencia actual |
|---|---|---|
| 1 | Formulario completo | Alta y edición en UI, validaciones en Node |
| 1 | Validaciones | Pruebas de campos, fechas, horas y personas distintas |
| 1 | Tres relevos por semana | Cuarto bloqueado, editar y nueva semana permitidos |
| 1 | Orden descendente | Prueba de reglas |
| 1 | Sugerir y confirmar borrado | Propuesta, confirmación, cancelación y borrado UI |
| 1 | Persistencia | Cambio de interfaz con almacenamiento simulado; falta recarga/cierre en origen real |
| 1 | Contadores | Prueba de resumen |
| 1 | Borrar datos de ejemplo | Regla de vaciado; prueba UI y restauración en auditoría base |
| 1 | PC y móvil | UI Chromium PC y 390 px; falta iOS/Android real |
| 2 | Búsqueda y filtros | UI con persona, programa, estado, fecha inicial y texto; revisar fecha final y combinaciones |
| 2 | Resumen mensual | UI visible, reglas de conteo y duración |
| 2 | Alertas | Hoy y mañana visibles con datos de ejemplo |
| 2 | Catálogos | Alta, edición y baja en ambos catálogos |
| 2 | CSV | Descarga real y contenido, prueba de escapado |
| 3 | Cruces | Regla de bloqueo y horarios consecutivos |
| 3 | Backup/restore | Regla de ida y vuelta, rechazo de copia inválida; prueba UI en auditoría base |
| 3 | Equidad | Regla de contadores y saldo, sección base |
| 3 | Impresión/PDF | Llamada a impresión probada, revisar archivo impreso |
| 3 | Gráficas | Reporte original preservado, visualización en auditoría base |

Los 19 requisitos tienen implementación; esto no implica certificación íntegra ni nota oficial. El modelo adquirido que menciona el usuario no se ha inspeccionado; la solución usa el código disponible de Onda Viva y WebLLM.

## Prueba de aceptación real antes de promover a la raíz

1. Publicar la copia de prueba y abrir en Brave/Chrome/Edge actualizado con aceleración gráfica habilitada. Usar datos ficticios.
2. Abrir IA, activar modelo ligero, esperar descarga. Confirmar estado preparado. Preguntar «¿Cuánto es 2 más 2?» y otra pregunta libre; revisar que no hay error y que las respuestas son razonables.
3. Consultar pendientes, elegir una opción, cancelar, volver a consultar, autorizar y verificar en bitácora. Comprobar que no se supera el máximo semanal ni hay cruces.
4. Crear un chat nuevo, buscar uno anterior, cerrar y volver a abrir, cambiar PC/móvil. Recargar y verificar persistencia nativa.
5. Probar móvil real, restaurar un respaldo, imprimir reporte a PDF, verificar animaciones y compatibilidad. Confirmar que la app base funciona con IA desactivada o incompatible.
6. Promover solo si la prueba de aceptación es satisfactoria. El video ya existente se entrega aparte. Revisar permiso del enlace, duración, narraciones y condiciones del formulario.

Comprobación adicional: 24 bloques JavaScript aprobaron `node --check`.
