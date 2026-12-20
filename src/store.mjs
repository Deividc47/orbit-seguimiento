import { DatabaseSync } from 'node:sqlite'
import { randomUUID } from 'node:crypto'
export function openStore(file, company) {
  if (!company) throw Error('Falta empresa')
  const db = new DatabaseSync(file)
  db.exec(`PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000;
 CREATE TABLE IF NOT EXISTS tasks(id TEXT PRIMARY KEY, quote TEXT UNIQUE NOT NULL,
   due TEXT NOT NULL, body TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS receipts(op TEXT PRIMARY KEY,
   task TEXT UNIQUE NOT NULL REFERENCES tasks(id), savedAt TEXT NOT NULL);`)
  db.exec(
    'CREATE TABLE IF NOT EXISTS installation(singleton INTEGER PRIMARY KEY CHECK(singleton=1), company TEXT NOT NULL)',
  )
  db.prepare('INSERT OR IGNORE INTO installation VALUES(1,?)').run(company)
  if (db.prepare('SELECT company FROM installation').get().company !== company) {
    db.close()
    throw Error('La agenda corresponde a otra empresa')
  }
  function receipt(op) {
    const r = db.prepare('SELECT task,savedAt,body FROM receipts JOIN tasks ON task=id WHERE op=?').get(op)
    return r ? { state: 'saved', op, taskId: r.task, savedAt: r.savedAt, task: JSON.parse(r.body) } : null
  }
  const exists = (id) => !!db.prepare('SELECT 1 FROM tasks WHERE quote=?').get(id)
  function save(op, revalidate, { hook = () => {}, clock = Date.now } = {}) {
    db.exec('BEGIN IMMEDIATE')
    try {
      let result = receipt(op)
      if (!result) {
        const task = revalidate()
        if (!task || exists(task.quoteId)) result = { state: 'conflict' }
        else {
          const id = randomUUID()
          db.prepare('INSERT INTO tasks VALUES(?,?,?,?)').run(
            id,
            task.quoteId,
            task.date,
            JSON.stringify(task),
          )
          hook()
          db.prepare('INSERT INTO receipts VALUES(?,?,?)').run(op, id, new Date(clock()).toISOString())
          result = receipt(op)
        }
      }
      db.exec('COMMIT')
      return result
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
  }
  return {
    company,
    save,
    receipt,
    exists,
    close: () => db.close(),
    counts: () =>
      ['tasks', 'receipts'].map((table) => db.prepare('SELECT count(*) AS n FROM ' + table).get().n),
    list: () =>
      db
        .prepare('SELECT id,body FROM tasks ORDER BY due,id')
        .all()
        .map((r) => ({ id: r.id, ...JSON.parse(r.body) })),
  }
}
