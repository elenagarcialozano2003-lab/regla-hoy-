import { aFecha, aTexto, deporte, diasEntre, historial, pasarse, patrones, previstos, resumen, reglas, semana, sumar } from './ciclo.js?v=14';
import { abrirPerfil, frase, gesto, supuestos } from './perfil.js?v=14';
import { crearPdf } from './pdf.js?v=14';
import { sangrar } from './sangre.js';
import { castillo } from './castillo.js?v=14';
import { drama } from './dramas.js?v=14';
import { PRENDAS, SITIOS, falta, logros, muestra, puesto, textoFalta } from './ropero.js?v=14';
import { mascota, ponerPasada, vestir } from './mascota.js?v=14';
import { elegirMusica, musicas, sonar } from './musica.js?v=14';
import { EJERCICIOS, minutos, pintarEjercicios, sesion } from './estiramientos.js?v=14';

const $ = (id) => document.getElementById(id);
const SINTOMAS = ['Todo bien', 'Cólicos', 'Dolor de cabeza', 'Cansancio', 'Hinchazón', 'Pecho sensible', 'Antojos', 'Irritable', 'Triste', 'Con energía'];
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
// Tampi acompaña en la portada. Al tocarla, hace un truco al azar y dice otra cosa.
const seHaPasado = () => pasarse(datos.consumo?.[hoy]);
ponerPasada(seHaPasado());
// Lo que dice si hoy se han apuntado más de 2 copas o más de 3 cigarrillos.
const frasesPasada = () => {
  const c = datos.consumo[hoy];
  return [
    ...(c.copas > 2 ? ['Uf, qué mareo… Bebe agua, come algo y no conduzcas.'] : []),
    ...(c.tabaco > 3 ? ['Cof, cof… Me estoy poniendo color colilla. ¿Paramos por hoy?'] : []),
    'Para los cólicos suele ir mejor beber menos alcohol y no fumar.',
  ];
};
const tampiHoy = mascota($('tampi-hoy').querySelector('svg'));
const OTRAS = ['¿Te duele la barriga? En Estirar te enseño unos ejercicios.', 'Apunta cómo te sientes y buscaré tus patrones.', '¿Vas a ir al médico? Descarga tu historial en PDF.'];
let toque = 0;
// Lo que dice Tampi. El drama del día lleva su título.
function decir(texto, esDrama) {
  $('frase').replaceChildren(...(esDrama ? [nodo('small', '', 'Drama del día'), ' '] : []), texto);
}
const dramaHoy = (r) => drama(r, hoy, datos.sintomas[hoy]);
$('tampi-hoy').addEventListener('click', (e) => {
  const r = resumen(datos.regla, hoy, supuestos(datos.perfil));
  const deHoy = dramaHoy(r);
  const frases = seHaPasado() ? frasesPasada() : [frase(datos.perfil, r), ...OTRAS, ...(deHoy ? [deHoy] : [])];
  const dice = frases[(seHaPasado() ? ++toque : toque++) % frases.length];
  decir(dice, dice === deHoy);
  tampiHoy.hablar(1500);
  if (!e.target.closest('svg')) tampiHoy.tocar(); // el dibujo ya responde solo
});
// La nota musical abre un menú para elegir la música; al elegir, suena un trozo.
const musica = () => datos.musica ?? (datos.sinMusica ? 'nada' : 'reggaeton');
$('musicas').innerHTML = musicas.map(([clave, nombre]) => `<label><input type="radio" name="musica" value="${clave}"><span>${nombre}</span></label>`).join('');
function pintarMusica() {
  elegirMusica(musica());
  $('musica').classList.toggle('callada', musica() === 'nada');
  document.querySelector(`[name="musica"][value="${musica()}"]`).checked = true;
}
const abrirMusica = (si) => {
  $('menu-musica').hidden = !si;
  $('musica').setAttribute('aria-expanded', si);
};
$('musica').addEventListener('click', () => {
  abrirMusica($('menu-musica').hidden);
  if (!$('menu-musica').hidden) document.querySelector('[name="musica"]:checked').focus({ focusVisible: false });
});
$('musicas').addEventListener('change', (e) => {
  datos.musica = e.target.value;
  delete datos.sinMusica;
  guardar();
  pintarMusica();
  sonar('baile', 7);
});
document.addEventListener('click', (e) => { if (!e.target.closest('#menu-musica,#musica')) abrirMusica(false); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || $('menu-musica').hidden) return;
  abrirMusica(false);
  $('musica').focus();
});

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
  const deHoy = dramaHoy(r);
  if (seHaPasado()) decir(frasesPasada()[0]);
  else decir(deHoy ?? frase(datos.perfil, r), !!deHoy);
  tampiHoy.hacer(gesto(r));
  $('detalle').textContent = retraso && !r.conRegla
    ? `La esperábamos el ${largo(r.proxima)}. Unos días de diferencia son habituales.`
    : `Próxima: ${largo(r.proxima)}. ${r.ciclosMedidos ? `Tu ciclo medio es de ${r.ciclo} días.` : datos.perfil?.ciclo ? 'Fecha aproximada, según lo que has contado en tu perfil.' : 'Calculado con un ciclo de 28 días hasta conocer el tuyo.'}`;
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
  // Lo que suele notar va primero.
  const suyos = datos.perfil?.sintomas ?? [];
  const orden = ['Todo bien', ...suyos, ...SINTOMAS.filter((s) => s !== 'Todo bien' && !suyos.includes(s))];
  if ([...$('sintomas').children].map((b) => b.textContent).join() !== orden.join())
    $('sintomas').replaceChildren(...orden.map((s) => nodo('button', '', s)));
  for (const b of $('sintomas').children)
    b.setAttribute('aria-pressed', !!datos.sintomas[elegido]?.includes(b.textContent));
  const c = datos.consumo?.[elegido] ?? {};
  for (const que of ['copas', 'tabaco']) {
    $(que).textContent = c[que] ?? 0;
    document.querySelector(`[data-que="${que}"][data-paso="-1"]`).disabled = !c[que];
  }
  const t = semana(datos.consumo, elegido);
  $('semana-consumo').textContent = t.copas || t.tabaco
    ? `En 7 días: ${t.copas} ${t.copas === 1 ? 'copa' : 'copas'} y ${t.tabaco} ${t.tabaco === 1 ? 'cigarrillo' : 'cigarrillos'}.` : '';
  $('ver-consejos').hidden = !datos.sintomas[elegido]?.includes('Cólicos');
}

