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

// Other sizes, a few places along the way.
for (const [size, viewport, path, stops] of [
  ['w', { width: 1920, height: 1080 }, '', [0, 0.05, 0.3]], ['t', { width: 820, height: 1180 }, '', [0, 0.1, 0.45]], ['l', { width: 1024, height: 700 }, '', [0, 0.1]],
  ['e', { width: 1440, height: 900 }, 'es.html', [0, 0.04, 0.12, 0.32, 0.38]], ['f', { width: 390, height: 844 }, 'es.html', [0, 0.05, 0.1, 0.27, 0.35]], ['s', { width: 844, height: 390 }, '', [0]],
]) {
  const page = await browser.newPage({ viewport })
  await page.goto(`${site.url}/${path}`, { waitUntil: 'networkidle' })
  for (const [i, stop] of stops.entries()) {
    await page.evaluate((part) => scrollTo({ top: part * document.documentElement.scrollHeight, behavior: 'instant' }), stop)
    await page.waitForTimeout(2600)
    say(`x${size}${i}`, await page.screenshot({ type: 'jpeg', quality: 45 }))
  }
  await page.close()
}
// How photos load, old site against new, on a slow and an ordinary phone line.
async function timing(label, url) {
  for (const [line, kbps, latency] of [['slow4G', 1600, 150], ['4G', 9000, 60]]) {
    for (const [size, viewport, scale] of [['phone', { width: 390, height: 844 }, 3], ['computer', { width: 1440, height: 900 }, 2]]) {
      const context = await browser.newContext({ viewport, deviceScaleFactor: scale })
      const page = await context.newPage()
      let bytes = 0
      const cdp = await context.newCDPSession(page)
      await cdp.send('Network.enable')
      cdp.on('Network.loadingFinished', (e) => { sizes.set(e.requestId, e.encodedDataLength) })
      const sizes = new Map(); const kinds = new Map()
      cdp.on('Network.responseReceived', (e) => kinds.set(e.requestId, [e.type, e.response.url]))
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency, downloadThroughput: (kbps * 1000) / 8, uploadThroughput: 750000 / 8 })
      await page.addInitScript(() => {
        window.waits = {}
        addEventListener('DOMContentLoaded', () => {
          const io = new IntersectionObserver((es) => es.forEach((e) => {
            if (!e.isIntersecting) return
            io.unobserve(e.target)
            const at = performance.now()
            const name = (e.target.currentSrc || e.target.src).split('/').pop()
            const done = () => { window.waits[name || e.target.src] = Math.round(performance.now() - at) }
            e.target.complete && e.target.naturalWidth ? done() : e.target.addEventListener('load', done)
          }))
          document.querySelectorAll('img[src*="photos/"]').forEach((i) => io.observe(i))
        })
      })
      await page.goto(url, { waitUntil: 'load' })
      const hero = await page.evaluate(() => Math.round(performance.getEntriesByType('resource').find((r) => r.name.includes('schoolyard'))?.responseEnd))
      await page.waitForTimeout(700)
      const total = await page.evaluate(() => document.documentElement.scrollHeight)
      for (let y = 0; y < total; y += viewport.height * 0.5) { await page.mouse.wheel(0, viewport.height * 0.5); await page.waitForTimeout(350) }
      await page.waitForTimeout(3000)
      for (const [id, [type]] of kinds) if (type === 'Image') bytes += sizes.get(id) ?? 0
      console.log('LOAD', label, line, size, `first photo ${hero}ms`, `images ${Math.round(bytes / 1024)}KB`, JSON.stringify(await page.evaluate(() => window.waits)))
      await context.close()
    }
  }
}
await timing('new', site.url)
if (process.env.OLD) await timing('old', process.env.OLD)
// The four waiting places, tried with other pictures.
execSync(`python3 -c "
import json,shutil
p=json.load(open('src/photos.json'))
for n in ('lookout','class','students','lesson'):
  p[n].update(cleared=True,height=640,blur=p['alpacas']['blur'])
  for w in (400,640):
    for t in ('webp','avif'): shutil.copy(f'public/photos/alpacas-{w}.{t}',f'public/photos/{n}-{w}.{t}')
json.dump(p,open('src/photos.json','w'))"; node build.js`)
for (const [size, viewport, motion] of [['c', { width: 1440, height: 900 }, 'no-preference'], ['p', { width: 390, height: 844 }, 'no-preference'], ['r', { width: 1440, height: 900 }, 'reduce']]) {
  const page = await browser.newPage({ viewport, reducedMotion: motion })
  await page.goto(site.url, { waitUntil: 'networkidle' })
  if (motion === 'reduce') await page.locator('.pupils').scrollIntoViewIfNeeded()
  else await page.evaluate(() => scrollTo({ top: document.querySelector('.pupils').offsetLeft / 1.6, behavior: 'instant' }))
  await page.waitForTimeout(2600)
  say(`y${size}`, await page.screenshot({ type: 'jpeg', quality: 45 }))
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
