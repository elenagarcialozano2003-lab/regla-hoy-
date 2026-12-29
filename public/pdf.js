// Crea el PDF del historial en el propio dispositivo, sin enviar nada a ningún sitio.
const ANCHO = 595, ALTO = 842, MARGEN = 48, FIN = 70;
const ROJO = '0.81 0.13 0.22', TINTA = '0.21 0.04 0.06', SUAVE = '0.48 0.25 0.28', ROSA = '1 0.89 0.88';
// Anchos de Helvetica (milésimas) para los caracteres del 32 al 126.
const ANCHOS = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const anchoTexto = (t, tam, negrita) =>
  ([...t.normalize('NFD').replace(/[\u0300-\u036f]/g, '')].reduce((s, c) => s + (ANCHOS[c.charCodeAt(0) - 32] ?? 556), 0) / 1000) * tam * (negrita ? 1.08 : 1);
// Las letras del PDF son las latinas; lo que no exista en ellas se cambia por «?».
const limpiar = (t) => [...String(t).normalize('NFC').replace(/[’‘]/g, "'").replace(/[–—]/g, '-')]
  .map((c) => (/[ -~\u00a1-\u00ff]/.test(c) ? c : '?')).join('');

export function partir(texto, ancho, tam, negrita) {
  const lineas = [''];
  for (const palabra of limpiar(texto).split(' ')) {
    const junta = lineas.at(-1) ? `${lineas.at(-1)} ${palabra}` : palabra;
    if (anchoTexto(junta, tam, negrita) <= ancho || !lineas.at(-1)) lineas[lineas.length - 1] = junta;
    else lineas.push(palabra);
  }
  return lineas;
}

/** datos: { subtitulo, cifras: [[nombre, valor]], reglas: [[inicio, fin, dura, ciclo, síntomas]], patrones: [], sintomas: [[día, texto]], nota } */
export function crearPdf({ subtitulo, cifras, reglas, patrones, sintomas, nota }) {
  const paginas = [];
  let c, y;
  const texto = (t, x, yy, { tam = 11, negrita = false, color = TINTA } = {}) =>
    c.push(`BT /F${negrita ? 2 : 1} ${tam} Tf ${color} rg ${x} ${yy.toFixed(1)} Td (${limpiar(t).replace(/[\\()]/g, '\\$&')}) Tj ET`);
  const caja = (x, yy, w, h, color) => c.push(`${color} rg ${x} ${yy.toFixed(1)} ${w} ${h} re f`);
  const nueva = () => { c = []; paginas.push(c); y = ALTO - MARGEN; };
  const sitio = (alto) => { if (y - alto < FIN) { nueva(); return true; } return false; };
  const apartado = (t) => { sitio(70); y -= 34; texto(t, MARGEN, y, { tam: 16, negrita: true, color: ROJO }); y -= 8; };

  nueva();
  caja(0, ALTO - 96, ANCHO, 96, ROJO);
  texto('Historial de reglas', MARGEN, ALTO - 50, { tam: 26, negrita: true, color: '1 1 1' });
  texto(subtitulo, MARGEN, ALTO - 74, { color: '1 1 1' });
  y = ALTO - 116;

  const w = (ANCHO - 2 * MARGEN - 12 * (cifras.length - 1)) / cifras.length;
  cifras.forEach(([nombre, valor], i) => {
    const x = MARGEN + i * (w + 12);
    caja(x, y - 56, w, 56, ROSA);
    texto(nombre, x + 12, y - 20, { tam: 10, color: SUAVE });
    texto(valor, x + 12, y - 43, { tam: 18, negrita: true });
  });
  y -= 56;

  const tabla = (titulos, columnas, filas) => {
    const cabecera = () => {
      y -= 18;
      titulos.forEach((t, i) => texto(t, columnas[i], y, { tam: 9.5, negrita: true, color: SUAVE }));
      y -= 6;
    };
    cabecera();
    for (const fila of filas) {
      const celdas = fila.map((t, i) => partir(t, (columnas[i + 1] ?? ANCHO - MARGEN) - columnas[i] - 8, 10.5));
      const alto = Math.max(...celdas.map((l) => l.length)) * 14 + 8;
      if (sitio(alto)) cabecera();
      caja(MARGEN, y, ANCHO - 2 * MARGEN, 0.7, ROSA);
      celdas.forEach((ls, i) => ls.forEach((l, j) => texto(l, columnas[i], y - 14 - j * 14, { tam: 10.5 })));
      y -= alto;
    }
  };
  apartado('Tus reglas');
  tabla(['Primer día', 'Último día', 'Duró', 'Ciclo', 'Síntomas durante la regla'], [48, 144, 240, 290, 370], reglas);
  if (patrones.length) {
    apartado('Patrones');
    for (const p of patrones) {
      const ls = partir(p, ANCHO - 2 * MARGEN, 11);
      sitio(ls.length * 15 + 6);
      for (const l of ls) { y -= 15; texto(l, MARGEN, y); }
      y -= 6;
    }
  }
  if (sintomas.length) {
    apartado('Síntomas día a día');
    tabla(['Día', 'Lo que apuntaste'], [48, 180], sintomas);
  }
  paginas.forEach((p, i) => {
    c = p;
    partir(nota, ANCHO - 2 * MARGEN - 70, 9).forEach((l, j) => texto(l, MARGEN, 44 - j * 12, { tam: 9, color: SUAVE }));
    texto(`${i + 1} de ${paginas.length}`, ANCHO - MARGEN - 32, 44, { tam: 9, color: SUAVE });
  });

  const objetos = [
    '<< /Type /Catalog /Pages 2 0 R /Lang (es) >>',
    `<< /Type /Pages /Kids [${paginas.map((_, i) => `${6 + i * 2} 0 R`).join(' ')}] /Count ${paginas.length} >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    '<< /Title (Historial de reglas) /Creator (Regla Hoy) >>',
  ];
  paginas.forEach((p, i) => {
    const s = p.join('\n');
    objetos.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ANCHO} ${ALTO}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${7 + i * 2} 0 R >>`,
      `<< /Length ${s.length} >>\nstream\n${s}\nendstream`);
  });
  let doc = '%PDF-1.4\n';
  const sitios = objetos.map((o, i) => { const p = doc.length; doc += `${i + 1} 0 obj\n${o}\nendobj\n`; return p; });
  const xref = doc.length;
  doc += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n${sitios.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}`;
  doc += `trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  // Todo el documento está en latín-1: un carácter, un byte.
  return Uint8Array.from(doc, (ch) => ch.charCodeAt(0));
}
