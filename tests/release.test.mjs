import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync as read } from 'node:fs'
test('guías bilingües y ejecución en CI', () => {
  for (const file of ['README.md', 'README.en.md', '.github/workflows/check.yml']) {
    const text = read(file, 'utf8')
    for (const cmd of ['npm ci', 'npm test', 'npm run check', 'npm run test:ui'])
      assert.ok(text.includes(cmd))
    if (file.endsWith('.md')) assert.ok(text.includes('npm start') && text.includes('4322'))
  }
})
