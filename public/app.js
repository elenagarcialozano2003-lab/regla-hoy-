import { aFecha, aTexto, previstos, resumen, reglas, sumar } from './ciclo.js';
import { sangrar } from './sangre.js';
import { preguntar, SIN_SERVIDOR } from './ia.js';

const $ = (id) => document.getElementById(id);
const SINTOMAS = ['Todo bien', 'Cólicos', 'Dolor de cabeza', 'Cansancio', 'Hinchazón', 'Pecho sensible', 'Antojos', 'Irritable', 'Triste', 'Con energía'];
const SUGERENCIAS = ['¿Es normal que se me retrase unos días?', '¿Qué puedo hacer para aliviar los cólicos?', '¿Qué significa el color de la regla?'];
const CLAVE = 'regla-hoy';
const formato = (t, opciones) => aFecha(t).toLocaleDateString('es-ES', opciones);
const largo = (t) => formato(t, { weekday: 'long', day: 'numeric', month: 'long' });
const plural = (n) => `${n} ${n === 1 ? 'día' : 'días'}`;

// ---------- Datos: solo en este dispositivo ----------
function leer() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE));
    if (Array.isArray(d?.regla) && d.sintomas && typeof d.sintomas === 'object') return d;
  } catch { /* sin almacenamiento o datos dañados: se empieza de cero */ }
  return { regla: [], sintomas: {} };
}
function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch { /* modo privado */ }
}
let datos = leer();
let hoy = aTexto(new Date());
let elegido = hoy;
let mes = hoy.slice(0, 7);

function alternarRegla(dia) {
  datos.regla = datos.regla.includes(dia) ? datos.regla.filter((d) => d !== dia) : [...datos.regla, dia].sort();
  guardar();
  pintar();
}
// Como alternarRegla, pero si con ese día empieza una regla nueva, cae la sangre.
function apuntarRegla(dia) {
  alternarRegla(dia);
  if (reglas(datos.regla).some((r) => r.inicio === dia)) sangrar();
}

// ---------- Pestaña Hoy ----------
function pintarPortada(r) {
  $('inicio').hidden = !!r;
  $('anillo').hidden = $('acciones').hidden = !r;
  if (!r) return;
  const retraso = r.faltan < 0;
  let antes, cifra, despues;
  if (r.conRegla) [antes, cifra, despues] = ['Tu regla', `Día ${r.dia}`, `Suele durar ${plural(r.duracion)}`];
  else if (retraso) [antes, cifra, despues] = ['Retraso de', -r.faltan, r.faltan === -1 ? 'día' : 'días'];
  else if (r.faltan === 0) [antes, cifra, despues] = ['Tu regla llega', 'Hoy', `Día ${r.dia} del ciclo`];
  else [antes, cifra, despues] = ['Tu regla llega en', r.faltan, r.faltan === 1 ? 'día' : 'días'];
  $('antes').textContent = antes;
  $('cifra').textContent = cifra;
  $('cifra').classList.toggle('palabra', typeof cifra === 'string');
  $('despues').textContent = despues;
  $('detalle').textContent = retraso && !r.conRegla
    ? `La esperábamos el ${largo(r.proxima)}. Unos días de diferencia son habituales.`
    : `Próxima: ${largo(r.proxima)}. ${r.ciclosMedidos ? `Tu ciclo medio es de ${r.ciclo} días.` : 'Calculado con un ciclo de 28 días hasta conocer el tuyo.'}`;
  $('registrar').textContent = r.conRegla ? 'Quitar la regla de hoy'
    : r.ultima.fin >= sumar(hoy, -7) ? 'Hoy sigo con la regla' : 'Me ha venido la regla';

  const total = Math.max(r.ciclo, 1);
  $('anillo').firstElementChild.innerHTML = Array.from({ length: total }, (_, i) => {
    const angulo = (i / total) * 2 * Math.PI - Math.PI / 2;
    const x = 160 + 142 * Math.cos(angulo), y = 160 + 142 * Math.sin(angulo);
    const actual = i + 1 === Math.min(r.dia, total);
    const radio = i < r.duracion ? 11 : 6;
    return `${actual ? `<circle cx="${x}" cy="${y}" r="17" fill="#ffc93d"/>` : ''}<circle cx="${x}" cy="${y}" r="${actual ? 9 : radio}" fill="${actual ? '#35090f' : '#fff'}" opacity="${actual || i + 1 < r.dia ? 1 : 0.4}"/>`;
  }).join('');
}

