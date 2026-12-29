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
export function resumen(dias, hoy) {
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
  const ciclo = ciclos.length ? media(ciclos) : CICLO_POR_DEFECTO;
  const duracion = duraciones.length ? media(duraciones) : REGLA_POR_DEFECTO;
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
