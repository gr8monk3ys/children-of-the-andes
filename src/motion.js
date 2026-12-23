/**
 * Two jobs: fetch the photos before anyone scrolls to them, and let each picture arrive in its own way.
 *
 * Nothing is hidden until this file runs, and only pictures ever are: the words are always there.
 * How each `data-in` moves is in style.css, and none of it applies when the reader asked for less motion.
 */

// Once the page itself is in, bring the rest of the photos so none is still loading on arrival.
const early = () => {
  if (navigator.connection?.saveData) return
  for (const img of document.querySelectorAll('img[loading=lazy]')) img.loading = 'eager'
}
if (document.readyState === 'complete') early()
else addEventListener('load', early, { once: true })

const seen = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) if (isIntersecting) arrive(target)
  },
  { threshold: 0.2, rootMargin: '0px 0px -6% 0px' },
)

async function arrive(target) {
  seen.unobserve(target)
  // A photo waits for its file, over its blurred stand-in. If the file fails, its text shows.
  await target.querySelector('img')?.decode().catch(() => {})
  target.classList.add('in')
}

const ready = (target) => [...target.querySelectorAll('img')].every((img) => img.complete)
for (const target of document.querySelectorAll('[data-in]')) {
  const { top, bottom } = target.getBoundingClientRect()
  // Already on screen or behind the reader: leave it as it is.
  if (top < innerHeight && (bottom < 0 || ready(target))) target.classList.add('in', 'still')
  else seen.observe(target)
}
document.documentElement.classList.add('moving')

// Point at a figure, or touch it, and it moves again.
for (const panel of document.querySelectorAll('[data-in=figure]')) {
  panel.addEventListener('pointerenter', () => panel.classList.add('again'))
  panel.addEventListener('animationend', ({ animationName }) => {
    if (animationName.endsWith('-again')) panel.classList.remove('again')
  })
}