function pintarCalendario(r) {
  const [a, m] = mes.split('-').map(Number);
  $('nombre-mes').textContent = new Date(a, m - 1, 1).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  const futuros = previstos(r, hoy, 12);
  const hueco = (new Date(a, m - 1, 1).getDay() + 6) % 7;
  const total = new Date(a, m, 0).getDate();
  const foco = document.activeElement?.dataset?.dia;
  $('dias').replaceChildren(...Array.from({ length: total }, (_, i) => {
    const t = `${mes}-${String(i + 1).padStart(2, '0')}`;
    const conRegla = datos.regla.includes(t), prevista = !conRegla && t >= hoy && futuros.has(t);
    const nota = !!datos.sintomas[t]?.length;
    const b = document.createElement('button');
    b.textContent = i + 1;
    b.dataset.dia = t;
    b.className = [conRegla && 'regla', prevista && 'prevista', nota && 'nota', t === hoy && 'es-hoy'].filter(Boolean).join(' ');
    b.setAttribute('aria-pressed', t === elegido);
    b.setAttribute('aria-label', [largo(t), t === hoy && 'hoy', conRegla && 'regla', prevista && 'regla prevista', nota && 'con síntomas'].filter(Boolean).join(', '));
    if (!i) b.style.gridColumnStart = hueco + 1;
    return b;
  }));
  if (foco) $('dias').querySelector(`[data-dia="${foco}"]`)?.focus();
}

function pintarDia() {
  $('nombre-dia').textContent = elegido === hoy ? `Hoy, ${formato(hoy, { day: 'numeric', month: 'long' })}` : largo(elegido);
  const futuro = elegido > hoy;
  $('editor').hidden = futuro;
  $('futuro').hidden = !futuro;
  const con = datos.regla.includes(elegido);
  $('con-regla').setAttribute('aria-pressed', con);
  $('con-regla').textContent = con ? 'Regla apuntada' : 'Apuntar regla';
  for (const b of $('sintomas').children)
    b.setAttribute('aria-pressed', !!datos.sintomas[elegido]?.includes(b.textContent));
}

function pintar() {
  const r = resumen(datos.regla, hoy);
  pintarPortada(r);
  pintarCalendario(r);
  pintarDia();
}

$('semana').innerHTML = ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => `<span>${d}</span>`).join('');
$('sintomas').innerHTML = SINTOMAS.map((s) => `<button aria-pressed="false">${s}</button>`).join('');
$('primera').max = hoy;

$('registrar').addEventListener('click', () => apuntarRegla(hoy));
$('con-regla').addEventListener('click', () => apuntarRegla(elegido));
$('sintomas').addEventListener('click', (e) => {
  const s = e.target.closest('button')?.textContent;
  if (!s) return;
  const lista = datos.sintomas[elegido] ?? [];
  const nueva = lista.includes(s) ? lista.filter((x) => x !== s) : [...lista, s];
  if (nueva.length) datos.sintomas[elegido] = nueva;
  else delete datos.sintomas[elegido];
  guardar();
  pintar();
});
$('dias').addEventListener('click', (e) => {
  const dia = e.target.closest('button')?.dataset.dia;
  if (dia) { elegido = dia; pintar(); }
});
function moverMes(n) {
  const [a, m] = mes.split('-').map(Number);
  mes = aTexto(new Date(a, m - 1 + n, 1)).slice(0, 7);
  pintar();
}
$('anterior').addEventListener('click', () => moverMes(-1));
$('siguiente').addEventListener('click', () => moverMes(1));
$('inicio').addEventListener('submit', (e) => {
  e.preventDefault();
  const dia = $('primera').value;
  if (dia && dia <= hoy) alternarRegla(dia);
});
$('ejemplo').addEventListener('click', () => {
  datos = { regla: [], sintomas: {} };
  for (const inicio of [-103, -74, -47, -18]) for (let i = 0; i < 5; i++) datos.regla.push(sumar(hoy, inicio + i));
  datos.sintomas[sumar(hoy, -18)] = ['Cólicos', 'Cansancio'];
  datos.sintomas[sumar(hoy, -2)] = ['Con energía'];
  guardar();
  pintar();
});
const confirmar = (si) => { $('confirmar').hidden = !si; $('borrar').hidden = si; };
$('borrar').addEventListener('click', () => { confirmar(true); $('no').focus(); });
$('no').addEventListener('click', () => confirmar(false));
$('si').addEventListener('click', () => {
  datos = { regla: [], sintomas: {} };
  try { localStorage.removeItem(CLAVE); } catch { /* nada que borrar */ }
  nuevaCharla();
  confirmar(false);
  elegido = hoy;
  mes = hoy.slice(0, 7);
  pintar();
  $('hoy').scrollTo(0, 0);
});

// ---------- Pestaña Pregunta ----------
// La conversación vive solo en memoria: se borra al cerrar o recargar.
let charla = [];
let pensando = false;
let turno = 0;