// ---------- Modo Drácula ----------
// Los días de regla la app es un castillo, salvo que se quite. El resto de días se puede ir de visita.
let visita = false;
const enCastillo = (r) => (r?.conRegla ? !datos.sinCastillo : visita);
function pintarCastillo(r) {
  const si = enCastillo(r);
  castillo(si);
  vestir(puesto(datos, hoy), si);
  $('castillo').textContent = si ? 'Salir del castillo' : r?.conRegla ? 'Volver al castillo' : 'Visitar el castillo';
}
$('castillo').addEventListener('click', () => {
  const r = resumen(datos.regla, hoy, supuestos(datos.perfil));
  if (r?.conRegla) { datos.sinCastillo = !datos.sinCastillo; guardar(); } else visita = !visita;
  pintarCastillo(r);
});

// ---------- Ropero ----------
let cerrarPremio = 0;
const premio = (si) => { clearTimeout(cerrarPremio); $('premio').hidden = !si; };
/** Avisa cuando se consigue ropa nueva. */
function mirarPremios() {
  const l = logros(datos, hoy), suyas = PRENDAS.filter((p) => !falta(p, l)).map((p) => p.id);
  const nuevas = suyas.filter((id) => !datos.conseguidas?.includes(id));
  if (suyas.join() !== datos.conseguidas?.join() && (suyas.length || datos.conseguidas)) { datos.conseguidas = suyas; guardar(); }
  if (!nuevas.length) return;
  const nombre = PRENDAS.find((p) => p.id === nuevas[0]).nombre.toLowerCase();
  const ver = nodo('button', 'principal', 'Probar');
  ver.addEventListener('click', () => { premio(false); abrirRopero(); });
  const no = nodo('button', 'enlace', 'Ahora no');
  no.addEventListener('click', () => premio(false));
  $('premio').replaceChildren(nodo('p', '', nuevas.length > 1 ? `¡Tampi tiene ${nuevas.length} prendas nuevas!` : `¡Ropa nueva para Tampi: ${nombre}!`), ver, no);
  premio(true);
  cerrarPremio = setTimeout(() => premio(false), 12000);
}
function abrirRopero() {
  premio(false);
  const caja = $('ropero'), foco = document.activeElement;
  const resto = [document.querySelector('header'), ...document.querySelectorAll('main')];
  const l = logros(datos, hoy);
  const cerrar = () => {
    caja.hidden = true;
    caja.replaceChildren();
    for (const e of resto) e.inert = false;
    (foco?.isConnected && foco !== document.body ? foco : $('abrir-ropero')).focus({ focusVisible: false });
  };
  const listo = nodo('button', 'enlace', 'Listo');
  listo.addEventListener('click', cerrar);
  const titulo = nodo('h2', '', 'Viste a Tampi');
  titulo.id = 'ropero-titulo';
  titulo.tabIndex = -1;
  const arriba = nodo('div', 'arriba');
  arriba.append(titulo, listo);
  const espejo = nodo('div', 'espejo');
  espejo.innerHTML = '<svg aria-hidden="true"></svg>';
  const tampi = espejo.firstChild;
  const cuenta = nodo('p', '', `Apunta tus días y haz estiramientos para conseguir más ropa. Llevas ${plural(l.dias)} y ${l.estirar} ${l.estirar === 1 ? 'estiramiento' : 'estiramientos'}.`);
  const armario = nodo('div', 'armario');
  for (const [sitio, nombre] of Object.entries(SITIOS)) {
    const lista = nodo('div', 'perchas');
    for (const p of PRENDAS.filter((x) => x.sitio === sitio)) {
      const b = nodo('button'), no = falta(p, l) > 0;
      b.innerHTML = muestra(p);
      b.append(nodo('b', '', p.nombre));
      if (no) b.append(nodo('small', '', textoFalta(p, l)));
      b.dataset.id = p.id;
      b.disabled = no;
      b.addEventListener('click', () => {
        datos.ropa = { ...datos.ropa, [sitio]: datos.ropa?.[sitio] === p.id ? null : p.id };
        guardar();
        vestir(puesto(datos, hoy), document.documentElement.classList.contains('castillo'));
        marcar();
      });
      lista.append(b);
    }
    armario.append(nodo('h3', '', nombre), lista);
  }
  const marcar = () => {
    for (const b of armario.querySelectorAll('button')) b.setAttribute('aria-pressed', Object.values(datos.ropa ?? {}).includes(b.dataset.id) && !b.disabled);
  };
  marcar();
  const lado = nodo('div', 'probador');
  lado.append(espejo, cuenta);
  const cuerpo = nodo('div', 'cuerpo');
  cuerpo.append(lado, armario);
  caja.replaceChildren(arriba, cuerpo);
  caja.hidden = false;
  mascota(tampi, 'saluda');
  for (const e of resto) e.inert = true;
  caja.onkeydown = (e) => { if (e.key === 'Escape') cerrar(); };
  titulo.focus();
}
$('abrir-ropero').addEventListener('click', abrirRopero);

