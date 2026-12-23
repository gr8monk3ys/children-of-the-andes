// TEMPORARY: prints pictures and timings into the log.
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { serve } from './server.js'
const browser = await chromium.launch()
const site = await serve()
const say = (name, buffer) => console.log(`@@${name} ${buffer.toString('base64')}`)
const only = process.env.ONLY?.split(',')
for (const [size, viewport] of Object.entries({ c: { width: 1440, height: 900 }, p: { width: 390, height: 844 } })) {
  const page = await browser.newPage({ viewport })
  page.on('pageerror', (e) => console.log('ERR', e.message))
  await page.goto(site.url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1800)
  const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
  console.log('SIZE', size, total, await page.evaluate(() => document.querySelector('.wall').offsetHeight))
  let i = 0
  const step = viewport.height * 0.36
  for (let y = 0; y <= total + step; y += step, i++) {
    say(`${size}${String(i).padStart(2, '0')}`, await page.screenshot({ type: 'jpeg', quality: 45 }))
    for (let k = 0; k < 6; k++) { await page.mouse.wheel(0, step / 6); await page.waitForTimeout(40) }
    if (i % 3 === 2) await page.waitForTimeout(500)
  }
  await page.close()
}
for (const [name, path] of [['es-top', 'es.html']]) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  await page.goto(`${site.url}/${path}`, { waitUntil: 'networkidle' })
  await page.evaluate(async () => { for (const img of document.images) img.loading = 'eager'; await Promise.all([...document.images].map((img) => img.decode())) })
  say(name, await page.screenshot({ type: 'jpeg', quality: 40, fullPage: true }))
  await page.close()
}
await browser.close(); site.close()
