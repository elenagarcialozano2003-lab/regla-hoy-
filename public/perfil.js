import { mascota } from './mascota.js?v=14';

// Las preguntas de bienvenida y lo que la app hace con las respuestas.
export const PREGUNTAS = [
  { id: 'nombre', tipo: 'texto', titulo: '¡Hola! Soy Tampi. ¿Cómo te llamas?', gesto: 'saluda', nota: 'Te hago unas preguntas rápidas para conocerte y echarte una mano. Tus respuestas se quedan en este dispositivo.' },
  { id: 'libre', gesto: 'senala', titulo: 'Tienes un día libre. ¿Qué te pide el cuerpo?', corto: 'Un día libre', opciones: [
    ['gente', 'Quedar con gente'], ['manta', 'Sofá, manta y serie'], ['mover', 'Moverme y hacer cosas'], ['improvisar', 'Lo que vaya surgiendo']] },
  { id: 'animo', gesto: 'piensa', titulo: 'En un mal día, ¿qué te ayuda más?', corto: 'En un mal día', opciones: [
    ['explicar', 'Entender qué me pasa'], ['animar', 'Que me den mimos'], ['reir', 'Que me hagan reír'], ['directo', 'Que vayan al grano']] },
  { id: 'planes', gesto: 'senala', titulo: '¿Cómo llevas los planes?', corto: 'Tus planes', opciones: [
    ['planear', 'Lo planeo todo'], ['marcha', 'Voy sobre la marcha']] },
  { id: 'ultima', gesto: 'piensa', tipo: 'fecha', titulo: '¿Qué día empezó tu última regla?', nota: 'Si no te acuerdas bien, pon una fecha aproximada. Luego puedes corregirla.' },
  { id: 'duracion', gesto: 'senala', titulo: '¿Cuántos días te suele durar?', corto: 'Duración', opciones: [
    [3, '2 o 3 días'], [5, '4 o 5 días'], [7, '6 o 7 días'], [8, 'Más de 7 días'], [null, 'No lo sé']] },
  { id: 'ciclo', gesto: 'piensa', titulo: '¿Cada cuánto te viene?', corto: 'Ciclo', nota: 'Cuenta desde el primer día de una regla hasta el primer día de la siguiente.', opciones: [
    [20, 'Menos de 21 días'], [23, 'Entre 21 y 25 días'], [28, 'Entre 26 y 30 días'], [33, 'Entre 31 y 35 días'], [38, 'Más de 35 días'], [null, 'Cambia mucho o no lo sé']] },
  { id: 'dolor', gesto: 'mimos', titulo: '¿Cuánto te duele?', corto: 'Dolor', opciones: [
    ['nada', 'Nada'], ['poco', 'Un poco'], ['bastante', 'Bastante'], ['mucho', 'Tanto que me cambia el día']] },
  { id: 'sintomas', gesto: 'senala', tipo: 'varias', titulo: '¿Qué más sueles notar?', corto: 'Sueles notar', nota: 'Elige todo lo que te pase.',
    opciones: ['Cólicos', 'Dolor de cabeza', 'Cansancio', 'Hinchazón', 'Pecho sensible', 'Antojos', 'Irritable', 'Triste'].map((s) => [s, s]) },
];

const TIPOS = {
  gente: ['Alma de la fiesta', 'Recargas pilas con tu gente, también con la regla.'],
  manta: ['Modo manta', 'Sabes parar, y eso también es cuidarse.'],
  mover: ['Terremoto', 'Parar no entra en tus planes. Te diremos cuándo puedes aflojar un poco.'],
  improvisar: ['Espíritu libre', 'Vas a tu aire. De las fechas ya se acuerda la app.'],
};

export const tipo = (p) => TIPOS[p?.libre] ?? ['Tu perfil', 'Responde a las preguntas y la app se adaptará a ti.'];

