/** Reads the finished pages in dist/. `npm test` builds them first. */
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { test } from 'node:test'
import { address, robots, sitemap } from '../src/addresses.js'
import { HEIGHT, STRETCH, TOWN_KM, WIDTH, heightAt, scales } from '../src/climb.js'
import { COPY, FILMS, PAGES } from '../src/content.js'
import { FIGURE_NAMES } from '../src/figures.js'
import { PHOTOS, homePage, pupils, sheetsPage } from '../src/pages.js'
import { KICK, STAND, run, shapes } from '../src/player.js'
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

const cleared = Object.entries(PHOTOS).filter(([, photo]) => photo.cleared)

test('only the photos that were cleared for the site are published', () => {
  // The others show children whose faces can be recognised. See docs/adr/0001.
  const names = new Set(readdirSync(new URL('photos/', dist)).map((f) => f.replace(/(-\d+)?\.\w+$/, '')))
  assert.deepEqual([...names].sort(), ['share', ...cleared.map(([name]) => name)].sort())
  assert.deepEqual(cleared.map(([name]) => name), ['schoolyard', 'town', 'volunteers', 'weavings', 'alpacas'], 'a new photo needs the owner to say its families agreed')
  for (const name of Object.keys(COPY.en.home.pupils)) assert.doesNotMatch(read('index.html') + read('style.css'), new RegExp(`photos/${name}-|blur-${name}`))
})

test('a photo of students takes its place on the wall as soon as it is cleared', () => {
  const waiting = Object.keys(COPY.en.home.pupils)
  assert.equal(pupils(COPY.en.home, PHOTOS), '')
  const all = Object.fromEntries(waiting.map((name) => [name, { ...PHOTOS[name], cleared: true }]))
  for (const t of [COPY.en.home, COPY.es.home]) {
    const html = pupils(t, all)
    assert.equal(html.match(/<img /g).length, 4)
    for (const name of waiting) assert.ok(html.includes(`alt="${t.pupils[name]}"`))
  }
})

test('photos stay light, keep their place and have a stand-in', () => {
  const size = (file) => statSync(new URL(file, dist)).size
  const css = read('style.css')
  for (const [name, { widths }] of cleared) {
    assert.ok(size(`photos/${name}-${widths.at(-1)}.avif`) < 150_000, `${name} is too heavy`)
    for (const w of widths) assert.ok(size(`photos/${name}-${w}.avif`) < size(`photos/${name}-${w}.webp`))
    assert.match(css, new RegExp(`\\.blur-${name}\\{`))
  }
  for (const file of ['index.html', 'es.html']) {
    const images = read(file).match(/<img\b[^>]*>/g)
    for (const img of images) assert.match(img, /width="\d+" height="\d+"/, img)
    assert.equal(images.filter((img) => img.includes('fetchpriority="high"')).length, 1)
  }
})

test('every picture of the first version has a place on both pages', () => {
  for (const file of ['index.html', 'es.html']) {
    const html = read(file)
    for (const part of [...cleared.map(([name]) => `photos/${name}-`), 'logo.svg', 'drawings/san-pedro-', 'drawings/church', 'drawings/facebook', 'class="calendar"']) {
      assert.ok(html.includes(part), `${file} has no ${part}`)
    }
  }
})

test('the painted figure stays in one piece in every pose', () => {
  const poses = [KICK, STAND, ...Array.from({ length: 24 }, (_, i) => run((i * Math.PI) / 12, i / 24))]
  for (const pose of poses) {
    const { foot, head, torso, limbs } = shapes(pose)
    assert.ok(foot > 30 && foot < 52, `feet at ${foot}`)
    assert.ok(head[1] < -30)
    assert.doesNotMatch(torso + limbs.join(''), /NaN|undefined/)
  }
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

const SITE = 'https://andes.example.org'
const TEACHER = 'https://example.org'
const placed = Object.entries({ home: homePage, sheets: sheetsPage }).flatMap(([page, make]) =>
  ['en', 'es'].map((lang) => [PAGES[page][lang], make(lang, { site: SITE, teacher: TEACHER })]))

test('SITE_URL alone gives every page, the sitemap and robots.txt their full addresses', () => {
  const map = sitemap(SITE)
  for (const [file, html] of placed) {
    const own = `${SITE}/${file === 'index.html' ? '' : file}`
    assert.ok(html.includes(`<link rel="canonical" href="${own}">`), file)
    assert.ok(html.includes(`<meta property="og:url" content="${own}">`), file)
    assert.ok(html.includes(`<meta property="og:image" content="${SITE}/photos/share.jpg">`), file)
    assert.ok(map.includes(`<loc>${own}</loc>`), file)
    // Both languages point at each other, on the page and in the sitemap.
    const tags = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => `${m[1]} ${m[2]}`)
    assert.deepEqual(tags.map((tag) => tag.split(' ')[0]), ['en', 'es', 'x-default'])
    for (const tag of tags) assert.ok(map.includes(`hreflang="${tag.split(' ')[0]}" href="${tag.split(' ')[1]}"`), tag)
    // Everything else stays relative, so no other place holds the address.
    const rest = html.replace(/<(?:link rel="(?:canonical|alternate)"|meta property="og:(?:url|image)")[^>]*>/g, '')
    assert.ok(!rest.includes(SITE), file)
  }
  assert.match(robots(SITE), new RegExp(`Allow: /\n\nSitemap: ${SITE}/sitemap.xml`))
})

test('without SITE_URL search engines are kept out, and without TEACHER_URL there is no link to Sarahy’s site', () => {
  assert.match(robots(''), /Disallow: \/\n$/)
  const plain = homePage('en', { site: '', teacher: '' })
  assert.doesNotMatch(plain, /rel="canonical"|og:url/)
  assert.ok(!plain.includes(COPY.en.teacher))
  for (const [file, html] of placed) assert.ok(html.includes(`<a href="${TEACHER}/">`), file)
})

test('an address that would break links stops the build', () => {
  assert.equal(address('SITE_URL', ' https://andes.example.org/ '), SITE)
  assert.equal(address('SITE_URL', undefined), '')
  for (const wrong of ['andes.example.org', 'http://andes.example.org', 'https://example.org/andes', 'https://example.org/?a=1']) {
    assert.throws(() => address('SITE_URL', wrong), /SITE_URL must look like/, wrong)
  }
})

test('both videos are on both pages, and YouTube is only allowed as a frame', () => {
  for (const file of ['index.html', 'es.html']) {
    for (const [year, id] of FILMS) assert.match(read(file), new RegExp(`watch\\?v=${id}" data-film="${id}"[^]*?<b>${year}</b>`), file)
  }
  const policy = readFileSync(new URL('../vercel.json', import.meta.url), 'utf8').match(/default-src[^"]*/)[0]
  assert.deepEqual(policy.match(/[a-z-]+ https?:[^;]*/g), ['frame-src https://www.youtube-nocookie.com'])
})
