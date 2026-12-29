# Regla Hoy

Calendario menstrual sencillo para móvil y ordenador, con tres pestañas:

- **Hoy**: cuántos días faltan para la próxima regla, calendario y registro de regla y síntomas, qué días bajar el ritmo en el deporte y consejos para el dolor.
- **Tu perfil**: unas preguntas la primera vez que se entra, para adaptar las frases, los cálculos y los consejos.
- **PDF**: el historial se descarga desde su pestaña.
- **Historial**: ciclos anteriores, duración y patrones que se repiten.
- **Pregunta**: una IA (Claude) responde dudas sobre la regla y el ciclo.

Es una aplicación web instalable: se abre en el navegador y se puede añadir a la pantalla de inicio. El calendario funciona sin conexión; la IA necesita internet.

## Probarla en tu ordenador

Necesitas [Node.js](https://nodejs.org) 20.12 o posterior.

```bash
npm install
cp .env.example .env   # y pega tu clave de la API de Claude en .env
npm start              # abre http://localhost:3000
```

Sin clave, todo funciona menos las respuestas de la IA. Pruebas automáticas: `npm test`.

## Publicarla

**En GitHub Pages** funciona el calendario, pero no la IA: Pages no puede guardar la clave en secreto. El `index.html` de la raíz lleva a la app.

**Con la IA:**

El repositorio está preparado para [Vercel](https://vercel.com): importa el repositorio, añade la variable `ANTHROPIC_API_KEY` y publica. `public/` es la app y `api/preguntar.js` la ruta de la IA. En cualquier otro servidor con Node, usa `npm start`.

Antes de compartir el enlace, pon un **límite de gasto** en la [consola de Claude](https://platform.claude.com): cada pregunta tiene un coste y el freno incluido (15 preguntas cada 10 minutos por conexión) es básico.

## Privacidad

- El calendario y los síntomas se guardan solo en el dispositivo. No hay cuentas ni base de datos.
- Las preguntas se envían a la IA. Los datos del ciclo solo se añaden si se marca «Usar los datos de mi ciclo», que viene desactivado.
- El servidor no guarda las preguntas. Anthropic, que procesa la IA, puede conservarlas 30 días con el modelo elegido.
- Son datos de salud: antes de abrirla al público hacen falta una política de privacidad y una revisión del RGPD.

Las fechas son estimaciones y no sirven como método anticonceptivo. La IA no sustituye a una consulta médica.