function pintar() {
  pintarMusica();
  ponerPasada(seHaPasado());
  const r = resumen(datos.regla, hoy, supuestos(datos.perfil));
  pintarCastillo(r);
  pintarPortada(r);
  pintarCalendario(r);
  pintarDia();
  pintarDeporte();
  pintarHistorial(r);
  if ($('perfil').hidden && $('sesion').hidden) mirarPremios();
}

function pintarDeporte() {
  const d = deporte(datos.regla, datos.sintomas, hoy, supuestos(datos.perfil));
  const dia = (t) => formato(t, { day: 'numeric', month: 'long' });
  $('deporte-hoy').textContent = !d ? 'Apunta tu regla para ver tus días'
    : d.suave ? 'Hoy, mejor suave' : 'Hoy puedes entrenar a tu ritmo';
  $('deporte-porque').textContent = !d ? 'Con tus fechas te diremos qué días bajar el ritmo y cuándo retomarlo.'
    : d.molestia ? `Has apuntado ${d.molestia.toLowerCase()}. Prueba a caminar, estirar o hacer yoga, y descansa si lo necesitas.`
    : d.suave ? 'Son los primeros días de tu regla. Si te apetece moverte, prueba a caminar, estirar o hacer yoga.'
    : 'No has apuntado molestias hoy.';
  const filas = [];
  if (d?.vuelta) filas.push(['Volver a tu ritmo', `Desde el ${dia(d.vuelta)}`]);
  if (d?.proxima) {
    const { desde, hasta, vuelta } = d.proxima;
    filas.push(['Próximos días para bajar el ritmo', desde === hasta ? dia(desde) : `Del ${dia(desde)} al ${dia(hasta)}`]);
    filas.push(['Y volver a tu ritmo', `Desde el ${dia(vuelta)}`]);
  }
  $('deporte-fechas').replaceChildren(...filas.map(([t, v]) => {
    const f = nodo('div');
    f.append(nodo('dt', '', t), nodo('dd', '', v));
    return f;
  }));
  if (d?.proxima) $('deporte-porque').textContent += d.personal
    ? ' Las fechas salen de los días en que sueles apuntar molestias.'
    : ` Las fechas cuentan ${d.suaves === 1 ? 'el primer día' : `los ${d.suaves} primeros días`} de regla${datos.perfil?.dolor ? ', según el dolor que has contado en tu perfil' : ''}. Se ajustarán a ti cuando apuntes síntomas.`;
}

