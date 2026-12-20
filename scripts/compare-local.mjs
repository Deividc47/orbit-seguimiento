import { readFileSync as read } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { local } from '../src/local.mjs'
import { evaluate } from './check.mjs'
import { fixtures, profile } from '../src/profile.mjs'

export function compare(a, b) {
  if (a.manifest !== b.manifest || a.commit !== b.commit)
    throw Error('Ejecuta npm run check con esta revisión')
  const rows = new Map(b.rows.map((r) => [r.id, r]))
  if (
    rows.size !== b.rows.length ||
    rows.size !== a.rows.length ||
    new Set(a.rows.map((r) => r.id)).size !== rows.size
  )
    throw Error('IDs distintos')
  const status = (r, item) => (r.critical.includes(item.id) ? 'error' : item.state)
  return a.rows
    .map((row) => {
      const other = rows.get(row.id)
      if (!other) throw Error('Falta una respuesta')
      return { id: row.id, reglas: status(a, row), modelo: status(b, other) }
    })
    .filter((x) => x.reglas !== x.modelo)
}

async function run(model) {
  const adapter = local(model)
  const baseline = JSON.parse(read('runs/reglas.json'))
  const start = performance.now()
  await adapter(
    fixtures(profile('norte')),
    { text: 'Llamar mañana por la propuesta 51', owner: 'norte-u0' },
    '2026-11-30',
  )
  console.log('Consulta de calentamiento (ms)', performance.now() - start)
  const code = await evaluate(adapter, model)
  const candidate = JSON.parse(read('runs/modelo.json'))
  console.table(compare(baseline, candidate))
  return code
}
if (import.meta.url === pathToFileURL(process.argv[1]).href)
  run(process.argv[2])
    .then((code) => {
      process.exitCode = code
    })
    .catch((e) => {
      console.error(e.message)
      process.exitCode = 2
    })
