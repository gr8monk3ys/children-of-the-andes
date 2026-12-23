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
for (const [size, viewport] of Object.entries({ computer: { width: 1280, height: 800 }, phone: { width: 390, height: 844 } })) {
  const context = await browser.newContext({ viewport, recordVideo: { dir: '/tmp/video', size: viewport } })
  const page = await context.newPage()
  await page.goto(site.url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(2600)
  await page.evaluate(() => new Promise((done) => {
    document.documentElement.style.scrollBehavior = 'auto'
    const end = document.documentElement.scrollHeight - innerHeight
    let y = 0; let last = performance.now(); const times = []
    const go = (now) => { times.push(now - last); y += (now - last) * (size => size)(0.34); last = now; scrollTo(0, y); if (y < end) requestAnimationFrame(go); else { times.sort((a, b) => a - b); console.log('FPS'); window.p95 = times[Math.floor(times.length * 0.95)]; setTimeout(done, 1500) } }
    requestAnimationFrame(go)
  }))
  console.log('SIZE frame p95 ms', size, await page.evaluate(() => window.p95))
  await context.close()
  say(`video-${size}`, readFileSync(await page.video().path()))
}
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
  else await page.evaluate(() => scrollTo({ top: (document.querySelector('.pupils').getBoundingClientRect().left - 200) / 1.6, behavior: 'instant' }))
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
