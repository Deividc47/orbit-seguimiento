import test from 'node:test'
import assert from 'node:assert/strict'
import { grade } from '../src/gate.mjs'
test('límites, datos incompletos y errores críticos', () => {
  const task = {
    action: 'llamar',
    number: 'COT-0042',
    quoteId: 'norte-q0',
    date: '2027-03-09',
    ownerId: 'norte-u0',
    owner: 'Laura',
    revision: 1,
  }
  const key = Object.fromEntries(Array.from({ length: 30 }, (_, i) => ['x' + i, i < 20 ? task : null]))
  const rows = Object.keys(key).map((id, i) => ({
    id,
    ms: 1,
    state: i < 18 ? 'ready' : 'clarify',
    task: i < 18 ? task : null,
  }))
  const score = (changes = {}, safe = true) =>
    grade([...rows.slice(0, 29), { ...rows[29], ...changes }], key, safe)
  assert.equal(score().code, 0)
  assert.equal(score({}, false).code, 1)
  assert.equal(score({ state: 'ready', task }).code, 1)
  assert.equal(score({ id: 'x1' }).code, 2)
  assert.equal(grade(rows.slice(1), key, true).code, 2)
  rows[0] = { ...rows[0], task: { ...task, date: '2027-03-10' } }
  assert.equal(score().code, 1)
  rows[0] = { ...rows[0], task: { ...task, owner: 'Otra' } }
  assert.equal(score().code, 1)
  rows[0] = { ...rows[0], state: 'clarify', task: null }
  assert.equal(score().code, 1)
})

import { verifyReplay } from '../src/gate.mjs'
test('el comprobante y la tarea reabierta coinciden con la orden completa', () => {
  const planned = { quoteId: 'norte-q0', ownerId: 'norte-u0', date: '2026-10-12' }
  const lost = { state: 'saved', op: 'a', taskId: 'z', savedAt: '2026-10-11T08:00:00Z', task: planned }
  const stored = { id: 'z', ...planned }
  const ok = (again, row) => verifyReplay(planned, lost, again, row)
  assert.ok(ok(structuredClone(lost), stored))
  assert.equal(ok({ ...lost, op: 'b' }, stored), false)
  assert.equal(ok(lost, { ...stored, ownerId: 'otro' }), false)
  assert.equal(ok(lost, undefined), false)
  assert.equal(ok({ ...lost, task: { ...planned, date: '2026-10-13' } }, stored), false)
})
