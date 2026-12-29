import test from 'node:test';
import assert from 'node:assert/strict';
import { EJERCICIOS, minutos, momento } from '../public/estiramientos.js';
import { escenas, postura } from '../public/mascota.js';
import { gesto, PREGUNTAS } from '../public/perfil.js';

test('estiramientos: preparación, respiración, cambio de lado y final', () => {
  const giro = EJERCICIOS.find((e) => e.mitad);
  assert.equal(momento(giro, 0).fase, 'preparar');
  assert.equal(momento(giro, 8).texto, 'Coge aire');
  assert.equal(momento(giro, 12).texto, 'Suelta el aire');
  assert.equal(momento(giro, 8 + giro.segundos / 2).texto, giro.mitad);
  assert.equal(momento(giro, 8 + giro.segundos).fase, 'fin');
  assert.ok(minutos(EJERCICIOS) >= 5);
});
test('mascota: hay animación para cada ejercicio y gesto, sin saltos', () => {
  const usadas = [...EJERCICIOS.map((e) => e.id), ...PREGUNTAS.map((q) => q.gesto),
    ...[{ conRegla: true }, { faltan: -1 }, { faltan: 1 }, { faltan: 9 }].map(gesto)];
  for (const e of new Set([...usadas, ...Object.keys(escenas)])) {
    let antes = postura(e, 0).flat(2);
    for (let s = 0.02; s < 12; s += 0.02) {
      const ahora = postura(e, s).flat(2);
      assert.equal(ahora.length, 6 + 2 + 12 + 12);
      ahora.forEach((v, i) => assert.ok(Number.isFinite(v) && Math.abs(v - antes[i]) < 14, `${e} en ${s}`));
      antes = ahora;
    }
  }
});
