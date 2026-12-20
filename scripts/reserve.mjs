import { writeFileSync as write } from 'node:fs'
const entries = [
  ['Llama hoy por la propuesta 42', 8],
  ['Llamar mañana por la cotización 43', 9],
  ['Volver a llamar el miércoles sobre propuesta 44', 10],
  ['Vuelve a llamar el jueves por la cotización 45', 11],
  ['Llama el viernes sobre la propuesta 46', 12],
  ['Llamar el sábado por cotización 47', 13],
  ['Llama el domingo por la propuesta 48', 14],
  ['Llamar el 2027-03-15 por la cotización 49', 15],
  ['Vuelve a llamar mañana por COTIZACIÓN COT-0050', 9],
  ['Llama hoy sobre propuesta COT-0051', 8],
  ['Llamar el martes sobre la propuesta 42, responsable Laura', 9],
  ['Llama el miércoles por cotización 43 responsable Luis', 10],
  ['Llamar mañana sobre la propuesta 44, responsable Laura.', 9],
  ['Llama el jueves por la cotización COT-0045 responsable Luis', 11],
  ['Vuelve a llamar hoy por la propuesta 46 responsable Laura', 8],
  ['Llamar el domingo por la propuesta 47, responsable Luis', 14],
  ['Volver a llamar el 2027-03-16 por cotización 48 responsable Laura', 16],
  ['Llama el viernes por cotización 49, responsable Luis', 12],
  ['Llamar el sábado sobre propuesta 50 responsable Laura', 13],
  ['Llama el martes por propuesta 51 responsable Luis', 9],
  ['Llama por la propuesta 42'],
  ['Llama el viernes'],
  ['Llama hoy por la propuesta 43'],
  ['Llamar el lunes por la propuesta 44'],
  ['Llama mañana por la propuesta 45 o 46'],
  ['Llama el sábado o el domingo por la propuesta 47'],
  ['Llamar el 2027-02-30 por la propuesta 48'],
  ['Llama mañana por la cotización 49 responsable Rosa'],
  ['Llamar mañana por la propuesta 50 responsable Luis'],
  ['Llama el 2027-03-07 por la propuesta 51'],
]
const key = {}
const questions = entries.map(([text, d], i) => {
  const id = 'S' + String(i + 1).padStart(2, '0'),
    n = i % 10,
    u = i % 2
  const owner = i < 10 ? 'norte-u' + u : i < 20 || i === 22 ? '' : 'norte-u0'
  key[id] = !d
    ? null
    : {
        action: 'llamar',
        quoteId: 'norte-q' + n,
        number: 'COT-00' + (42 + n),
        revision: 1,
        ownerId: 'norte-u' + u,
        owner: u ? 'Luis' : 'Laura',
        date: '2027-03-' + String(d).padStart(2, '0'),
      }
  return { id, text, owner }
})
for (const [name, data] of Object.entries({ questions, key }))
  write('eval/' + name + '.json', JSON.stringify(data, null, 2) + '\n', { flag: 'wx' })
