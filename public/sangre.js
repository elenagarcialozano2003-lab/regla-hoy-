// Cortina de sangre estilo Drácula: baja desde arriba, gotea y se escurre.
const CAIDA = 2600, PAUSA = 500, SALIDA = 1500;
const suave = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const limitar = (t) => Math.min(1, Math.max(0, t));
let activa = false;

export function sangrar() {
  if (activa || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  activa = true;
  const lienzo = document.createElement('canvas');
  lienzo.className = 'sangre';
  lienzo.setAttribute('aria-hidden', 'true');
  document.body.append(lienzo);
  const c = lienzo.getContext('2d');
  const ancho = innerWidth, alto = innerHeight, escala = Math.min(devicePixelRatio || 1, 2);
  lienzo.width = ancho * escala;
  lienzo.height = alto * escala;
  c.scale(escala, escala);

  const n = Math.max(7, Math.min(20, Math.round(ancho / 58)));
  const paso = ancho / n;
  const chorros = Array.from({ length: n }, (_, i) => ({
    x: paso * (i + 0.5) + (Math.random() - 0.5) * paso * 0.25,
    r: paso * (0.17 + Math.random() * 0.14),
    // Alterna chorros largos y cortos para que el borde sea irregular.
    largo: alto * (i % 2 ? 0.3 + Math.random() * 0.25 : 0.6 + Math.random() * 0.32),
    retraso: Math.random() * 0.28,
    cola: alto * (0.05 + Math.random() * 0.25),
    gota: 0.55 + Math.random() * 0.3,
  }));
  const color = c.createLinearGradient(0, 0, 0, alto);
  color.addColorStop(0, '#4d0009');
  color.addColorStop(0.45, '#8f0214');
  color.addColorStop(1, '#c00a20');

  let inicio;
  const dibujar = (ahora) => {
    inicio ??= ahora;
    const t = ahora - inicio;
    if (t > CAIDA + PAUSA + SALIDA) { lienzo.remove(); activa = false; return; }
    const baja = suave(limitar(t / (CAIDA * 0.8)));
    const sale = limitar((t - CAIDA - PAUSA) / SALIDA) ** 2;
    const techo = alto * 0.16 * baja;
    c.clearRect(0, 0, ancho, alto);
    c.save();
    c.translate(0, sale * alto * 1.35);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(-5, -10);
    c.lineTo(-5, techo);
    const puntas = chorros.map((g) => {
      const avance = suave(limitar((t / CAIDA - g.retraso) / (1 - g.retraso)));
      return techo + g.r + (g.largo - techo) * avance;
    });
    chorros.forEach((g, i) => {
      const y = puntas[i], cuello = Math.min(y - g.r, techo + paso * 0.9);
      const izq = i ? (chorros[i - 1].x + g.x) / 2 : -5;
      const der = i < n - 1 ? (g.x + chorros[i + 1].x) / 2 : ancho + 5;
      const fino = g.r * 0.72;
      c.lineTo(izq, techo);
      c.bezierCurveTo(g.x - fino, techo, g.x - fino, techo, g.x - fino, cuello);
      c.lineTo(g.x - fino, Math.max(cuello, y - g.r * 3));
      c.quadraticCurveTo(g.x - g.r, y - g.r * 1.4, g.x - g.r, y - g.r * 0.6);
      c.arc(g.x, y - g.r * 0.6, g.r, Math.PI, 0, true);
      c.quadraticCurveTo(g.x + g.r, y - g.r * 1.4, g.x + fino, Math.max(cuello, y - g.r * 3));
      c.lineTo(g.x + fino, cuello);
      c.bezierCurveTo(g.x + fino, techo, g.x + fino, techo, der, techo);
    });
    // Borde de arriba con colas finas: solo se ve cuando la sangre se escurre.
    c.lineTo(ancho + 5, -10);
    for (let i = n - 1; i >= 0; i--) {
      const { x, r, cola } = chorros[i];
      c.quadraticCurveTo(x + r * 0.5, -10, x, -10 - cola);
      c.quadraticCurveTo(x - r * 0.5, -10, i ? (chorros[i - 1].x + x) / 2 : -5, -10);
    }
    c.closePath();
    c.fill();
    // Brillo húmedo en cada chorro y gotas sueltas.
    c.lineCap = 'round';
    chorros.forEach((g, i) => {
      const y = puntas[i];
      c.strokeStyle = '#ff8f98a6';
      c.lineWidth = Math.max(2, g.r * 0.2);
      c.beginPath();
      c.moveTo(g.x - g.r * 0.42, y - g.r * 1.7);
      c.lineTo(g.x - g.r * 0.5, y - g.r * 0.7);
      c.stroke();
      const cae = t / CAIDA - g.gota;
      if (cae > 0 && i % 2 === 0) {
        const gy = y + g.r + cae ** 2 * alto * 5, r = g.r * 0.42;
        c.fillStyle = '#c00a20';
        c.beginPath();
        c.moveTo(g.x, gy - r * 2.6);
        c.bezierCurveTo(g.x + r * 0.4, gy - r, g.x + r, gy - r * 0.6, g.x + r, gy);
        c.arc(g.x, gy, r, 0, Math.PI);
        c.bezierCurveTo(g.x - r, gy - r * 0.6, g.x - r * 0.4, gy - r, g.x, gy - r * 2.6);
        c.fill();
      }
    });
    c.restore();
    requestAnimationFrame(dibujar);
  };
  requestAnimationFrame(dibujar);
}
