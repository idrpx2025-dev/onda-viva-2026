# Evolution Hybrid Cloud
- Cloud prioritario para preguntas libres en el origen GitHub Pages autorizado. No requiere descargar Qwen para consultar la nube.
- Identidad determinista y respaldo Qwen si se ha activado; si no está disponible, se informa y la bitácora sigue operativa.
- No se transmite automáticamente el historial ni el contexto de la bitácora. Las preguntas libres sí se transmiten a Cloudflare. Evitar datos personales. Las consultas de dominio y las escrituras permanecen locales.
- Pruebas: 12/12 reglas, 26/26 flujos de interfaz con almacenamiento y WebLLM simulados, 24 bloques de sintaxis, 9/9 pruebas del conector con transporte simulado.
- Pendiente: prueba real del chat integrado desde GitHub Pages, comprobación móvil física y promoción a raíz. La inferencia remota directa ya fue verificada por el usuario antes de esta integración; no se repitió desde este entorno.
- El servidor remoto tiene limitación aproximada por IP, no una garantía de cuota global. El núcleo comercial adquirido no fue proporcionado.