function nuevaCharla() {
  turno++;
  charla = [];
  pensando = false;
  $('charla').replaceChildren($bienvenida);
  $('compartir').checked = false;
  $('enviar').disabled = false;
}
const $bienvenida = $('bienvenida');

function burbuja(tipo, texto) {
  const p = document.createElement('p');
  p.className = `msj ${tipo}`;
  p.textContent = texto;
  $('charla').append(p);
  p.scrollIntoView({ block: 'end' });
  return p;
}

function misDatos() {
  const r = resumen(datos.regla, hoy);
  if (!r) return `Hoy es ${hoy}. Todavía no ha registrado ninguna regla.`;
  const sintomas = Object.entries(datos.sintomas).sort().slice(-8).map(([d, s]) => `${d}: ${s.join(', ')}`);
  return [
    `Hoy es ${hoy}, día ${r.dia} del ciclo. ${r.conRegla ? 'Hoy tiene la regla.' : ''}`,
    `Inicio de las últimas reglas: ${reglas(datos.regla).slice(-6).map((x) => x.inicio).join(', ')}.`,
    `Ciclo ${r.ciclosMedidos ? 'medio' : 'supuesto (faltan datos)'}: ${r.ciclo} días. Próxima regla estimada: ${r.proxima}.`,
    sintomas.length ? `Síntomas recientes: ${sintomas.join('; ')}.` : '',
  ].filter(Boolean).join('\n');
}

async function enviar(texto) {
  texto = texto.trim();
  if (!texto || pensando) return;
  const miTurno = turno;
  pensando = $('enviar').disabled = true;
  $bienvenida.remove();
  $('charla').querySelector('.error')?.remove();
  const mia = burbuja('user', texto);
  const espera = burbuja('assistant', 'Pensando…');
  $('texto').value = '';
  ajustar();
  // Se envían las últimas 5 preguntas con sus respuestas, para seguir el hilo.
  const mensajes = [...charla.slice(-10), { role: 'user', content: texto }];
  try {
    const respuesta = await preguntar(mensajes, $('compartir').checked ? misDatos() : undefined);
    if (miTurno !== turno) return;
    charla.push({ role: 'user', content: texto }, { role: 'assistant', content: respuesta.slice(0, 6000) });
    espera.textContent = respuesta;
    mia.scrollIntoView({ block: 'start' });
  } catch (e) {
    if (miTurno !== turno) return;
    espera.remove();
    mia.remove();
    burbuja('error', e.message);
    if (!$('texto').value) $('texto').value = texto;
    ajustar();
  }
  pensando = $('enviar').disabled = false;
}
function ajustar() {
  $('texto').style.height = 'auto';
  $('texto').style.height = `${$('texto').scrollHeight}px`;
}
$('sugerencias').innerHTML = SUGERENCIAS.map((s) => `<button type="button">${s}</button>`).join('');
$('sugerencias').addEventListener('click', (e) => e.target.closest('button') && enviar(e.target.closest('button').textContent));
$('redactar').addEventListener('submit', (e) => { e.preventDefault(); enviar($('texto').value); });
$('texto').addEventListener('input', ajustar);
$('texto').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); enviar($('texto').value); }
});

// ---------- Pestañas ----------
const pestanas = ['hoy', 'pregunta'];
function abrir(nombre, foco) {
  for (const p of pestanas) {
    const activa = p === nombre;
    $(p).hidden = !activa;
    $(`tab-${p}`).setAttribute('aria-selected', activa);
    $(`tab-${p}`).tabIndex = activa ? 0 : -1;
    if (activa && foco) $(`tab-${p}`).focus();
  }
}
for (const p of pestanas) {
  $(`tab-${p}`).addEventListener('click', () => { history.replaceState(null, '', `#${p}`); abrir(p); });
  $(`tab-${p}`).addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') abrir(pestanas.find((x) => x !== p), true);
  });
}
const segunDireccion = () => abrir(location.hash === '#pregunta' ? 'pregunta' : 'hoy');
addEventListener('hashchange', segunDireccion);

// Si la app sigue abierta al cambiar de día, se pone al día sola.
document.addEventListener('visibilitychange', () => {
  const ahora = aTexto(new Date());
  if (document.hidden || ahora === hoy) return;
  if (elegido === hoy) { elegido = ahora; mes = ahora.slice(0, 7); }
  hoy = $('primera').max = ahora;
  pintar();
});

// La entrada se va sola; un toque la salta.
$('entrada').addEventListener('click', () => $('entrada').remove());
$('entrada').addEventListener('animationend', (e) => e.animationName === 'e-irse' && $('entrada').remove());

if (SIN_SERVIDOR) {
  $('sin-ia').hidden = false;
  $('sugerencias').hidden = $('redactar').hidden = true;
}
segunDireccion();
pintar();
if (!window.claude && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
