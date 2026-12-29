// Conecta con la IA: en la vista previa de Claude usa la IA de la propia página;
// en la app publicada usa nuestro servidor, que guarda la clave.
import { INSTRUCCIONES, contexto } from './instrucciones.js';

// GitHub Pages solo sirve archivos: ahí no hay servidor que pueda guardar la clave.
export const SIN_SERVIDOR = location.hostname.endsWith('.github.io');

export async function preguntar(mensajes, datos) {
  if (window.claude?.use) {
    const pedir = await window.claude.use('sample');
    if (!pedir) throw new Error('La IA no está disponible en esta vista.');
    const [primero, ...resto] = mensajes;
    const inicio = [INSTRUCCIONES, contexto(datos), `Pregunta: ${primero.content}`].filter(Boolean).join('\n\n');
    try {
      const { text } = await pedir([{ role: 'user', content: inicio }, ...resto]);
      return text;
    } catch (e) {
      throw new Error(
        e?.code === 'not_granted' ? 'Para responder, la página necesita tu permiso para usar Claude.'
        : e?.code === 'rate_limited' ? 'Has hecho muchas preguntas seguidas. Espera un poco.'
        : 'La IA no ha podido responder. Inténtalo de nuevo.');
    }
  }
  if (SIN_SERVIDOR) throw new Error('La IA todavía no está conectada en esta versión.');
  let r;
  try {
    r = await fetch('/api/preguntar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mensajes, datos }),
    });
  } catch {
    throw new Error('No hay conexión. La IA necesita internet; tu calendario sigue funcionando.');
  }
  const cuerpo = await r.json().catch(() => ({}));
  if (!r.ok || !cuerpo.texto) throw new Error(cuerpo.error ?? 'La IA no está disponible ahora mismo.');
  return cuerpo.texto;
}
