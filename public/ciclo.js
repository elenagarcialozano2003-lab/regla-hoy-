// Cálculos del ciclo. Las fechas son textos "AAAA-MM-DD" en hora local.
const DIA = 86400000;
export const CICLO_POR_DEFECTO = 28;
export const REGLA_POR_DEFECTO = 5;
// Dos días marcados con más de 7 días entre ellos son reglas distintas.
const SEPARACION = 7;

export const aTexto = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const aFecha = (t) => {
  const [a, m, d] = t.split('-').map(Number);
  return new Date(a, m - 1, d);
};
const numero = (t) => {
  const [a, m, d] = t.split('-').map(Number);
  return Date.UTC(a, m - 1, d) / DIA;
};
export const diasEntre = (a, b) => numero(b) - numero(a);
export const sumar = (t, n) => new Date((numero(t) + n) * DIA).toISOString().slice(0, 10);

/** Agrupa los días marcados en reglas: [{inicio, fin}], de más antigua a más reciente. */
export function reglas(dias) {
  const grupos = [];
  for (const dia of [...new Set(dias)].sort()) {
    const ultima = grupos.at(-1);
    if (ultima && diasEntre(ultima.fin, dia) <= SEPARACION) ultima.fin = dia;
    else grupos.push({ inicio: dia, fin: dia });
  }
  return grupos;
}

const media = (lista) => Math.round(lista.reduce((a, b) => a + b, 0) / lista.length);

/** Resumen del ciclo en la fecha `hoy`, o null si aún no hay ninguna regla registrada. */
export function resumen(dias, hoy, supuesto = {}) {
  const lista = reglas(dias.filter((d) => d <= hoy));
  if (!lista.length) return null;
  // Un hueco de más de 60 días suele ser un mes sin registrar: no cuenta para la media.
  const ciclos = lista
    .slice(1)
    .map((r, i) => diasEntre(lista[i].inicio, r.inicio))
    .filter((n) => n >= 15 && n <= 60)
    .slice(-6);
  // La regla en curso está incompleta, así que la duración sale de las anteriores.
  const duraciones = lista
    .slice(0, -1)
    .map((r) => diasEntre(r.inicio, r.fin) + 1)
    .filter((n) => n >= 2)
    .slice(-6);
  const ultima = lista.at(-1);
  const ciclo = ciclos.length ? media(ciclos) : supuesto.ciclo ?? CICLO_POR_DEFECTO;
  const duracion = duraciones.length ? media(duraciones) : supuesto.duracion ?? REGLA_POR_DEFECTO;
  const proxima = sumar(ultima.inicio, ciclo);
  return {
    ultima,
    ciclo,
    duracion,
    proxima,
    dia: diasEntre(ultima.inicio, hoy) + 1,
    faltan: diasEntre(hoy, proxima),
    conRegla: dias.includes(hoy),
    ciclosMedidos: ciclos.length,
  };
}

/** Días previstos de las próximas `veces` reglas. */
export function previstos(r, hoy, veces = 3) {
  const dias = new Set();
  if (!r) return dias;
  // Si va con retraso, la primera previsión se cuenta desde hoy.
  const primera = r.proxima < hoy ? hoy : r.proxima;
  for (let v = 0; v < veces; v++)
    for (let i = 0; i < r.duracion; i++) dias.add(sumar(primera, v * r.ciclo + i));
  return dias;
}

/** Reglas de más reciente a más antigua, con su duración y los días hasta la siguiente. */
export function historial(dias, hoy) {
  const lista = reglas(dias.filter((d) => d <= hoy));
  return lista
    .map((r, i) => {
      const siguiente = lista[i + 1];
      const ciclo = siguiente ? diasEntre(r.inicio, siguiente.inicio) : null;
      return {
        ...r,
        duracion: diasEntre(r.inicio, r.fin) + 1,
        ciclo,
        // En la última, los días que lleva; en las demás, si el hueco parece un mes sin apuntar.
        enCurso: siguiente ? null : diasEntre(r.inicio, hoy) + 1,
        hueco: ciclo !== null && ciclo > 60,
      };
    })
    .reverse();
}