// ---------- Pestaña Historial ----------
function nodo(tipo, clase, texto) {
  const e = document.createElement(tipo);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto;
  return e;
}
function pintarHistorial(r) {
  const lista = historial(datos.regla, hoy);
  const hay = lista.length > 0;
  $('sin-reglas').hidden = hay;
  $('cifras').hidden = $('clave-ciclos').hidden = $('ciclos').hidden = $('pista').hidden = $('descargar').hidden = !hay;
  const cifras = hay ? [
    ['Reglas apuntadas', lista.length],
    ...(r.ciclosMedidos ? [['Ciclo medio', plural(r.ciclo)]] : []),
    ...(lista.length > 1 ? [['Duración media', plural(r.duracion)]] : []),
  ] : [];
  $('cifras').replaceChildren(...cifras.map(([nombre, valor]) => {
    const d = nodo('div');
    d.append(nodo('dt', '', nombre), nodo('dd', '', valor));
    return d;
  }));
  const dias = (x) => (x.hueco ? x.duracion : x.ciclo ?? x.enCurso);
  const mayor = Math.max(...lista.map(dias), 28);
  $('ciclos').replaceChildren(...lista.map((x) => {
    const b = nodo('button');
    b.dataset.dia = x.inicio;
    const linea = nodo('span', 'linea');
    const otroAno = x.inicio.slice(0, 4) !== hoy.slice(0, 4);
    linea.append(
      nodo('b', '', formato(x.inicio, { day: 'numeric', month: 'long', ...(otroAno && { year: 'numeric' }) })),
      nodo('span', '', `Regla ${plural(x.duracion)} · ${x.hueco ? 'faltan meses por apuntar' : x.ciclo ? `ciclo ${plural(x.ciclo)}` : `en curso, día ${x.enCurso}`}`));
    const barra = nodo('span', `barra${x.ciclo ? '' : ' abierta'}`);
    barra.style.width = `${(Math.min(dias(x), mayor) / mayor) * 100}%`;
    const roja = nodo('i');
    roja.style.width = `${Math.min(1, x.duracion / dias(x)) * 100}%`;
    barra.append(roja);
    b.append(linea, barra);
    const li = nodo('li');
    li.append(b);
    return li;
  }));
  const frases = patrones(datos.regla, datos.sintomas, hoy);
  $('sin-patrones').hidden = frases.length > 0;
  $('patrones').replaceChildren(...frases.map((f) => nodo('li', '', f)));
}
$('ciclos').addEventListener('click', (e) => {
  const dia = e.target.closest('button')?.dataset.dia;
  if (!dia) return;
  elegido = dia;
  mes = dia.slice(0, 7);
  pintar();
  ir('hoy');
  document.querySelector('.calendario').scrollIntoView();
});
$('pasada-inicio').addEventListener('change', () => { $('pasada-fin').min = $('pasada-inicio').value; });
$('pasada').addEventListener('submit', (e) => {
  e.preventDefault();
  const inicio = $('pasada-inicio').value, fin = $('pasada-fin').value;
  const error = !inicio || !fin ? 'Pon las dos fechas.'
    : fin > hoy ? 'Esa fecha todavía no ha llegado.'
    : fin < inicio ? 'El último día no puede ser anterior al primero.'
    : diasEntre(inicio, fin) > 14 ? 'Son más de 15 días. Revisa las fechas.' : '';
  if (error) { $('pasada-aviso').textContent = error; return; }
  const nuevos = Array.from({ length: diasEntre(inicio, fin) + 1 }, (_, i) => sumar(inicio, i));
  datos.regla = [...new Set([...datos.regla, ...nuevos])].sort();
  guardar();
  pintar();
  $('pasada').reset();
  $('pasada-fin').min = '';
  $('pasada-aviso').textContent = `Añadida la regla del ${formato(inicio, { day: 'numeric', month: 'long' })}.`;
});

