/** Serves dist/ with the same security headers as the real host. */
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname } from 'node:path'

const dist = new URL('../../dist/', import.meta.url)
const config = JSON.parse(await readFile(new URL('../../vercel.json', import.meta.url)))
const headers = Object.fromEntries(config.headers[0].headers.map(({ key, value }) => [key, value]))
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.xml': 'application/xml',
}

export async function serve() {
  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost')
    const name = pathname === '/' ? 'index.html' : pathname.slice(1)
    try {
      const body = await readFile(new URL(name, dist))
      response.writeHead(200, { ...headers, 'Content-Type': TYPES[extname(name)] ?? 'text/plain' }).end(body)
    } catch {
      response.writeHead(404, { ...headers, 'Content-Type': TYPES['.html'] }).end(await readFile(new URL('404.html', dist)))
    }
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() }
}
