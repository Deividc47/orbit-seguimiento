import {planCall,addCall} from './web/logic.mjs'
export function mount(root,{t,esc,save,notify}){
 const key='orbi-calls-v1'
 const examples=[t('Llamar mañana por la propuesta 42','Call tomorrow about quote 42'),t('Llamar hoy por la propuesta 43','Call today about quote 43'),t('Llamar pronto por la propuesta 44','Call soon about quote 44')]
 root.innerHTML=`<div class="grid"><form class="panel stack">
   <h2>${t('Compromiso de venta','Sales follow-up')}</h2>
   <label>${t('Nota de la conversación','Conversation note')}<textarea name="note" required maxlength="300">${examples[0]}</textarea></label>
   <div class="chips">${[t('Mañana','Tomorrow'),t('Hoy','Today'),t('Sin fecha','No date')].map((s,i)=>`<button type="button" data-i="${i}">${s}</button>`).join('')}</div>
   <label>${t('Responsable','Assigned to')}<select name="assignee"><option>Laura</option><option>Luis</option></select></label>
   <small>${t('Usa las propuestas 42 a 51 y escribe hoy, mañana, un día de la semana o una fecha AAAA-MM-DD. Hora de Santo Domingo.','Use quotes 42 to 51. Enter today, tomorrow, a weekday or a YYYY-MM-DD date. Santo Domingo time.')}</small>
   <button class="primary" data-test="run">${t('Revisar tarea','Preview task')} →</button>
 </form><div class="stack"><section aria-live="polite" class="panel stack" data-test="result"></section>
 <section class="stack panel"><h2>${t('Agenda de llamadas','Call schedule')}</h2><div class="stack" id="calls"></div></section></div></div>`
 const form=root.querySelector('form'),result=root.querySelector('[data-test=result]'),list=root.querySelector('#calls')
 const read=()=>{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}}
 const write=items=>{try{localStorage.setItem(key,JSON.stringify(items));return true}catch{notify(t('No se pudo guardar la agenda.','Unable to save the schedule.'));return false}}
 function agenda(){
   const rows=read()
   list.innerHTML=rows.map((r,i)=>`<div class="row"><div><strong>${esc(r.number)} · ${esc(r.owner)}</strong><br><small>${esc(r.date)}</small></div>${r.done?`<span class="badge">${t('Completada','Completed')}</span>`:`<button data-index="${i}">${t('Completar','Mark done')}</button>`}</div>`).join('')||`<p>${t('Confirma la primera llamada para verla aquí.','Confirm your first call to see it here.')}</p>`
   list.querySelectorAll('button').forEach(b=>b.onclick=()=>{
     const items=read(),i=+b.dataset.index
     if(items[i] && JSON.stringify(items[i])===JSON.stringify(rows[i])){items[i].done=true;write(items)}
     agenda();preview()
   })
 }
 function preview(){
   const {note,assignee}=Object.fromEntries(new FormData(form))
   const {state,task}=planCall(note,assignee)
   if(state!=='ready'){
     result.innerHTML=`<p class="warning">${state==='blocked'?t('La propuesta ya no está disponible para seguimiento.','This quote is no longer available for follow-up.'):t('Indica una sola propuesta, cuándo llamar y quién se encargará.','Specify a single quote, when to call and who will call.')}</p>`
     return
   }
   const summary=t('Llamar por ','Call about ')+task.number+' · '+task.owner+' · '+task.date
   const pending=read().find(r=>r.quoteId===task.quoteId&&!r.done)
   const shown=pending ?? task
   result.innerHTML=`<div class="row"><h2>${t('Llamada','Call')} · ${task.number}</h2><span class="badge">${t('Norte','North')}</span></div>
     <div class="metric">${esc(shown.date)}</div><p>${esc(shown.owner)} · ${t('Sin llamadas ni mensajes automáticos','No automatic calls or messages')}</p>
     ${pending ? `<div class="warning">${t('Ya hay una llamada pendiente. Se conservan la fecha y el responsable originales.','A call is already pending. The original date and assignee are shown.')}</div>`:''}
     <button class="secondary" data-test="save">${pending?t('Guardar llamada existente','Save existing call'):t('Confirmar y guardar','Confirm and save')}</button>`
   result.querySelector('button').onclick=()=>{
     const rows=read(),next=addCall(rows,task)
     if(next!==rows&&!write(next))return
     const actual=next.find(r=>r.quoteId===task.quoteId&&!r.done)
     save(next===rows?t('Llamar por ','Call about ')+actual.number+' · '+actual.owner+' · '+actual.date:summary,{date:actual.date,number:actual.number,owner:actual.owner})
     agenda();preview()
   }
 }
 form.onsubmit=e=>{e.preventDefault();preview()}
 form.oninput=()=>result.textContent=t('Vuelve a revisar la tarea.','Preview the updated task.')
 form.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{form.elements.note.value=examples[+b.dataset.i];preview()})
 window.addEventListener('storage',e=>{if(e.key===key){agenda();preview()}})
 agenda();preview()
}
