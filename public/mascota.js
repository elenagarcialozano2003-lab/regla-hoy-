// Tampi, la mascota: un tampón gigante que sonríe. Se dibuja a partir de posturas
import { callar, sonar } from './musica.js?v=14';
// (puntos del cuerpo, brazos y piernas) y se mueve pasando de una a otra.
//   c: cuerpo [cola x,y · curva x,y · cabeza x,y]   cara: [giro, altura en el cuerpo de 0 a 1]
//   b: brazos y p: piernas, cada uno [inicio, codo o rodilla, final]
const TINTA = '#35090f';
const partes = (p) => [p.c, p.cara, p.b, p.p, QUIETA];
const QUIETA = [0, 0, 0, 1, 1]; // giro, x, y y tamaño de toda la figura
const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const mezclar = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => mezclar(v, b[i], t)) : a + (b - a) * t);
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
    QUIETA,
  ];
}
ESCENAS.baile = baile;

const entre = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const figura = (p, todo = [0, 0, 0, 1, 1]) => [p.c, p.cara, p.b, p.p, todo];
const cambiar = (a, b, t) => ({ c: mezclar(a.c, b.c, t), cara: mezclar(a.cara, b.cara, t), b: mezclar(a.b, b.b, t), p: mezclar(a.p, b.p, t) });
const GOTA = 'M0-10s8 9 8 15a8 8 0 0 1-16 0c0-6 8-15 8-15z';