const FRASES = {
  explicar: {
    regla: 'El útero se contrae para soltar su capa interna. De ahí vienen los cólicos.',
    pronto: 'Antes de la regla bajan las hormonas, y eso puede cambiarte el ánimo y la energía.',
    retraso: 'El estrés, los viajes o dormir mal pueden mover la fecha unos días.',
    resto: 'Cuanto más apuntes, mejor verás qué se repite en tus ciclos.',
  },
  animar: {
    regla: 'Hoy trátate con cariño. Lo que no salga, puede esperar.',
    pronto: 'Se acerca tu regla. Resérvate un ratito para ti.',
    retraso: 'Tranquilidad, unos días de diferencia le pasan a mucha gente.',
    resto: 'Vas muy bien. Aquí estamos cuando haga falta.',
  },
  reir: {
    regla: 'Drácula te manda saludos. Dice que gracias.',
    pronto: 'Tu útero está preparando su gran entrada. Con alfombra roja, claro.',
    retraso: 'Tu regla ha dejado el mensaje en visto.',
    resto: 'Días de paz. El conde duerme en su ataúd.',
  },
  directo: {
    regla: 'Calor, agua y a tu ritmo.',
    pronto: 'Llega pronto. Lleva compresas o tampones encima.',
    retraso: 'Unos días de retraso son habituales.',
    resto: 'Nada que hacer hoy.',
  },
};

/** Cómo está Tampi hoy. */
export const gesto = (r) => (r?.conRegla ? 'mimos' : r?.faltan < 0 ? 'piensa' : r?.faltan <= 2 ? 'saluda' : 'tranquila');

/** La frase del día según su forma de ser. Quien lo planea todo recibe el aviso con más antelación. */
export function frase(perfil, r) {
  if (!r) return '';
  const aviso = perfil?.planes === 'planear' ? 5 : 2;
  const momento = r.conRegla ? 'regla' : r.faltan < 0 ? 'retraso' : r.faltan <= aviso ? 'pronto' : 'resto';
  return FRASES[perfil?.animo ?? 'animar'][momento];
}

const DIAS_SUAVES = { nada: 1, poco: 2, bastante: 3, mucho: 3 };
/** Lo que cuenta en el perfil sirve para calcular hasta que haya datos propios. */
export const supuestos = (p) => ({ ciclo: p?.ciclo ?? null, duracion: p?.duracion ?? null, suaves: DIAS_SUAVES[p?.dolor] ?? null });

/** Cosas que conviene comentar en una consulta. */
export function avisos(p) {
  return [
    p.dolor === 'mucho' && 'un dolor que te cambia el día',
    p.duracion === 8 && 'reglas de más de 7 días',
    (p.ciclo === 20 || p.ciclo === 38) && 'ciclos de menos de 21 o más de 35 días',
  ].filter(Boolean);
}

/** Respuestas en texto: [[pregunta, respuesta]]. */
export function respuestas(p) {
  return PREGUNTAS.filter((q) => q.corto && p[q.id] !== undefined).map((q) => [q.corto,
    q.tipo === 'varias' ? p[q.id].join(', ') || 'Nada más' : q.opciones.find(([v]) => v === p[q.id])?.[1] ?? '']);
}

const nodo = (t, clase, texto) => Object.assign(document.createElement(t), { className: clase ?? '', textContent: texto ?? '' });

