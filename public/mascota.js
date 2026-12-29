// Tampi, la mascota: un tampón gigante que sonríe. Se dibuja a partir de posturas
// (puntos del cuerpo, brazos y piernas) y se mueve pasando de una a otra.
//   c: cuerpo [cola x,y · curva x,y · cabeza x,y]   cara: [giro, altura en el cuerpo de 0 a 1]
//   b: brazos y p: piernas, cada uno [inicio, codo o rodilla, final]
const PIE = {
  c: [100, 178, 100, 120, 100, 62], cara: [0, 0.72],
  b: [[70, 128, 48, 144, 52, 168], [130, 128, 152, 144, 148, 168]],
  p: [[88, 200, 87, 214, 84, 230], [112, 200, 113, 214, 116, 230]],
};
const con = (cambios) => ({ ...PIE, ...cambios });
const subir = (p, n) => ({ ...p, c: p.c.map((v, i) => (i % 2 ? v - n : v)), b: p.b.map((l) => l.map((v, i) => (i % 2 ? v - n : v))), p: p.p.map((l) => l.map((v, i) => (i % 2 ? v - n : v))) });
const IZQ = PIE.b[0];
const ARRIBA = con({ b: [[70, 124, 44, 104, 34, 74], [130, 124, 156, 104, 166, 74]] });
const BOLSA = con({ b: [[70, 128, 52, 152, 82, 160], [130, 128, 148, 152, 118, 160]] });

// Cada escena es una lista de [postura, segundos que tarda en llegar, segundos que se queda].
const ESCENAS = {
  tranquila: [[PIE, 1.2, 0.6], [con({ c: [100, 180, 104, 122, 103, 65] }), 1.2, 0.6]],
  saluda: [[con({ b: [IZQ, [130, 124, 158, 112, 170, 78]] }), 0.35, 0], [con({ b: [IZQ, [130, 124, 156, 112, 150, 74]], c: [100, 178, 98, 120, 97, 62] }), 0.35, 0]],
  piensa: [[con({ b: [IZQ, [130, 130, 158, 146, 124, 122]], c: [100, 178, 98, 120, 94, 63] }), 0.6, 1], [con({ b: [IZQ, [130, 130, 158, 146, 126, 119]], c: [100, 178, 102, 120, 106, 63] }), 0.6, 1]],
  senala: [[con({ b: [IZQ, [130, 128, 154, 136, 174, 158]] }), 0.5, 0.4], [con({ b: [IZQ, [130, 128, 156, 140, 180, 170]] }), 0.5, 0.4]],
  mimos: [[BOLSA, 1.4, 0.4], [{ ...BOLSA, c: [100, 180, 97, 122, 95, 66] }, 1.4, 0.4]],
  fiesta: [[subir(ARRIBA, 16), 0.28, 0], [con({ ...ARRIBA, c: [100, 184, 100, 126, 100, 72] }), 0.28, 0.05]],
};

// Baile: los pies no se mueven. Los dos puños van juntos de un lado a otro a la altura del pecho,
// un brazo estirado y el otro cruzado, y las rodillas se doblan en cada lado.
const LADO = 0.45; // segundos de un lado al otro
const DENTRO = [128, 124, 156, 158, 92, 130], CENTRO = [131, 124, 166, 150, 128, 126], FUERA = [134, 124, 156, 140, 178, 118];
const espejo = (l) => l.map((v, i) => (i % 2 ? v : 200 - v));
function baile(s) {
  // k va de -1 (izquierda) a 1 (derecha), con una pausa corta en cada lado.
  const k = Math.tanh(1.7 * Math.sin((s / LADO) * Math.PI)) / Math.tanh(1.7);
  const baja = 9 * k * k;
  const brazo = (t) => CENTRO.map((v, i) => v + ((FUERA[i] - DENTRO[i]) / 2) * t + ((FUERA[i] + DENTRO[i]) / 2 - v) * t * t);
  const mover = (l) => l.map((v, i) => (i % 2 ? v + baja : v + 5 * k));
  return [
    [100 - 3 * k, 176 + baja, 100 + 3 * k, 120 + baja, 100 + 8 * k, 60 + baja],
    [6 * k, 0.72],
    [mover(espejo(brazo(-k))), mover(brazo(k))],
    [[88 - 3 * k, 198 + baja, 80 - baja * 0.8, 212, 80, 230], [112 - 3 * k, 198 + baja, 120 + baja * 0.8, 212, 120, 230]],
  ];
}
ESCENAS.baile = baile;