// Lo que hace al tocarla: segundos que dura, postura en cada momento y dibujos que la acompañan.
const TRUCOS = {
  baile: { dura: LADO * 10, delante: true, postura: baile },
  // Salto mortal con aterrizaje.
  mortal: { dura: 2.4, postura(s) {
    const vuelo = entre(s, 0.4, 1.2), agacha = Math.sin(entre(s, 0, 0.4) * Math.PI) + Math.sin(entre(s, 1.2, 1.55) * Math.PI);
    const recoge = Math.sin(vuelo * Math.PI);
    return figura(cambiar(PIE, ARRIBA, Math.max(entre(s, 0.3, 0.5) * (1 - entre(s, 2, 2.4)), 0)),
      [-360 * suave(vuelo), 0, -95 * recoge, 1 + 0.12 * agacha, 1 - 0.2 * agacha]);
  } },
  // Tampi Drácula: abre la capa y enseña los colmillos.
  vampiro: { dura: 3.4, postura(s) {
    const abre = suave(entre(s, 0.5, 0.9)) * (1 - suave(entre(s, 2.9, 3.4)));
    const cerrada = con({ b: [[70, 126, 56, 142, 88, 140], [130, 126, 144, 142, 112, 140]] });
    const abierta = con({ b: [[70, 124, 42, 112, 22, 84], [130, 124, 158, 112, 178, 84]] });
    const p = cambiar(PIE, cerrada, entre(s, 0, 0.3) * (1 - entre(s, 3, 3.4)));
    const t = Math.sin(s * 9) * 2 * abre;
    return figura(cambiar(p, abierta, abre), [t, 0, -6 * abre, 1 + 0.05 * abre, 1 + 0.05 * abre]);
  }, detras([, , b], s) {
    const [i, d] = [b[0].slice(4), b[1].slice(4)], ve = Math.min(entre(s, 0, 0.3), 1 - entre(s, 3.1, 3.4));
    const bajo = (x) => x + (x < 100 ? -4 : 4);
    return `<g opacity="${ve}"><path d="M100 84L${i[0]} ${i[1]}Q${bajo(i[0]) - 4} 170 ${bajo(i[0]) + 6} 214Q${(i[0] + 100) / 2 - 8} 196 ${(i[0] + 100) / 2} 220Q88 200 100 222Q112 200 ${(d[0] + 100) / 2} 220Q${(d[0] + 100) / 2 + 8} 196 ${bajo(d[0]) - 6} 214Q${bajo(d[0]) + 4} 170 ${d[0]} ${d[1]}z" fill="#7d1021" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"/><path d="M66 96L54 50 100 76 146 50 134 96z" fill="${TINTA}"/></g>`;
  }, boca: '<path d="M-7 11l2.500 7 2.500-6zM2 12l2.500 6 2.500-7z" fill="#fff"/>'.replaceAll('2.500', '2.5') },
  // Salta a la comba con su propio cordón.
  comba: { dura: 3.6, delante: true, sinCordon: true, postura(s) {
    const salto = Math.max(0, Math.sin((s / 0.6) * 2 * Math.PI)) * 20, m = Math.sin((s / 0.6) * 2 * Math.PI) * 4;
    const p = con({ b: [[70, 128, 44, 142, 30, 148 + m], [130, 128, 156, 142, 170, 148 - m]] });
    return figura(p, [0, 0, -salto, 1, 1]);
  }, delanteDe([, , b, , t], s) {
    // Abajo cuando ella está en el aire.
    const alto = Math.sin((s / 0.6) * 2 * Math.PI), y = 130 + alto * 190 - t[2];
    const d = `M${b[0][4]} ${b[0][5]}C${b[0][4] - 14} ${y} ${b[1][4] + 14} ${y} ${b[1][4]} ${b[1][5]}`;
    return `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="${TINTA}" stroke-width="8"/><path d="${d}" stroke="#fff" stroke-width="3.5"/></g>`;
  } },
  // Despega como un cohete y vuelve a caer.
  cohete: { dura: 3, postura(s) {
    const tiembla = s < 0.6 ? Math.sin(s * 70) * 2 * entre(s, 0.1, 0.5) : 0;
    const sube = entre(s, 0.6, 1.3) ** 2, baja = entre(s, 1.6, 2.1) ** 2, bote = Math.sin(entre(s, 2.1, 2.45) * Math.PI);
    const y = s < 1.6 ? -900 * sube : -900 * (1 - baja) - 22 * bote;
    const pose = s < 1.6 ? con({ b: [[70, 126, 66, 146, 68, 170], [130, 126, 134, 146, 132, 170]] }) : ARRIBA;
    return figura(cambiar(PIE, pose, entre(s, 0, 0.3) * (1 - entre(s, 2.5, 3))), [0, tiembla, y, 1 + bote * 0.08, 1 - bote * 0.1]);
  }, detras(_, s) {
    if (s > 1.4) return '';
    const f = entre(s, 0.2, 0.5) * (0.85 + Math.sin(s * 60) * 0.15);
    return `<g transform="translate(100 214) scale(${f})"><path d="M-24 0Q-22 44 0 74Q22 44 24 0z" fill="#ffc93d" stroke="${TINTA}" stroke-width="4"/><path d="M-12 0Q-10 26 0 44Q10 26 12 0z" fill="#ff6b5e"/></g>`;
  } },
  // Malabares con gotas.
  malabares: { dura: 3.9, delante: true, postura(s) {
    const a = Math.sin((s / 0.65) * 2 * Math.PI) * 9;
    const p = con({ cara: [Math.sin((s / 1.3) * 2 * Math.PI) * 5, 0.72], b: [[70, 130, 40, 158, 48, 136 + a], [130, 130, 160, 158, 152, 136 - a]] });
    return figura(p);
  }, delanteDe(_, s) {
    const ve = Math.min(entre(s, 0, 0.25), 1 - entre(s, 3.6, 3.9));
    return [0, 1, 2].map((i) => {
      const v = (s / 1.3 + i / 3) % 1, ida = v < 0.5, t = (v % 0.5) * 2;
      const x = ida ? 48 + 104 * t : 152 - 104 * t, y = 122 - 118 * 4 * t * (1 - t) * (ida ? 1 : 0.92);
      return `<path transform="translate(${x} ${y}) rotate(${(t - 0.5) * 50}) scale(1.15)" d="${GOTA}" fill="#ff5a60" stroke="${TINTA}" stroke-width="3" opacity="${ve}"/>`;
    }).join('');
  } },
};
// Cuando se ha pasado: se tambalea, y al tocarla le da el hipo.
const tambaleo = (s) => {
  const a = Math.sin(s * 1.9), b = Math.sin(s * 1.3 + 1);
  return figura({
    c: [100 - 5 * a, 180, 100 + 12 * b, 124, 100 + 20 * a, 68 + 3 * Math.abs(a)], cara: [13 * a, 0.72],
    b: [[70 - 3 * a, 132, 44, 146 + 8 * a, 34, 164 - 14 * a], [130 + 4 * a, 132, 156, 146 - 8 * a, 166, 164 + 14 * a]],
    p: [[86 - 4 * a, 200, 80, 214, 80, 230], [114 - 4 * a, 200, 120, 214, 122, 230]],
  }, [3 * b, 0, 0, 1, 1]);
};
ESCENAS.mareada = tambaleo;
const HIPO = { dura: 2.1, postura(s) {
  const p = tambaleo(s), h = Math.sin(entre(s % 0.7, 0, 0.22) * Math.PI);
  return [...p.slice(0, 4), [p[4][0], 0, -14 * h, 1 - 0.05 * h, 1 + 0.07 * h]];
}, delanteDe([c], s) {
  const t = (s % 0.7) / 0.7;
  return [0, 1].map((i) => `<circle cx="${c[4] + 26 + i * 12 + t * 10}" cy="${c[5] + 14 - t * 46 - i * 9}" r="${5 + i * 2}" fill="#ffffff66" stroke="${TINTA}" stroke-width="2.5" opacity="${1 - t}"/>`).join('');
} };
TRUCOS.hipo = HIPO;
for (const [nombre, t] of Object.entries(TRUCOS)) ESCENAS[nombre] = t.postura;
export const trucos = Object.keys(TRUCOS).filter((t) => t !== 'hipo');

