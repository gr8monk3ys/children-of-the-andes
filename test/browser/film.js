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
    say(`${size}${String(i).padStart(2, '0')}`, await page.screenshot({ type: 'jpeg', quality: 80 }))
    for (let k = 0; k < 6; k++) { await page.mouse.wheel(0, step / 6); await page.waitForTimeout(40) }
    if (i % 3 === 2) await page.waitForTimeout(500)
  }
  await page.close()
}

// Other sizes, a few places along the way.
for (const [size, viewport, path, stops] of [
  ['w', { width: 1920, height: 1080 }, '', [0.93, 1]], ['t', { width: 820, height: 1180 }, '', [1]], ['l', { width: 1024, height: 700 }, '', [0.92, 1]],
  ['e', { width: 1440, height: 900 }, 'es.html', [0.82, 0.88, 1]], ['f', { width: 390, height: 844 }, 'es.html', [0.9, 1]], ['q', { width: 390, height: 844 }, '', [0.82, 0.87, 0.91, 1]], ['d', { width: 1440, height: 900 }, '', [0.86, 0.9, 0.95, 1]],
]) {
  const page = await browser.newPage({ viewport })
  await page.goto(`${site.url}/${path}`, { waitUntil: 'networkidle' })
  for (const [i, stop] of stops.entries()) {
    await page.evaluate((part) => scrollTo({ top: part * document.documentElement.scrollHeight, behavior: 'instant' }), stop)
    await page.waitForTimeout(2600)
    say(`x${size}${i}`, await page.screenshot({ type: 'jpeg', quality: 82 }))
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
for (const [name, path] of [['es-top', 'es.html']]) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  await page.goto(`${site.url}/${path}`, { waitUntil: 'networkidle' })
  await page.evaluate(async () => { for (const img of document.images) img.loading = 'eager'; await Promise.all([...document.images].map((img) => img.decode())) })
  say(name, await page.screenshot({ type: 'jpeg', quality: 40, fullPage: true }))
  await page.close()
}
await browser.close(); site.close()