const brazoGato = [[188, 122, 190, 146, 188, 164], [204, 122, 208, 146, 206, 164]];
const pataGato = [[102, 122, 106, 162, 66, 165], [114, 122, 120, 162, 80, 165]];
const tumbada = (x) => [[118, 146, x, 96, x, 162], [126, 146, x + 14, 98, x + 16, 162]];
const cobraPiernas = [[104, 150, 72, 158, 34, 162], [104, 154, 74, 164, 40, 165]];
const cruz = [[142, 84, 112, 80, 84, 80], [178, 84, 208, 80, 236, 80]];
Object.assign(ESCENAS, {
  nino: [
    [{ c: [118, 134, 124, 92, 128, 52], cara: [4, 0.72], b: [[108, 92, 100, 116, 118, 136], [142, 92, 156, 112, 152, 136]], p: [[112, 146, 166, 156, 92, 165], [122, 146, 176, 158, 104, 165]] }, 1.8, 0.8],
    [{ c: [112, 136, 158, 112, 206, 140], cara: [38, 0.8], b: [[186, 146, 226, 156, 262, 164], [196, 146, 240, 158, 278, 164]], p: [[112, 146, 164, 158, 88, 165], [122, 146, 172, 160, 100, 165]] }, 1.8, 3],
  ],
  gato: [
    [{ c: [100, 112, 158, 52, 214, 120], cara: [34, 0.88], b: brazoGato, p: pataGato }, 2.4, 0.8],
    [{ c: [100, 100, 156, 146, 216, 88], cara: [-12, 0.88], b: brazoGato, p: pataGato }, 2.4, 0.8],
  ],
  giro: [
    [{ c: [160, 128, 160, 90, 160, 50], cara: [0, 0.72], b: cruz, p: [[152, 146, 112, 146, 130, 182], [160, 150, 118, 160, 142, 188]] }, 1.8, 2.4],
    [{ c: [160, 128, 160, 90, 160, 50], cara: [0, 0.72], b: cruz, p: [[160, 150, 202, 160, 178, 188], [168, 146, 208, 146, 190, 182]] }, 1.8, 2.4],
  ],
  puente: [
    [{ c: [122, 144, 168, 144, 220, 144], cara: [78, 0.84], b: [[196, 156, 174, 163, 146, 164], [204, 158, 180, 165, 154, 165]], p: tumbada(84) }, 1.8, 0.8],
    [{ c: [126, 100, 176, 112, 222, 144], cara: [96, 0.84], b: [[200, 152, 174, 163, 146, 164], [208, 156, 180, 165, 154, 165]], p: [[116, 104, 82, 94, 84, 162], [124, 108, 94, 98, 100, 162]] }, 1.8, 2.8],
  ],
  cobra: [
    [{ c: [106, 146, 160, 146, 214, 144], cara: [40, 0.86], b: [[178, 156, 160, 150, 184, 165], [192, 158, 178, 152, 200, 165]], p: cobraPiernas }, 1.8, 0.8],
    [{ c: [106, 146, 172, 152, 192, 78], cara: [2, 0.84], b: [[176, 126, 196, 144, 204, 164], [190, 124, 214, 142, 220, 164]], p: cobraPiernas }, 1.8, 2.8],
  ],
  pared: [
    [{ c: [92, 144, 146, 144, 206, 144], cara: [78, 0.84], b: [[176, 134, 160, 110, 142, 124], [186, 156, 206, 163, 236, 164]], p: [[88, 140, 104, 96, 62, 106], [96, 138, 114, 100, 62, 118]] }, 1.8, 0.6],
    [{ c: [92, 144, 146, 142, 206, 144], cara: [78, 0.84], b: [[176, 134, 160, 108, 142, 122], [186, 156, 206, 163, 236, 164]], p: [[84, 140, 68, 92, 62, 38], [94, 140, 76, 96, 62, 52]] }, 1.8, 4],
  ],
});
export const escenas = ESCENAS;

const mezclar = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => mezclar(v, b[i], t)) : a + (b - a) * t);
const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const partes = (p) => [p.c, p.cara, p.b, p.p];

/** La postura de una escena en un segundo dado. */
export function postura(escena, s) {
  const pasos = ESCENAS[escena];
  if (typeof pasos === 'function') return pasos(s);
  let t = s % pasos.reduce((n, [, ir, estar]) => n + ir + estar, 0);
  for (let i = 0; i < pasos.length; i++) {
    const [p, ir, estar] = pasos[i];
    if (t <= ir) return mezclar(partes(pasos.at(i - 1)[0]), partes(p), suave(t / ir));
    if ((t -= ir) <= estar) return partes(p);
    t -= estar;
  }
  return partes(pasos.at(-1)[0]);
}

const TINTA = '#35090f';
const quieta = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const vivas = new Set();
let reloj = 0;

