import { readFileSync } from 'node:fs'
import { full, languages } from './addresses.js'
import { HEIGHT, TOWN_KM, WIDTH, groundPath, heightAt, scales, trailPath } from './climb.js'
import { CHANNEL, COPY, FACEBOOK, FILMS, NAME, PAGES, SOURCE, TOWN_MAP } from './content.js'
import { calendar, clouds, condor, figure, play, player, sunsetClouds, walker } from './figures.js'
import { LOGO_PATH } from './logo.js'
import { SIGN, mathSheet } from './worksheet.js'

export const profile = JSON.parse(readFileSync(new URL('./profile.json', import.meta.url)))

const mark = '<img class="mark" src="logo.svg" width="2044" height="1228" alt="">'

export const PHOTOS = JSON.parse(readFileSync(new URL('./photos.json', import.meta.url)))

/**
 * A photo in every size we have, over a blurred stand-in that is already in the stylesheet.
 * `way` is how it arrives when it comes into view: see motion.js.
 */
function photo(name, { alt, sizes, eager, way }) {
  const { widths, height } = PHOTOS[name]
  const set = (type) => widths.map((w) => `photos/${name}-${w}.${type} ${w}w`).join(', ')
  return `<picture class="photo blur-${name}"${way ? ` data-in="${way}"` : ''}><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><img src="photos/${name}-${widths[1]}.webp" srcset="${set('webp')}" sizes="${sizes}" width="${widths.at(-1)}" height="${height}" alt="${alt}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}></picture>`
}

/** The stand-ins, one rule for each photo. build.js adds them to style.css. */
export const blurs = () =>
  Object.entries(PHOTOS)
    .filter(([, { cleared }]) => cleared)
    .map(([name, { blur }]) => `.blur-${name}{background-image:url(data:image/webp;base64,${blur})}`)
    .join('\n')

const drawing = (name, width, height, more = '') => `<img${more} src="drawings/${name}" width="${width}" height="${height}" alt="" loading="lazy">`

/** San Pedro de Cajas, drawn over the photo of the town. The sky and the sun behind it are in style.css. */
function view() {
  const set = (type) => [900, 1600, 2400].map((w) => `drawings/san-pedro-${w}.${type} ${w}w`).join(', ')
  const sizes = '(min-width: 52rem) 100vw, 32rem'
  return `<picture class="view"><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><img src="drawings/san-pedro-1600.webp" srcset="${set('webp')}" sizes="${sizes}" width="2400" height="878" alt="" loading="lazy" decoding="async"></picture>`
}

/** Photos of students, in a row on the wall. Each shows up once photos.json says it is cleared. */
export function pupils(t, photos = PHOTOS) {
  const names = Object.keys(t.pupils).filter((name) => photos[name].cleared)
  if (!names.length) return ''
  return `
        <div class="pupils">
          ${names.map((name) => photo(name, { alt: t.pupils[name], sizes: '(min-width: 56rem) 25vw, 45vw', way: 'paint' })).join('\n          ')}
        </div>`
}

