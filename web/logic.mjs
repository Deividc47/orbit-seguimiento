import {profile,fixtures} from '../src/profile.mjs'
import {propose} from '../src/proposal.mjs'
import {today} from '../src/parse.mjs'
const days=['today','tomorrow','sunday','monday','tuesday','wednesday','thursday','friday','saturday']
const names=['hoy','mañana','domingo','lunes','martes','miércoles','jueves','viernes','sábado']
export function planCall(text,assignee,day=today(Date.now())){
  const p=profile('norte')
  const db=fixtures(p)
  const owner=db.people.find(x=>x.name===assignee)?.id
  const en=/^call(?: back)?(?: on)? ([a-z]+|\d{4}-\d\d-\d\d) (?:about|for) (?:the )?(?:quote|proposal) (cot-\d{4}|\d{1,4})\.?$/i.exec(text.trim())
  if(en)text='Llamar '+(names[days.indexOf(en[1].toLowerCase())]||en[1])+' por la propuesta '+en[2]
  return propose(p,db,{text,owner},day)
}
export function addCall(rows,task){
  if(rows.some(row=>row.quoteId===task.quoteId && !row.done))return rows
  return [...rows,{...task,done:false}]
}
