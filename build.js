/** Writes the finished site to dist/. SITE_URL and TEACHER_URL are explained in src/addresses.js. */
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { address, robots, sitemap } from './src/addresses.js'
import { PAGES } from './src/content.js'
import { blurs, homePage, icon, logo, missingPage, sheetsPage } from './src/pages.js'

const at = { site: address('SITE_URL', process.env.SITE_URL), teacher: address('TEACHER_URL', process.env.TEACHER_URL) }
const out = (name) => new URL(`./dist/${name}`, import.meta.url)

rmSync(out(''), { recursive: true, force: true })
mkdirSync(out(''), { recursive: true })
cpSync(new URL('./public', import.meta.url), out(''), { recursive: true })
writeFileSync(out('style.css'), `${readFileSync(new URL('./src/style.css', import.meta.url), 'utf8')}\n${blurs()}\n`)
for (const file of ['start.js', 'home.js', 'films.js', 'motion.js', 'wall.js', 'player.js', 'climb.js', 'maker.js', 'worksheet.js', 'profile.json']) {
  cpSync(new URL(`./src/${file}`, import.meta.url), out(file))
}
for (const lang of ['en', 'es']) {
  writeFileSync(out(PAGES.home[lang]), homePage(lang, at))
  writeFileSync(out(PAGES.sheets[lang]), sheetsPage(lang, at))
}
writeFileSync(out('robots.txt'), robots(at.site))
if (at.site) writeFileSync(out('sitemap.xml'), sitemap(at.site))
writeFileSync(out('404.html'), missingPage())
writeFileSync(out('icon.svg'), icon())
writeFileSync(out('logo.svg'), logo())
console.log('dist/ is ready')