function layout({ page, t, title, description, main, script, at: { site, teacher } = {} }) {
  const file = PAGES[page][t.lang]
  const home = PAGES.home[t.lang]
  const jump = (id) => (page === 'home' ? `#${id}` : `${home}#${id}`)
  const absolute = site
    ? `
    <link rel="canonical" href="${full(site, file)}">
    ${languages(site, page).map(([code, href]) => `<link rel="alternate" hreflang="${code}" href="${href}">`).join('\n    ')}
    <meta property="og:url" content="${full(site, file)}">
    <meta property="og:image" content="${site}/photos/share.jpg">`
    : ''
  return `<!DOCTYPE html>
<html lang="${t.lang}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title}</title>
    <meta name="description" content="${description}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta name="theme-color" content="#1273be">${absolute}
    <link rel="icon" href="icon.svg" type="image/svg+xml">
    <link rel="preload" href="fonts/londrina-solid.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="style.css">${page === 'home' && script ? '\n    <script src="start.js"></script>' : ''}
  </head>
  <body class="on-${page}">
    <a class="skip" href="#main">${t.skip}</a>
    <header class="top">
      <a class="home" href="${home}">${mark}<span lang="en">${NAME}</span></a>
      <nav aria-label="${t.lang === 'en' ? 'Main' : 'Principal'}">
        <a class="more" href="${jump('taught')}">${t.menu.taught}</a>
        <a class="more" href="${jump('town')}">${t.menu.town}</a>
        <a href="${PAGES.sheets[t.lang]}"${page === 'sheets' ? ' aria-current="page"' : ''}>${t.menu.sheets}</a>
        <a class="more" href="${jump('write')}">${t.menu.write}</a>
        <a class="language" href="${PAGES[page][t.other.lang]}" lang="${t.other.lang}" hreflang="${t.other.lang}">${t.other.label}</a>
      </nav>
    </header>
    <main id="main">
${main}
    </main>
    <footer${page === 'home' ? ' class="earth"' : ''}>
      ${mark}
      <p>${t.town}<br>${t.credits} ${t.drawing} <a href="${SOURCE}">${t.source}</a></p>${teacher ? `\n      <p><a href="${teacher}/">${t.teacher}</a></p>` : ''}
    </footer>${script ? `\n    <script type="module" src="${script}"></script>` : ''}
  </body>
</html>
`
}

function climb(t) {
  const { x, y } = scales(profile)
  const c = t.climb
  const town = heightAt(profile, TOWN_KM)
  const number = (n) => (t.lang === 'en' ? n.toLocaleString('en-US') : String(n))
  return `      <section class="climb" id="climb" aria-labelledby="climb-title">
        <div class="wide climb-text">
          <h2 id="climb-title" data-sky>${c.title}</h2>
          <p>${c.text}</p>
        </div>
        <div class="range">
          <svg viewBox="0 0 ${WIDTH} ${HEIGHT}" data-lima="${x(0).toFixed(1)}" data-town="${x(TOWN_KM).toFixed(1)}" aria-hidden="true" focusable="false">
            <clipPath id="walked"><rect width="${x(TOWN_KM).toFixed(1)}" height="${HEIGHT}"/></clipPath>
            ${clouds()}
            <rect class="deep" y="${HEIGHT - 1}" width="${WIDTH}" height="900"/>
            <path class="ground" d="${groundPath(profile)}"/>
            <path class="trail" clip-path="url(#walked)" d="${trailPath(profile)}"/>
            <g class="place" transform="translate(${x(0).toFixed(1)} ${y(138).toFixed(1)})"><g><path d="M0-66v-18"/><text y="-92" text-anchor="middle">${c.from}</text></g></g>
            <g class="place" transform="translate(${x(TOWN_KM).toFixed(1)} ${y(town).toFixed(1)})"><g><path d="M0-66v-18"/><text x="60" y="-92" text-anchor="end">${c.to}</text></g></g>
            <g class="at" transform="translate(${x(TOWN_KM).toFixed(1)} ${y(town).toFixed(1)})">${walker()}</g>
          </svg>
        </div>
        <div class="wide climb-read">
          <label for="km">${c.slider}</label>
          <input id="km" type="range" min="0" max="${TOWN_KM}" step="0.1" value="${TOWN_KM}">
          <output for="km" id="read"><span><b data-km>${Math.round(TOWN_KM)}</b> ${c.read.km}</span> <span><b data-m>${number(4014)}</b> ${c.read.m}</span></output>
          <p class="small note">${c.note} <a href="${TOWN_MAP}">${c.map}</a></p>
        </div>
      </section>`
}

