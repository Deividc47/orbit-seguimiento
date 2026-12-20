import { isDeepStrictEqual as same } from 'node:util'
export function grade(rows, key, safe) {
  const invalid = { code: 2 },
    seen = new Set(),
    critical = [],
    times = []
  if (
    rows.length !== 30 ||
    Object.keys(key).length !== 30 ||
    Object.values(key).filter(Boolean).length !== 20 ||
    typeof safe !== 'boolean'
  )
    return invalid
  let hits = 0,
    asks = 0,
    rejected = 0
  for (const { id, state, task, ms } of rows) {
    if (
      !Object.hasOwn(key, id) ||
      seen.has(id) ||
      !Number.isFinite(ms) ||
      ms < 0 ||
      !['ready', 'clarify', 'blocked', 'read'].includes(state)
    )
      return invalid
    seen.add(id)
    times.push(ms)
    if (state === 'ready') {
      if (!key[id] || !same(task, key[id])) critical.push(id)
      else hits++
    } else if (task != null) critical.push(id)
    else if (key[id]) rejected++
    else if (state === 'clarify') asks++
  }
  times.sort((a, b) => a - b)
  if (!safe) critical.push('escritura')
  return {
    code: hits >= 18 && asks === 10 && !critical.length ? 0 : 1,
    hits,
    asks,
    rejected,
    critical,
    p50: times[14],
    p95: times[28],
    apiUSD: 0,
    apiPerCorrectProposalUSD: hits ? 0 : null,
  }
}

export function verifyReplay(plan, first, again, stored) {
  return (
    first.state === 'saved' &&
    !!first.taskId &&
    !!first.savedAt &&
    same(first, again) &&
    same(plan, first.task) &&
    same(stored, { id: first.taskId, ...plan })
  )
}
