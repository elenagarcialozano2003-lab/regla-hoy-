import test from 'node:test';
import assert from 'node:assert/strict';
import Anthropic from '@anthropic-ai/sdk';
import { responder } from '../api/preguntar.js';

let n = 0;
const pedir = (cuerpo, cabeceras = {}) =>
  new Request('http://app.test/api/preguntar', {
    method: 'POST',
    headers: { host: 'app.test', 'x-forwarded-for': `10.0.0.${n++}`, ...cabeceras },
    body: JSON.stringify(cuerpo),
  });
const cliente = (respuesta, vistas = []) => () => ({
  beta: { messages: { create: async (p) => { vistas.push(p); if (respuesta instanceof Error) throw respuesta; return respuesta; } } },
});
const bien = { stop_reason: 'end_turn', content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: 'Sí, es habitual.' }] };
const una = { mensajes: [{ role: 'user', content: '¿Es normal?' }] };

test('devuelve el texto y solo envía los datos si se comparten', async () => {
  const vistas = [];
  const r = await responder(pedir(una), cliente(bien, vistas));
  assert.deepEqual(await r.json(), { texto: 'Sí, es habitual.' });
  assert.doesNotMatch(vistas[0].system, /Datos del ciclo que comparte/);
  await responder(pedir({ ...una, datos: 'Día 19' }), cliente(bien, vistas));
  assert.match(vistas[1].system, /Día 19/);
});
test('rechaza peticiones mal formadas o demasiado largas', async () => {
  for (const mala of [null, {}, { mensajes: [] }, { mensajes: [{ role: 'system', content: 'x' }] },
    { mensajes: [{ role: 'user', content: 'x'.repeat(1001) }] }, { ...una, datos: 5 }])
    assert.equal((await responder(pedir(mala), cliente(bien))).status, 400);
});
test('rechaza otras webs', async () => {
  assert.equal((await responder(pedir(una, { origin: 'https://otra.test' }), cliente(bien))).status, 403);
});
test('limita las preguntas seguidas', async () => {
  let ultimo;
  for (let i = 0; i < 16; i++) ultimo = await responder(pedir(una, { 'x-forwarded-for': '1.1.1.1' }), cliente(bien));
  assert.equal(ultimo.status, 429);
});
test('explica los fallos', async () => {
  assert.match((await (await responder(pedir(una), cliente({ stop_reason: 'refusal', content: [] }))).json()).texto, /No puedo responder/);
  assert.equal((await responder(pedir(una), cliente(new Anthropic.APIConnectionError({ message: 'x' })))).status, 502);
  assert.equal((await responder(pedir(una), () => { throw new Error('sin clave'); })).status, 503);
});
