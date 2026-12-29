import Anthropic from '@anthropic-ai/sdk';
import { INSTRUCCIONES, contexto } from '../public/instrucciones.js';

const MAX_PREGUNTA = 1000;
const MAX_RESPUESTA = 6000;
const MAX_DATOS = 1500;
const MAX_MENSAJES = 11;
const LIMITE = { veces: 15, ventana: 10 * 60 * 1000 };
const visitas = new Map();

const json = (status, cuerpo) =>
  Response.json(cuerpo, { status, headers: { 'Cache-Control': 'no-store' } });

// Freno básico contra abusos, por copia del servidor. El límite de gasto
// de verdad se pone en la cuenta de la API.
function demasiadas(ip, ahora = Date.now()) {
  for (const [clave, v] of visitas) if (ahora - v.desde > LIMITE.ventana) visitas.delete(clave);
  const v = visitas.get(ip) ?? { desde: ahora, veces: 0 };
  v.veces += 1;
  visitas.set(ip, v);
  return v.veces > LIMITE.veces;
}

function validar(cuerpo) {
  const { mensajes, datos } = cuerpo ?? {};
  if (!Array.isArray(mensajes) || !mensajes.length || mensajes.length > MAX_MENSAJES) return null;
  const bien = mensajes.every(
    (m, i) =>
      m?.role === (i % 2 ? 'assistant' : 'user') &&
      typeof m.content === 'string' &&
      m.content.trim() &&
      m.content.length <= (i % 2 ? MAX_RESPUESTA : MAX_PREGUNTA),
  );
  if (!bien || mensajes.length % 2 === 0) return null;
  if (datos !== undefined && (typeof datos !== 'string' || datos.length > MAX_DATOS)) return null;
  return { mensajes: mensajes.map(({ role, content }) => ({ role, content })), datos };
}

export async function responder(request, crearCliente = () => new Anthropic()) {
  const origen = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (origen && host && URL.parse(origen)?.host !== host) return json(403, { error: 'Origen no permitido.' });

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  if (demasiadas(ip)) return json(429, { error: 'Has hecho muchas preguntas seguidas. Espera unos minutos.' });

  const valido = validar(await request.json().catch(() => null));
  if (!valido) return json(400, { error: 'No he podido leer la pregunta. Prueba con una más corta.' });

  try {
    const respuesta = await crearCliente().beta.messages.create({
      model: 'claude-opus-5-6',
      max_tokens: 8000,
      output_config: { effort: 'low' },
      // Si el modelo declina por error una pregunta de salud, la API prueba con otro.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: [INSTRUCCIONES, contexto(valido.datos)].filter(Boolean).join('\n\n'),
      messages: valido.mensajes,
    });
    const texto = respuesta.content
      .filter((b) => b.type === 'text')
      .map((b) => b.text)
      .join('')
      .trim();
    if (respuesta.stop_reason === 'refusal' || !texto)
      return json(200, { texto: 'No puedo responder a eso. Si te preocupa tu salud, consulta con una profesional sanitaria.' });
    return json(200, { texto });
  } catch (error) {
    // Solo se registra el tipo de fallo, nunca la pregunta.
    console.error('Error de la IA:', error?.name, error?.status ?? '');
    if (error instanceof Anthropic.RateLimitError)
      return json(429, { error: 'La IA está muy solicitada. Prueba dentro de un minuto.' });
    if (error instanceof Anthropic.APIConnectionError)
      return json(502, { error: 'No he podido conectar con la IA. Inténtalo de nuevo.' });
    if (error instanceof Anthropic.APIError && error.status !== 401)
      return json(502, { error: 'La IA no ha podido responder. Inténtalo de nuevo.' });
    return json(503, { error: 'La IA todavía no está configurada: falta la clave de la API en el servidor.' });
  }
}

export const POST = (request) => responder(request);
