import test from 'node:test';
import assert from 'node:assert/strict';
import { previstos, reglas, resumen, sumar } from '../public/ciclo.js';

const regla = (inicio, n) => Array.from({ length: n }, (_, i) => sumar(inicio, i));

test('sin datos no hay resumen', () => {
  assert.equal(resumen([], '2026-12-29'), null);
  assert.equal(previstos(null, '2026-12-29').size, 0);
});
test('con una sola fecha usa 28 días y cruza el cambio de año', () => {
  const r = resumen(['2026-12-11'], '2026-12-29');
  assert.equal(r.dia, 19);
  assert.equal(r.proxima, '2027-01-08');
  assert.equal(r.faltan, 10);
});
test('un hueco corto sigue siendo la misma regla', () => {
  assert.deepEqual(reglas(['2026-12-01', '2026-12-03', '2026-12-29']), [
    { inicio: '2026-12-01', fin: '2026-12-03' }, { inicio: '2026-12-29', fin: '2026-12-29' }]);
});
test('calcula la media de ciclo y de duración', () => {
  const r = resumen([...regla('2026-10-01', 4), ...regla('2026-10-31', 6), ...regla('2026-12-02', 2)], '2026-12-10');
  assert.equal(r.ciclo, 31);
  assert.equal(r.duracion, 5);
});
test('un hueco de meses sin registrar no estropea la media', () => {
  const r = resumen(['2026-03-01', '2026-09-01', '2026-09-28'], '2026-10-01');
  assert.equal(r.ciclo, 27);
});
test('con retraso, la previsión empieza hoy', () => {
  const r = resumen(['2026-11-20'], '2026-12-29');
  assert.equal(r.faltan, -11);
  assert.ok(previstos(r, '2026-12-29').has('2026-12-29'));
});
test('los cambios de hora no desplazan los días', () => {
  assert.equal(sumar('2026-03-28', 2), '2026-03-30');
  assert.equal(sumar('2026-10-24', 2), '2026-10-26');
});
