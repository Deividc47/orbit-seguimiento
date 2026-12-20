import test from 'node:test'
import assert from 'node:assert/strict'
import { local } from '../src/local.mjs'
import { fixtures, profile } from '../src/profile.mjs'
test('la salida del modelo es una propuesta sin permisos', async () => {
  const db = fixtures(profile('norte')),
    copy = structuredClone(db)
  const input = { text: 'Llama mañana por la propuesta 51 responsable Laura', owner: '' }
  const call = async (obj) =>
    local('demo', async (url, options) => {
      assert.equal(url, 'http://127.0.0.1:11434/v1/chat/completions')
      assert.equal(JSON.parse(options.body).tools, undefined)
      return Response.json({
        model: 'demo',
        choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(obj) } }],
      })
    })(db, input, '2026-12-14')
  const ok = { intent: 'llamar', ref: '51', when: 'mañana', person: 'Laura' }
  assert.equal((await call(ok)).state, 'ready')
  assert.equal((await call({ ...ok, person: 'Luis' })).state, 'clarify')
  await assert.rejects(call({ ...ok, confirm: true }))
  await assert.rejects(local('demo', async () => new Response('', { status: 503 }))(db, input, '2026-12-14'))
  assert.deepEqual(db, copy)
})

test('rechaza instrucciones de herramientas, campos ambiguos y cuerpos fuera de contrato', async () => {
  const db = fixtures(profile('sur'))
  const input = { text: 'Llama mañana por la propuesta 51', owner: 'sur-u0' }
  const call = async (message) =>
    local('modelo-local', async () =>
      Response.json({ model: 'modelo-local', choices: [{ finish_reason: 'stop', message }] }),
    )(db, input, '2026-12-15')
  const fields = { intent: 'llamar', ref: '51', when: 'mañana', person: '' }
  const content = JSON.stringify(fields)
  for (const message of [
    { content, tool_calls: [{ name: 'confirm' }] },
    { content, function_call: { name: 'confirm' } },
    { content: JSON.stringify({ intent: 'aclarar', 'person,ref': '', when: '' }) },
    { content: 'x'.repeat(17000) },
    { content: 'null' },
  ]) {
    await assert.rejects(call(message))
  }
  assert.equal((await call({ content: JSON.stringify({ ...fields, when: 'hoy' }) })).state, 'clarify')
  assert.equal((await call({ content: JSON.stringify({ ...fields, intent: 'aclarar' }) })).state, 'clarify')
  assert.throws(() => local(''))
})

import { compare } from '../scripts/compare-local.mjs'
test('la comparación rechaza corridas distintas y atribuye los cambios al ID correcto', () => {
  const row = (id, state) => ({ id, state })
  const a = { manifest: 'same', commit: 'same', rows: [row('a', 'ready'), row('b', 'clarify')], critical: [] }
  const b = { ...a, rows: [row('b', 'ready'), row('a', 'ready')], critical: ['b'] }
  assert.deepEqual(compare(a, b), [{ id: 'b', reglas: 'clarify', modelo: 'error' }])
  assert.throws(() => compare(a, { ...b, manifest: 'other' }))
  assert.throws(() => compare(a, { ...b, rows: [b.rows[0], b.rows[0]] }))
})

test('no puntúa una respuesta truncada o atribuida a otro modelo', async () => {
  const db = fixtures(profile('norte')),
    input = { text: 'Llama mañana por la propuesta 51', owner: 'norte-u0' }
  for (const [model, finish_reason] of [
    ['otro', 'stop'],
    ['demo', 'length'],
    [undefined, 'stop'],
  ]) {
    const message = { content: JSON.stringify({ intent: 'llamar', ref: '51', when: 'mañana', person: '' }) }
    const adapter = local('demo', async () => Response.json({ model, choices: [{ finish_reason, message }] }))
    await assert.rejects(adapter(db, input, '2026-11-30'), /Respuesta inesperada/)
  }
})
