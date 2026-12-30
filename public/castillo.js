// Modo Drácula: el cielo de noche, el castillo y los murciélagos de la portada.
const ALA = 'M0-3Q-5-11-13-9Q-23-8-28 3Q-21-1-17 5Q-12 0-8 6Q-4 2 0 8Q4 2 8 6Q12 0 17 5Q21-1 28 3Q23-8 13-9Q5-11 0-3z';
const torre = (x, ancho, alto) => {
  const y = 200 - alto, m = ancho / 5;
  return `M${x} 200V${y}h${m}v7h${m}v-7h${m}v7h${m}v-7h${m}V200z`;
};
const ventana = (x, y) => `<path d="M${x} ${y}v-9a5 5 0 0 1 10 0v9z"/>`;
const NOCHE = `<svg class="luna" viewBox="-60 -60 120 120"><circle r="46" fill="#ffe9b0"/><g fill="#f0cf86"><circle cx="-14" cy="-12" r="9"/><circle cx="16" cy="14" r="12"/><circle cx="18" cy="-20" r="5"/></g></svg>
  <svg class="torres" viewBox="0 -16 1000 216"><g fill="#12060f"><path d="${torre(0, 90, 96)}${torre(80, 150, 60)}${torre(220, 70, 150)}${torre(280, 190, 74)}${torre(460, 80, 124)}${torre(530, 190, 66)}${torre(710, 70, 160)}${torre(770, 150, 70)}${torre(910, 90, 108)}"/><path d="M212 58L255 0L298 58zM702 48L745-12L788 48z"/></g>
  <g fill="#ffc93d">${ventana(38, 140)}${ventana(250, 92)}${ventana(250, 140)}${ventana(494, 112)}${ventana(740, 84)}${ventana(740, 134)}${ventana(948, 130)}</g></svg>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<i class="murcielago m${i}"><svg viewBox="-30 -14 60 26"><path d="${ALA}" fill="#9a62ad"/><circle cx="-2.500" cy="-1" r="1" fill="#1b0b26"/><circle cx="2.500" cy="-1" r="1" fill="#1b0b26"/></svg></i>`).join('').replaceAll('.500', '.5')}`;

const color = document.querySelector('meta[name="theme-color"]');
export function castillo(si) {
  if (document.documentElement.classList.toggle('castillo', si) === !!document.querySelector('.luna')) return;
  document.getElementById('noche').innerHTML = si ? NOCHE : '';
  color.content = si ? '#1b0b26' : '#cf2137';
}
