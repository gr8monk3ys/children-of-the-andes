import { readFileSync } from 'node:fs'
import { HEIGHT, TOWN_KM, WIDTH, groundPath, heightAt, scales } from './climb.js'
import { COPY, FACEBOOK, NAME, PAGES, SOURCE, TOWN_MAP } from './content.js'
import { figure } from './figures.js'
import { LOGO_PATH } from './logo.js'
import { SIGN, mathSheet } from './worksheet.js'

export const profile = JSON.parse(readFileSync(new URL('./profile.json', import.meta.url)))

const mark = '<img class="mark" src="logo.svg" width="2044" height="1228" alt="">'

const photo = ({ name, small, width, height, alt, sizes, eager }) =>
  `<img src="photos/${name}.webp"${small ? ` srcset="photos/${name}-small.webp ${small}w, photos/${name}.webp ${width}w" sizes="${sizes}"` : ''} width="${width}" height="${height}" alt="${alt}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`

function layout({ page, t, title, description, main, script, site }) {
  const file = PAGES[page][t.lang]
  const home = PAGES.home[t.lang]
  const at = (id) => (page === 'home' ? `#${id}` : `${home}#${id}`)
  const absolute = site
    ? `
    <link rel="canonical" href="${site}/${file}">
    <link rel="alternate" hreflang="en" href="${site}/${PAGES[page].en}">
    <link rel="alternate" hreflang="es" href="${site}/${PAGES[page].es}">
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
    <link rel="stylesheet" href="style.css">
  </head>
  <body class="on-${page}">
    <a class="skip" href="#main">${t.skip}</a>
    <header class="top">
      <a class="home" href="${home}">${mark}<span lang="en">${NAME}</span></a>
      <nav aria-label="${t.lang === 'en' ? 'Main' : 'Principal'}">
        <a href="${at('taught')}">${t.menu.taught}</a>
        <a href="${at('town')}">${t.menu.town}</a>
        <a href="${PAGES.sheets[t.lang]}"${page === 'sheets' ? ' aria-current="page"' : ''}>${t.menu.sheets}</a>
        <a href="${at('write')}">${t.menu.write}</a>
        <a class="language" href="${PAGES[page][t.other.lang]}" lang="${t.other.lang}" hreflang="${t.other.lang}">${t.other.label}</a>
      </nav>
    </header>
    <main id="main">
${main}
    </main>
    <footer>
      <p>${t.town}</p>
      <p>${t.credits} <a href="${SOURCE}">${t.source}</a></p>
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
          <h2 id="climb-title">${c.title}</h2>
          <p>${c.text}</p>
        </div>
        <div class="range">
          <svg viewBox="0 0 ${WIDTH} ${HEIGHT}" aria-hidden="true" focusable="false">
            <path class="ground" d="${groundPath(profile)}"/>
            <g class="place"><path d="M${x(0)} ${y(138) - 8}V${y(138) - 40}"/><text x="${x(0)}" y="${y(138) - 50}" text-anchor="middle">${c.from}</text></g>
            <g class="place"><path d="M${x(TOWN_KM)} ${y(town) - 8}V${y(town) - 62}"/><text x="${x(TOWN_KM) + 60}" y="${y(town) - 72}" text-anchor="end">${c.to}</text></g>
            <g class="walker" transform="translate(${x(TOWN_KM).toFixed(1)} ${y(town).toFixed(1)})"><circle r="11"/></g>
          </svg>
        </div>
        <div class="wide climb-read">
          <label for="km">${c.slider}</label>
          <input id="km" type="range" min="0" max="${TOWN_KM}" step="0.1" value="${TOWN_KM}">
          <output for="km" id="read"><span><b data-km>${Math.round(TOWN_KM)}</b> ${c.read.km}</span> <span><b data-m>${number(4014)}</b> ${c.read.m}</span></output>
          <p class="small">${c.note} <a href="${TOWN_MAP}">${c.map}</a></p>
        </div>
      </section>`
}

export function homePage(lang, site) {
  const copy = COPY[lang]
  const t = copy.home
  const sample = mathSheet({ kind: 'add', level: 3, seed: 12 }).slice(0, 8)
  const main = `      <section class="hero">
        <div class="yard">
          ${photo({ name: 'schoolyard', small: 760, width: 1326, height: 1027, alt: t.heroAlt, sizes: '(min-width: 56rem) 62vw, 100vw', eager: true })}
        </div>
        <div class="drawn">
          <div class="panel"><h1 lang="en"><span>Children of</span> <span>the Andes</span></h1></div>
        </div>
      </section>
      <section class="lead"><p class="wide">${t.lead}</p></section>
      <section class="taught" id="taught" aria-labelledby="taught-title">
        <div class="panel say">
          <h2 id="taught-title">${t.taught.title}</h2>
          <p>${t.taught.text}</p>
        </div>
        <ul>
          ${Object.entries(t.taught.items)
            .map(([name, label]) => `<li class="panel">${figure(name)}<span>${label}</span></li>`)
            .join('\n          ')}
        </ul>
      </section>
      <section class="people" aria-labelledby="people-title">
        ${photo({ name: 'volunteers', small: 760, width: 1400, height: 700, alt: t.people.alt, sizes: '(min-width: 56rem) 66vw, 100vw' })}
        <div>
          <h2 id="people-title">${t.people.title}</h2>
          ${t.people.text.map((p) => `<p>${p}</p>`).join('\n          ')}
        </div>
      </section>
      <section class="town" id="town" aria-labelledby="town-title">
        ${photo({ name: 'town', small: 800, width: 1600, height: 1067, alt: t.town.alt, sizes: '100vw' })}
        <div class="town-text">
          <div>
            <h2 id="town-title">${t.town.title}</h2>
            ${t.town.text.map((p) => `<p>${p}</p>`).join('\n            ')}
          </div>
          ${photo({ name: 'weavings', width: 900, height: 516, alt: t.town.weavingsAlt })}
          ${photo({ name: 'alpacas', width: 900, height: 631, alt: t.town.alpacasAlt })}
        </div>
      </section>
${climb({ ...t, lang })}
      <section class="plan" aria-labelledby="plan-title">
        <div class="wide">
          <h2 id="plan-title">${t.plan.title}</h2>
          <p>${t.plan.text}</p>
          <ol>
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
          <div class="scrap" aria-hidden="true">${sample.map(({ a, b }) => `<span>${a} ${SIGN.add} ${b} =</span>`).join('')}</div>
        </div>
      </section>
      <section class="write" id="write" aria-labelledby="write-title">
        <div class="panel">
          <h2 id="write-title">${t.write.title}</h2>
          <p>${t.write.text}</p>
          <a class="button" href="${FACEBOOK}">${t.write.action}</a>
        </div>
        <div class="panel sign">${mark}</div>
      </section>`
  return layout({ page: 'home', t: copy, title: t.title, description: t.description, main, script: 'home.js', site })
}

export function sheetsPage(lang, site) {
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
  return layout({ page: 'sheets', t: copy, title: t.title, description: t.description, main, script: 'maker.js', site })
}

export function missingPage() {
  const part = (t) => `<div lang="${t.lang}"><h2>${t.missing.title}</h2><p>${t.missing.text}</p><a class="button" href="${PAGES.home[t.lang]}">${t.missing.action}</a></div>`
  const html = layout({
    page: 'home',
    t: COPY.en,
    title: `${COPY.en.missing.title}, ${NAME}`,
    description: COPY.en.missing.text,
    main: `      <section class="write missing"><div class="panel"><h1>404</h1>${part(COPY.en)}${part(COPY.es)}</div></section>`,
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
