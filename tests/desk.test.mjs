import test from 'node:test'
import assert from 'node:assert/strict'
import { profile, fixtures } from '../src/profile.mjs'
import { openStore } from '../src/store.mjs'
import { desk } from '../src/desk.mjs'
test('autorizar exactamente una operación', (t) => {
  const p = profile('norte'),
    data = fixtures(p),
    s = openStore(':memory:', 'norte')
  t.after(() => s.close())
  let time = Date.parse('2026-12-11T12:00Z')
  const d = desk(p, data, s, () => time),
    tab = {},
    other = {}
  const input = { text: 'Llamar mañana por la propuesta 51', owner: 'norte-u0' }
  const prepare = (seq) => d.preview(tab, { ...input, seq })
  const old = prepare(1)
  assert.equal(d.confirm(other, old.op).state, 'conflict')
  d.cancel(tab, 2)
  assert.equal(d.cancel(tab, undefined).state, 'conflict')
  assert.equal(prepare(1).state, 'conflict')
  assert.equal(d.confirm(tab, old.op).state, 'conflict')
  const expired = prepare(3)
  time += 300000
  assert.equal(d.confirm(tab, expired.op).state, 'conflict')
  const changed = prepare(4)
  data.quotes[9].revision++
  assert.equal(d.confirm(tab, changed.op).state, 'conflict')
  const absent = prepare(5)
  data.people[0].active = false
  assert.equal(d.confirm(tab, absent.op).state, 'conflict')
  data.people[0].active = true
  time = Date.parse('2026-12-12T03:59:59Z')
  const yesterday = prepare(6)
  time += 1000
  assert.equal(d.confirm(tab, yesterday.op).state, 'conflict')
  assert.deepEqual(s.counts(), [0, 0])
  const v = prepare(7),
    otherView = d.preview(other, { ...input, seq: 1 })
  const r = d.confirm(tab, v.op)
  assert.equal(r.state, 'saved')
  assert.equal(r.savedAt, new Date(time).toISOString())
  assert.deepEqual(d.confirm(tab, v.op), r)
  assert.equal(d.confirm(other, otherView.op).state, 'conflict')
  assert.deepEqual(desk(p, data, s).status(v.op), r)
  assert.equal(d.status(old.op).state, 'not_found')
  assert.deepEqual(s.counts(), [1, 1])
})
test('la agenda no puede prestar su almacén a otra empresa', (t) => {
  const p = profile('sur'),
    s = openStore(':memory:', 'norte')
  t.after(() => s.close())
  assert.throws(() => desk(p, fixtures(p), s), /Instalación/)
})
