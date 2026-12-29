import test from 'node:test';
import assert from 'node:assert/strict';
import { avisos, frase, paraIA, PREGUNTAS, respuestas, supuestos, tipo } from '../public/perfil.js';
import { deporte, resumen } from '../public/ciclo.js';
import { crearPdf, partir } from '../public/pdf.js';

const perfil = { nombre: 'Ana', libre: 'manta', animo: 'reir', planes: 'planear', duracion: 7, ciclo: 33, dolor: 'mucho', sintomas: ['Antojos'] };

test('perfil: los cálculos usan lo contado hasta que hay ciclos medidos', () => {
  const s = supuestos(perfil);
  assert.equal(resumen(['2026-12-20'], '2026-12-29', s).proxima, '2027-01-22');
  assert.equal(deporte(['2026-12-20'], {}, '2026-12-29', s).suaves, 3);
  assert.equal(resumen(['2026-11-01', '2026-11-29'], '2026-12-29', s).ciclo, 28);
  assert.equal(resumen(['2026-12-20'], '2026-12-29', supuestos(undefined)).ciclo, 28);
});
test('perfil: hay frase para cada forma de ser y momento', () => {
  for (const [animo] of PREGUNTAS.find((q) => q.id === 'animo').opciones)
    for (const r of [{ conRegla: true }, { faltan: -2 }, { faltan: 1 }, { faltan: 15 }]) assert.ok(frase({ animo }, r));
  assert.notEqual(frase(perfil, { faltan: 4 }), frase({ ...perfil, planes: 'marcha' }, { faltan: 4 }));
  for (const [libre] of PREGUNTAS.find((q) => q.id === 'libre').opciones) assert.notEqual(tipo({ libre })[0], 'Tu perfil');
});
test('perfil: avisos, respuestas y privacidad del nombre', () => {
  assert.equal(avisos(perfil).length, 1);
  assert.equal(respuestas(perfil).length, 7);
  assert.ok(!paraIA(perfil).includes('Ana'));
  assert.equal(paraIA(undefined), '');
});
test('pdf: estructura válida, tildes y varias páginas', () => {
  const pdf = crearPdf({ subtitulo: 'Zoë (prueba) 🩸', cifras: [['a', '1']], reglas: Array.from({ length: 60 }, () => ['1', '2', '3', '4', 'Cólicos']), patrones: ['x'], sintomas: [], nota: 'n' });
  const t = Buffer.from(pdf).toString('latin1');
  assert.ok(t.startsWith('%PDF-1.4') && t.includes('Zoë \\(prueba\\) ?') && t.includes('Cólicos'));
  assert.ok(Number(t.match(/\/Count (\d+)/)[1]) >= 2);
  const xref = Number(t.match(/startxref\n(\d+)/)[1]);
  assert.equal(t.slice(xref, xref + 4), 'xref');
  assert.ok(partir('una frase bastante larga para una columna estrecha', 80, 10).length > 2);
});
