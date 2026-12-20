import test from 'node:test'
import assert from 'node:assert/strict'
import { profile, fixtures } from '../src/profile.mjs'
import { propose } from '../src/proposal.mjs'
test('resuelve referencias dentro del perfil', () => {
  const p = profile('norte'),
    db = fixtures(p),
    before = structuredClone(db)
  const ask = (ref, owner = 'norte-u0', suffix = '') =>
    propose(p, db, { text: 'Llama mañana por la propuesta ' + ref + suffix, owner }, '2026-11-30')
  assert.equal(ask('COT-0051').task.date, '2026-12-01')
  assert.equal(ask('51', '').reason, 'responsable')
  assert.equal(ask('51', '', ' responsable Luis').task.ownerId, 'norte-u1')
  for (const id of ['52', '53', '54', '55', '9']) assert.notEqual(ask(id).state, 'ready')
  for (const owner of ['sur-u0', 'norte-u2', 'norte-u1'])
    assert.notEqual(ask('51', owner, ', responsable Laura').state, 'ready')
  assert.equal(ask('55').reason, 'pendiente')
  assert.deepEqual(db, before)
  assert.equal(propose(p, db, { text: '¿Qué garantía tengo?', owner: '' }, '2026-11-30').state, 'read')
  const sur = profile('sur')
  assert.equal(
    propose(sur, fixtures(sur), { text: '¿Qué garantía tengo?', owner: '' }, '2026-11-30').reason,
    'garantia',
  )
  db.quotes.push({ ...db.quotes[9], id: 'otro' })
  assert.equal(ask('51').state, 'clarify')
})
