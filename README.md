# Regla Hoy

Calendario menstrual sencillo para móvil y ordenador. Tampi, un tampón gigante que sonríe, hace las preguntas y acompaña por la app.

- **Hoy**: cuántos días faltan para la próxima regla, calendario, síntomas, copas y tabaco, deporte y consejos para el dolor.
- **Historial**: ciclos anteriores, patrones que se repiten y descarga en PDF.
- **Estirar**: seis estiramientos animados para el dolor de regla, sueltos o en una rutina guiada.
- **Tu perfil**: unas preguntas la primera vez que se entra, para adaptar las frases, los cálculos y los consejos.

Es una aplicación web instalable: se abre en el navegador, se puede añadir a la pantalla de inicio y funciona sin conexión. GitHub Pages la sirve tal cual; el `index.html` de la raíz lleva a la app.

## Probarla en tu ordenador

Con [Node.js](https://nodejs.org) 20.12 o posterior: `npm start` y abre http://localhost:3000. Pruebas: `npm test`.

## Privacidad

El calendario, los síntomas, las copas, el tabaco y el perfil se guardan solo en el dispositivo. No hay cuentas ni base de datos, y nada se envía a ningún sitio.

Las fechas son estimaciones y no sirven como método anticonceptivo. Los consejos no sustituyen a una consulta médica.