$('pdf').addEventListener('click', async () => {
  const lista = historial(datos.regla, hoy);
  const r = resumen(datos.regla, hoy);
  const fecha = (t) => formato(t, { day: 'numeric', month: 'short', year: 'numeric' });
  const bytes = crearPdf({
    subtitulo: `${datos.perfil?.nombre ? `${datos.perfil.nombre} · ` : ''}Creado el ${formato(hoy, { day: 'numeric', month: 'long', year: 'numeric' })}`,
    cifras: [
      ['Reglas apuntadas', String(lista.length)],
      ['Ciclo medio', r.ciclosMedidos ? plural(r.ciclo) : 'Faltan datos'],
      ['Duración media', lista.length > 1 ? plural(r.duracion) : 'Faltan datos'],
    ],
    reglas: lista.map((x) => {
      const suyos = new Set();
      for (let i = 0; i < x.duracion; i++) for (const s of datos.sintomas[sumar(x.inicio, i)] ?? []) suyos.add(s);
      return [fecha(x.inicio), fecha(x.fin), plural(x.duracion), x.hueco ? 'Sin datos' : x.ciclo ? plural(x.ciclo) : 'En curso', [...suyos].join(', ') || '-'];
    }),
    patrones: patrones(datos.regla, datos.sintomas, hoy),
    sintomas: Object.entries(datos.sintomas).filter(([d]) => d <= hoy).sort().reverse().map(([d, s]) => [fecha(d), s.join(', ')]),
    nota: 'Creado con Regla Hoy a partir de lo que ha apuntado la persona. No es un informe médico ni sirve como método anticonceptivo.',
  });
  const nombre = `historial-reglas-${hoy}.pdf`;
  try {
    if (window.claude?.use) {
      const descargas = await window.claude.use('downloads');
      if (!descargas) throw new Error('sin descargas');
      await descargas.save({ filename: nombre, data: new Blob([bytes], { type: 'application/pdf' }) });
    } else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      a.download = nombre;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    }
    $('pdf-aviso').textContent = 'Listo. Busca el PDF en tus descargas.';
  } catch {
    $('pdf-aviso').textContent = 'No se ha podido descargar. Inténtalo de nuevo.';
  }
});

$('semana').innerHTML = ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => `<span>${d}</span>`).join('');
$('primera').max = $('pasada-inicio').max = $('pasada-fin').max = hoy;

$('registrar').addEventListener('click', () => apuntarRegla(hoy));
$('con-regla').addEventListener('click', () => apuntarRegla(elegido));
$('ver-consejos').addEventListener('click', () => { $('dolor').scrollIntoView(); $('dolor').focus({ preventScroll: true }); });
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
$('editor').addEventListener('click', (e) => {
  const b = e.target.closest('[data-que]');
  if (!b) return;
  const { que, paso } = b.dataset;
  const c = { copas: 0, tabaco: 0, ...datos.consumo?.[elegido] };
  c[que] = Math.min(99, Math.max(0, c[que] + Number(paso)));
  datos.consumo = { ...datos.consumo, [elegido]: c };
  if (!c.copas && !c.tabaco) delete datos.consumo[elegido];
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
  datos = { ...datos, regla: [], sintomas: {} };
  for (const inicio of [-103, -74, -47, -18]) for (let i = 0; i < 5; i++) datos.regla.push(sumar(hoy, inicio + i));
  for (const inicio of [-103, -74, -18]) datos.sintomas[sumar(hoy, inicio)] = ['Cólicos', 'Cansancio'];
  for (const antes of [-76, -49, -20]) datos.sintomas[sumar(hoy, antes)] = ['Irritable'];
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
  confirmar(false);
  visita = false;
  premio(false);
  elegido = hoy;
  mes = hoy.slice(0, 7);
  pintar();
  $('hoy').scrollTo(0, 0);
});

