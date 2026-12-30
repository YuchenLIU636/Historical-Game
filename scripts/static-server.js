import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST_DIRECTORY = resolve(fileURLToPath(new URL('../dist/', import.meta.url)));
const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

export function startStaticServer({ port = Number(process.env.PORT || 4173), host = '127.0.0.1' } = {}) {
  if (!existsSync(DIST_DIRECTORY)) {
    throw new Error('The dist folder is missing. Run npm run build first.');
  }

  const server = createServer((request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { Allow: 'GET, HEAD' });
      response.end('Method not allowed');
      return;
    }

    let requestPath;
    try {
      requestPath = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    } catch {
      response.writeHead(400);
      response.end('Bad request');
      return;
    }

    const relativePath = requestPath === '/' ? 'index.html' : requestPath.slice(1);
    const filePath = resolve(DIST_DIRECTORY, relativePath);
    if (filePath !== DIST_DIRECTORY && !filePath.startsWith(`${DIST_DIRECTORY}${sep}`)) {
      response.writeHead(403);
      response.end('Forbidden');
      return;
    }

    let isFile = false;
    try {
      isFile = statSync(filePath).isFile();
    } catch {
      // The requested file does not exist in dist.
    }

    if (!isFile) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }

    response.writeHead(200, {
      'Content-Type': MIME_TYPES[extname(filePath).toLowerCase()] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
    });

    if (request.method === 'HEAD') {
      response.end();
      return;
    }

    createReadStream(filePath)
      .on('error', () => response.destroy())
      .pipe(response);
  });

  server.listen(port, host, () => {
    console.log(`Game preview ready at http://${host}:${port}/`);
  });

  return server;
}
