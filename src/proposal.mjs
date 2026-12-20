import { parse, clean, resolveDay } from './parse.mjs'
const clarify = (reason) => ({ state: 'clarify', reason })
export function resolve(db, parts, owner, day) {
  if (!parts) return clarify('instruccion')
  const { ref, when, person } = parts
  if (!/^(?:[1-9]\d{0,3}|cot-\d{4})$/.test(ref)) return clarify('cotizacion')
  const num = ref.startsWith('cot-') ? ref.toUpperCase() : 'COT-' + ref.padStart(4, '0')
  const matches = db.quotes.filter((q) => q.number === num)
  if (matches.length !== 1) return clarify('cotizacion')
  const q = matches[0]
  if (q.archived || q.customerArchived || !['sent', 'draft'].includes(q.status))
    return { state: 'blocked', reason: 'no_disponible' }
  if (q.follow) return { state: 'blocked', reason: 'pendiente' }
  const date = resolveDay(when, day)
  if (!date) return clarify('fecha')
  if (!owner && !person) return clarify('responsable')
  const people = db.people.filter(
    (x) => x.active && (person ? clean(x.name) === clean(person) : x.id === owner),
  )
  if (people.length !== 1 || (owner && people[0].id !== owner)) return clarify('responsable')
  const u = people[0]
  return {
    state: 'ready',
    task: {
      action: 'llamar',
      quoteId: q.id,
      number: q.number,
      revision: q.revision,
      date,
      ownerId: u.id,
      owner: u.name,
    },
  }
}
export function propose(p, db, { text, owner }, day) {
  if (!p.enabled || db.company !== p.company) throw Error('Perfil')
  if (/\bgarantia\b/.test(clean(text))) return { state: 'read', reason: p.warranty ? 'garantia' : 'fuera' }
  return resolve(db, parse(text), owner, day)
}
