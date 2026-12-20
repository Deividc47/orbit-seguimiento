import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { openStore } from '../src/store.mjs'
test('atomicidad, doble conexión y recuperación', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'seguimiento-')),
    file = join(dir, 'norte.sqlite')
  const a = openStore(file),
    b = openStore(file)
  t.after(() => {
    a.close()
    b.close()
    rmSync(dir, { recursive: true, force: true })
  })
  const view = () => ({
    quoteId: 'norte-q9',
    date: '2026-12-01',
    ownerId: 'norte-u1',
    owner: 'Luis',
    number: 'COT-0051',
    action: 'llamar',
    revision: 1,
  })
  const fail = () => {
    throw Error('corte')
  }
  assert.throws(() => a.save('op', view, fail), /corte/)
  assert.deepEqual(b.counts(), [0, 0])
  const r = a.save('op', view)
  assert.equal(r.state, 'saved')
  assert.deepEqual(b.save('op', fail), r)
  assert.equal(b.save('distinta', view).state, 'conflict')
  assert.deepEqual(a.counts(), [1, 1])
  const c = openStore(file)
  try {
    assert.deepEqual(c.receipt('op'), r)
  } finally {
    c.close()
  }
})