function dibujar(m, ahora) {
  const s = (ahora - m.desde) / 1000;
  const parado = quieta();
  let [c, cara, b, p] = parado ? (m.escena === 'baile' ? baile(LADO / 2) : partes(ESCENAS[m.escena][m.ejercicio ? 1 : 0][0])) : postura(m.escena, s);
  // Al cambiar de escena se pasa con suavidad desde donde estaba.
  if (m.antes && s < 0.35 && !parado) [c, cara, b, p] = mezclar(m.antes, [c, cara, b, p], suave(s / 0.35));
  m.ultima = [c, cara, b, p];
  const d = `M${c[0]} ${c[1]}Q${c[2]} ${c[3]} ${c[4]} ${c[5]}`;
  for (const x of m.cuerpo) x.setAttribute('d', d);
  const t = cara[1], u = 1 - t;
  const x = u * u * c[0] + 2 * u * t * c[2] + t * t * c[4], y = u * u * c[1] + 2 * u * t * c[3] + t * t * c[5];
  m.cara.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${cara[0].toFixed(1)}) scale(${m.ejercicio ? 0.68 : 1})`);
  // El cordón cuelga de la cola, en la dirección contraria a la cabeza.
  const dx = c[0] - c[2], dy = c[1] - c[3], l = Math.hypot(dx, dy) || 1, r = m.ejercicio ? 22 : 33;
  const ex = c[0] + (dx / l) * r, ey = c[1] + (dy / l) * r, o = parado ? 0 : Math.sin(ahora / 500) * 4;
  const cordon = m.ejercicio
    ? `M${ex} ${ey}q${(dx / l) * 10} ${(dy / l) * 10 + o / 2} ${(dx / l) * 20} ${Math.min((dy / l) * 20 + o / 2, 166 - ey)}`
    : `M${ex} ${ey - 4}c0 16 30 ${20 + o} 48 ${8 + o} s16-14 ${22 + o} -4`;
  for (const q of m.cordon) q.setAttribute('d', cordon);
  [...b, ...p].forEach((q, i) => {
    m.miembros[i].setAttribute('d', m.ejercicio ? `M${q[0]} ${q[1]}L${q[2]} ${q[3]}L${q[4]} ${q[5]}` : `M${q[0]} ${q[1]}Q${q[2]} ${q[3]} ${q[4]} ${q[5]}`);
    const punta = i < 2 ? m.manos[i] : m.pies[i - 2];
    punta.setAttribute('cx', q[4]);
    punta.setAttribute('cy', q[5]);
  });
  const parpadeo = !parado && ahora % 3400 < 130;
  m.ojos.forEach((ojo) => ojo.setAttribute('ry', parpadeo ? 0.8 : 6));
  const abre = !parado && ahora < m.hablaHasta ? Math.abs(Math.sin(ahora / 85)) * 9 : 3;
  m.boca.setAttribute('d', `M-11 9Q0 ${15 + abre * 0.4} 11 9Q${9} ${17 + abre * 1.7} 0 ${18 + abre * 1.7}Q-9 ${17 + abre * 1.7} -11 9z`);
}
function bucle(ahora) {
  for (const m of vivas) {
    if (!m.svg.isConnected) vivas.delete(m);
    else if (m.svg.getClientRects().length) {
      const r = m.svg.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) dibujar(m, ahora);
    }
  }
  reloj = vivas.size ? requestAnimationFrame(bucle) : 0;
}

/** Pone a Tampi en un <svg> y devuelve cómo dirigirla. */
export function mascota(svg, escena = 'tranquila') {
  const ejercicio = escena in PASOS_FONDO;
  const g = ejercicio ? 44 : 64;
  const linea = `fill="none" stroke="${TINTA}" stroke-linecap="round" stroke-linejoin="round"`;
  const miembro = `<path class="t-m" ${linea} stroke-width="${ejercicio ? 7 : 8}"/>`;
  const mano = `<circle class="t-p" r="${ejercicio ? 6 : 8}" fill="#fff" stroke="${TINTA}" stroke-width="3"/>`;
  const zapato = `<ellipse class="t-p" rx="${ejercicio ? 8 : 12}" ry="${ejercicio ? 6 : 8}" fill="#cf2137" stroke="${TINTA}" stroke-width="3"/>`;
  svg.setAttribute('viewBox', ejercicio ? '0 0 320 200' : '30 20 142 222');
  svg.classList.add('tampi');
  const estria = (color, ancho) => `<path class="t-c" pathLength="100" stroke-dasharray="0 9 82 100" stroke-linecap="butt" stroke="${color}" stroke-width="${ancho}"/>`;
  svg.innerHTML = `${ejercicio ? PASOS_FONDO[escena] : ''}
    <path class="t-cordon" ${linea} stroke-width="${ejercicio ? 6 : 8}"/><path class="t-cordon" ${linea.replace(TINTA, '#fff')} stroke-width="${ejercicio ? 2.5 : 3.5}"/>
    ${miembro.repeat(4)}${ejercicio ? '' : zapato.repeat(2)}
    <g fill="none" stroke-linecap="round">
      <path class="t-c" stroke="${TINTA}" stroke-width="${g + 7}"/><path class="t-c" stroke="#fff" stroke-width="${g}"/>
      ${estria('#ffc4c0', g * 0.66)}${estria('#fff', g * 0.66 - 4)}${estria('#ffc4c0', g * 0.26)}${estria('#fff', g * 0.26 - 4)}
    </g>
    <g class="t-cara">
      <ellipse cy="5" rx="${ejercicio ? 24 : 25}" ry="17" fill="#fff"/>
      <ellipse cx="-19" cy="8" rx="6" ry="4" fill="#ff9d9d"/><ellipse cx="19" cy="8" rx="6" ry="4" fill="#ff9d9d"/>
      <ellipse class="t-ojo" cx="-10" rx="4.5" ry="6" fill="${TINTA}"/><ellipse class="t-ojo" cx="10" rx="4.5" ry="6" fill="${TINTA}"/>
      <circle cx="-8.5" cy="-2" r="1.6" fill="#fff"/><circle cx="11.5" cy="-2" r="1.6" fill="#fff"/>
      <path class="t-boca" fill="#cf2137" stroke="${TINTA}" stroke-width="2.5" stroke-linejoin="round"/>
    </g>
    ${mano.repeat(2)}${ejercicio ? zapato.repeat(2) : ''}`;
  const todos = (q) => [...svg.querySelectorAll(q)];
  const m = {
    svg, escena, ejercicio, desde: performance.now(), hablaHasta: 0,
    cuerpo: todos('.t-c'), cara: svg.querySelector('.t-cara'), cordon: todos('.t-cordon'),
    miembros: todos('.t-m'), manos: todos('circle.t-p'), pies: todos('ellipse.t-p'), ojos: todos('.t-ojo'), boca: svg.querySelector('.t-boca'),
  };
  // La bolsa de agua caliente va delante del cuerpo, con los brazos por encima.
  const bolsa = () => {
    svg.querySelector('.t-bolsa')?.remove();
    if (m.escena !== 'mimos') return;
    m.cara.insertAdjacentHTML('beforebegin', `<g class="t-bolsa" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"><path d="M93 138h14v10h-14z" fill="#ffc93d"/><rect x="78" y="146" width="44" height="42" rx="11" fill="#cf2137"/><path d="M100 176c-13-8-9-17-4-17 2 0 4 2 4 3 0-1 2-3 4-3 5 0 9 9-4 17z" fill="#fff" stroke="none"/></g>`);
  };
  bolsa();
  vivas.add(m);
  dibujar(m, performance.now());
  reloj ||= requestAnimationFrame(bucle);
  const poner = (nueva) => {
    if (nueva === m.escena) return;
    Object.assign(m, { escena: nueva, antes: m.ultima, desde: performance.now() });
    bolsa();
    // Al bailar, los brazos pasan por delante del cuerpo y las manos son puños.
    const baila = nueva === 'baile';
    for (const b of m.miembros.slice(0, 2)) (baila ? m.manos[0] : m.miembros[2]).before(b);
    for (const h of m.manos) h.setAttribute('r', baila ? 10 : 8);
    dibujar(m, performance.now());
  };
  let base = escena, fin = 0;
  const tampi = {
    // Si está bailando, el gesto nuevo espera a que acabe.
    hacer(nueva) { base = nueva; if (!fin) poner(nueva); },
    hablar(ms = 1200) { m.hablaHasta = performance.now() + ms; },
    bailar(ms = LADO * 10000) {
      clearTimeout(fin);
      poner('baile');
      fin = setTimeout(() => { fin = 0; poner(base); }, ms);
    },
  };
  if (!ejercicio) {
    svg.style.cursor = 'pointer';
    svg.addEventListener('click', () => tampi.bailar());
  }
  return tampi;
}

const suelo = '<path d="M14 172h292" stroke="#ff9d9d" stroke-width="7" stroke-linecap="round"/>';
const PASOS_FONDO = {
  nino: suelo, gato: suelo, puente: suelo, cobra: suelo,
  giro: '<rect x="66" y="6" width="188" height="190" rx="16" fill="#ff9d9d" opacity=".55"/>',
  pared: `${suelo}<path d="M44 14v156" stroke="#ff9d9d" stroke-width="7" stroke-linecap="round"/>`,
};
