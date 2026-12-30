// El ropero de Tampi: qué ropa hay, cómo se consigue y cómo se dibuja.
const T = '#35090f';
const p = (d, relleno, extra = '') => `<path d="${d}" fill="${relleno}" stroke="${T}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const raya = (d, color, ancho = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round"/>`;
const estrella = (x, y, r) => `M${Array.from({ length: 10 }, (_, i) => {
  const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.5 : r;
  return `${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`;
}).join('L')}z`;
const corazon = (x) => `M${x} 10C${x - 17} 1 ${x - 12}-11 ${x - 5}-10Q${x}-9 ${x}-5Q${x}-9 ${x + 5}-10C${x + 12}-11 ${x + 17} 1 ${x} 10z`;
const rizos = Array.from({ length: 13 }, (_, i) => {
  const a = (i / 12) * Math.PI * 1.36 + Math.PI * 0.82;
  return [Math.cos(a) * 41, Math.sin(a) * 41 + 2];
});
const lunares = [[-20, -32], [0, -26], [20, -32], [-10, -12], [12, -10], [-30, -2], [32, 0], [0, 2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#fff"/>`).join('');

/**
 * `sitio`: cabeza (0,0 es el centro de la punta, radio 32), ojos (0,0 entre los ojos) o cuerpo (0,0 es el centro de la base, radio 32).
 * `dias` y `estirar` son lo que hace falta para conseguirla; `atras` va detrás del cuerpo.
 */
export const PRENDAS = [
  { id: 'sol', sitio: 'ojos', nombre: 'Gafas de sol', dias: 1, dibujo: raya('M-23-5H23', T, 4) + p('M-22-7h20v6q0 10-10 10t-10-10z', '#2b2140') + p('M2-7h20v6q0 10-10 10t-10-10z', '#2b2140') + raya('M-17 0l5-4M7 0l5-4', '#fff', 2) },
  { id: 'lazo', sitio: 'cabeza', nombre: 'Lazo', dias: 3, dibujo: p('M0-32L-25-47Q-31-32-25-17zM0-32L25-47Q31-32 25-17z', '#ffc93d') + p('M-6-39h12v14h-12z', '#ffc93d') },
  { id: 'marinera', sitio: 'cuerpo', nombre: 'Camiseta marinera', dias: 5, dibujo: p('M-34-48Q0-38 34-48V-2Q0 8-34-2z', '#fff') + [-36, -25, -14, -3].map((y) => raya(`M-32 ${y}Q0 ${y + 10} 32 ${y}`, '#2456a6', 4.5)).join('') },
  { id: 'rosa', sitio: 'cabeza', nombre: 'Peluca rosa', dias: 8, atras: p('M-45 48Q-54-48 0-50Q54-48 45 48Q38 58 28 50H-28Q-38 58-45 48z', '#ff7fb0'), dibujo: p('M-36 26Q-42-42 0-44Q42-42 36 26Q32 10 25 7Q12 14 0 7Q-12 14-25 7Q-32 10-36 26z', '#ff7fb0') + raya('M-14-30Q-20-14-17 0M12-31Q18-14 15 1', '#d64f86', 2.5) },
  { id: 'vaquero', sitio: 'cabeza', nombre: 'Sombrero vaquero', dias: 12, dibujo: p('M-29-10Q-31-60-14-57Q0-48 14-57Q31-60 29-10z', '#d9994f') + raya('M-29-18Q0-9 29-18', '#8a1528', 6) + p('M-60-26Q-38-10 0-12Q38-10 60-26Q50 2 0 2Q-50 2-60-26z', '#d9994f') },
  { id: 'flamenca', sitio: 'cuerpo', nombre: 'Traje de flamenca', dias: 18, dibujo: p('M-36 6L-56 22Q-46 34-36 25Q-25 38-13 27Q0 39 13 27Q25 38 36 25Q46 34 56 22L36 6z', '#ffc93d') + p('M-34-48Q0-38 34-48V-12L50 8Q42 19 32 11Q22 22 11 13Q0 23-11 13Q-22 22-32 11Q-42 19-50 8L-34-12z', '#12907c') + lunares },
  { id: 'esmoquin', sitio: 'cuerpo', nombre: 'Esmoquin', dias: 25, dibujo: p('M-34-50Q0-40 34-50V0A34 34 0 0 1-34 0z', '#2b2140') + p('M-15-46Q0-41 15-46L0-4z', '#fff') + p('M0-38L-11-45V-31zM0-38L11-45V-31z', '#cf2137') + '<circle cy="5" r="2.6" fill="#ffc93d"/><circle cy="16" r="2.6" fill="#ffc93d"/>' },
  { id: 'corona', sitio: 'cabeza', nombre: 'Corona', dias: 40, dibujo: p('M-31-16L-38-54L-17-38L0-62L17-38L38-54L31-16Q0-6-31-16z', '#ffc93d') + `<g stroke="${T}" stroke-width="2"><circle cx="-18" cy="-21" r="4" fill="#cf2137"/><circle cy="-19" r="4.5" fill="#12907c"/><circle cx="18" cy="-21" r="4" fill="#cf2137"/></g>` },
  { id: 'corazon', sitio: 'ojos', nombre: 'Gafas de corazón', estirar: 1, dibujo: raya('M-4-4H4', T, 4) + p(corazon(-12), '#ff4d7e') + p(corazon(12), '#ff4d7e') + raya('M-18-3l3-3M6-3l3-3', '#fff', 2) },
  { id: 'tutu', sitio: 'cuerpo', nombre: 'Tutú', estirar: 3, dibujo: p('M-34-46Q0-36 34-46V-16Q0-6-34-16z', '#ff5f9e') + p('M-34-20Q0-10 34-20L60 6Q52 18 42 9Q32 22 21 11Q11 24 0 12Q-11 24-21 11Q-32 22-42 9Q-52 18-60 6z', '#ffc2dc') + raya('M-22-10L-30 5M0-7V6M22-10L30 5', '#ff8fbd', 2.5) },
  { id: 'estrella', sitio: 'ojos', nombre: 'Gafas de estrella', estirar: 6, dibujo: raya('M-4-1H4', T, 4) + p(estrella(-13, 0, 15), '#8a4fd6') + p(estrella(13, 0, 15), '#8a4fd6') + raya('M-17 1l4-4M9 1l4-4', '#fff', 2) },
  { id: 'rizos', sitio: 'cabeza', nombre: 'Peluca de rizos', estirar: 10,
    atras: `<g stroke="${T}" stroke-width="6">${rizos.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15"/>`).join('')}</g><g fill="#8a4fd6"><circle r="42"/>${rizos.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15"/>`).join('')}</g>`,
    dibujo: p('M-35 12Q-38-37 0-38Q38-37 35 12Q30 0 22 3Q14-6 6 2Q-3-7-11 2Q-20-5-25 4Q-31 0-35 12z', '#8a4fd6') + raya('M-20-14q5-8 10 0M6-20q5-8 10 0M-4-4q4-6 8 0', '#6231a8', 2.5) },
];
export const SITIOS = { ojos: 'Gafas', cabeza: 'Pelucas y sombreros', cuerpo: 'Trajes' };

/** Días apuntados (regla o síntomas; las copas y el tabaco no dan premio) y ejercicios terminados. */
export const logros = (datos, hoy) => ({
  dias: new Set([...datos.regla, ...Object.keys(datos.sintomas).filter((d) => datos.sintomas[d]?.length)].filter((d) => d <= hoy)).size,
  estirar: datos.estirados ?? 0,
});
/** Cuánto falta para conseguir una prenda; 0 si ya es suya. */
export const falta = (prenda, l) => Math.max(0, prenda.dias ? prenda.dias - l.dias : prenda.estirar - l.estirar);
export const textoFalta = (prenda, l) => {
  const n = falta(prenda, l), una = n === 1;
  return !n ? '' : prenda.dias ? `Apunta ${n} ${una ? 'día' : 'días'} más` : `Haz ${n} ${una ? 'estiramiento' : 'estiramientos'} más`;
};
/** Lo que lleva puesto, sin lo que ya no tenga conseguido. */
export function puesto(datos, hoy) {
  const l = logros(datos, hoy), si = {};
  for (const sitio of Object.keys(SITIOS)) {
    const q = PRENDAS.find((x) => x.sitio === sitio && x.id === datos.ropa?.[sitio]);
    if (q && !falta(q, l)) si[sitio] = q;
  }
  return si;
}

const CARA = `<ellipse cx="-19" cy="8" rx="6" ry="4" fill="#ff9d9d"/><ellipse cx="19" cy="8" rx="6" ry="4" fill="#ff9d9d"/><ellipse cx="-10" rx="4.5" ry="6" fill="${T}"/><ellipse cx="10" rx="4.5" ry="6" fill="${T}"/><path d="M-11 9Q0 16 11 9Q9 20 0 21Q-9 20-11 9z" fill="#cf2137" stroke="${T}" stroke-width="2.5"/>`;
const VISTA = { ojos: '48 26 104 124', cabeza: '30 0 140 167', cuerpo: '30 62 140 167' };
/** Dibujo quieto de Tampi con una sola prenda, para el catálogo. */
export const muestra = ({ sitio, atras = '', dibujo }) => `<svg viewBox="${VISTA[sitio]}" aria-hidden="true">
  ${sitio === 'cabeza' ? `<g transform="translate(100 68)">${atras}</g>` : ''}<rect x="64.500" y="32.500" width="71" height="183" rx="35.500" fill="#fff" stroke="${T}" stroke-width="4"/>
  ${sitio === 'cuerpo' ? `<g transform="translate(100 180)">${dibujo}</g>` : ''}<g transform="translate(100 99)">${CARA}${sitio === 'ojos' ? dibujo : ''}</g>
  ${sitio === 'cabeza' ? `<g transform="translate(100 68)">${dibujo}</g>` : ''}</svg>`.replaceAll('.500', '.5');
