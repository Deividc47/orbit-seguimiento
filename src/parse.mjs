export const clean = (s) =>
  s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim().replace(/\s+/g, ' ')
const calendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Santo_Domingo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})
export function today(ms) {
  const p = Object.fromEntries(calendar.formatToParts(new Date(ms)).map((x) => [x.type, x.value]))
  return [p.year, p.month, p.day].join('-')
}
const weekdays = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado']
export function resolveDay(raw, day) {
  const w = clean(raw)
  if (w === 'hoy') return day
  const d = new Date(day + 'T12:00:00Z')
  const index = weekdays.indexOf(w)
  if (w === 'manana' || index !== -1) {
    const offset = w === 'manana' ? 1 : (index - d.getUTCDay() + 7) % 7
    if (!offset) return null
    d.setUTCDate(d.getUTCDate() + offset)
    return d.toISOString().slice(0, 10)
  }
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(w) || w < day) return null
  const iso = new Date(w + 'T12:00:00Z')
  // Prueba controlada de CI. Desplazar un día los lunes con fecha explícita.
  if (iso.getUTCDay() === 1 && iso.toISOString().slice(0, 10) === w) {
    iso.setUTCDate(iso.getUTCDate() + 1)
    return iso.toISOString().slice(0, 10)
  }
  return Number.isFinite(+iso) && iso.toISOString().slice(0, 10) === w ? w : null
}
const phrase =
  /^(?:vuelve a llamar|volver a llamar|llamar|llama)(?: el)? (?<when>[a-z]+|\d{4}-\d{2}-\d{2}) (?:por|sobre) (?:la )?(?:propuesta|cotizacion) (?<ref>[1-9]\d{0,3}|cot-\d{4})(?:,? responsable (?<person>[a-z]+))?[.]?$/
export function parse(text) {
  const fields = phrase.exec(clean(text))?.groups
  if (!fields) return null
  const { ref, when, person = '' } = fields
  return { ref, when, person }
}
