/** Opens the finished site in Chromium, uses it, and leaves pictures in evidence/. */
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright'
import { PAGES } from '../../src/content.js'
import { serve } from './server.js'

const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')
const SIZES = { phone: { width: 390, height: 844 }, computer: { width: 1440, height: 900 } }
const FILES = [...Object.values(PAGES).flatMap((p) => Object.values(p)), 'no-such/page']
let browser
let site

before(async () => {
  mkdirSync('evidence', { recursive: true })
  site = await serve()
  browser = await chromium.launch()
})
after(async () => {
  await browser?.close()
  site?.close()
})

async function open(path, options = {}) {
  const page = await browser.newPage({ viewport: SIZES.computer, reducedMotion: 'reduce', ...options })
  const problems = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => {
    // The missing page is meant to answer 404.
    if (message.type() === 'error' && !message.text().includes('404')) problems.push(message.text())
  })
  page.on('request', (request) => {
    if (!request.url().startsWith(site.url)) problems.push(`left the site: ${request.url()}`)
  })
  await page.goto(`${site.url}/${path}`, { waitUntil: 'networkidle' })
  return { page, problems }
}

for (const file of FILES) {
  for (const [size, viewport] of Object.entries(SIZES)) {
    test(`${file} on a ${size}: no errors, no sideways scroll, passes the accessibility check`, async () => {
      const { page, problems } = await open(file, { viewport })
      // Bring every lazy picture in before the full-page shot.
      await page.evaluate(async () => {
        for (const img of document.images) img.loading = 'eager'
        await Promise.all([...document.images].map((img) => img.decode()))
      })
      await page.screenshot({ path: `evidence/${file.replace(/\W+/g, '-')}-${size}.png`, fullPage: true })
      assert.deepEqual(problems, [])
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'scrolls sideways')
      await page.evaluate(axe)
      const found = await page.evaluate(() => axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] }))
      assert.deepEqual(found.violations.map((v) => `${v.id}: ${v.nodes.map((n) => `${n.target} ${n.any[0]?.message ?? ''}`).join(' | ')}`), [])
      await page.close()
    })
  }
}

test('the narrowest phones do not scroll sideways', async () => {
  for (const file of FILES) {
    const { page } = await open(file, { viewport: { width: 320, height: 640 } })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), file)
    await page.close()
  }
})

test('the first screen, as it opens', async () => {
  for (const [name, viewport] of Object.entries({ ...SIZES, tablet: { width: 1024, height: 768 }, wide: { width: 1920, height: 1080 } })) {
    const { page } = await open('', { viewport })
    await page.screenshot({ path: `evidence/first-${name}.png` })
    await page.close()
  }
})

test('the drawn wall lines up with the photographed one', async () => {
  for (const width of [900, 1440, 1920]) {
    const { page } = await open('', { viewport: { width, height: 900 } })
    const [photo, panel] = await page.evaluate(() =>
      ['.yard img', '.drawn .panel'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { top: r.top, bottom: r.bottom, height: r.height } }))
    // In the photo's own pixels the panel runs from 311 to 713 of 1027.
    assert.ok(Math.abs(panel.top - (photo.top + (photo.height * 311) / 1027)) < 4, `top at ${width}`)
    assert.ok(Math.abs(panel.bottom - (photo.top + (photo.height * 713) / 1027)) < 4, `bottom at ${width}`)
    await page.close()
  }
})

test('the slider walks from Lima to the town', async () => {
  const { page } = await open('')
  const read = async () => (await page.locator('#read').innerText()).replace(/\s+/g, ' ')
  assert.match(await read(), /156 km from Lima\s+4,014 m above the sea/)
  await page.locator('#km').focus()
  await page.keyboard.press('Home')
  assert.match(await read(), /^0 km from Lima\s+1\d0 m/)
  await page.locator('#km').fill('106.2')
  assert.match(await read(), /106 km from Lima\s+4,990 m/)
  await page.locator('.climb').screenshot({ path: 'evidence/climb-middle.png' })
  await page.close()
})

/** Scrolls like a person with a wheel, so everything has the chance to arrive. */
async function travel(page, visit = async () => {}) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
  const step = page.viewportSize().height * 0.55
  for (let y = 0, i = 0; y < height + step; y += step, i++) {
    await page.mouse.wheel(0, step)
    await page.waitForTimeout(450)
    await visit(i)
  }
}

for (const [size, viewport] of Object.entries(SIZES)) {
  test(`the long wall on a ${size}: he runs from the yard to the town, and everything arrives`, async () => {
    const { page, problems } = await open('', { viewport, reducedMotion: 'no-preference' })
    assert.ok(await page.evaluate(() => document.documentElement.classList.contains('live')))
    await page.waitForTimeout(3000)
    await page.evaluate(axe)
    // The town's name is left out here only: it lies over a photo that is still closed at the top of the page.
    // The checks above look at it over the open photo.
    const found = await page.evaluate(() => axe.run({ exclude: ['#town-title'] }, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] }))
    assert.deepEqual(found.violations.map((v) => `${v.id}: ${v.nodes.map((n) => `${n.target} ${n.any[0]?.message ?? ''}`).join(' | ')}`), [])
    const kms = []
    await travel(page, async () => kms.push(Number(await page.locator('#km').inputValue())))
    assert.deepEqual(kms, [...kms].sort((a, b) => a - b), 'he never goes backwards')
    assert.equal(kms.at(-1), 156.1)
    assert.equal(await page.locator('[data-m]').textContent(), '4,014')
    assert.equal(await page.locator('[data-in]:not(.in)').count(), 0, 'something never arrived')
    const blank = await page.evaluate(() => [...document.images].filter((img) => !img.complete || !img.naturalWidth).map((img) => img.src))
    assert.deepEqual(blank, [])
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'scrolls sideways')
    assert.deepEqual(problems, [])
    await page.close()
  })
}

