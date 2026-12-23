/** Reads the finished pages in dist/. `npm test` builds them first. */
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { HEIGHT, STRETCH, TOWN_KM, WIDTH, heightAt, scales } from '../src/climb.js'
import { COPY, PAGES } from '../src/content.js'
import { FIGURE_NAMES } from '../src/figures.js'
import { MATH, WORDS } from '../src/worksheet.js'

const dist = new URL('../dist/', import.meta.url)
const read = (file) => readFileSync(new URL(file, dist), 'utf8')
const pages = readdirSync(dist).filter((file) => file.endsWith('.html'))
const profile = JSON.parse(read('profile.json'))

/** Every path to a piece of text, so the two languages can be compared. */
const paths = (value, at = '') =>
  typeof value === 'object' ? Object.entries(value).flatMap(([key, inner]) => paths(inner, `${at}.${key}`)) : [at]

test('English and Spanish hold the same pieces of text, none of them empty', () => {
  assert.deepEqual(paths(COPY.en), paths(COPY.es))
  const empty = (value) => (typeof value === 'object' ? Object.values(value).some(empty) : value.trim() === '')
  assert.ok(!empty(COPY.en) && !empty(COPY.es))
})

test('every page is there', () => {
  assert.deepEqual(pages.sort(), ['404.html', ...Object.values(PAGES).flatMap((p) => Object.values(p))].sort())
})

for (const file of pages) {
  const html = read(file)
  test(`${file}: every local link, file and anchor resolves`, () => {
    const refs = [...html.matchAll(/(?:href|src|action)="([^"]+)"/g)].map((m) => m[1])
    for (const m of html.matchAll(/srcset="([^"]+)"/g)) refs.push(...m[1].split(',').map((part) => part.trim().split(' ')[0]))
    for (const ref of refs) {
      if (/^https:\/\//.test(ref) || ref === '/') continue
      const [path, id] = ref.split('#')
      assert.ok(!path || existsSync(new URL(path, dist)), `${file} -> ${ref}`)
      if (id) assert.match(path ? read(path) : html, new RegExp(` id="${id}"`), `${file} -> ${ref}`)
    }
  })
  test(`${file}: loads nothing from another site`, () => {
    for (const tag of html.match(/<(?:script|img|iframe|source|link)\b[^>]*>/g)) {
      if (/rel="(?:canonical|alternate)"/.test(tag)) continue
      assert.doesNotMatch(tag, /(?:src|href|srcset)="(?:https?:)?\/\//, tag)
    }
    assert.doesNotMatch(html, /\sstyle="|\son[a-z]+="/, 'inline styles and handlers are blocked by the security headers')
  })
  test(`${file}: one h1, a language, a title and a text for every picture`, () => {
    assert.equal(html.match(/<h1\b/g).length, 1)
    assert.match(html, /<html lang="(en|es)">/)
    assert.match(html, /<title>[^<]{10,}<\/title>/)
    for (const img of html.match(/<img\b[^>]*>/g) ?? []) assert.match(img, / alt="/, img)
  })
}

test('nothing on the pages that must not be published', () => {
  const all = pages.map(read).join('\n')
  for (const [what, pattern] of [
    ['a street address from the old schedule', /bolognesi|mosc[uú] 169|celsa/i],
    ['a school named next to photos of its students', /mart[ií]n de porr/i],
    ['a way to pay or apply', /donat|dona(?:r|ci[oó]n)|gofundme|bit\.ly|typeform/i],
    ['a claim of nonprofit status', /501\(c\)|nonprofit|sin fines de lucro/i],
    ['a long dash', /—|&mdash;/],
  ]) {
    assert.doesNotMatch(all, pattern, what)
  }
})

test('only the photos that were cleared for the site are published', () => {
  // The others show children whose faces can be recognised. See docs/adr/0001.
  const names = new Set(readdirSync(new URL('photos/', dist)).map((f) => f.replace(/(-small)?\.\w+$/, '')))
  assert.deepEqual([...names].sort(), ['alpacas', 'schoolyard', 'share', 'town', 'volunteers', 'weavings'])
})

test('the climb is drawn as its caption says', () => {
  const { x, y } = scales(profile)
  const across = x(1) - x(0)
  const up = y(0) - y(1000)
  assert.equal(Math.round(up / across), STRETCH)
  assert.equal(STRETCH, 10)
  for (const [km, m] of profile) {
    assert.ok(x(km) >= 0 && x(km) <= WIDTH + 0.01)
    assert.ok(y(m) > 0 && y(m) < HEIGHT)
  }
  assert.ok(Math.abs(heightAt(profile, TOWN_KM) - 4014) < 40, 'the town is about 4,014 m up')
  assert.ok(heightAt(profile, 0) < 200, 'Lima is near the sea')
})

test('every subject has a figure, every choice has a name', () => {
  assert.deepEqual(Object.keys(COPY.en.home.taught.items), FIGURE_NAMES)
  for (const t of [COPY.en.sheets, COPY.es.sheets]) {
    assert.deepEqual(Object.keys(t.kinds), [...Object.keys(MATH), 'words'])
    assert.deepEqual(Object.keys(t.topics), Object.keys(WORDS))
    for (const kind of Object.keys(MATH)) assert.equal(t.levels[kind].length, MATH[kind].length)
  }
})
