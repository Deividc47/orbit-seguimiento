import assert from 'node:assert/strict'
import { once } from 'node:events'
import { chromium } from 'playwright'
import { createApp } from '../server.mjs'
import { openStore } from '../src/store.mjs'
const browser = await chromium.launch()
try {
  for (const company of ['norte', 'sur'])
    for (const width of [1360, 390]) {
      const store = openStore(':memory:', company)
      const s = createApp(company, {
        open: () => store,
        clock: () => Date.parse('2026-12-14T14:00Z'),
      }).listen(0, '127.0.0.1')
      await once(s, 'listening')
      const p = await browser.newPage({ viewport: { width, height: 900 } })
      try {
        p.setDefaultTimeout(8000)
        const url = 'http://127.0.0.1:' + s.address().port
        assert.equal((await p.goto(url)).status(), 200)
        const wait = (state) => p.waitForSelector('output[data-state="' + state + '"]')
        const preview = async () => {
          await p.click('#prepare')
          await wait('preview')
        }
        await p.waitForSelector('#empty')
        if (process.env.CAPTURE && company === 'norte')
          await p.screenshot({ path: 'runs/start-' + width + '.png', fullPage: true })
        await p.click('#prepare')
        await wait('clarify')
        await p.selectOption('#owner', company + '-u0')
        await preview()
        if (process.env.CAPTURE && company === 'norte')
          await p.screenshot({ path: 'runs/preview-' + width + '.png', fullPage: true })
        assert.match(await p.innerText('output'), /18 de diciembre de 2026/)
        let allowResponse
        const delayed = new Promise((resolve) => {
          allowResponse = resolve
        })
        await p.route(
          '**/api/preview',
          async (r) => {
            const response = await r.fetch()
            await delayed
            await r.fulfill({ response })
          },
          { times: 1 },
        )
        await p.fill('#text', 'Llama mañana por la propuesta 50')
        const started = p.waitForRequest('**/api/preview')
        await p.click('#prepare')
        await started
        await p.fill('#text', 'Llama mañana por la propuesta 49')
        const done = p.waitForResponse('**/api/preview')
        allowResponse()
        await done
        assert.ok(await p.isHidden('#confirm'))
        await p.fill('#text', '¿Qué garantía tiene la propuesta 42?')
        assert.ok(await p.isHidden('#confirm'))
        await p.click('#prepare')
        await wait('read')
        await p.fill('#text', 'Llamar el viernes por la propuesta 42')
        await preview()
        await p.click('#cancel')
        await wait('cancelled')
        assert.deepEqual(store.counts(), [0, 0])
        await preview()
        await p.route('**/api/confirm', (r) => r.fulfill({ status: 409, body: '{}' }), { times: 1 })
        await p.click('#confirm')
        await wait('pending')
        assert.match(await p.innerText('output'), /Recarga/)
        await p.click('#recover')
        await wait('not_found')
        await preview()
        await p.route('**/api/confirm', (r) => r.abort(), { times: 1 })
        await p.click('#confirm')
        await wait('pending')
        await p.click('#recover')
        await wait('not_found')
        assert.deepEqual(store.counts(), [0, 0])
        await preview()
        await p.route(
          '**/api/confirm',
          async (r) => {
            await r.fetch()
            await r.abort()
          },
          { times: 1 },
        )
        await p.click('#confirm')
        await wait('pending')
        await p.reload()
        await wait('saved')
        await p.waitForSelector('li')
        assert.match(await p.innerText('output'), /COT-0042/)
        assert.match(await p.innerText('output'), /Laura/)
        assert.match(await p.innerText('output'), /14 dic 2026/)
        assert.deepEqual(store.counts(), [1, 1])
        assert.equal(await p.locator('li').count(), 1)
        if (process.env.CAPTURE && company === 'norte')
          await p.screenshot({ path: 'runs/saved-' + width + '.png', fullPage: true })
        await p.selectOption('#owner', company + '-u1')
        await p.click('#prepare')
        await wait('blocked')
        assert.equal(await p.locator('li').count(), 1)
        assert.ok(await p.isHidden('#confirm'))
        console.log(company, width, 'px OK')
        assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      } finally {
        await p.close()
        s.close()
      }
    }
} finally {
  await browser.close()
}
