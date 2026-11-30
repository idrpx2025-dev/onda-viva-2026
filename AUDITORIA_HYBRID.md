# Evolution Hybrid Cloud
- Cloud prioritario para preguntas libres en el origen GitHub Pages autorizado. No requiere descargar Qwen para consultar la nube.
- Identidad determinista y respaldo Qwen si se ha activado; si no está disponible, se informa y la bitácora sigue operativa.
- No se transmite automáticamente el historial ni el contexto de la bitácora. Las preguntas libres sí se transmiten a Cloudflare. Evitar datos personales. Las consultas de dominio y las escrituras permanecen locales.
- Pruebas: 12/12 reglas, 26/26 flujos de interfaz con almacenamiento y WebLLM simulados, 24 bloques de sintaxis, 9/9 pruebas del conector con transporte simulado.
- Pendiente: prueba real del chat integrado desde GitHub Pages, comprobación móvil física y promoción a raíz. La inferencia remota directa ya fue verificada por el usuario antes de esta integración; no se repitió desde este entorno.
- El servidor remoto tiene limitación aproximada por IP, no una garantía de cuota global. El núcleo comercial adquirido no fue proporcionado.

## Revisión de disponibilidad V3
- La frase «que eprosan esta libre hoy?» y variantes con libre/disponible se dirigen al núcleo local antes de consultar el modelo remoto.
- La consulta lee la bitácora vigente, considera titular y relevo cubierto como compromisos registrados (criterio conservador), excluye personas inactivas y distingue cupo semanal de tres relevos. Una fecha sin hora consulta el día completo; una hora sola consulta ese instante. No presupone calendarios externos ni disponibilidad personal confirmada.
- Las consultas de disponibilidad no escriben datos ni envían los registros a Cloudflare. El modelo Cloud sigue siendo principal para preguntas generales. Qwen queda en opciones avanzadas, sin descarga automática.
- Verificado: 12/12 reglas, 9/9 integración híbrida simulada, 24 bloques de sintaxis, 26/26 flujos Chromium con cero excepciones (almacenamiento y modelo simulados), nueva prueba de disponibilidad en ambos motores PC/móvil (errores de escritura, datos reales de prueba, cupo, franja, inactivos, datos vacíos y ausencia de cambios).
- Pendiente: comprobar desde GitHub Pages, en teléfono físico, y con los registros del usuario. No se cambió el servidor Cloudflare ni la versión oficial ni el video.


## V4
Corrección de normalización de consultas de disponibilidad en PC y móvil. Se oculta el panel Qwen y se deshabilita su activación y uso como respaldo. Cloudflare es el único motor generativo; las consultas de bitácora permanecen en el navegador. Las pruebas anteriores son históricas; ver pruebas de disponibilidad y hybrid actualizadas.
