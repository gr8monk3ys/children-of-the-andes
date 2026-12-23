/**
 * The two addresses that are not known until the site has a home. Both come from the build's environment, so a
 * new address is one changed setting and no changed file. docs/go-live.md has the steps.
 *
 *   SITE_URL      this site's own address. Until it is set, search engines are told to stay out.
 *   TEACHER_URL   Sarahy's site for teachers. Until it is set, there is no link to it.
 */
import { PAGES } from './content.js'

/** An https address with nothing after the host: the site always sits at the root of its own (sub)domain. */
export function address(name, value = '') {
  const text = value.trim()
  if (!text) return ''
  const url = URL.canParse(text) ? new URL(text) : null
  if (url?.protocol !== 'https:' || url.href !== `${url.origin}/`) {
    throw new Error(`${name} must look like https://name.example.com, with no path. It is "${text}".`)
  }
  return url.origin
}

/** The first page answers at the bare address, so that is the one search engines should keep. */
export const full = (site, file) => `${site}/${file === 'index.html' ? '' : file}`

export const languages = (site, page) =>
  [['en', 'en'], ['es', 'es'], ['x-default', 'en']].map(([code, lang]) => [code, full(site, PAGES[page][lang])])

export const robots = (site) =>
  site ? `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n'

export function sitemap(site) {
  const entries = Object.keys(PAGES).flatMap((page) => {
    const others = languages(site, page).map(([code, href]) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${href}"/>`)
    return Object.values(PAGES[page]).map((file) => `  <url>\n    <loc>${full(site, file)}</loc>\n${others.join('\n')}\n  </url>`)
  })
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`
}
