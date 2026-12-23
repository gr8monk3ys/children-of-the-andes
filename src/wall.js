/**
 * The long wall. Scrolling moves a camera along it, and the painted footballer runs in front.
 *
 * The page scrolls as it always does; this only reads how far. Everything is laid out by style.css, measured
 * once here, and then moved with transforms. `cam` is the left edge of the view and `at` is where he is, both
 * in pixels along the wall.
 */
import { TOWN_KM } from './climb.js'
import { KICK, STAND, mix, run, shapes } from './player.js'

const root = document.documentElement
const wall = document.querySelector('.wall')
const get = (selector) => wall.querySelector(selector)
const stage = get('.stage')
const track = get('.track')
const photo = get('.yard img')
const climb = get('.climb')
const range = climb.querySelector('.range')
const drawing = range.querySelector('svg')
const read = climb.querySelector('output')
const note = climb.querySelector('.note')
const slider = climb.querySelector('input')
const scene = get('.scene')
const depth = get('.depth')
const iris = get('.iris')
const player = get('.player')
const [backArm, backLeg, frontLeg, frontArm] = player.querySelectorAll('.limb')
const torso = player.querySelector('.torso')
const head = player.querySelector('.head')
const ball = get('.kickball')
const condor = get('.condor')
const titles = [...wall.querySelectorAll('[data-floor]')]

const clamp = (n, low = 0, high = 1) => Math.min(Math.max(n, low), high)
const ease = (n) => n * n * (3 - 2 * n)
const between = (a, b, part) => a + (b - a) * part

// The ground, read from the drawing itself: 1200 units wide, a height for each point.
const ground = drawing.querySelector('.ground').getAttribute('d').match(/[\d.]+ [\d.]+/g).slice(1, -1).map((pair) => pair.split(' ').map(Number))
const { lima, town } = Object.fromEntries(Object.entries(drawing.dataset).map(([key, value]) => [key, Number(value)]))
function groundAt(unit) {
  const i = clamp(ground.findIndex(([x]) => x >= unit), 1, ground.length - 1)
  const [x0, y0] = ground[i - 1]
  const [x1, y1] = ground[i]
  return between(y0, y1, clamp((unit - x0) / (x1 - x0)))
}

/** How many pixels the camera moves for each pixel scrolled. */
const PACE = 1.6
let m = {}
let shown = 0
let last = 0
let speed = 0
let facing = 1
let frame = 0
let stale = true

function measure() {
  const s = stage.clientHeight
  const width = stage.clientWidth
  const scale = range.offsetWidth / 1200
  const size = photo.offsetHeight / 1027
  m = {
    s,
    width,
    scale,
    size,
    narrow: width < 896,
    unit: (s * (width < 896 ? 0.21 : 0.27)) / 100,
    feet: photo.offsetHeight * 0.9,
    tall: get('.taught').offsetLeft,
    climb: climb.offsetLeft,
    end: climb.offsetLeft + range.offsetWidth - width,
    left: width * (width < 896 ? 0.26 : 0.24),
    right: width - (1200 - town) * scale,
    lift: s * parseFloat(getComputedStyle(stage).getPropertyValue('--cam')),
    offsets: titles.map((title) => title.parentElement.closest('section').offsetLeft + title.offsetLeft),
    title: climb.querySelector('h2').offsetWidth + s * 0.42,
  }
  m.pan = m.end / PACE
  m.open = s * 0.95
  wall.style.height = `${s + m.pan + m.open + s * 0.12}px`
  m.top = wall.offsetTop - stage.offsetTop
  range.style.top = `${m.feet - 376 * scale}px`
  drawing.style.setProperty('--scale', String(scale))
  const townY = m.feet - 376 * scale + groundAt(town) * scale
  note.style.left = `${range.offsetWidth - width + Math.max(20, m.right - 560)}px`
  note.style.top = `${townY + s * 0.115}px`
  player.style.width = `${160 * m.unit}px`
  ball.style.width = `${24 * m.unit}px`
}

/** The height of the ground under a point on the wall, in the wall's own pixels. */
const under = (x) => (x < m.climb ? m.feet : m.feet - (376 - groundAt((x - m.climb) / m.scale)) * m.scale)

