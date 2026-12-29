// Servidor para usar la app en tu ordenador: sirve public/ y la ruta de la IA.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

if (existsSync('.env')) process.loadEnvFile('.env');
const { POST } = await import('./api/preguntar.js');

const RAIZ = fileURLToPath(new URL('./public', import.meta.url));
const PUERTO = Number(process.env.PORT ?? 3000);
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json',
};

async function cuerpo(req) {
  const partes = [];
  let total = 0;
  for await (const p of req) {
    total += p.length;
    if (total > 100_000) return null;
    partes.push(p);
  }
  return Buffer.concat(partes);
}

createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost');
    if (pathname === '/api/preguntar') {
      if (req.method !== 'POST') return res.writeHead(405).end();
      const body = await cuerpo(req);
      if (!body) return res.writeHead(413).end();
      const r = await POST(new Request(`http://localhost${pathname}`, { method: 'POST', headers: req.headers, body }));
      return res.writeHead(r.status, Object.fromEntries(r.headers)).end(await r.text());
    }
    const ruta = normalize(join(RAIZ, decodeURIComponent(pathname === '/' ? '/index.html' : pathname)));
    if (!ruta.startsWith(RAIZ + sep)) return res.writeHead(403).end();
    const archivo = await readFile(ruta);
    res.writeHead(200, { 'Content-Type': TIPOS[extname(ruta)] ?? 'application/octet-stream' }).end(archivo);
  } catch {
    if (!res.headersSent) res.writeHead(404);
    res.end();
  }
}).listen(PUERTO, () => console.log(`Regla Hoy en http://localhost:${PUERTO}`));