export function homePage(lang, at) {
  const copy = COPY[lang]
  const t = copy.home
  const sample = mathSheet({ kind: 'add', level: 3, seed: 12 }).slice(0, 8)
  const town = (alt) => photo('town', { alt, sizes: '100vw' })
  const main = `      <div class="wall">
        <div class="stage">
          <div class="track">
      <section class="hero">
        <div class="yard">
          ${photo('schoolyard', { alt: t.heroAlt, sizes: '(min-width: 56rem) 65vw, 88vw', eager: true })}
          <svg class="empty" viewBox="0 0 1326 1027" aria-hidden="true" focusable="false"><path d="M571 435c56 0 97 42 98 98 1 57-42 100-99 100-56 0-98-43-97-99 0-56 42-99 98-99z"/></svg>
        </div>
        <div class="drawn">
          <div class="panel"><h1 lang="en" data-floor><span>Children of</span> <span>the Andes</span></h1></div>
        </div>
      </section>
      <section class="lead"><p class="wide">${t.lead}</p></section>
      <section class="taught" id="taught" aria-labelledby="taught-title">
        <div class="panel say">
          <h2 id="taught-title" data-floor>${t.taught.title}</h2>
          <p>${t.taught.text}</p>
        </div>
        <ul>
          ${Object.entries(t.taught.items)
            .map(([name, label]) => `<li class="panel" data-in="figure">${figure(name)}<span>${label}</span></li>`)
            .join('\n          ')}
        </ul>${pupils(t)}
      </section>
      <section class="people" aria-labelledby="people-title">
        ${photo('volunteers', { alt: t.people.alt, sizes: '(min-width: 56rem) 66vw, 90vw', way: 'paint' })}
        <div>
          <h2 id="people-title" data-floor>${t.people.title}</h2>
          ${t.people.text.map((p) => `<p>${p}</p>`).join('\n          ')}
        </div>
      </section>
${climb({ ...t, lang })}
          </div>
          ${condor()}
          <div class="scene">
            <div class="depth">
              ${town(t.town.alt)}
              ${town('').replace('photo blur-town', 'land')}
            </div>
          </div>
          <span class="iris" aria-hidden="true"></span>
          ${player()}
        </div>
      </div>
      <section class="town" id="town" aria-labelledby="town-title">
        <h2 id="town-title">${t.town.title}</h2>
        <div class="town-text">
          <div>
            ${t.town.text.map((p) => `<p>${p}</p>`).join('\n            ')}
          </div>
          ${photo('weavings', { alt: t.town.weavingsAlt, sizes: '(min-width: 56rem) 60vw, 80vw', way: 'weave' })}
          ${photo('alpacas', { alt: t.town.alpacasAlt, sizes: '(min-width: 56rem) 36vw, 70vw', way: 'rise' })}
        </div>
      </section>
      <section class="plan" aria-labelledby="plan-title">
        <div class="wide">
          ${calendar()}
          <h2 id="plan-title">${t.plan.title}</h2>
          <p>${t.plan.text}</p>
          <ol data-in="lanes">
            ${t.plan.days
              .map(([day, what]) => `<li><time datetime="2020-05-${day}"><b>${day}</b> ${t.plan.month}</time><span>${what}</span></li>`)
              .join('\n            ')}
          </ol>
        </div>
      </section>
      <section class="make" aria-labelledby="make-title">
        <div class="wide">
          <div>
            <h2 id="make-title">${t.sheets.title}</h2>
            <p>${t.sheets.text}</p>
            <a class="button" href="${PAGES.sheets[lang]}">${t.sheets.action}</a>
          </div>
          <div class="scrap" data-in="solve" aria-hidden="true">${sample.map(({ a, b }) => `<span>${a} ${SIGN.add} ${b} =<b>${a + b}</b></span>`).join('')}</div>
        </div>
      </section>
      <section class="films" aria-labelledby="films-title">
        <div class="panel">
          <h2 id="films-title">${t.films.title}</h2>
          <p>${t.films.text} <a href="${CHANNEL}">${t.films.channel}</a></p>
        </div>
        ${FILMS.map(([year, id, seconds]) => `<div class="panel film">
          <a href="https://www.youtube.com/watch?v=${id}" data-film="${id}" data-in="figure">${play()}<span class="skip-text">${t.films.play} </span><b>${year}</b> <span>${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} ${t.films.length}</span></a>
        </div>`).join('\n        ')}
      </section>
      <section class="flag" id="write" aria-labelledby="write-title">
        <div class="center">
          <h2 id="write-title">${t.write.title}</h2>
          <p>${t.write.text}</p>
          <a class="button facebook" href="${FACEBOOK}">${drawing('facebook.webp', 96, 96)}${t.write.action}</a>
        </div>
        ${drawing('church.svg', 400, 380, ' class="church"')}
      </section>
      <div class="dusk" aria-hidden="true">
        <span class="sun"></span>
        ${sunsetClouds()}
        ${view()}
      </div>`
  return layout({ page: 'home', t: copy, title: t.title, description: t.description, main, script: 'home.js', at })
}

