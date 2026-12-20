const companies = new Map([
  ['norte', ['seguimiento']],
  ['sur', ['repuesto', 'garantia', 'seguimiento']],
  ['este', ['pliego']],
])
export function profile(value) {
  const p = typeof value === 'string' ? { schema: 1, company: value, modules: companies.get(value) } : value
  if (
    !p ||
    Object.keys(p).sort().join() !== 'company,modules,schema' ||
    p.schema !== 1 ||
    !companies.has(p.company) ||
    !Array.isArray(p.modules) ||
    new Set(p.modules).size !== p.modules.length ||
    p.modules.some((m) => !['pliego', 'repuesto', 'garantia', 'seguimiento'].includes(m))
  )
    throw Error('Perfil inválido')
  return Object.freeze({
    company: p.company,
    enabled: p.modules.includes('seguimiento'),
    warranty: p.modules.includes('garantia'),
  })
}
export function fixtures(p) {
  if (!p.enabled) throw Error('Módulo ausente')
  const quotes = Array.from({ length: 14 }, (_, i) => ({
    id: p.company + '-q' + i,
    number: 'COT-' + String(i + 42).padStart(4, '0'),
    status: i === 10 ? 'accepted' : i === 9 ? 'draft' : 'sent',
    archived: i === 11,
    customerArchived: i === 12,
    follow: i === 13 ? '2026-12-17' : '',
    revision: 1,
  }))
  const people = ['Laura', 'Luis', 'Rosa'].map((name, i) => ({
    id: p.company + '-u' + i,
    name,
    active: i !== 2,
  }))
  return { company: p.company, quotes, people }
}
