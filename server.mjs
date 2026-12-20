import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import { readFileSync, mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { profile, fixtures } from './src/profile.mjs'
import { openStore } from './src/store.mjs'
import { desk } from './src/desk.mjs'
function local(company) {
  mkdirSync('private', { recursive: true })
  return openStore('private/' + company + '.sqlite', company)
}
const routes = new Map([
  ['/api/preview', ['owner', 'seq', 'text']],
  ['/api/cancel', ['seq']],
  ['/api/confirm', ['op']],
  ['/api/status', ['op']],
  ['/api/recover', ['op']],
  ['/api/agenda', []],
])
export function createApp(name, { open = local, html, clock = Date.now } = {}) {
  const p = profile(name)
  if (!p.enabled) return createServer((req, res) => res.writeHead(404).end())
  const instance = randomUUID(),
    tabs = new Map(),
    data = fixtures(p)
  const store = open(p.company),
    d = desk(p, data, store, clock)
  const server = createServer(async (req, res) => {
    const host = '127.0.0.1:' + req.socket.localPort
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'; base-uri 'none'")
    const send = (status, r = {}) =>
      res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(r))
    if (req.headers.host !== host) return send(403)
    try {
      if (req.method === 'GET' && req.url === '/') {
        const tab = randomUUID()
        if (tabs.size >= 50) tabs.delete(tabs.keys().next().value)
        tabs.set(tab, {})
        const page = (html ?? readFileSync('public/index.html', 'utf8'))
          .replace('INSTANCE', instance)
          .replace('TAB_ID', tab)
          .replaceAll('COMPANY', p.company)
        return res
          .writeHead(200, {
            'Content-Type': 'text/html; charset=utf-8',
            'X-Orbit-Instance': instance,
            'X-Orbit-Tab': tab,
          })
          .end(page)
      }
      if (req.method === 'GET' && ['/app.mjs', '/style.css'].includes(req.url)) {
        const bytes = readFileSync('public' + req.url)
        return res
          .writeHead(200, { 'Content-Type': req.url === '/app.mjs' ? 'text/javascript' : 'text/css' })
          .end(bytes)
      }
      if (req.method !== 'POST' || !routes.has(req.url)) return send(404)
      if (req.headers.origin !== 'http://' + host) return send(403)
      const tab = tabs.get(req.headers['x-orbit-tab'])
      if (!tab || req.headers['x-orbit-instance'] !== instance) return send(409)
      if (req.headers['content-type'] !== 'application/json') return send(415)
      const chunks = []
      let size = 0,
        x
      for await (const chunk of req) {
        size += chunk.length
        if (size > 4096) return send(413)
        chunks.push(chunk)
      }
      try {
        x = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks)))
      } catch {
        return send(400)
      }
      const fields = routes.get(req.url)
      if (
        !x ||
        typeof x !== 'object' ||
        Array.isArray(x) ||
        Object.keys(x).length !== fields.length ||
        fields.some((key) => !Object.hasOwn(x, key)) ||
        ('seq' in x && (!Number.isSafeInteger(x.seq) || x.seq < 1)) ||
        ('text' in x && (typeof x.text !== 'string' || x.text.length > 300 || typeof x.owner !== 'string')) ||
        ('op' in x && (typeof x.op !== 'string' || !/^[a-f0-9-]{36}$/.test(x.op)))
      )
        return send(400)
      // The tab may have expired while the request body was arriving.
      if (tabs.get(req.headers['x-orbit-tab']) !== tab) return send(409)
      switch (req.url) {
        case '/api/preview':
          return send(200, d.preview(tab, x))
        case '/api/cancel':
          return send(200, d.cancel(tab, x.seq))
        case '/api/recover': {
          // No await between retiring the original view and reading the receipt.
          // A delayed confirm can no longer commit after this returns not_found.
          for (const session of tabs.values()) if (session.view?.op === x.op) session.view = null
          return send(200, d.status(x.op))
        }
        case '/api/status':
          return send(200, d.status(x.op))
        case '/api/agenda':
          return send(200, d.agenda())
        case '/api/confirm':
          return send(200, d.confirm(tab, x.op))
      }
    } catch {
      return send(503)
    }
  })
  return server.once('close', () => store.close())
}
if (import.meta.url === pathToFileURL(process.argv[1]).href)
  createApp(process.argv[2]).listen(4322, '127.0.0.1', () => console.log('http://127.0.0.1:4322'))