export function sheetsPage(lang, at) {
  const copy = COPY[lang]
  const t = copy.sheets
  const options = (entries, checked) =>
    entries.map(([value, label]) => `<option value="${value}"${value === checked ? ' selected' : ''}>${label}</option>`).join('')
  const main = `      <section class="maker" aria-labelledby="maker-title">
        <form class="panel" id="maker" action="${PAGES.sheets[lang]}">
          <h1 id="maker-title">${t.heading}</h1>
          <p>${t.intro}</p>
          <noscript><p class="notice">${t.noscript}</p></noscript>
          <div class="field"><label for="kind">${t.kind}</label><select id="kind" name="kind">${options(Object.entries(t.kinds), 'add')}</select></div>
          <div class="field" data-for="math"><label for="level">${t.level}</label><select id="level" name="level">${options(t.levels.add.map((label, i) => [String(i + 1), label]), '1')}</select></div>
          <div class="field" data-for="words" hidden><label for="topic">${t.topic}</label><select id="topic" name="topic">${options(Object.entries(t.topics), 'school')}</select></div>
          <div class="field" data-for="words" hidden><label for="in">${t.answerIn}</label><select id="in" name="in">${options(Object.entries(t.languages), lang === 'en' ? 'es' : 'en')}</select></div>
          <div class="field number"><label for="n">${t.number}</label><input id="n" name="n" type="number" inputmode="numeric" min="1" max="9999" value="1"><button type="button" id="another">${t.another}</button></div>
          <label class="tick"><input type="checkbox" id="answers" name="answers" value="1"> ${t.answers}</label>
          <button type="submit" class="button">${t.print}</button>
          <p class="notice" id="notice" role="status"></p>
        </form>
        <div class="desk" id="desk"></div>
      </section>
      <script type="application/json" id="words">${JSON.stringify({ lang, levels: t.levels, paper: t.paper, printFailed: t.printFailed, kinds: t.kinds, topics: t.topics })}</script>`
  return layout({ page: 'sheets', t: copy, title: t.title, description: t.description, main, script: 'maker.js', at })
}

export function missingPage() {
  const part = (t) => `<div lang="${t.lang}"><h2>${t.missing.title}</h2><p>${t.missing.text}</p><a class="button" href="${PAGES.home[t.lang]}">${t.missing.action}</a></div>`
  const html = layout({
    page: 'home',
    t: COPY.en,
    title: `${COPY.en.missing.title}, ${NAME}`,
    description: COPY.en.missing.text,
    main: `      <section class="missing"><div class="panel"><h1>404</h1>${part(COPY.en)}${part(COPY.es)}</div></section>`,
  })
  // Served at whatever address was asked for, so every link starts from the root.
  return html.replace(/\s*<a class="skip".*<\/a>/, '').replace('<meta charset="utf-8">', '<meta charset="utf-8">\n    <base href="/">').replaceAll('href="#', 'href="index.html#')
}

export function icon() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -508 2244 2244"><rect x="-100" y="-508" width="2244" height="2244" rx="300" fill="#e3e7ea"/><path fill="#1f6484" transform="matrix(1 0 0 -1 0 1228)" d="${LOGO_PATH}"/></svg>\n`
}

export function logo() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2044 1228"><path fill="#1f6484" transform="matrix(1 0 0 -1 0 1228)" d="${LOGO_PATH}"/></svg>\n`
}
