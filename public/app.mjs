const $ = (selector) => document.querySelector(selector)
const { instance, tab, company } = document.body.dataset
const key = 'seguimiento:' + company
const form = $('form'),
  out = $('output'),
  text = $('#text'),
  owner = $('#owner')
const reasons = {
  instruccion:
    'Escribe una sola llamada con fecha y cotización. Por ejemplo, «Llama mañana por la propuesta 43».',
  fecha: 'Usa hoy, mañana, un día distinto al de hoy o una fecha válida en formato AAAA-MM-DD.',
  cotizacion: 'Comprueba la referencia. Las cotizaciones de ejemplo van del 42 al 51.',
  responsable:
    '¿Quién hará la llamada? Selecciona a Laura o a Luis. Si indicas un nombre en la solicitud, debe coincidir.',
  pendiente: 'Ya hay una llamada pendiente para esta cotización. Se mantiene la fecha original.',
  no_disponible: 'La cotización está cerrada o archivada.',
  garantia: 'Para consultar la política, abre Orbit Garantía. No se ha creado ninguna tarea.',
  fuera: 'Las consultas de garantía están fuera de este módulo. No se ha creado ninguna tarea.',
}
let seq = 0,
  view = null,
  refresh = 0
const civilDate = new Intl.DateTimeFormat('es-DO', { timeZone: 'UTC', dateStyle: 'full' })
const date = (iso) => civilDate.format(new Date(iso + 'T12:00Z'))
const localTime = new Intl.DateTimeFormat('es-DO', {
  timeZone: 'America/Santo_Domingo',
  dateStyle: 'medium',
  timeStyle: 'short',
})
const node = (type, value) => {
  const el = document.createElement(type)
  el.textContent = value
  return el
}
async function post(path, body = {}) {
  const r = await fetch('/api/' + path, {
    method: 'POST',
    signal: AbortSignal.timeout(10000),
    headers: { 'Content-Type': 'application/json', 'X-Orbit-Instance': instance, 'X-Orbit-Tab': tab },
    body: JSON.stringify(body),
  })
  if (!r.ok)
    throw Error(
      r.status === 409 ? 'Recarga la página y verifica la empresa.' : 'El servicio no está disponible.',
    )
  return r.json()
}
function show(state, ...content) {
  out.dataset.state = state
  out.replaceChildren(...content)
  $('#confirm').hidden = $('#cancel').hidden = state !== 'preview'
  $('#recover').hidden = state !== 'pending'
  $('#prepare').hidden = state === 'preview'
  for (const el of form.elements) el.disabled = ['sending', 'pending'].includes(state)
  $('#prepare').disabled = ['loading', 'sending', 'pending'].includes(state)
}
async function list() {
  const id = ++refresh
  try {
    const { tasks, day } = await post('agenda')
    if (id !== refresh) return
    $('#today').textContent = date(day)
    $('#count').textContent = tasks.length
    $('#empty').hidden = !!tasks.length
    $('ul').replaceChildren(
      ...tasks.map((t) => {
        const li = document.createElement('li')
        const bucket = t.date < day ? 'Vencida' : t.date === day ? 'Hoy' : 'Próxima'
        li.dataset.bucket = bucket.toLowerCase()
        const row = node('div', '')
        row.className = 'row'
        row.append(node('b', 'Llamar · ' + t.number), node('small', bucket))
        li.append(row, node('p', date(t.date) + ' · ' + t.owner))
        return li
      }),
    )
    $('#notice').textContent = ''
  } catch (e) {
    if (id === refresh) $('#notice').textContent = 'Agenda sin actualizar. ' + e.message
  }
}
$('#refresh').onclick = list
function invalidate() {
  const hadView = view !== null || out.dataset.state === 'loading'
  view = null
  const id = ++seq
  show('editing')
  if (hadView)
    post('cancel', { seq: id }).catch((e) => {
      if (seq === id) show('error', e.message)
    })
}
form.oninput = invalidate
$('#cancel').onclick = async () => {
  view = null
  const id = ++seq
  show('loading', 'Cancelando…')
  try {
    await post('cancel', { seq: id })
    if (seq === id) show('cancelled', 'Vista cancelada. No se guardó ninguna tarea.')
  } catch (e) {
    if (seq === id) show('error', e.message)
  }
}
const demos = {
  next: 'Llama mañana por la propuesta 43',
  incomplete: 'Llama por la propuesta 44',
  read: '¿Qué garantía tiene la propuesta 42?',
}
for (const button of document.querySelectorAll('[data-demo]')) {
  button.onclick = () => {
    invalidate()
    text.value = demos[button.dataset.demo]
    text.focus()
  }
}
form.onsubmit = async (e) => {
  e.preventDefault()
  if (view || $('#prepare').disabled) return
  const id = ++seq
  show('loading', 'Preparando…')
  try {
    const r = await post('preview', { text: text.value, owner: owner.value, seq: id })
    if (seq !== id) return
    if (r.state !== 'preview') show(r.state, reasons[r.reason] ?? 'Prepara otra vista.')
    else {
      view = r.op
      show(
        'preview',
        node('b', 'Llamar · ' + r.task.number + ' · ' + r.task.owner),
        node('span', date(r.task.date)),
        node(
          'small',
          'Empresa ' +
            r.company[0].toUpperCase() +
            r.company.slice(1) +
            ' · Revisa los datos antes de confirmar.',
        ),
      )
    }
    out.scrollIntoView({ block: 'nearest' })
    if (view) $('#confirm').scrollIntoView({ block: 'nearest' })
  } catch (e) {
    if (seq === id) show('error', e.message)
  }
}
async function finish(path, op) {
  view = null
  show('sending', 'Comprobando la operación…')
  try {
    const r = await post(path, { op })
    sessionStorage.removeItem(key)
    if (r.state === 'saved')
      show(
        'saved',
        node('b', 'Llamada agendada · ' + r.task.number + ' · ' + r.task.owner),
        node('span', date(r.task.date)),
        node('span', 'Guardada el ' + localTime.format(new Date(r.savedAt))),
        node('small', 'Comprobante · ' + r.taskId),
      )
    else {
      show(
        r.state,
        r.state === 'not_found'
          ? 'No se encontró el comprobante. Revisa la agenda y prepara de nuevo la llamada.'
          : 'La vista caducó o cambiaron los datos. Revisa la agenda antes de preparar otra llamada.',
      )
    }
    await list()
  } catch (e) {
    show(
      'pending',
      e.message.startsWith('Recarga')
        ? e.message + ' El comprobante sigue pendiente.'
        : 'Resultado pendiente. Comprueba la conexión y consulta el resultado antes de volver a preparar.',
    )
  }
}
$('#confirm').onclick = () => {
  if (!view) return
  try {
    sessionStorage.setItem(key, view)
  } catch {
    return show('error', 'Habilita el almacenamiento de sesión.')
  }
  finish('confirm', view)
}
$('#recover').onclick = () => finish('recover', sessionStorage.getItem(key))
try {
  const pending = sessionStorage.getItem(key)
  if (pending) finish('recover', pending)
  else list()
} catch {
  show('error', 'Habilita el almacenamiento de sesión y recarga la página.')
}
