/* Runs before the first paint. Turns the page into the long wall when the reader's device and wishes allow
   it, and turns it back into ordinary sections if the script that moves the wall never arrives. */
{
  const root = document.documentElement
  const suits = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 34rem)')
  const set = () => {
    root.classList.toggle('live', suits.matches && CSS.supports('overflow', 'clip'))
    dispatchEvent(new Event('resize'))
  }
  set()
  suits.addEventListener('change', set)
  addEventListener('DOMContentLoaded', () => {
    if (root.dataset.wall) return
    suits.removeEventListener('change', set)
    root.classList.remove('live')
  })
}