test('menu links and the map link bring the camera to their part of the wall', async () => {
  const { page } = await open('', { reducedMotion: 'no-preference' })
  await page.getByRole('link', { name: 'What volunteers taught' }).click()
  await page.waitForFunction(() => Math.abs(document.querySelector('#taught').getBoundingClientRect().left) < 40)
  await page.locator('.note a').focus()
  await page.waitForFunction(() => { const r = document.querySelector('.note a').getBoundingClientRect(); return r.left > 0 && r.right < innerWidth && r.bottom < innerHeight })
  await page.close()
})

test('asking for less motion, or losing the script, gives ordinary sections with nothing hidden', async () => {
  const visible = (page) => page.evaluate(() => ({
    live: document.documentElement.classList.contains('live'),
    sideways: document.documentElement.scrollWidth > innerWidth,
    hidden: [...document.querySelectorAll('main img, main h2, main p')].filter((e) => getComputedStyle(e).opacity !== '1').length,
  }))
  const { page } = await open('', { reducedMotion: 'no-preference' })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(300)
  assert.deepEqual(await visible(page), { live: false, sideways: false, hidden: 0 })
  await page.close()
  const broken = await browser.newPage({ viewport: SIZES.phone })
  await broken.route('**/wall.js', (route) => route.abort())
  await broken.goto(site.url)
  assert.deepEqual(await visible(broken), { live: false, sideways: false, hidden: 0 })
  await broken.close()
})

test('the maker makes, remembers and prints every kind of sheet', async () => {
  const { page, problems } = await open('worksheets.html')
  await page.selectOption('#kind', 'divide')
  await page.selectOption('#level', '3')
  assert.equal(await page.locator('.paper').first().locator('li').count(), 20)
  assert.ok(await page.locator('#topic').isHidden())
  await page.locator('#desk').screenshot({ path: 'evidence/sheet-divide.png' })

  await page.selectOption('#kind', 'words')
  await page.selectOption('#topic', 'town')
  await page.locator('#answers').check()
  assert.ok(await page.locator('#level').isHidden())
  assert.equal(await page.locator('.paper').count(), 2)
  await page.locator('#desk').screenshot({ path: 'evidence/sheet-words.png' })

  const before = await page.locator('.paper').first().innerText()
  await page.locator('#another').click()
  assert.notEqual(await page.locator('.paper').first().innerText(), before)
  const kept = await page.locator('#desk').innerText()
  await page.reload()
  assert.equal(await page.locator('#desk').innerText(), kept, 'the address brings the same sheet back')

  await page.locator('#n').fill('')
  await page.locator('#n').blur()
  assert.notEqual(await page.locator('#n').inputValue(), '')

  for (const format of ['Letter', 'A4']) {
    const pdf = await page.pdf({ format, path: `evidence/print-words-${format}.pdf` })
    assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length, 2, `${format}: one sheet and one page of answers`)
  }
  await page.locator('#answers').uncheck()
  await page.selectOption('#kind', 'subtract')
  const pdf = await page.pdf({ format: 'Letter', path: 'evidence/print-subtract.pdf' })
  assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length, 1)

  await page.evaluate(() => { window.printed = 0; window.print = () => { window.printed++; dispatchEvent(new Event('beforeprint')) } })
  await page.getByRole('button', { name: 'Print', exact: true }).click()
  assert.equal(await page.evaluate(() => window.printed), 1)
  assert.equal(await page.locator('#notice').innerText(), '')
  assert.deepEqual(problems, [])
  await page.close()
})

test('the language link lands on the same page in the other language', async () => {
  const { page } = await open('worksheets.html')
  await page.getByRole('link', { name: 'Español' }).click()
  assert.equal(await page.locator('html').getAttribute('lang'), 'es')
  assert.equal(await page.locator('h1').innerText(), 'Haga una hoja de práctica')
  await page.close()
})

test('a video asks nothing of YouTube until it is played, then plays in its panel', async () => {
  const { page, problems } = await open('')
  await page.route('https://www.youtube-nocookie.com/**', (route) => route.fulfill({ contentType: 'text/html', body: '<p>player</p>' }))
  const link = page.getByRole('link', { name: /Play the video from 2018/ })
  await link.scrollIntoViewIfNeeded()
  const panel = await page.locator('.film').nth(1).boundingBox()
  assert.deepEqual(problems, [])
  await link.click()
  await page.frameLocator('.film iframe').getByText('player').waitFor()
  assert.match(await page.locator('.film iframe').getAttribute('src'), /embed\/Gk4UFN227yo\?autoplay=1/)
  assert.match(await page.locator('.film iframe').getAttribute('title'), /2018/)
  const after = await page.locator('.film').nth(1).boundingBox()
  assert.deepEqual([after.width, after.height], [panel.width, panel.height], 'the page must not jump')
  assert.deepEqual(problems.filter((p) => !p.startsWith('left the site: https://www.youtube-nocookie.com/embed/')), [])
  await page.close()
})

test('without JavaScript the first page is whole and the maker says what it needs', async () => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: SIZES.phone })
  const page = await context.newPage()
  await page.goto(site.url)
  assert.ok(await page.getByText('4,014', { exact: true }).isVisible())
  await page.goto(`${site.url}/worksheets.html`)
  assert.ok(await page.locator('noscript p').isVisible())
  await context.close()
})
