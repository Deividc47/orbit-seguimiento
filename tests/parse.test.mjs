import test from 'node:test'
import assert from 'node:assert/strict'
import { today, resolveDay, parse } from '../src/parse.mjs'
test('día local y fechas inequívocas', () => {
  const day = today(Date.parse('2026-12-12T03:59:59Z'))
  assert.equal(day, '2026-12-11')
  assert.equal(today(Date.parse('2026-12-12T04:00:00Z')), '2026-12-12')
  assert.equal(resolveDay('viernes', day), null)
  assert.equal(resolveDay('mañana', '2026-12-31'), '2027-01-01')
  assert.equal(resolveDay('2028-02-29', day), '2028-02-29')
  for (const d of ['2027-02-29', '2026-12-10', 'hoy o mañana']) assert.equal(resolveDay(d, day), null)
})
test('una orden completa o ninguna', () => {
  assert.deepEqual(parse('Llama el martes por la cotización 51, responsable Luis.'), {
    ref: '51',
    when: 'martes',
    person: 'luis',
  })
  for (const text of [
    'No llames mañana por la propuesta 51',
    'Llama hoy por la propuesta 51 y envíala',
    'Llama hoy a las 8 por la propuesta 51',
    'Llama hoy por la propuesta 51 o 52',
  ])
    assert.equal(parse(text), null)
})
