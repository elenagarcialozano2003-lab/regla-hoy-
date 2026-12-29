import test from 'node:test';
import assert from 'node:assert/strict';
import { EJERCICIOS, minutos, momento } from '../public/estiramientos.js';
import { melodias } from '../public/musica.js';
import { baraja, escenas, postura, trucos } from '../public/mascota.js';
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
    if (trucos.includes(e) && e !== 'baile') continue; // duran una vez y no se repiten en bucle
    let antes = postura(e, 0).flat(2);
    for (let s = 0.02; s < 12; s += 0.02) {
      const ahora = postura(e, s).flat(2);
      assert.equal(ahora.length, 6 + 2 + 12 + 12 + 5);
      ahora.forEach((v, i) => assert.ok(Number.isFinite(v) && (i >= 32 || Math.abs(v - antes[i]) < 14), `${e} en ${s}`));
      antes = ahora;
    }
  }
});
test('mascota: los trucos salen todos antes de repetir y nunca dos veces seguidas', () => {
  assert.ok(trucos.length >= 6);
  for (const t of trucos) assert.ok(postura(t, 0.5).flat(2).every(Number.isFinite), t);
  const saca = baraja(trucos);
  const orden = Array.from({ length: trucos.length * 20 }, saca);
  assert.deepEqual([...orden.slice(0, trucos.length)].sort(), [...trucos].sort());
  orden.forEach((t, i) => i && assert.notEqual(t, orden[i - 1]));
});
test('mascota: cada truco, y el hipo, tiene su música', () => {
  assert.deepEqual([...melodias].sort(), [...trucos, 'hipo'].sort());
});
