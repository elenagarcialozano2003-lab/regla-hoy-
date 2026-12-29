// Música de Tampi: melodías propias, creadas al momento con el sintetizador del navegador. No se descarga nada.
const hz = (n) => 440 * 2 ** ((n - 69) / 12); // número de nota: 60 = do central

/** Los instrumentos, todos con la salida `out`. Los tiempos van en segundos desde t0. */
function banda(ctx, out, t0) {
  let ruido;
  const volumen = (t, dura, v, ataque = 0.008) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0 + t);
    g.gain.exponentialRampToValueAtTime(v, t0 + t + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + t + dura);
    g.connect(out);
    return g;
  };
  // Nota: `hasta` hace que resbale a otra nota.
  const nota = (t, n, dura = 0.3, v = 0.2, tipo = 'triangle', hasta = n, ataque) => {
    const o = ctx.createOscillator();
    o.type = tipo;
    o.frequency.setValueAtTime(hz(n), t0 + t);
    if (hasta !== n) o.frequency.exponentialRampToValueAtTime(hz(hasta), t0 + t + dura * 0.9);
    o.connect(volumen(t, dura, v, ataque));
    o.start(t0 + t);
    o.stop(t0 + t + dura + 0.02);
  };
  const soplo = (t, dura, v, tipo, frec, hasta = frec, ataque) => {
    if (!ruido) {
      ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = ruido.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    s.buffer = ruido;
    s.loop = true;
    f.type = tipo;
    f.frequency.setValueAtTime(frec, t0 + t);
    if (hasta !== frec) f.frequency.exponentialRampToValueAtTime(hasta, t0 + t + dura);
    s.connect(f).connect(volumen(t, dura, v, ataque));
    s.start(t0 + t);
    s.stop(t0 + t + dura + 0.02);
  };
  return {
    nota, soplo,
    bombo: (t, v = 0.6) => nota(t, 48, 0.22, v, 'sine', 24),
    caja: (t, v = 0.3) => { soplo(t, 0.16, v, 'highpass', 1500); nota(t, 55, 0.09, v * 0.6, 'triangle', 48); },
    plato: (t, v = 0.09, dura = 0.05) => soplo(t, dura, v, 'highpass', 7500),
    campana: (t, n, v = 0.16) => { nota(t, n, 0.55, v, 'sine'); nota(t, n + 12, 0.25, v * 0.35, 'sine'); },
    organo: (t, notas, dura, v = 0.07) => { for (const n of notas) for (const [o, p] of [[0, 1], [12, 0.6], [19, 0.25]]) nota(t, n + o, dura, v * p, 'triangle', n + o, 0.03); },
  };
}

