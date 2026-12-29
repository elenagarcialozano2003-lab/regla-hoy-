// Servidor para usar la app en tu ordenador: sirve public/.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';


const RAIZ = fileURLToPath(new URL('./public', import.meta.url));
const PUERTO = Number(process.env.PORT ?? 3000);
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json',
};

createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost');
    const ruta = normalize(join(RAIZ, decodeURIComponent(pathname === '/' ? '/index.html' : pathname)));
    if (!ruta.startsWith(RAIZ + sep)) return res.writeHead(403).end();
    const archivo = await readFile(ruta);
    res.writeHead(200, { 'Content-Type': TIPOS[extname(ruta)] ?? 'application/octet-stream' }).end(archivo);
  } catch {
    if (!res.headersSent) res.writeHead(404);
    res.end();
  }
}).listen(PUERTO, () => console.log(`Regla Hoy en http://localhost:${PUERTO}`));