function draw(scrolled) {
  const along = clamp(scrolled / m.pan)
  const cam = along * m.end
  const arriving = ease(clamp((along - 0.8) / 0.2))
  const screenX = between(m.left, m.right, arriving)
  const at = cam + screenX

  // The camera looks a little higher at the tall wall, then climbs with him.
  const lift = m.lift * ease(clamp((cam - m.tall * 0.35) / (m.tall * 0.6)))
  const onHill = ease(clamp((at - m.climb) / (m.width * 0.7)))
  let level = 0
  for (const step of [-2, -1, 0, 1, 2]) level += under(at + step * m.width * 0.09) / 5
  const camY = between(lift, m.s * 0.73 - level, onHill)
  track.style.transform = `translate3d(${-cam}px, ${camY}px, 0)`

  // Out of his circle, onto the ground.
  const jump = clamp(scrolled / (m.s * 0.42))
  const landed = ease(jump)
  const slope = (under(at + 30) - under(at - 30)) / 60
  const pace = along < 1 ? clamp(Math.abs(speed) / 5) : 0
  const turn = ((at - m.left) / (m.unit * 150)) * Math.PI * 2
  const moving = mix(STAND, run(turn, clamp(-slope, 0, 1)), pace)
  // Once, soon after the page opens, he swings his leg: he is not just paint.
  const swing = Math.sin(clamp((performance.now() - 1500) / 900) * Math.PI)
  const pose = mix({ ...KICK, legB: KICK.legB - 46 * swing, kneeB: 50 * swing, armB: KICK.armB + 30 * swing }, moving, landed)
  const body = shapes(pose)
  const small = (1.5 * m.size) / m.unit
  const grow = between(small, 1, landed)
  const hop = Math.abs(Math.sin(turn)) * 5 * pace * m.unit
  const wallX = 566 * m.size - cam
  const wallY = 533 * m.size + camY
  const x = between(wallX, screenX, landed)
  const y = between(wallY, under(at) + camY - body.foot * m.unit - hop, landed) - Math.sin(jump * Math.PI) * m.s * 0.14
  const flip = between(1, facing, landed)
  player.style.transform = `translate3d(${x - 80 * m.unit}px, ${y - 90 * m.unit}px, 0) scale(${grow * flip}, ${grow})`
  torso.setAttribute('d', body.torso)
  head.setAttribute('cx', body.head[0].toFixed(1))
  head.setAttribute('cy', body.head[1].toFixed(1))
  ;[backArm, frontArm, backLeg, frontLeg].forEach((limb, i) => limb.setAttribute('d', body.limbs[i]))

  // The ball goes first, in small bounces.
  const lead = m.unit * (42 + 12 * Math.sin(turn / 2)) * facing
  const ballAt = at + lead
  const radius = 12 * m.unit
  const bounce = Math.abs(Math.sin(turn / 2)) * 16 * m.unit * pace
  const ballX = between(581 * m.size - cam, screenX + lead, landed)
  const ballY = between(591 * m.size + camY, under(ballAt) + camY - radius - bounce, ease(clamp(jump * 1.6))) 
  const ballSize = between((17 * m.size) / (9.5 * m.unit), 1, landed)
  ball.style.transform = `translate3d(${ballX - radius}px, ${ballY - radius}px, 0) scale(${ballSize}) rotate(${(ballAt / radius).toFixed(2)}rad)`

  // Titles on the ground are nearer than the wall, so they pass a little faster.
  titles.forEach((title, i) => {
    title.style.translate = `${((m.offsets[i] - cam) * 0.14).toFixed(1)}px`
  })

  // The numbers follow the title into the sky, then stay with him up the hill.
  const margin = m.narrow ? 20 : m.width * 0.05
  read.style.transform = `translate3d(${Math.max(cam + margin - m.climb, m.title)}px, ${-camY}px, 0)`
  const km = clamp(((at - m.climb) / m.scale - lima) / (town - lima)) * TOWN_KM
  if (Math.abs(km - Number(slider.value)) >= 0.1 || (along === 1 && Number(slider.value) !== TOWN_KM)) {
    slider.value = String(km)
    slider.dispatchEvent(new Event('input'))
  }

  // One condor, crossing the other way while he climbs.
  const flight = clamp((at - m.climb) / (m.end - m.climb))
  condor.style.transform = `translate3d(${between(m.width * 1.1, -m.width * 0.25, ease(clamp((flight - 0.25) / 0.6)))}px, ${m.s * ((m.narrow ? 0.43 : 0.2) + 0.05 * Math.sin(flight * 9))}px, 0) scaleY(${0.72 + 0.28 * Math.sin(flight * 46)})`

  // The town opens in a circle around him.
  const open = clamp((scrolled - m.pan) / m.open)
  const hipY = y
  const corner = Math.hypot(Math.max(m.right, m.width - m.right), Math.max(hipY, m.s - hipY)) + 40
  const radiusNow = open === 0 ? 0 : between(m.unit * 40, corner * 1.12, open ** 2.2) * clamp(open * 9)
  scene.style.clipPath = `circle(${radiusNow.toFixed(1)}px at ${m.right.toFixed(1)}px ${hipY.toFixed(1)}px)`
  depth.style.scale = String(between(1.22, 1, ease(open)))
  iris.style.transform = `translate3d(${m.right - 50}px, ${hipY - 50}px, 0) scale(${(radiusNow / 46).toFixed(3)})`
  player.style.opacity = ball.style.opacity = String(1 - ease(clamp((open - 0.72) / 0.2)))
}

