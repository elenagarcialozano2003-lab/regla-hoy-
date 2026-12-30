import test from 'node:test';
import assert from 'node:assert/strict';
import { PRENDAS, SITIOS, falta, logros, puesto, textoFalta } from '../public/ropero.js';
import { DRAMAS, drama, momentoDrama } from '../public/dramas.js';
import { sumar } from '../public/ciclo.js';

const hoy = '2026-12-30';
test('ropero: solo cuentan días con regla o síntomas, sin repetir ni futuros', () => {
  const datos = { regla: ['2026-12-29', '2026-12-31'], sintomas: { '2026-12-29': ['Triste'], '2026-12-28': [], '2026-12-27': ['Antojos'] }, consumo: { '2026-12-20': { copas: 3 } } };
  assert.deepEqual(logros(datos, hoy), { dias: 2, estirar: 0 });
});
test('ropero: cada prenda tiene sitio, condición y dibujo, y solo se lleva la conseguida', () => {
  assert.equal(new Set(PRENDAS.map((p) => p.id)).size, PRENDAS.length);
  for (const p of PRENDAS) assert.ok(p.sitio in SITIOS && !!p.dias !== !!p.estirar && p.dibujo && !/undefined|NaN/.test(p.dibujo + (p.atras ?? '')), p.id);
  const datos = { regla: ['2026-12-29'], sintomas: {}, estirados: 2, ropa: { ojos: 'sol', cabeza: 'corona', cuerpo: 'tutu' } };
  assert.deepEqual(Object.values(puesto(datos, hoy)).map((p) => p.id), ['sol']);
  const tutu = PRENDAS.find((p) => p.id === 'tutu');
  assert.equal(textoFalta(tutu, logros(datos, hoy)), 'Haz 1 estiramiento más');
  assert.equal(falta(tutu, { dias: 0, estirar: 3 }), 0);
});
test('dramas: cambia cada día, respeta la tristeza y no bromea con retrasos largos', () => {
  const r = { conRegla: false, faltan: 12, dia: 17, duracion: 5 };
  for (let i = 0; i < 40; i++) assert.notEqual(drama(r, sumar(hoy, i)), drama(r, sumar(hoy, i + 1)));
  assert.equal(momentoDrama({ ...r, conRegla: true }), 'regla');
  assert.equal(momentoDrama({ ...r, conRegla: true }, ['Triste']), 'triste');
  assert.equal(drama({ ...r, faltan: -8 }, hoy), null);
  assert.ok(DRAMAS.retraso.includes(drama({ ...r, faltan: -2 }, hoy)));
});