// Cada melodía sigue los tiempos de su animación en mascota.js.
const MELODIAS = {
  // Drill: un paso de baile cada 0,45 s, bajo que resbala y platillos a tresillos.
  baile(b) {
    const p = 0.45;
    for (let i = 0; i < 10; i++) for (const k of i % 4 === 3 ? [0, 1, 2, 3, 4, 5] : [0, 1, 2]) b.plato((i + k / (i % 4 === 3 ? 6 : 3)) * p, k ? 0.06 : 0.1);
    for (const i of [0, 1.67, 4, 5.67, 8]) b.bombo(i * p);
    for (const i of [2, 5.33, 6, 9.33]) b.caja(i * p);
    [[0, 33, 33, 1.6], [1.67, 33, 45, 1.3], [3, 41, 40, 1], [4, 29, 29, 1.6], [5.67, 29, 41, 1.3], [7, 40, 28, 1], [8, 33, 33, 2]]
      .forEach(([i, n, h, d]) => b.nota(i * p, n, d * p, 0.42, 'sine', h));
    [[0, 76], [0.67, 72], [1.33, 71], [2, 69], [3, 71], [4, 77], [4.67, 72], [5.33, 71], [6, 69], [7, 68], [8, 69], [8.67, 76], [9.33, 81]]
      .forEach(([i, n]) => b.campana(i * p, n));
  },
  // Redoble, silbido durante la vuelta y «¡tachán!» al caer.
  mortal(b) {
    for (let i = 0; i < 10; i++) b.caja(i * 0.04, 0.05 + i * 0.015);
    b.nota(0.4, 67, 0.4, 0.16, 'sine', 91);
    b.nota(0.8, 91, 0.4, 0.16, 'sine', 67);
    b.bombo(1.2);
    b.organo(1.3, [60, 64, 67], 0.16, 0.09);
    b.organo(1.5, [65, 69, 72, 77], 0.85, 0.09);
    b.plato(1.5, 0.16, 0.8);
  },
  // Órgano de castillo, con trueno al abrir la capa.
  vampiro(b) {
    [[0, 62], [0.12, 65], [0.24, 69], [0.36, 73]].forEach(([t, n]) => b.organo(t, [n], 0.2, 0.12));
    b.soplo(0.5, 1.3, 0.35, 'lowpass', 500, 60);
    b.organo(0.5, [38, 50, 62, 65, 69], 0.95);
    b.organo(1.45, [34, 46, 62, 65, 70], 0.45);
    b.organo(1.9, [33, 45, 61, 64, 69], 0.45);
    b.organo(2.35, [38, 50, 62, 65, 74], 1);
  },
  // Cancioncilla de patio: un salto cada 0,6 s.
  comba(b) {
    [72, 76, 79, 76, 77, 74, 71, 74, 72, 76, 79, 84].forEach((n, i) => b.nota(i * 0.3, n, 0.24, 0.18));
    [48, 43, 41, 43, 48, 36].forEach((n, i) => { b.nota(i * 0.6, n, 0.25, 0.28); b.caja(i * 0.6 + 0.3, 0.1); b.soplo(i * 0.6 + 0.3, 0.2, 0.07, 'bandpass', 700, 2500, 0.08); });
  },
  // Cuenta atrás, despegue, caída silbando y rebote.
  cohete(b) {
    [0, 0.2, 0.4].forEach((t) => b.nota(t, 76, 0.12, 0.16, 'square'));
    b.soplo(0.15, 1.4, 0.45, 'lowpass', 250, 1800, 0.45);
    [60, 64, 67, 72, 76, 79, 84, 88].forEach((n, i) => b.nota(0.6 + i * 0.08, n, 0.16, 0.13, 'square'));
    b.nota(1.5, 96, 0.6, 0.12, 'sine', 60);
    b.bombo(2.1, 0.7);
    b.nota(2.12, 48, 0.3, 0.25, 'triangle', 67);
    b.organo(2.45, [60, 64, 67, 72], 0.5, 0.09);
  },
  // Vals de circo: un compás por lanzamiento.
  malabares(b) {
    const c = 0.65;
    [[48, 64], [43, 65], [48, 64], [41, 65], [43, 65], [48, 64]].forEach(([bajo, n], i) => {
      b.nota(i * c, bajo, 0.2, 0.32);
      for (const k of [1, 2]) { b.nota((i + k / 3) * c, n, 0.1, 0.09, 'square'); b.plato((i + k / 3) * c, 0.05); }
    });
    [79, 78, 79, 77, 74, 71, 76, 75, 76, 81, 77, 74, 79, 77, 74, 72].forEach((n, i) => b.nota((i * c) / 3, n, i === 15 ? 0.5 : 0.2, 0.15));
  },
  // Tuba desafinada con tres hipos.
  hipo(b) {
    [[45, 43.4], [44, 42.6], [41, 36]].forEach(([n, h], i) => {
      b.nota(i * 0.7, 74, 0.1, 0.2, 'sine', 88);
      b.nota(i * 0.7 + 0.16, n, 0.5, 0.24, 'triangle', h, 0.04);
      b.nota(i * 0.7 + 0.16, n + 12.4, 0.5, 0.07, 'triangle', h + 12, 0.04);
    });
  },
};
export const melodias = Object.keys(MELODIAS);