function tick(now) {
  frame = 0
  if (!root.classList.contains('live')) return
  if (stale) {
    measure()
    stale = false
    last = now - 16
  }
  const goal = clamp(scrollY - m.top, 0, m.pan + m.open)
  // Far jumps (a menu link, the End key) are not run through one by one.
  if (Math.abs(goal - shown) > m.s * 3) shown = goal
  const passed = clamp((now - last) / 16.7, 0.2, 4)
  last = now
  const before = shown
  shown += (goal - shown) * (1 - 0.8 ** passed)
  if (Math.abs(goal - shown) < 0.3) shown = goal
  const step = (shown - before) / passed
  speed += (step - speed) * (1 - 0.85 ** passed)
  if (Math.abs(step) > 0.4) facing += (Math.sign(step) - facing) * (1 - 0.8 ** passed)
  else facing = Math.sign(facing) * Math.max(Math.abs(facing), Math.min(1, Math.abs(facing) + 0.1 * passed))
  if (Math.abs(facing) < 0.08) facing = 0.08 * Math.sign(step || facing)
  draw(shown)
  if (now < 2500 || shown !== goal || Math.abs(speed) > 0.02 || Math.abs(Math.abs(facing) - 1) > 0.02) frame = requestAnimationFrame(tick)
  else speed = 0
}

const wake = () => {
  frame ||= requestAnimationFrame(tick)
}
const again = () => {
  stale = true
  if (!root.classList.contains('live')) {
    // Back to ordinary sections: take off everything this file put on.
    for (const element of [wall, track, range, note, read, player, ball, scene, depth, iris, condor, ...titles]) element.removeAttribute('style')
  }
  wake()
}
addEventListener('scroll', wake, { passive: true })
addEventListener('resize', again)
document.fonts.ready.then(again)

/** Where to scroll so that a part of the wall is in view. */
function placeOf(id) {
  const target = root.classList.contains('live') && id && document.getElementById(id)
  if (!target || !track.contains(target)) return null
  if (stale) measure()
  return m.top + Math.min(target.offsetLeft / PACE, m.pan) + 1
}
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href*="#"]')
  if (!link || link.pathname !== location.pathname || event.metaKey || event.ctrlKey || event.shiftKey) return
  const top = placeOf(link.hash.slice(1))
  if (top === null) return
  event.preventDefault()
  history.pushState(null, '', link.hash)
  scrollTo({ top })
})
const toHash = () => {
  const top = placeOf(location.hash.slice(1))
  if (top !== null) scrollTo({ top, behavior: 'instant' })
}
addEventListener('load', toHash)
addEventListener('popstate', toHash)
// Someone moving by keyboard gets the camera sent to the link they are on.
note.addEventListener('focusin', () => {
  if (root.classList.contains('live') && Math.abs(scrollY - m.top - m.pan) > 60) scrollTo({ top: m.top + m.pan, behavior: 'instant' })
})

root.dataset.wall = 'ready'
wake()
