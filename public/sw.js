// Permite abrir el calendario sin conexión. Primero la red, y si falla, la copia guardada.
const COPIA = 'regla-hoy-14';
const ARCHIVOS = ['./', 'estilos.css', 'app.js', 'ciclo.js', 'perfil.js', 'pdf.js', 'mascota.js', 'musica.js', 'ropero.js', 'dramas.js', 'castillo.js', 'estiramientos.js', 'sangre.js', 'manifest.webmanifest',
  'fuentes/gabarito.woff2', 'fuentes/figtree.woff2', 'iconos/icono.svg', 'iconos/icono-192.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(COPIA).then((c) => c.addAll(ARCHIVOS.map((a) => new Request(a, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== COPIA).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith(
    // no-cache: pregunta siempre si hay versión nueva, para no mezclar archivos viejos y nuevos.
    fetch(e.request, { cache: 'no-cache' })
      .then((r) => {
        if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(COPIA).then((c) => c.put(e.request, copia))); }
        return r;
      })
      .catch(async () => (await caches.match(e.request, { ignoreSearch: true })) ?? (e.request.mode === 'navigate' ? caches.match('./') : Response.error())),
  );
});