/** Muestra las preguntas una a una. Al terminar llama a guardar(perfil), y a cerrar() al salir. */
export function abrirPerfil({ caja, perfil, hoy, conReglas, ver, guardar, cerrar }) {
  const lista = PREGUNTAS.filter((q) => q.id !== 'ultima' || !conReglas);
  let p = { ...perfil }, i = 0;
  // Tampi es la misma en todas las preguntas: solo cambia de gesto.
  const dibujo = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  dibujo.setAttribute('aria-hidden', 'true');
  const tampi = mascota(dibujo, 'saluda');
  const conTampi = (gesto, ...globo) => {
    const d = nodo('div', 'habla'), b = nodo('div', 'bocadillo');
    b.append(...globo);
    d.append(dibujo, b);
    tampi.hacer(gesto);
    tampi.hablar();
    return d;
  };
  const boton = (texto, clase, alPulsar) => {
    const b = nodo('button', clase, texto);
    b.type = 'button';
    b.addEventListener('click', alPulsar);
    return b;
  };
  const poner = (...hijos) => {
    caja.replaceChildren(...hijos);
    caja.scrollTo(0, 0);
    caja.querySelector('h2').focus();
  };
  const titulo = (t) => { const h = nodo('h2', '', t); h.id = 'perfil-titulo'; h.tabIndex = -1; return h; };

  function pregunta() {
    const q = lista[i];
    const arriba = nodo('div', 'arriba');
    const pasos = nodo('p', 'pasos');
    pasos.append(nodo('span', 'oculto', `Pregunta ${i + 1} de ${lista.length}`), ...lista.map((_, n) => nodo('i', n <= i ? 'llena' : '')));
    arriba.append(i ? boton('Atrás', 'enlace', () => { i--; pregunta(); }) : nodo('span'), pasos,
      boton(perfil ? 'Cancelar' : 'Ahora no', 'enlace', cerrar));
    const form = nodo('form');
    form.noValidate = true;
    form.append(conTampi(q.gesto, titulo(q.titulo), ...(q.nota ? [nodo('p', '', q.nota)] : [])));
    const seguir = (valor) => {
      p[q.id] = valor;
      if (++i < lista.length) pregunta();
      else { guardar(p); perfil = p; final(); }
    };
    if (!q.tipo) {
      const g = nodo('div', 'opciones');
      for (const [v, t] of q.opciones) {
        const b = boton(t, '', () => seguir(v));
        b.setAttribute('aria-pressed', p[q.id] === v);
        g.append(b);
      }
      form.append(g);
    } else if (q.tipo === 'varias') {
      const g = nodo('div', 'opciones varias');
      const elegidas = new Set(p[q.id]);
      for (const [v] of q.opciones) {
        const b = boton(v, '', () => { elegidas.has(v) ? elegidas.delete(v) : elegidas.add(v); b.setAttribute('aria-pressed', elegidas.has(v)); });
        b.setAttribute('aria-pressed', elegidas.has(v));
        g.append(b);
      }
      form.append(g, nodo('button', 'principal', 'Ver mi perfil'));
      form.addEventListener('submit', (e) => { e.preventDefault(); seguir([...elegidas]); });
    } else {
      const campo = nodo('input');
      campo.setAttribute('aria-labelledby', 'perfil-titulo');
      const aviso = nodo('p');
      aviso.setAttribute('role', 'status');
      if (q.tipo === 'fecha') Object.assign(campo, { type: 'date', max: hoy });
      else Object.assign(campo, { type: 'text', maxLength: 30, autocomplete: 'given-name', placeholder: 'Tu nombre o apodo' });
      campo.value = p[q.id] ?? '';
      form.append(campo, aviso, nodo('button', 'principal', 'Seguir'),
        boton(q.tipo === 'fecha' ? 'No me acuerdo' : 'Prefiero no decirlo', 'enlace', () => seguir('')));
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = campo.value.trim();
        if (q.tipo === 'fecha' && (!v || v > hoy)) { aviso.textContent = v ? 'Esa fecha todavía no ha llegado.' : 'Pon una fecha o toca «No me acuerdo».'; return; }
        seguir(v);
      });
    }
    poner(arriba, form);
  }

  function final() {
    const [nombre, texto] = tipo(p);
    const caja2 = nodo('div', 'resultado');
    caja2.append(conTampi('fiesta', nodo('p', 'quien', p.nombre ? `${p.nombre}, eres` : 'Eres'), titulo(nombre), nodo('p', '', texto)));
    const dl = nodo('dl');
    for (const [q, r] of respuestas(p)) { const d = nodo('div'); d.append(nodo('dt', '', q), nodo('dd', '', r)); dl.append(d); }
    caja2.append(dl);
    const a = avisos(p);
    if (a.length) caja2.append(nodo('p', 'aviso', `Has contado ${a.join(' y ')}. Merece la pena comentarlo en una consulta médica.`));
    caja2.append(boton('Ir a mi calendario', 'principal', cerrar), boton('Cambiar mis respuestas', 'enlace', () => { i = 0; pregunta(); }));
    poner(caja2);
  }
  ver && perfil ? final() : pregunta();
}
