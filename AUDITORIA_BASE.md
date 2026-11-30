# Auditoría técnica · Onda Viva Studio

Fecha de revisión: 29 de noviembre de 2026 (Panamá). Alcance: ZIP oficial facilitado por los participantes. No se ha modificado el repositorio remoto ni Evolution.

## Resultados reproducibles

- Sintaxis JavaScript: tres conjuntos de scripts (PC, móvil, contenedor) válidos mediante `node --check`.
- Módulo Radio: 12/12 pruebas aprobadas; las dos ediciones contienen el mismo módulo. Ejecutar `node pruebas/reglas.cjs`.
- Interfaz: 10/10 flujos aprobados en Chromium de escritorio, con viewport de 1366 × 900 y 390 × 844. Cero excepciones JavaScript capturadas durante estos flujos.
- Limitación: el entorno de auditoría bloqueó navegación HTTP/HTTPS; el navegador recibió el HTML directamente y utilizó un sustituto compartido de localStorage. No equivale a comprobar persistencia nativa, reinicio del navegador ni despliegue remoto. Las pruebas de interfaz se hicieron con movimiento reducido y sin GPU; no certifican animaciones WebGL ni Safari real. Para impresión, se comprobó la llamada a `window.print()`, no el PDF resultante.
- Video: 157,1 segundos (2:37), H.264/AAC, 512 × 736. Se revisaron nueve fotogramas espaciados: muestran la demo de PC y móvil. No se verificó la narración completa ni que ambos integrantes aparezcan explicando. No se alteró el archivo MP4.

## Cambios respecto al ZIP recibido

1. Radar: no se inventan ejemplos si el modelo real está vacío.
2. Recorrido: se espera al documento srcdoc real antes de navegar, incluido cuando la interfaz se carga por primera vez. Se invalidan solicitudes anteriores de navegación.
3. Recorrido: cada edición inicia su práctica temporal cuando corresponde y, al finalizar o cancelar, recupera la bitácora real únicamente si el recorrido había iniciado esa práctica. Se respetan prácticas preexistentes.
4. Documentación de arquitectura y pruebas repetibles. No se sustituyeron los estilos originales ni los recursos multimedia; no se incorporaron dependencias de ejecución.

## Matriz de los 19 requisitos de las bases

**A**: evidencia automatizada directa (regla o flujo). **P**: evidencia parcial o código presente; falta probar en condiciones reales. Ningún estado equivale a una nota oficial del jurado.

| N.º | Requisito | Estado y evidencia |
| --- | --- | --- |
| 1 | Formulario con todos los datos | A: formulario visible y guardado de relevo pendiente sugerido; probar también registro nuevo. |
| 2 | Campos obligatorios, personas distintas, horas válidas | A: pruebas de validación de campos y horas. |
| 3 | Máximo de tres relevos por semana | A: cuarto turno bloqueado; editar uno existente y nueva semana permitidos. |
| 4 | Lista del más reciente al más antiguo | A: prueba de orden descendente. |
| 5 | Sugerencias y confirmación de borrado | P: sugerencia y guardado probados; confirmación de borrado individual presente en código, prueba manual pendiente. |
| 6 | Persistencia al recargar/cerrar | P: almacenamiento compartido simulado y cambio de interfaz probados; falta recarga/cierre con almacenamiento nativo. |
| 7 | Contadores por presentador | A: cálculo de hechos/recibidos probado. |
| 8 | Borrar datos de ejemplo | A: borrado confirmado y radar en cero, seguido de restauración. |
| 9 | Diseño adaptable | P: PC y móvil a 390 px probados en Chromium; faltan iOS/Safari y Android físicos. |
| 10 | Búsqueda y filtros | P: búsqueda y filtro por estado probados; filtros por persona, programa y rango presentes, verificar cada uno manualmente. |
| 11 | Resumen mensual | A: reglas de conteo y duración, reporte mensual visible. |
| 12 | Alerta de hoy y mañana | A: alertas de pendientes visibles con ejemplos relativos al día. |
| 13 | Administrar presentadores y programas | P: alta/edición/baja de presentador probadas; gestión de programas comparte flujo, verificar manualmente. |
| 14 | Exportación CSV | A: descarga real capturada, contenido verificado; prueba de escapado y seguridad de fórmulas. |
| 15 | Choques de horarios | A: cruce bloqueado y horas consecutivas permitidas. |
| 16 | Copia de seguridad y restauración | A: descarga, validación, restauración y rechazo de referencia inválida probados. |
| 17 | Saldo de equidad | A: contadores y cálculo base, sección de reporte visible. |
| 18 | Reporte imprimible / PDF | P: botón y llamada a impresión comprobados; revisar salida impresa real. |
| 19 | Gráficas | A: gráficas del reporte renderizadas. |

## Pruebas de interfaz realizadas (10/10)

1. Saltar la introducción de escritorio.
2. Cargar los 13 relevos ficticios y mostrar alertas pendientes.
3. Sugerir candidato y guardar un relevo pendiente.
4. Buscar un término inexistente y aplicar filtro por estado.
5. Descargar CSV y verificar contenido.
6. Mostrar reporte mensual, gráfica y llamar a impresión.
7. Añadir, editar y quitar un presentador ficticio.
8. Descargar JSON, borrar con confirmación, verificar radar en cero, restaurar JSON.
9. Cambiar a modo móvil, ver datos compartidos, navegar a 390 px.
10. Iniciar recorrido, pasar por PC y móvil, terminar y restaurar ambas prácticas.

## Comprobaciones finales antes de enviar

- [ ] Abrir la URL real de GitHub Pages en una ventana nueva, probar en PC y teléfono/iPad.
- [ ] Crear y editar un nuevo relevo ficticio, recargar, cerrar y volver a abrir: debe conservarse.
- [ ] Borrar un relevo: primero cancelar y después confirmar. No usar datos personales reales.
- [ ] Aplicar uno por uno los filtros por persona, programa y fechas; probar la creación, edición y baja de un programa.
- [ ] Imprimir un reporte o guardarlo como PDF y revisar que se vea completo.
- [ ] Probar las animaciones con el movimiento del sistema habilitado y deshabilitado; revisar la introducción en un equipo modesto.
- [ ] Verificar que ambos integrantes aparezcan explicando en el video, con una explicación del código y una decisión difícil. Si no aparecen, corregir el video sin exceder cinco minutos.
- [ ] Confirmar el canal de entrega con la organización. Enviar antes del 1 de diciembre según las bases.

No asignamos una calificación oficial de 100/100: la experiencia de uso, el código, el diseño y la creatividad serán evaluados por el jurado, y quedan comprobaciones manuales.

## Actualización de entrega (30 de noviembre de 2026)

Se sustituye el video anterior por el montaje final de 298,23 segundos, medido mediante ffprobe. Se actualiza la portada y la documentación. La auditoría funcional anterior corresponde al mismo app.html; no se han repetido todas las pruebas de navegador. No se ha confirmado la aceptación de narración sin cámara ni se ha verificado el despliegue remoto de esta actualización.
