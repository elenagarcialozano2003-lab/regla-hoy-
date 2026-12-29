import test from 'node:test';
import assert from 'node:assert/strict';
import { deporte, historial, pasarse, semana, patrones, previstos, reglas, resumen, sumar } from '../public/ciclo.js';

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
test('el historial va de la más reciente a la más antigua', () => {
  const h = historial([...regla('2026-03-01', 5), ...regla('2026-10-31', 4), ...regla('2026-11-28', 5)], '2026-12-10');
  assert.deepEqual(h.map((x) => [x.inicio, x.duracion, x.ciclo, x.enCurso, x.hueco]), [
    ['2026-11-28', 5, null, 13, false], ['2026-10-31', 4, 28, null, false], ['2026-03-01', 5, 244, null, true]]);
  assert.deepEqual(historial([], '2026-12-10'), []);
});
test('los patrones necesitan repetición', () => {
  const dias = ['2026-09-01', '2026-09-29', '2026-10-28', '2026-11-25'].flatMap((d) => regla(d, 4));
  assert.deepEqual(patrones(dias.slice(0, 4), { '2026-09-01': ['Cólicos'] }, '2026-12-10'), []);
  const p = patrones(dias, { '2026-09-01': ['Cólicos'], '2026-10-29': ['Cólicos', 'Todo bien'], '2026-10-26': ['Triste'], '2026-11-22': ['Triste'], '2026-12-05': ['Antojos'] }, '2026-12-10');
  assert.deepEqual(p, ['Tu ciclo es bastante regular: entre 28 y 29 días.', 'Cólicos durante la regla: lo apuntaste en 2 de 4 reglas.',
    'Triste en los 5 días antes de la regla: lo apuntaste en 2 de 4 reglas.']);
});
test('avisa con calma si el ciclo medio se sale de lo habitual', () => {
  const p = patrones(['2026-06-01', '2026-07-11', '2026-08-20', '2026-09-29'], {}, '2026-10-01');
  assert.match(p[1], /40 días.*consulta/);
});
test('deporte: por defecto, suave los dos primeros días', () => {
  const dias = regla('2026-12-28', 2);
  const d = deporte(dias, {}, '2026-12-29');
  assert.equal(d.suave, true);
  assert.equal(d.vuelta, '2026-12-30');
  assert.deepEqual(d.proxima, { desde: '2027-01-25', hasta: '2027-01-26', vuelta: '2027-01-27' });
  assert.equal(deporte(dias, { '2026-12-29': ['Con energía'] }, '2026-12-29').suave, false);
  assert.equal(deporte([], {}, '2026-12-29'), null);
});
test('deporte: se ajusta a las molestias apuntadas', () => {
  const dias = ['2026-10-01', '2026-10-29', '2026-11-26'].flatMap((d) => regla(d, 5));
  const d = deporte(dias, { '2026-10-03': ['Cólicos'], '2026-10-31': ['Cansancio'], '2026-12-10': ['Dolor de cabeza'] }, '2026-12-10');
  assert.equal(d.personal, true);
  assert.equal(d.suaves, 3);
  assert.equal(d.molestia, 'Dolor de cabeza');
  assert.equal(d.suave, true);
  assert.equal(d.vuelta, null);
  assert.equal(deporte(['2026-11-20'], {}, '2026-12-29').proxima, null);
});
test('copas y tabaco: límites y suma de 7 días', () => {
  assert.equal(pasarse(undefined), false);
  assert.equal(pasarse({ copas: 2, tabaco: 3 }), false);
  assert.equal(pasarse({ copas: 3, tabaco: 0 }), true);
  assert.equal(pasarse({ copas: 0, tabaco: 4 }), true);
  assert.deepEqual(semana({ '2026-12-29': { copas: 2, tabaco: 1 }, '2026-12-23': { copas: 1, tabaco: 0 }, '2026-12-22': { copas: 9, tabaco: 9 } }, '2026-12-29'), { copas: 3, tabaco: 1 });
});
