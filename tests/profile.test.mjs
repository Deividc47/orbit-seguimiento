import test from 'node:test'
import assert from 'node:assert/strict'
import { profile, fixtures } from '../src/profile.mjs'
test('activación y separación', () => {
  assert.ok(profile('norte').enabled && profile('sur').enabled)
  assert.equal(profile('este').enabled, false)
  const p = { schema: 1, company: 'sur', modules: [] }
  assert.equal(profile(p).enabled, false)
  for (const x of [
    undefined,
    'otro',
    { ...p, company: 'otro' },
    { ...p, schema: 2 },
    { ...p, modules: ['seguimiento', 'seguimiento'] },
    { ...p, modules: ['ventas'] },
    { ...p, url: 'x' },
  ])
    assert.throws(() => profile(x))
  assert.throws(() => fixtures(profile('este')))
  const a = fixtures(profile('norte')),
    b = fixtures(profile('sur'))
  assert.equal(a.quotes[0].number, b.quotes[0].number)
  assert.notEqual(a.quotes[0].id, b.quotes[0].id)
})