// Estilos: canciones de cuatro compases que siguen donde se quedaron en el toque anterior.
// `paso` es lo que dura una semicorchea; `toca` pone las notas del paso s (0 a 15) del compás c (0 a 3).
const ACORDES = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
const ESTILOS = {
  // De reventón: dembow rápido, bajo que retumba, palmas, bocina de discoteca y redoble antes de volver a empezar.
  reggaeton: { nombre: 'Reguetón de reventón', volumen: 0.7, paso: 60 / 104 / 4, toca(b, t, s, c) {
    const [r, m, q] = ACORDES[c], sube = c === 3 && s >= 8;
    if (s % 4 === 0) b.bombo(t, 0.85);
    if ([3, 6, 11, 14].includes(s)) { b.caja(t, 0.34); b.soplo(t, 0.11, 0.2, 'bandpass', 1500); }
    if (sube) b.caja(t, 0.08 + (s - 8) * 0.025);
    b.plato(t, s % 4 === 2 ? 0.11 : 0.04, s % 4 === 2 ? 0.1 : 0.04);
    if ([0, 3, 6, 8, 11, 14].includes(s)) { b.nota(t, r - 24, 0.26, 0.42, 'sine', s === 14 ? r - 17 : r - 24); b.nota(t, r - 12, 0.16, 0.1, 'sawtooth'); }
    if ([3, 6, 11, 14].includes(s)) for (const n of [r, m, q]) b.nota(t, n + 12, 0.11, 0.055, 'sawtooth');
    // Bocina: tres toques cortos y uno largo.
    if (c === 0 && [0, 2, 4, 6].includes(s)) for (const n of [69, 69.2, 76]) b.nota(t, n, s === 6 ? 0.5 : 0.12, 0.07, 'sawtooth', s === 6 ? n - 1 : n);
    const n = [{ 8: 81, 10: 81, 11: 79, 14: 76 }, { 0: 77, 3: 77, 6: 76, 8: 77, 11: 81, 14: 77 }, { 0: 79, 3: 79, 6: 76, 8: 79, 11: 84, 14: 79 }, { 0: 83, 3: 83, 6: 79, 8: 83, 10: 83, 12: 86, 14: 88 }][c][s];
    if (n) { b.nota(t, n, 0.16, 0.09, 'square'); b.campana(t, n, 0.1); }
  } },
  disco: { nombre: 'Disco', volumen: 0.8, paso: 60 / 118 / 4, toca(b, t, s, c) {
    const r = [45, 50, 43, 48][c], tercera = [3, 3, 4, 4][c];
    if (s % 4 === 0) b.bombo(t, 0.6);
    if (s % 8 === 4) b.caja(t, 0.28);
    b.plato(t, s % 4 === 2 ? 0.12 : 0.03, s % 4 === 2 ? 0.14 : 0.04);
    if (s % 2 === 0) b.nota(t, r + (s % 4 ? 12 : 0) + (s === 14 ? -2 : 0), 0.14, 0.3);
    if ([3, 6, 11].includes(s)) for (const n of [12, 12 + tercera, 19]) b.nota(t, r + n + 12, 0.1, 0.05, 'sawtooth');
    const n = [{ 0: 81, 4: 79, 6: 76, 10: 79, 12: 81 }, { 0: 77, 4: 81, 8: 79, 12: 77 }, { 0: 74, 4: 79, 6: 78, 10: 74, 12: 71 }, { 0: 76, 4: 79, 8: 84, 14: 83 }][c][s];
    if (n) b.nota(t, n, 0.3, 0.12, 'triangle', n, 0.03);
  } },
  techno: { nombre: 'Techno', volumen: 0.75, paso: 60 / 130 / 4, toca(b, t, s, c) {
    if (s % 4 === 0) b.bombo(t, 0.75); else b.nota(t, 33 + (c === 3 ? 3 : 0), 0.1, 0.3);
    if (s % 4 === 2) b.plato(t, 0.13, 0.08);
    if (s % 8 === 4) b.soplo(t, 0.12, 0.16, 'bandpass', 1800);
    const n = [57, 0, 69, 57, 0, 60, 57, 0, 68, 0, 57, 64, 0, 57, 60, 0][(s + c * 3) % 16];
    if (n) b.nota(t, n, 0.09, 0.08, 'square');
    if (s === 0 && c % 2 === 0) for (const k of [69, 72, 76]) b.nota(t, k, 0.35, 0.07, 'sawtooth');
  } },
  lofi: { nombre: 'Lo-fi tranquilo', volumen: 1.15, paso: 60 / 82 / 4, toca(b, t, s, c) {
    const swing = s % 4 === 2 ? 0.04 : 0;
    if (s === 0 || s === 7 || s === 10) b.nota(t, 45, 0.2, 0.4, 'sine', 26);
    if (s % 8 === 4) b.soplo(t, 0.14, 0.16, 'bandpass', 1300);
    if (s % 2 === 0) b.plato(t + swing, 0.035);
    if (s === 0) {
      b.soplo(t, 60 / 82 * 4, 0.012, 'highpass', 3000, 3000, 0.2);
      for (const n of [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]][c]) b.nota(t, n, 2.4, 0.09, 'triangle', n, 0.03);
      b.nota(t, [41, 40, 38, 36][c], 1.2, 0.25, 'sine');
    }
    const n = [{ 2: 76, 6: 72, 10: 69 }, { 4: 74, 6: 71, 11: 67 }, { 2: 72, 6: 69, 8: 65, 14: 67 }, { 4: 71, 10: 67 }][c][s];
    if (n) b.campana(t + swing, n, 0.13);
  } },
};
/** Opciones del menú: [clave, nombre]. «tampi» es una melodía distinta para cada animación. */
export const musicas = [...Object.entries(ESTILOS).map(([k, e]) => [k, e.nombre]), ['tampi', 'Una para cada animación'], ['nada', 'Sin música']];

