import { randomUUID } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import { today, parse } from './parse.mjs'
import { propose, resolve } from './proposal.mjs'
const conflict = () => ({ state: 'conflict' })
export function desk(p, data, s, clock = Date.now) {
  if (!p.enabled || p.company !== data.company || p.company !== s.company) throw Error('Instalación')
  function cancel(tab, seq) {
    if (!Number.isSafeInteger(seq) || seq <= (tab.seq ?? 0)) return conflict()
    tab.seq = seq
    tab.view = null
    return { state: 'cancelled' }
  }
  function preview(tab, input) {
    if (cancel(tab, input.seq).state === 'conflict') return conflict()
    const now = clock(),
      day = today(now)
    const r = propose(p, data, input, day)
    if (r.state !== 'ready') return r
    if (s.exists(r.task.quoteId)) return { state: 'blocked', reason: 'pendiente' }
    const op = randomUUID()
    tab.view = { op, task: r.task, parts: parse(input.text), owner: input.owner, day, until: now + 300000 }
    return { state: 'preview', op, task: r.task, company: p.company }
  }
  function confirm(tab, op) {
    const v = tab.view
    const result = s.save(
      op,
      () => {
        const now = clock()
        if (!v || v.op !== op || now >= v.until || today(now) !== v.day) return null
        const r = resolve(data, v.parts, v.owner, v.day)
        return isDeepStrictEqual(r.task, v.task) ? v.task : null
      },
      { clock },
    )
    if (v?.op === op) tab.view = null
    return result
  }
  return {
    preview,
    cancel,
    confirm,
    status: (op) => s.receipt(op) ?? { state: 'not_found' },
    agenda: () => ({ tasks: s.list(), day: today(clock()) }),
  }
}
