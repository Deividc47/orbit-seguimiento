import test from 'node:test'
import assert from 'node:assert/strict'
import { planCall, addCall } from '../web/logic.mjs'
test('same verified proposal from both languages, no duplicate on ten retries',()=>{
 const es=planCall('Llamar mañana por la propuesta 42','Laura','2026-12-31')
 const en=planCall('Call tomorrow about quote 42','Laura','2026-12-31')
 assert.deepEqual(es,en)
 assert.equal(en.task.date,'2027-01-01')
 let rows=[]
 for(let i=0;i<10;i++)rows=addCall(rows,en.task)
 assert.equal(rows.length,1)
 assert.equal(planCall('Call soon about quote 42','Laura','2026-12-31').state,'clarify')
 assert.equal(planCall('Call tomorrow about quote 52','Luis','2026-12-31').state,'blocked')
 assert.notEqual(planCall('Call tomorrow about quote 42 and 44','Luis','2026-12-31').state,'ready')
})
