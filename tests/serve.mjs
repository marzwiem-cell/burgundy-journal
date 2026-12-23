// Serves dist/ the way GitHub Pages does: under a project subpath, static files only.
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'

const BASE = '/burgundy-journal/', port = +(process.env.PORT ?? 4173)
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.wasm': 'application/wasm' }
createServer((q, r) => {
  const path = decodeURIComponent(new URL(q.url, 'http://x').pathname)
  if (path === BASE.slice(0, -1)) return r.writeHead(301, { Location: BASE }).end()
  const file = join('dist', normalize('/' + path.slice(BASE.length)))
  const real = path.endsWith('/') ? join(file, 'index.html') : file
  if (!path.startsWith(BASE) || !existsSync(real) || !statSync(real).isFile()) return r.writeHead(404).end('Not found')
  r.writeHead(200, { 'Content-Type': TYPES[extname(real)] ?? 'application/octet-stream' })
  createReadStream(real).pipe(r)
}).listen(port, '127.0.0.1')