/** Patrones en frases sencillas. Solo cuenta lo que se repite en al menos dos reglas. */
export function patrones(dias, sintomas, hoy) {
  const lista = historial(dias, hoy);
  const frases = [];
  const ciclos = lista.map((r) => r.ciclo).filter((n) => n >= 15 && n <= 60).slice(0, 6);
  if (ciclos.length >= 3) {
    const min = Math.min(...ciclos), max = Math.max(...ciclos), medio = media(ciclos);
    frases.push(
      min === max ? `Tus últimos ciclos han durado siempre ${min} días.`
      : max - min <= 7 ? `Tu ciclo es bastante regular: entre ${min} y ${max} días.`
      : `Tu ciclo varía bastante: entre ${min} y ${max} días.`);
    if (medio < 21 || medio > 35)
      frases.push(`Tu ciclo medio es de ${medio} días. Lo más habitual es entre 21 y 35, así que puedes comentarlo en una consulta.`);
  }
  const frecuentes = (desde, hasta) => {
    const veces = {};
    for (const r of lista) {
      const vistos = new Set();
      for (let d = desde(r); d <= hasta(r); d = sumar(d, 1)) for (const s of sintomas[d] ?? []) vistos.add(s);
      for (const s of vistos) if (s !== 'Todo bien') veces[s] = (veces[s] ?? 0) + 1;
    }
    return Object.entries(veces).filter(([, n]) => n >= 2 && n >= lista.length / 2).sort((a, b) => b[1] - a[1]).slice(0, 2);
  };
  for (const [s, n] of frecuentes((r) => r.inicio, (r) => r.fin))
    frases.push(`${s} durante la regla: lo apuntaste en ${n} de ${lista.length} reglas.`);
  for (const [s, n] of frecuentes((r) => sumar(r.inicio, -5), (r) => sumar(r.inicio, -1)))
    frases.push(`${s} en los 5 días antes de la regla: lo apuntaste en ${n} de ${lista.length} reglas.`);
  return frases;
}

const MOLESTIAS = ['Cólicos', 'Dolor de cabeza', 'Cansancio'];
const SUAVES_POR_DEFECTO = 2;

/**
 * Consejo de deporte para hoy y fechas de la próxima regla. No hay motivo médico general para
 * dejar el deporte con la regla: solo propone días más suaves según lo que se ha apuntado.
 */
export function deporte(dias, sintomas, hoy, supuesto = {}) {
  const r = resumen(dias, hoy, supuesto);
  if (!r) return null;
  // Último día de cada regla anterior en que hubo molestias.
  const dolores = historial(dias, hoy)
    .slice(1)
    .map((x) => {
      let ultimo = 0;
      for (let i = 0; i < x.duracion; i++)
        if (sintomas[sumar(x.inicio, i)]?.some((s) => MOLESTIAS.includes(s))) ultimo = i + 1;
      return ultimo;
    })
    .filter(Boolean)
    .slice(0, 6);
  const personal = dolores.length >= 2;
  const suaves = personal ? Math.min(5, media(dolores)) : supuesto.suaves ?? SUAVES_POR_DEFECTO;
  const deHoy = sintomas[hoy] ?? [];
  const molestia = deHoy.find((s) => MOLESTIAS.includes(s)) ?? null;
  const animada = deHoy.includes('Todo bien') || deHoy.includes('Con energía');
  const primeros = r.conRegla && r.dia <= suaves;
  return {
    suave: !!molestia || (primeros && !animada),
    molestia,
    personal,
    suaves,
    vuelta: primeros ? sumar(r.ultima.inicio, suaves) : null,
    proxima: r.faltan > 0 ? { desde: r.proxima, hasta: sumar(r.proxima, suaves - 1), vuelta: sumar(r.proxima, suaves) } : null,
  };
}

/** Más de 2 copas o más de 3 cigarrillos en un día. */
export const pasarse = (c) => (c?.copas ?? 0) > 2 || (c?.tabaco ?? 0) > 3;

/** Copas y cigarrillos de los 7 días que acaban en el día dado. */
export function semana(consumo, dia) {
  const total = { copas: 0, tabaco: 0 };
  for (let i = 0; i < 7; i++) {
    const c = consumo?.[sumar(dia, -i)];
    total.copas += c?.copas ?? 0;
    total.tabaco += c?.tabaco ?? 0;
  }
  return total;
}