/** Va sacando trucos al azar sin repetir hasta que han salido todos. */
export function baraja(lista, azar = Math.random) {
  let quedan = [], ultimo;
  return () => {
    if (!quedan.length) {
      quedan = [...lista];
      for (let i = quedan.length - 1; i > 0; i--) {
        const j = Math.floor(azar() * (i + 1));
        [quedan[i], quedan[j]] = [quedan[j], quedan[i]];
      }
      if (quedan.at(-1) === ultimo) quedan.unshift(quedan.pop());
    }
    return (ultimo = quedan.pop());
  };
}
const siguiente = baraja(trucos);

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

const quieta = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const vivas = new Set();
let reloj = 0;

function dibujar(m, ahora) {
  const s = (ahora - m.desde) / 1000;
  const parado = quieta();
  const fija = ESCENAS[m.escena];
  let [c, cara, b, p, todo] = !parado ? postura(m.escena, s) : typeof fija === 'function' ? fija(1) : partes(fija[m.ejercicio ? 1 : 0][0]);
  // Al cambiar de escena se pasa con suavidad desde donde estaba.
  if (m.antes && s < 0.35 && !parado) [c, cara, b, p, todo] = mezclar(m.antes, [c, cara, b, p, todo], suave(s / 0.35));
  m.ultima = [c, cara, b, p, todo];
  if (!m.ejercicio) {
    const [giro, x, y, sx, sy] = todo;
    m.todo.setAttribute('transform', `translate(${x} ${y}) rotate(${giro} 100 120) translate(100 236) scale(${sx} ${sy}) translate(-100 -236)`);
    const truco = TRUCOS[m.escena];
    m.detras.innerHTML = truco?.detras?.(m.ultima, parado ? 1 : s) ?? '';
    m.delante.innerHTML = truco?.delanteDe?.(m.ultima, parado ? 1 : s) ?? '';
    m.mareo.innerHTML = !m.mal ? '' : [0, 1, 2].map((i) => {
      const a = (parado ? 0 : ahora / 520) + (i * 2 * Math.PI) / 3;
      return `<path transform="translate(${c[4] + Math.cos(a) * 38} ${c[5] - 40 + Math.sin(a) * 9}) scale(${1 + Math.sin(a) * 0.25})" d="M0-7l2 5 5 0-4 3 2 6-5-4-5 4 2-6-4-3 5 0z" fill="#ffc93d" stroke="${TINTA}" stroke-width="1.8" stroke-linejoin="round"/>`;
    }).join('');
  }
  const d = `M${c[0]} ${c[1]}Q${c[2]} ${c[3]} ${c[4]} ${c[5]}`;
  for (const x of m.cuerpo) x.setAttribute('d', d);
  const t = cara[1], u = 1 - t;
  const x = u * u * c[0] + 2 * u * t * c[2] + t * t * c[4], y = u * u * c[1] + 2 * u * t * c[3] + t * t * c[5];
  m.cara.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${cara[0].toFixed(1)}) scale(${m.ejercicio ? 0.68 : 1})`);
  // El pelo sigue a la punta del cuerpo, y la ropa y la capa, a la base.
  const giro = (dx, dy) => (Math.atan2(dx, -dy) * 180) / Math.PI;
  const punta = `translate(${c[4]} ${c[5]}) rotate(${giro(c[4] - c[2], c[5] - c[3])}) scale(${m.ejercicio ? 0.6875 : 1})`;
  m.pelo.setAttribute('transform', punta);
  m.peloAtras.setAttribute('transform', punta);
  const base = `translate(${c[0]} ${c[1]}) rotate(${giro(c[2] - c[0], c[3] - c[1])})`;
  m.ropa.setAttribute('transform', base);
  m.capa.setAttribute('transform', base);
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
  m.ojos.forEach((ojo) => ojo.setAttribute('ry', parpadeo ? 0.8 : m.mal ? 3.4 : 6));
  const abre = !parado && ahora < m.hablaHasta ? Math.abs(Math.sin(ahora / 85)) * 9 : 3;
  m.boca.setAttribute('d', m.mal ? 'M-11 15q5.5-7 11 0t11 0' : `M-11 9Q0 ${15 + abre * 0.4} 11 9Q${9} ${17 + abre * 1.7} 0 ${18 + abre * 1.7}Q-9 ${17 + abre * 1.7} -11 9z`);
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
  const estria = (color, ancho) => `<path class="t-c" pathLength="100" stroke-dasharray="0 9 82 100" stroke-linecap="butt" style="stroke:${color}" stroke-width="${ancho}"/>`;
  // Manchas de tabaco y párpados caídos, para cuando se ha pasado.
  svg.innerHTML = `${ejercicio ? PASOS_FONDO[escena] : ''}<g class="t-todo"><g class="t-capa"></g><g class="t-pelo-atras"></g><g class="t-detras"></g>
    <path class="t-cordon" ${linea} stroke-width="${ejercicio ? 6 : 8}"/><path class="t-cordon" ${linea.replace(TINTA, '#fff')} stroke-width="${ejercicio ? 2.5 : 3.5}"/>
    ${miembro.repeat(4)}${ejercicio ? '' : zapato.repeat(2)}
    <g fill="none" stroke-linecap="round">
      <path class="t-c" stroke="${TINTA}" stroke-width="${g + 7}"/><path class="t-c" style="stroke:var(--piel,#fff)" stroke-width="${g}"/>
      ${estria('var(--estria,#ffc4c0)', g * 0.66)}${estria('var(--piel,#fff)', g * 0.66 - 4)}${estria('var(--estria,#ffc4c0)', g * 0.26)}${estria('var(--piel,#fff)', g * 0.26 - 4)}
    </g>
    <g class="t-ropa"></g>
    <g class="t-cara">
      <ellipse cy="5" rx="${ejercicio ? 24 : 25}" ry="17" style="fill:var(--piel,#fff)"/>
      <g class="t-manchas" hidden>${MANCHAS}</g>
      <ellipse cx="-19" cy="8" rx="6" ry="4" style="fill:var(--moflete,#ff9d9d)"/><ellipse cx="19" cy="8" rx="6" ry="4" style="fill:var(--moflete,#ff9d9d)"/>
      <ellipse class="t-ojo" cx="-10" rx="4.5" ry="6" fill="${TINTA}"/><ellipse class="t-ojo" cx="10" rx="4.5" ry="6" fill="${TINTA}"/>
      <circle cx="-8.5" cy="-2" r="1.6" fill="#fff"/><circle cx="11.5" cy="-2" r="1.6" fill="#fff"/>
      <path class="t-boca" fill="#cf2137" stroke="${TINTA}" stroke-width="2.5" stroke-linejoin="round"/><g class="t-colmillos"></g><g class="t-gafas"></g>
    </g><g class="t-pelo"></g>
    ${mano.repeat(2)}${ejercicio ? zapato.repeat(2) : ''}<g class="t-mareo"></g><g class="t-delante"></g></g>`;
  const todos = (q) => [...svg.querySelectorAll(q)];
  const m = {
    svg, escena, ejercicio, desde: performance.now(), hablaHasta: 0,
    cuerpo: todos('.t-c'), cara: svg.querySelector('.t-cara'), cordon: todos('.t-cordon'),
    miembros: todos('.t-m'), manos: todos('circle.t-p'), pies: todos('ellipse.t-p'), ojos: todos('.t-ojo'), boca: svg.querySelector('.t-boca'),
    todo: svg.querySelector('.t-todo'), detras: svg.querySelector('.t-detras'), delante: svg.querySelector('.t-delante'),
    capa: svg.querySelector('.t-capa'), peloAtras: svg.querySelector('.t-pelo-atras'), ropa: svg.querySelector('.t-ropa'), gafas: svg.querySelector('.t-gafas'), pelo: svg.querySelector('.t-pelo'),
    mareo: svg.querySelector('.t-mareo'), manchas: svg.querySelector('.t-manchas'), colmillos: svg.querySelector('.t-colmillos'), mal: false,
  };
  // La bolsa de agua caliente va delante del cuerpo, con los brazos por encima.
  const bolsa = () => {
    svg.querySelector('.t-bolsa')?.remove();
    if (m.escena !== 'mimos') return;
    m.cara.insertAdjacentHTML('beforebegin', `<g class="t-bolsa" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"><path d="M93 138h14v10h-14z" fill="#ffc93d"/><rect x="78" y="146" width="44" height="42" rx="11" fill="#cf2137"/><path d="M100 176c-13-8-9-17-4-17 2 0 4 2 4 3 0-1 2-3 4-3 5 0 9 9-4 17z" fill="#fff" stroke="none"/></g>`);
  };
  const poner = (nueva) => {
    if (nueva === m.escena) return;
    if (m.ultima) m.ultima[4][0] %= 360;
    Object.assign(m, { escena: nueva, antes: m.ultima, desde: performance.now() });
    bolsa();
    // En algunos trucos los brazos pasan por delante del cuerpo.
    const truco = TRUCOS[nueva];
    for (const b of m.miembros.slice(0, 2)) (truco?.delante ? m.manos[0] : m.miembros[2]).before(b);
    for (const h of m.manos) h.setAttribute('r', nueva === 'baile' ? 10 : 8);
    for (const q of m.cordon) q.style.display = truco?.sinCordon ? 'none' : '';
    disfraz();
    dibujar(m, performance.now());
  };
  // En el castillo lleva capa y colmillos, menos cuando el truco del vampiro ya trae los suyos.
  function disfraz() {
    const vampiro = m.escena === 'vampiro';
    m.capa.innerHTML = castillo && !ejercicio && !vampiro ? CAPA : '';
    m.colmillos.innerHTML = vampiro || (castillo && !m.mal) ? TRUCOS.vampiro.boca : '';
  }
  m.vestir = () => {
    m.gafas.innerHTML = ropa.ojos?.dibujo ?? '';
    m.pelo.innerHTML = ropa.cabeza?.dibujo ?? '';
    m.peloAtras.innerHTML = ropa.cabeza?.atras ?? '';
    m.ropa.innerHTML = ejercicio ? '' : ropa.cuerpo?.dibujo ?? '';
    disfraz();
  };
  let base = escena, fin = 0;
  const reposo = () => (m.mal ? 'mareada' : base);
  const tampi = {
    // Si está en mitad de un truco, el gesto nuevo espera a que acabe.
    hacer(nueva) { base = nueva; if (!fin) poner(reposo()); },
    hablar(ms = 1200) { m.hablaHasta = performance.now() + ms; },
    tocar() {
      clearTimeout(fin);
      const truco = m.mal ? 'hipo' : siguiente();
      poner(truco);
      sonar(truco, TRUCOS[truco].dura);
      m.desde = performance.now();
      fin = setTimeout(() => { fin = 0; poner(reposo()); }, TRUCOS[truco].dura * 1000);
    },
  };
  m.estado = () => {
    if (ejercicio || m.mal === pasada) return;
    m.mal = pasada;
    disfraz();
    for (const [k, v] of Object.entries({ '--piel': '#c2a888', '--estria': '#a3866a', '--moflete': '#e2525a' })) pasada ? svg.style.setProperty(k, v) : svg.style.removeProperty(k);
    m.manchas.style.display = pasada ? '' : 'none';
    m.boca.style.fill = pasada ? 'none' : '';
    if (fin) callar();
    clearTimeout(fin);
    fin = 0;
    poner(reposo());
  };
  m.manchas.removeAttribute('hidden');
  m.manchas.style.display = 'none';
  bolsa();
  dibujar(m, performance.now());
  m.vestir();
  m.estado();
  vivas.add(m);
  reloj ||= requestAnimationFrame(bucle);
  if (!ejercicio) {
    svg.style.cursor = 'pointer';
    svg.addEventListener('click', () => tampi.tocar());
  }
  return tampi;
}

