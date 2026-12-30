// Los estiramientos y la sesión guiada. Tampi hace cada ejercicio.
// Posturas y respiraciones: Nationwide Children's Hospital, «Yoga for Period Pain».
import { mascota } from './mascota.js?v=14';

export const EJERCICIOS = [
  { id: 'nino', nombre: 'Postura del niño', segundos: 40, dura: '5 respiraciones',
    pasos: 'De rodillas, sepáralas y siéntate hacia los talones. Lleva la frente al suelo y estira los brazos.', cuida: 'Si no llegas al suelo, apoya la frente en un cojín.' },
  { id: 'gato', nombre: 'Gato y vaca', segundos: 45, dura: 'De 5 a 10 veces',
    pasos: 'A cuatro patas. Al coger aire, baja la barriga y sube la cabeza. Al soltarlo, redondea la espalda.', cuida: 'Muévete despacio, al ritmo de tu respiración.' },
  { id: 'giro', nombre: 'Giro boca arriba', segundos: 80, dura: '5 respiraciones por lado',
    pasos: 'Boca arriba y con los brazos abiertos, deja caer las rodillas dobladas hacia un lado. Luego, hacia el otro.', cuida: 'Los dos hombros se quedan en el suelo.', mitad: 'Ahora, hacia el otro lado' },
  { id: 'puente', nombre: 'Puente', segundos: 40, dura: '5 respiraciones',
    pasos: 'Boca arriba, con las rodillas dobladas y los pies en el suelo, sube la cadera despacio.', cuida: 'No gires el cuello y baja poco a poco.' },
  { id: 'cobra', nombre: 'Cobra', segundos: 40, dura: '5 respiraciones',
    pasos: 'Boca abajo, con las manos debajo de los hombros, empuja el suelo y levanta el pecho.', cuida: 'Estira bastante la zona lumbar. Sube solo hasta donde estés a gusto.' },
  { id: 'pared', nombre: 'Piernas en la pared', segundos: 120, dura: '2 minutos, o hasta 5',
    pasos: 'Acerca la cadera a una pared y apoya las piernas estiradas hacia arriba. Respira hondo.', cuida: 'Al acabar, baja las piernas y espera un minuto antes de levantarte.' },
];
const PREPARAR = 8;
export const minutos = (lista) => Math.round(lista.reduce((n, e) => n + e.segundos + PREPARAR, 0) / 60);

/** Qué toca en el segundo s de un ejercicio: preparación, respiración y cuenta atrás. */
export function momento(e, s) {
  if (s < PREPARAR) return { fase: 'preparar', texto: 'Ve colocándote', quedan: PREPARAR - s };
  const t = s - PREPARAR;
  if (t >= e.segundos) return { fase: 'fin' };
  const cambio = e.mitad && t >= e.segundos / 2 && t < e.segundos / 2 + 4;
  return { fase: 'hacer', texto: cambio ? e.mitad : t % 8 < 4 ? 'Coge aire' : 'Suelta el aire', quedan: e.segundos - t };
}

const nodo = (t, clase, texto) => Object.assign(document.createElement(t), { className: clase ?? '', textContent: texto ?? '' });
const dibujo = () => document.createElementNS('http://www.w3.org/2000/svg', 'svg');
const boton = (texto, clase, alPulsar) => {
  const b = nodo('button', clase, texto);
  b.type = 'button';
  b.addEventListener('click', alPulsar);
  return b;
};

export function pintarEjercicios(caja, empezar) {
  caja.replaceChildren(...EJERCICIOS.map((e) => {
    const li = nodo('li');
    const s = dibujo();
    s.setAttribute('role', 'img');
    s.setAttribute('aria-label', `Tampi hace el ejercicio: ${e.nombre}`);
    const texto = nodo('div', 'texto');
    const b = boton('Empezar', 'empezar', () => empezar([e]));
    b.setAttribute('aria-label', `Empezar: ${e.nombre}`);
    texto.append(nodo('h3', '', e.nombre), nodo('p', 'dura', e.dura), nodo('p', '', e.pasos), nodo('p', 'nota-pie', e.cuida), b);
    li.append(s, texto);
    mascota(s, e.id);
    return li;
  }));
}

/** Sesión guiada a pantalla completa. Llama a cerrar() al salir. */
export function sesion({ caja, lista, cerrar, hecho }) {
  let i = 0, s = 0, pausa = false, bloqueo = null;
  const salir = () => { clearInterval(reloj); bloqueo?.release().catch(() => {}); caja.replaceChildren(); cerrar(); };
  // Que la pantalla no se apague a mitad del ejercicio, si el navegador deja.
  navigator.wakeLock?.request('screen').then((b) => { bloqueo = b; }).catch(() => {});

  const escenario = nodo('div', 'escenario');
  const titulo = nodo('h2');
  titulo.id = 'sesion-titulo';
  titulo.tabIndex = -1;
  const cuantos = nodo('p', 'cuantos'), pasos = nodo('p'), cuida = nodo('p', 'cuida'), respira = nodo('p', 'respira'), cuenta = nodo('p', 'cuenta');
  respira.setAttribute('role', 'status');
  const parar = boton('Pausar', 'principal', () => { pausa = !pausa; parar.textContent = pausa ? 'Continuar' : 'Pausar'; });
  const seguir = boton('', 'enlace', () => pasar(1));
  const botones = nodo('div', 'botones');
  botones.append(parar, seguir);
  const arriba = nodo('div', 'arriba');
  arriba.append(cuantos, boton('Salir', 'enlace', salir));
  const texto = nodo('div', 'texto');
  texto.append(titulo, pasos, cuida, respira, cuenta, botones);
  caja.replaceChildren(arriba, escenario, texto);

  function poner() {
    const e = lista[i];
    s = 0;
    const d = dibujo();
    d.setAttribute('aria-hidden', 'true');
    escenario.replaceChildren(d);
    mascota(d, e.id);
    cuantos.textContent = lista.length > 1 ? `Ejercicio ${i + 1} de ${lista.length}` : 'Un ejercicio';
    titulo.textContent = e.nombre;
    pasos.textContent = e.pasos;
    cuida.textContent = e.cuida;
    seguir.textContent = i + 1 < lista.length ? 'Siguiente' : 'Terminar';
    titulo.focus();
    tic();
  }
  function tic() {
    const m = momento(lista[i], s);
    if (m.fase === 'fin') { hecho?.(); return pasar(1); }
    if (respira.textContent !== m.texto) respira.textContent = m.texto;
    respira.dataset.fase = m.texto;
    cuenta.textContent = `${Math.floor(m.quedan / 60)}:${String(m.quedan % 60).padStart(2, '0')}`;
  }
  function pasar(n) {
    i += n;
    if (i < lista.length) return poner();
    clearInterval(reloj);
    const d = dibujo();
    d.setAttribute('aria-hidden', 'true');
    escenario.replaceChildren(d);
    mascota(d, 'fiesta').hablar(1500);
    cuantos.textContent = '';
    titulo.textContent = '¡Muy bien!';
    texto.replaceChildren(titulo, nodo('p', '', 'Bebe un poco de agua y levántate despacio.'),
      nodo('p', 'cuida', 'Si el dolor es fuerte y no baja con analgésicos ni estirando, o va a peor al estirar, consulta con tu médico.'), boton('Volver', 'principal', salir));
    titulo.focus();
  }
  const reloj = setInterval(() => { if (!pausa && !document.hidden) { s++; tic(); } }, 1000);
  poner();
  return salir;
}