/** Escribe la música en un contexto de audio: `dura` segundos de un estilo desde un compás, o la melodía del truco. */
export function componer(ctx, out, musica, truco, dura = 4, t0 = 0, compas = 0) {
  const b = banda(ctx, out, t0), e = ESTILOS[musica];
  // Con el hipo suena siempre la tuba.
  if (!e || truco === 'hipo') { MELODIAS[truco]?.(b); return; }
  for (let i = 0; i * e.paso < dura - 0.05; i++) e.toca(b, i * e.paso, i % 16, (compas + Math.floor(i / 16)) % 4);
}

let ctx, sonando, elegida = 'reggaeton', compas = 0;

export function callar() {
  if (!sonando) return;
  const g = sonando;
  sonando = null;
  g.gain.cancelScheduledValues(ctx.currentTime);
  g.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
  setTimeout(() => g.disconnect(), 200);
}
export function elegirMusica(cual) {
  if (cual === elegida) return;
  elegida = cual;
  compas = 0;
  callar();
}
/** Hay que llamarla desde un toque: los navegadores no dejan sonar nada antes. */
export function sonar(truco = 'baile', dura = 4) {
  callar();
  const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (elegida === 'nada' || !Audio) return;
  try {
    // Convive con la música que ya esté puesta en el móvil.
    if (navigator.audioSession) navigator.audioSession.type = 'ambient';
    ctx ??= new Audio();
    if (ctx.state !== 'running') ctx.resume()?.catch?.(() => {});
    const e = truco === 'hipo' ? null : ESTILOS[elegida], t0 = ctx.currentTime + 0.04;
    sonando = ctx.createGain();
    const v = e?.volumen ?? (truco === 'baile' ? 0.65 : 1.1); // el bajo del drill ya suena más fuerte
    sonando.gain.setValueAtTime(v, ctx.currentTime);
    if (e) {
      sonando.gain.setValueAtTime(v, t0 + dura - 0.35);
      sonando.gain.linearRampToValueAtTime(0, t0 + dura);
    }
    const tope = ctx.createDynamicsCompressor();
    sonando.connect(tope).connect(ctx.destination);
    componer(ctx, sonando, elegida, truco, dura, t0, compas);
    if (e) compas = (compas + Math.max(1, Math.round(dura / (e.paso * 16)))) % 4;
  } catch { sonando = null; /* sin sonido, la animación sigue */ }
}
globalThis.document?.addEventListener('visibilitychange', () => { if (document.hidden) callar(); });
