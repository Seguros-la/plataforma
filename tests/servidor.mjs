// Servidor estático mínimo sobre `dist/` para las pruebas locales y de CI.
// Imita el comportamiento esperado del hosting: `/ruta/` sirve
// `ruta/index.html` y lo inexistente devuelve 404 con `404.html`.

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
};

export async function iniciarServidor(dir) {
  const raiz = resolve(dir);
  const servidor = createServer(async (req, res) => {
    const ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const pedido = normalize(join(raiz, ruta));
    if (!pedido.startsWith(raiz)) return responder(res, 400, 'text/plain', 'ruta inválida');
    for (const archivo of ruta.endsWith('/') ? [join(pedido, 'index.html')] : [pedido]) {
      try {
        if ((await stat(archivo)).isFile()) {
          return responder(res, 200, TIPOS[extname(archivo)] ?? 'application/octet-stream', await readFile(archivo));
        }
      } catch {}
    }
    responder(res, 404, TIPOS['.html'], await readFile(join(raiz, '404.html')).catch(() => 'no encontrado'));
  });
  await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
  const { port } = servidor.address();
  return { base: `http://127.0.0.1:${port}`, cerrar: () => new Promise((ok) => servidor.close(ok)) };
}

function responder(res, estado, tipo, cuerpo) {
  res.writeHead(estado, { 'content-type': tipo });
  res.end(cuerpo);
}
