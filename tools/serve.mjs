#!/usr/bin/env node
// Servidor estático local SIN dependencias para probar el juego.
//   node tools/serve.mjs            → http://localhost:5173
//   node tools/serve.mjs 8080       → puerto personalizado
// También muestra la IP de tu red local para abrirlo en el iPhone (misma Wi-Fi).
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const FIRST_PORT = Number(process.argv[2] || process.env.PORT || 5173);
const MAX_TRIES = 20;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
};

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let path = decodeURIComponent(url.pathname);
    if (path.endsWith('/')) path += 'index.html';
    const file = normalize(join(ROOT, path));
    if (!file.startsWith(ROOT + sep) && file !== ROOT) {
      res.writeHead(403).end('Prohibido');
      return;
    }
    const info = await stat(file).catch(() => null);
    if (!info || !info.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('No encontrado: ' + path);
      return;
    }
    const body = await readFile(file);
    res.writeHead(200, {
      'Content-Type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store', // en desarrollo, siempre la última versión
    });
    res.end(body);
  } catch (err) {
    res.writeHead(500).end(String(err));
  }
});

// Si el puerto está ocupado (p. ej. otra ventana con el servidor abierto), probamos el siguiente.
let port = FIRST_PORT;
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE' && port < FIRST_PORT + MAX_TRIES) {
    console.log(`  El puerto ${port} está ocupado, probando el ${port + 1}...`);
    port += 1;
    setTimeout(() => server.listen(port, '0.0.0.0'), 50);
    return;
  }
  console.error(`\n  No se ha podido arrancar el servidor: ${err.message}\n`);
  process.exit(1);
});

server.on('listening', () => {
  console.log('\n  Un Día en Nuestra Nueva Vida — servidor de desarrollo\n');
  console.log(`  En este PC:       http://localhost:${port}`);
  for (const list of Object.values(networkInterfaces())) {
    for (const ni of list || []) {
      if (ni.family === 'IPv4' && !ni.internal) console.log(`  En tu red/iPhone: http://${ni.address}:${port}`);
    }
  }
  console.log('\n  Atajos útiles:  ?debug   ?escena=prologo|manana|epilogo|carta   ?hora=19:30');
  console.log('  Ctrl+C para parar.\n');
});

server.listen(port, '0.0.0.0');
