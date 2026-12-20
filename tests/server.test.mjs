import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createApp } from '../server.mjs'
import { openStore } from '../src/store.mjs'
test('aislamiento HTTP y reintento concurrente', async (t) => {
  let opened = 0
  async function start(name) {
    const server = createApp(name, {
      open: () => {
        opened++
        return openStore(':memory:', name)
      },
      html: 'demo',
    })
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    t.after(() => server.close())
    const origin = 'http://127.0.0.1:' + server.address().port
    const page = await fetch(origin)
    const headers = {
      origin,
      'content-type': 'application/json',
      'x-orbit-instance': page.headers.get('x-orbit-instance'),
      'x-orbit-tab': page.headers.get('x-orbit-tab'),
    }
    assert.equal((await fetch(origin + '/private/norte.sqlite')).status, 404)
    return (path, body = {}, extra = {}) =>
      fetch(origin + '/api/' + path, {
        method: 'POST',
        headers: { ...headers, ...extra },
        body: JSON.stringify(body),
      })
  }
  const denied = await start('este')
  assert.equal((await denied('agenda')).status, 404)
  assert.equal(opened, 0)
  const a = await start('norte'),
    b = await start('sur')
  const req = { text: 'Llama mañana por la propuesta 51', owner: 'norte-u1', seq: 1 }
  assert.equal((await a('preview', { ...req, company: 'sur' })).status, 400)
  assert.equal((await a('preview', req, { origin: 'https://example.org' })).status, 403)
  assert.equal((await a('preview', req, { 'x-orbit-instance': 'otra' })).status, 409)
  assert.equal((await a('preview', { ...req, text: 'x'.repeat(5000) })).status, 413)
  assert.equal((await a('preview', req, { 'content-type': 'text/plain' })).status, 415)
  assert.equal((await a('preview', { owner: 'norte-u0', 'seq,text': 'x' })).status, 400)
  assert.equal((await a('agenda', { '': true })).status, 400)
  const { op } = await (await a('preview', req)).json()
  assert.ok(op)
  assert.equal((await a('confirm', { op, date: '2027-01-01' })).status, 400)
  assert.equal((await (await b('confirm', { op })).json()).state, 'conflict')
  assert.deepEqual((await (await a('agenda')).json()).tasks, [])
  const send = async () => (await a('confirm', { op })).json()
  const [x, y] = await Promise.all([send(), send()])
  assert.ok(x.taskId)
  assert.deepEqual(x, y)
  assert.equal((await (await b('status', { op })).json()).state, 'not_found')
  assert.equal((await (await a('agenda')).json()).tasks.length, 1)
  const sur = await (await b('preview', { ...req, owner: 'sur-u1' })).json()
  assert.equal(sur.task.quoteId, 'sur-q9')
  assert.equal((await (await b('agenda')).json()).tasks.length, 0)
})

test('tras recargar, recuperar una operación pendiente impide un alta tardía', async (t) => {
  const store = openStore(':memory:', 'norte')
  const s = createApp('norte', { open: () => store, html: 'demo' }).listen(0, '127.0.0.1')
  await once(s, 'listening')
  t.after(() => s.close())
  const origin = 'http://127.0.0.1:' + s.address().port
  async function tab() {
    const page = await fetch(origin)
    const headers = {
      origin,
      'content-type': 'application/json',
      'x-orbit-tab': page.headers.get('x-orbit-tab'),
      'x-orbit-instance': page.headers.get('x-orbit-instance'),
    }
    return async (path, body) =>
      (await fetch(origin + '/api/' + path, { method: 'POST', headers, body: JSON.stringify(body) })).json()
  }
  const first = await tab(),
    second = await tab()
  const data = { text: 'Llama mañana por la propuesta 48', owner: 'norte-u1', seq: 1 }
  const { op } = await first('preview', data)
  assert.ok(op)
  assert.equal((await second('recover', { op })).state, 'not_found')
  assert.equal((await first('confirm', { op })).state, 'conflict')
  assert.deepEqual(store.counts(), [0, 0])
  const next = await first('preview', { ...data, seq: 2 })
  assert.equal((await second('status', { op: next.op })).state, 'not_found')
  const result = await first('confirm', { op: next.op })
  assert.equal(result.state, 'saved')
  assert.deepEqual(await second('recover', { op: next.op }), result)
  assert.deepEqual(store.counts(), [1, 1])
})

import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
test('reinicio real, retirada del módulo y cambio de empresa en un mismo puerto', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'seguimiento-reinicio-'))
  let server,
    port = 0
  const start = async (name) => {
    if (server) await new Promise((resolve) => server.close(resolve))
    server = createApp(name, {
      html: 'demo',
      open: (company) => openStore(join(root, company + '.sqlite'), company),
    })
    server.listen(port, '127.0.0.1')
    await once(server, 'listening')
    port = server.address().port
    const origin = 'http://127.0.0.1:' + port
    const page = await fetch(origin, { headers: { connection: 'close' } })
    await page.text()
    const headers = {
      origin,
      'content-type': 'application/json',
      'x-orbit-tab': page.headers.get('x-orbit-tab'),
      'x-orbit-instance': page.headers.get('x-orbit-instance'),
      connection: 'close',
    }
    return (path, body = {}) =>
      fetch(origin + '/api/' + path, { method: 'POST', headers, body: JSON.stringify(body) })
  }
  t.after(async () => {
    if (server) await new Promise((resolve) => server.close(resolve))
    rmSync(root, { recursive: true, force: true })
  })
  const north = await start('norte')
  const { op } = await (
    await north('preview', { seq: 1, owner: 'norte-u0', text: 'Llama mañana por propuesta 47' })
  ).json()
  const receipt = await (await north('confirm', { op })).json()
  assert.equal(receipt.state, 'saved')
  const south = await start('sur')
  assert.equal((await north('agenda')).status, 409)
  assert.equal((await (await south('recover', { op })).json()).state, 'not_found')
  const disabled = await start({ company: 'norte', schema: 1, modules: [] })
  assert.equal((await disabled('agenda')).status, 404)
  const restored = await start('norte')
  assert.deepEqual(await (await restored('recover', { op })).json(), receipt)
  assert.deepEqual(await (await restored('confirm', { op })).json(), receipt)
  assert.equal((await (await restored('agenda')).json()).tasks.length, 1)
})
