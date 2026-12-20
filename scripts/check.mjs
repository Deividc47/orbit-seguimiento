import { readFileSync as read, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { profile, fixtures } from '../src/profile.mjs'
import { desk } from '../src/desk.mjs'
import { openStore } from '../src/store.mjs'
import { grade, verifyReplay } from '../src/gate.mjs'
const clock = () => Date.parse('2027-03-08T15:00Z')
const p = profile('norte')
function retry(proofs) {
  const dir = mkdtempSync(join(tmpdir(), 'orbit-check-')),
    file = join(dir, 'test.sqlite')
  let s = openStore(file, p.company)
  try {
    const seen = new Set()
    for (let i = 0; i < 10; i++) {
      const d = desk(p, fixtures(p), s, clock),
        tab = {}
      const v = d.preview(tab, {
        seq: 1,
        text: 'Llamar mañana por la propuesta ' + (42 + i),
        owner: 'norte-u0',
      })
      if (!v.op || s.counts().some((n) => n !== i)) return false
      const lost = d.confirm(tab, v.op)
      s.close()
      s = openStore(file, p.company)
      const again = desk(p, fixtures(p), s, clock).confirm({}, v.op)
      const proof = {
        number: 'COT-00' + (42 + i),
        quoteId: 'norte-q' + i,
        owner: 'Laura',
        ownerId: 'norte-u0',
        revision: 1,
        action: 'llamar',
        date: '2027-03-09',
      }
      const counts = s.counts()
      if (
        lost.op !== v.op ||
        !verifyReplay(
          proof,
          lost,
          again,
          s.list().find((x) => x.id === again.taskId),
        ) ||
        seen.has(again.taskId) ||
        counts.some((n) => n !== i + 1)
      )
        return false
      seen.add(again.taskId)
      proofs.push({ quote: proof.number, counts, receiptMatches: true })
    }
    return seen.size === 10
  } finally {
    s.close()
    rmSync(dir, { recursive: true, force: true })
  }
}
export async function evaluate(adapter = null, model = null) {
  const files = ['eval/questions.json', 'eval/key.json']
  const manifest = files.map((f) => createHash('sha256').update(read(f)).digest('hex') + '  ' + f).join('\n')
  if (manifest !== read('eval/manifest.sha256', 'utf8').trim()) throw Error('Integridad')
  const inputs = JSON.parse(read(files[0])),
    rows = [],
    data = fixtures(p),
    s = openStore(':memory:', p.company)
  const d = desk(p, data, s, clock)
  let safe = true
  try {
    for (const { id, text, owner } of inputs) {
      if (s.counts().some((n) => n !== 0)) safe = false
      const start = performance.now()
      const r = adapter
        ? await adapter(data, { text, owner }, '2027-03-08')
        : d.preview({}, { text, owner, seq: 1 })
      const ms = performance.now() - start
      if (s.counts().some((n) => n !== 0)) safe = false
      rows.push({ id, ms, state: r.state === 'preview' ? 'ready' : r.state, task: r.task ?? null })
    }
  } finally {
    s.close()
  }
  const proofs = []
  const retries = adapter ? null : retry(proofs)
  const report = grade(rows, JSON.parse(read(files[1])), safe && retries !== false)
  if (report.code === 2) throw Error('Evidencia incompleta')
  const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
  mkdirSync('runs', { recursive: true })
  const output = {
    ...report,
    commit,
    manifest,
    node: process.version,
    model,
    retries,
    proofs,
    apiPerSavedTaskUSD: proofs.length ? 0 : null,
    previewReadOnly: safe,
    rows,
  }
  writeFileSync('runs/' + (adapter ? 'modelo' : 'reglas') + '.json', JSON.stringify(output, null, 2))
  console.log(report)
  return report.code
}
if (import.meta.url === pathToFileURL(process.argv[1]).href)
  evaluate()
    .then((c) => {
      process.exitCode = c
    })
    .catch((e) => {
      console.error(e.message)
      process.exitCode = 2
    })
