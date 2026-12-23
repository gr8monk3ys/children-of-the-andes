/** Writes the finished site to dist/. SITE_URL=https://… adds the tags that need a full address. */
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { PAGES } from './src/content.js'
import { blurs, homePage, icon, logo, missingPage, sheetsPage } from './src/pages.js'

const site = (process.env.SITE_URL ?? '').replace(/\/$/, '')
const out = (name) => new URL(`./dist/${name}`, import.meta.url)

rmSync(out(''), { recursive: true, force: true })
mkdirSync(out(''), { recursive: true })
cpSync(new URL('./public', import.meta.url), out(''), { recursive: true })
writeFileSync(out('style.css'), `${readFileSync(new URL('./src/style.css', import.meta.url), 'utf8')}\n${blurs()}\n`)
for (const file of ['start.js', 'home.js', 'motion.js', 'wall.js', 'player.js', 'climb.js', 'maker.js', 'worksheet.js', 'profile.json']) {
  cpSync(new URL(`./src/${file}`, import.meta.url), out(file))
}
for (const lang of ['en', 'es']) {
  writeFileSync(out(PAGES.home[lang]), homePage(lang, site))
  writeFileSync(out(PAGES.sheets[lang]), sheetsPage(lang, site))
}
writeFileSync(out('404.html'), missingPage())
writeFileSync(out('icon.svg'), icon())
writeFileSync(out('logo.svg'), logo())
console.log('dist/ is ready')