let pasada = false, castillo = false, ropa = {};
const CAPA = `<path d="M-30-86Q-52-20-62 34Q-44 24-34 40Q-16 28 0 42Q16 28 34 40Q44 24 62 34Q52-20 30-86z" fill="#7d1021" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"/><path d="M-32-66L-50-108L0-92L50-108L32-66z" fill="${TINTA}" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/>`;
/** Lo que llevan puesto todas las Tampis ({ ojos, cabeza, cuerpo }) y si están en el castillo. */
export function vestir(prendas, enCastillo) {
  ropa = prendas;
  castillo = enCastillo;
  for (const m of vivas) m.vestir();
}
/** Si se ha pasado con las copas o el tabaco, todas las Tampis se ven mareadas, oscuras y con manchas. */
export function ponerPasada(si) {
  pasada = si;
  for (const m of vivas) m.estado();
}
const MANCHAS = `<g fill="#6b4423" opacity=".75"><path d="M-24-30q7-6 12 0t-3 10q-8 3-10-3t1-7z"/><path d="M12-38q6-4 9 1t-4 7-8-3 3-5z"/><path d="M8 34q9-6 15 1t-2 13-14 1-6-9 7-6z"/><path d="M-22 48q6-5 10 1t-3 9-9-3 2-7z"/><path d="M-6 66q7-4 11 2t-5 8-9-4 3-6z"/><circle cx="-14" cy="34" r="2.500"/><circle cx="22" cy="58" r="3"/><circle cx="-2" cy="-34" r="2"/><circle cx="23" cy="-18" r="2.500"/></g>
  <g stroke="${TINTA}" stroke-width="3" stroke-linecap="round"><path d="M-18-1l13-4M5-5l13 4"/></g>`.replaceAll('2.500', '2.5');

const suelo = '<path d="M14 172h292" stroke="#ff9d9d" stroke-width="7" stroke-linecap="round"/>';
const PASOS_FONDO = {
  nino: suelo, gato: suelo, puente: suelo, cobra: suelo,
  giro: '<rect x="66" y="6" width="188" height="190" rx="16" fill="#ff9d9d" opacity=".55"/>',
  pared: `${suelo}<path d="M44 14v156" stroke="#ff9d9d" stroke-width="7" stroke-linecap="round"/>`,
};
