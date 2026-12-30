// Tampi Dramas: una frase exagerada para cada día, según el momento del ciclo.
import { diasEntre } from './ciclo.js?v=14';

export const DRAMAS = {
  regla: [
    'Hoy lloramos con un anuncio de yogures y no pasa nada.',
    'Mi útero ha convocado una huelga general. Servicios mínimos: manta y chocolate.',
    'Traedme una bolsa de agua caliente y que nadie me mire a los ojos.',
    'Bajo mi capa solo hay sueño y ganas de croquetas.',
    'Drácula llora de emoción. Yo lloro porque se ha acabado el pan.',
    'Declaro el sofá territorio independiente. Visados solo con merienda.',
    'He sobrevivido a ponerme calcetines. Exijo una estatua.',
    'Hoy mi enemigo es cualquier pantalón con botón.',
  ],
  despues: [
    'He resucitado. Que suenen las campanas y alguien ponga una lavadora.',
    '¿Que ayer dije que me mudaba a una cueva? No recuerdo nada.',
    'Hoy me siento protagonista de anuncio de compresas: blanco y dando volteretas.',
    'El drama se ha ido de vacaciones. Ha dejado una nota: «Volveré».',
    'Hoy podría conquistar un reino. O contestar un correo. Una de dos.',
    'Me he mirado al espejo y me he pedido un autógrafo.',
    'Qué paz. Qué sospechoso.',
  ],
  mitad: [
    'Todo va bien y eso, sinceramente, me tiene en vilo.',
    'Hoy el drama es que no hay drama. Qué tragedia.',
    'He discutido con una planta. Ha ganado la planta.',
    'Me han dejado en visto. Encargaré un retrato al óleo de mi sufrimiento.',
    'He abierto la nevera cuatro veces. La nevera ya sospecha de mí.',
    'Alguien ha dicho «tenemos que hablar» y era sobre el recibo de la luz.',
    'Hoy me siento de cine: larga, intensa y con subtítulos.',
    'Se me ha caído la tostada por el lado de la mantequilla. Luto oficial.',
    'He ido a por una cosa a la cocina. Nunca sabremos cuál.',
  ],
  pronto: [
    'Se acerca. Lo noto en el viento y en que he llorado con un vídeo de patos.',
    'Escondan el chocolate. Mejor no, déjenlo a la vista.',
    'Hoy me ha ofendido una puerta que ponía «empujar».',
    'Mi humor tiene hoy más temporadas que una telenovela.',
    'Preparad las compresas: esto es una alerta meteorológica.',
    'No estoy de mal humor. Es que la gente respira muy alto.',
    'He pedido una pizza familiar. La familia soy yo.',
  ],
  retraso: [
    'La regla llega tarde y ni un mensaje. Qué poca educación.',
    'La estoy esperando con bata y los brazos cruzados.',
    'Se ha debido de parar a hablar con alguien por el camino.',
    'Yo también llego tarde a los sitios. Le doy un margen.',
  ],
  // Si hoy ha apuntado que está triste, nada de bromas a su costa.
  triste: [
    'Hoy sin función. Me siento aquí a tu lado y ya está.',
    'Los días tristes también cuentan. ¿Llamamos a alguien que te quiera?',
    'Hoy basta con lo pequeño: agua, algo rico y una manta.',
  ],
};

/** Momento del ciclo con el que se elige la frase. */
export const momentoDrama = (r, sintomas = []) => (sintomas.includes('Triste') ? 'triste' : r.conRegla ? 'regla' : r.faltan < 0 ? 'retraso' : r.faltan <= 4 ? 'pronto' : r.dia <= r.duracion + 6 ? 'despues' : 'mitad');
/** La misma frase todo el día y otra distinta al siguiente. Con más de una semana de retraso no se bromea: devuelve null. */
export function drama(r, hoy, sintomas) {
  if (!r.conRegla && r.faltan < -7) return null;
  const lista = DRAMAS[momentoDrama(r, sintomas)];
  return lista[diasEntre('2026-01-01', hoy) % lista.length];
}