// ---------- Pestaña Estirar ----------
mascota($('tampi-estirar'), 'saluda');
mascota($('tampi-dolor'), 'mimos');
$('rutina').textContent = `Rutina de ${minutos(EJERCICIOS)} minutos`;
let salirSesion = null;
function empezar(lista) {
  const foco = document.activeElement;
  const resto = [document.querySelector('header'), ...document.querySelectorAll('main')];
  $('sesion').hidden = false;
  for (const e of resto) e.inert = true;
  salirSesion = sesion({ caja: $('sesion'), lista, hecho() {
    datos.estirados = (datos.estirados ?? 0) + 1;
    guardar();
  }, cerrar() {
    $('sesion').hidden = true;
    for (const e of resto) e.inert = false;
    foco?.focus();
    mirarPremios();
  } });
}
$('sesion').addEventListener('keydown', (e) => { if (e.key === 'Escape') salirSesion(); });
$('rutina').addEventListener('click', () => empezar(EJERCICIOS));
pintarEjercicios($('ejercicios'), empezar);
$('ir-estirar').addEventListener('click', () => { ir('estirar'); $('estirar').scrollTo(0, 0); });

// ---------- Perfil ----------
function mostrarPerfil(ver) {
  const resto = [document.querySelector('header'), ...document.querySelectorAll('main')];
  const cerrar = () => {
    if (!datos.perfil) { datos.sinPerfil = true; guardar(); }
    $('perfil').hidden = true;
    for (const e of resto) e.inert = false;
    $('ver-perfil').focus({ focusVisible: false });
    pintar();
  };
  $('perfil').hidden = false;
  for (const e of resto) e.inert = true;
  $('perfil').onkeydown = (e) => { if (e.key === 'Escape') cerrar(); };
  abrirPerfil({
    caja: $('perfil'), perfil: datos.perfil, hoy, conReglas: datos.regla.length > 0, ver, cerrar,
    guardar({ ultima, ...perfil }) {
      datos.perfil = perfil;
      if (ultima) {
        // Apunta la última regla con la duración que ha contado, sin pasar de hoy.
        for (let i = 0; i < (perfil.duracion ?? 1); i++) if (sumar(ultima, i) <= hoy) datos.regla.push(sumar(ultima, i));
        datos.regla = [...new Set(datos.regla)].sort();
      }
      guardar();
      pintar();
    },
  });
}
$('ver-perfil').addEventListener('click', () => mostrarPerfil(true));

// ---------- Pestañas ----------
const pestanas = ['hoy', 'historial', 'estirar'];
function abrir(nombre, foco) {
  for (const p of pestanas) {
    const activa = p === nombre;
    $(p).hidden = !activa;
    $(`tab-${p}`).setAttribute('aria-selected', activa);
    $(`tab-${p}`).tabIndex = activa ? 0 : -1;
    if (activa && foco) $(`tab-${p}`).focus();
  }
}
function ir(p) {
  history.replaceState(null, '', `#${p}`);
  abrir(p);
}
for (const p of pestanas) {
  $(`tab-${p}`).addEventListener('click', () => ir(p));
  $(`tab-${p}`).addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const paso = e.key === 'ArrowRight' ? 1 : -1;
      abrir(pestanas[(pestanas.indexOf(p) + paso + pestanas.length) % pestanas.length], true);
    }
  });
}
const segunDireccion = () => abrir(pestanas.find((p) => location.hash === `#${p}`) ?? 'hoy');
addEventListener('hashchange', segunDireccion);

// Si la app sigue abierta al cambiar de día, se pone al día sola.
document.addEventListener('visibilitychange', () => {
  const ahora = aTexto(new Date());
  if (document.hidden || ahora === hoy) return;
  if (elegido === hoy) { elegido = ahora; mes = ahora.slice(0, 7); }
  hoy = $('primera').max = $('pasada-inicio').max = $('pasada-fin').max = ahora;
  pintar();
});

$('hola').textContent = datos.perfil?.nombre ? `¡Hola, ${datos.perfil.nombre}!` : '¡Hola! Soy Tampi';
mascota($('tampi-hola'), 'saluda');
// La entrada se va sola; un toque la salta.
$('entrada').addEventListener('click', () => $('entrada').remove());
$('entrada').addEventListener('animationend', (e) => e.animationName === 'e-irse' && $('entrada').remove());

segunDireccion();
pintar();
// Solo la primera vez: queda debajo de la entrada y aparece cuando esta se va.
if (!datos.perfil && !datos.sinPerfil) mostrarPerfil();
if (!window.claude && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
