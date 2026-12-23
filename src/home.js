import './films.js'
import './motion.js'
import './wall.js'
import { TOWN_KM, heightAt, scales } from './climb.js'

const slider = document.querySelector('#km')
const section = document.querySelector('.climb')
const walker = section.querySelector('.at')
const walked = section.querySelector('#walked rect')
const legs = section.querySelectorAll('.step')
const [kmText, mText] = section.querySelectorAll('[data-km], [data-m]')
const format = new Intl.NumberFormat(document.documentElement.lang === 'es' ? 'es-PE' : 'en-US', { useGrouping: document.documentElement.lang !== 'es' })
const townText = mText.textContent

const response = await fetch('profile.json')
if (response.ok) start(await response.json())

function start(profile) {
  const { x, y } = scales(profile)

  function show(km) {
    const m = heightAt(profile, km)
    walker.setAttribute('transform', `translate(${x(km).toFixed(1)} ${y(m).toFixed(1)})`)
    walked.setAttribute('width', x(km).toFixed(1))
    // A stride every two kilometers, standing still in the town.
    const swing = km >= TOWN_KM ? 9 : 32 * Math.sin((km * Math.PI) / 2)
    legs.forEach((leg, i) => leg.setAttribute('transform', `rotate(${(i ? -swing : swing).toFixed(1)} 0 -20)`))
    section.style.setProperty('--at', String(km / TOWN_KM))
    kmText.textContent = format.format(Math.round(km))
    // The town's own published height, not the nearest measured point.
    mText.textContent = km >= TOWN_KM ? townText : format.format(Math.round(m / 10) * 10)
    slider.setAttribute('aria-valuetext', `${kmText.parentNode.textContent}, ${mText.parentNode.textContent}`)
  }

  let frame = 0
  slider.addEventListener('input', () => {
    cancelAnimationFrame(frame)
    show(Number(slider.value))
  })
  show(Number(slider.value))

  // On the long wall, scrolling is what walks the way up.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('live')) return
  // Walk the way up once, the first time it is in view.
  const seen = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      seen.disconnect()
      const began = performance.now()
      const step = (now) => {
        const part = Math.min((now - began) / 4500, 1)
        const km = TOWN_KM * (part < 0.5 ? 2 * part * part : 1 - 2 * (1 - part) ** 2)
        slider.value = String(km)
        show(part === 1 ? TOWN_KM : km)
        if (part < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    },
    { threshold: 0.6 },
  )
  seen.observe(section.querySelector('.range'))
}
