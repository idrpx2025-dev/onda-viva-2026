# Onda Viva Studio · Evolution Web

Web Challenge 2026 — Relevos al aire, Colegio Monterrosales.
Concepto original: Sofía Lozano. Diseño y desarrollo: Matthew Rodriguez.

## Abrir el proyecto

Abre `index.html` o `app.html`. Para usar la IA y conservar los datos de forma fiable, utiliza el sitio publicado por HTTPS en GitHub Pages. El archivo HTML contiene los dos diseños, su CSS, JavaScript, fuentes e imágenes integrados. La bitácora funciona sin descargar el modelo. El video del concurso se entrega aparte por enlace y no está incluido en este ZIP.

## Aplicación base

Registro y edición de relevos, validaciones, máximo de tres relevos por semana, detección de cruces, sugerencias, búsqueda y filtros, alertas de hoy y mañana, gestión de personas y programas, CSV, respaldo JSON, resumen mensual, equidad, gráficas e impresión. PC y móvil comparten la misma bitácora. Modo jurado y práctica temporal conservados. Los datos de ejemplo son ficticios.

## Evolution Intelligence Web

1. Abre Evolution IA en PC o IA junto a Equipo en móvil.
2. Pulsa Activar IA solo si deseas descargar el modelo. Se ofrecen Qwen2.5 0.5B (ligero) y 1.5B (estándar). Se usa precisión de 4 bits y se selecciona la variante compatible con shader-f16 o FP32. El tamaño y memoria de cada variante varían; consulta el catálogo de WebLLM.
3. Espera hasta que indique IA local preparada. La primera descarga requiere Internet y puede demorar según conexión y hardware. Las descargas se gestionan mediante el runtime y su caché; el navegador puede liberar la caché.
4. Pregunta, por ejemplo, «¿Cuánto es 2 más 2?» o «¿Qué relevos están pendientes?». Las consultas claras de bitácora se resuelven por reglas; el modelo puede interpretar frases ambiguas y responder preguntas generales. El modelo pequeño puede equivocarse.
5. Para un relevo, el núcleo propone una opción y la coordinadora comprueba disponibilidad real y pulsa Autorizar y guardar. No hay escritura directa desde el modelo. Las reglas se vuelven a comprobar al confirmar. No consulta calendarios externos.
6. El menú ☰ guarda conversaciones locales, permite buscar, abrir, crear y eliminar. No sincroniza entre dispositivos. Las propuestas antiguas se muestran como referencia y requieren una consulta nueva.

No requiere instalar Python, Ollama, Node ni configurar API keys para el uso de la web. No requiere servidor de inferencia. Sí requiere navegador con WebGPU y suficiente memoria para el modelo. Si falla, continúa el motor de reglas y la app conserva sus funciones. Esta versión adapta a JavaScript el núcleo de reglas desarrollado para Onda Viva; no certifica la integración de un núcleo comercial adquirido, cuyo código y licencia no se han facilitado.

### Dependencias y privacidad

El runtime se importa bajo demanda desde `https://esm.run/@mlc-ai/web-llm@0.2.89`. WebLLM descarga los pesos y binarios del modelo desde sus proveedores de recursos. Los prompts se pasan al motor local en memoria, no a una API de inferencia en la implementación de Onda Viva. Las solicitudes de descarga sí son externas; se depende de la disponibilidad y seguridad de la librería y del navegador. La bitácora, tema e historial se conservan en el navegador; exporta una copia JSON para llevar la bitácora a otro equipo. El historial del chat es independiente de ese respaldo.

Referencias: https://webllm.mlc.ai/docs/user/get_started.html y https://webllm.mlc.ai/models/ . WebLLM y Qwen2.5 pertenecen a sus respectivos proyectos; no se atribuyen como propiedad exclusiva de Onda Viva. Los pesos del modelo no se redistribuyen en este paquete. Revisa sus licencias en los repositorios originales.

## Arquitectura

- `app.html`: interfaz completa autocontenida; los documentos `ov-source-desktop` y `ov-source-mobile` comparten `Radio`.
- `Radio`: valida datos, horarios, carga y equidad. `cambiar` persiste la mutación después de revalidar.
- `CoreAnswer`: consultas y selección de candidatos deterministas; no accede a calendarios externos.
- `EvolutionAI` / `EvolutionWebFactory`: puente único de inferencia WebLLM, compartido entre las dos interfaces, con comprobación de WebGPU y estados de carga/error.
- `OVUnified` / `OVWow`: cambio de interfaz y modo jurado.
- `pruebas/reglas.cjs`: 12 pruebas automatizadas de reglas (Node solo para desarrollo).
- `pruebas/resultados_interfaz.json`: resultados de 26 flujos en Chromium, con modelo y almacenamiento simulados.
- `AUDITORIA_WEB.md`: resultados y límites de esta revisión. `AUDITORIA_BASE.md`: historial de la auditoría de la versión original.

## Publicación y entrega

Utiliza el script de PowerShell separado para publicar primero en `evolution-web/`. Esa copia usa claves de datos de prueba distintas de las oficiales. Prueba WebGPU, el modelo, las preguntas y las asignaciones en un navegador real. Si pasa, puedes publicar en la raíz con el modo Oficial. El video existente del repositorio no se reemplaza ni se borra. El formulario requiere el enlace público del video final de 4:58 y el ZIP con nombre Grado_Apellido_Nombre.zip. No envíes el formulario hasta revisar todos los enlaces.

## Evolution Hybrid Cloud
La versión híbrida prioriza Cloudflare para preguntas libres en el origen GitHub Pages autorizado. Activa Qwen local como respaldo opcional. Las reglas y autorizaciones de la bitácora permanecen locales. El historial se conserva en el navegador y no se envía automáticamente al servidor. Consulte AUDITORIA_HYBRID.md. En file:// se utiliza el modo local; pruebe la nube en GitHub Pages.

## Revisión de disponibilidad V3
- La frase «que eprosan esta libre hoy?» y variantes con libre/disponible se dirigen al núcleo local antes de consultar el modelo remoto.
- La consulta lee la bitácora vigente, considera titular y relevo cubierto como compromisos registrados (criterio conservador), excluye personas inactivas y distingue cupo semanal de tres relevos. Una fecha sin hora consulta el día completo; una hora sola consulta ese instante. No presupone calendarios externos ni disponibilidad personal confirmada.
- Las consultas de disponibilidad no escriben datos ni envían los registros a Cloudflare. El modelo Cloud sigue siendo principal para preguntas generales. Qwen queda en opciones avanzadas, sin descarga automática.
- Verificado: 12/12 reglas, 9/9 integración híbrida simulada, 24 bloques de sintaxis, 26/26 flujos Chromium con cero excepciones (almacenamiento y modelo simulados), nueva prueba de disponibilidad en ambos motores PC/móvil (errores de escritura, datos reales de prueba, cupo, franja, inactivos, datos vacíos y ausencia de cambios).
- Pendiente: comprobar desde GitHub Pages, en teléfono físico, y con los registros del usuario. No se cambió el servidor Cloudflare ni la versión oficial ni el video.


V4: Cloudflare único motor generativo; reglas de bitácora en navegador; sin activación ni descarga de Qwen.
