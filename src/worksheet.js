/**
 * Makes worksheets. Pure functions with no page access, so the browser and the
 * tests run the same code. The same choices and number always give the same sheet.
 */

export const COUNT = { math: 20, words: 10 }

/** Small seeded generator (mulberry32): the sheet's number is the seed. */
export function random(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const between = (next, low, high) => low + Math.floor(next() * (high - low + 1))

const carries = (a, b) => (a % 10) + (b % 10) > 9
const borrows = (a, b) => a % 10 < b % 10

/** Each kind of math has three levels, easiest first. */
export const MATH = {
  add: [
    (n) => [between(n, 1, 9), between(n, 1, 9)],
    (n) => pick(n, () => [between(n, 11, 88), between(n, 11, 88)], ([a, b]) => !carries(a, b) && a + b < 100),
    (n) => pick(n, () => [between(n, 15, 89), between(n, 15, 89)], ([a, b]) => carries(a, b)),
  ],
  subtract: [
    (n) => pick(n, () => [between(n, 2, 18), between(n, 1, 9)], ([a, b]) => a > b && a - b < 10),
    (n) => pick(n, () => [between(n, 21, 99), between(n, 11, 88)], ([a, b]) => a > b && !borrows(a, b)),
    (n) => pick(n, () => [between(n, 31, 98), between(n, 12, 89)], ([a, b]) => a > b && borrows(a, b)),
  ],
  multiply: [
    (n) => [between(n, 1, 5), between(n, 1, 10)],
    (n) => [between(n, 2, 10), between(n, 2, 10)],
    (n) => [between(n, 12, 99), between(n, 2, 9)],
  ],
  divide: [
    (n) => whole(between(n, 1, 5), between(n, 1, 10)),
    (n) => whole(between(n, 2, 10), between(n, 2, 10)),
    (n) => whole(between(n, 2, 9), between(n, 12, 49)),
  ],
}

const SOLVE = {
  add: (a, b) => a + b,
  subtract: (a, b) => a - b,
  multiply: (a, b) => a * b,
  divide: (a, b) => a / b,
}
export const SIGN = { add: '+', subtract: '−', multiply: '×', divide: '÷' }

/** A division that comes out even. */
const whole = (divisor, answer) => [divisor * answer, divisor]

function pick(next, make, fits) {
  for (;;) {
    const pair = make(next)
    if (fits(pair)) return pair
  }
}

export function mathSheet({ kind, level, seed }) {
  const make = MATH[kind][level - 1]
  const next = random(seed)
  const seen = new Set()
  const rows = []
  while (rows.length < COUNT.math) {
    const [a, b] = make(next)
    if (seen.has(`${a},${b}`)) continue
    seen.add(`${a},${b}`)
    rows.push({ a, b, answer: SOLVE[kind](a, b) })
  }
  return rows
}

/** English first, Spanish second. Spanish nouns carry their article. */
export const WORDS = {
  school: [
    ['book', 'el libro'], ['pencil', 'el lápiz'], ['notebook', 'el cuaderno'], ['teacher', 'la maestra'],
    ['table', 'la mesa'], ['chair', 'la silla'], ['window', 'la ventana'], ['door', 'la puerta'],
    ['school', 'la escuela'], ['student', 'el alumno'], ['question', 'la pregunta'], ['paper', 'el papel'],
  ],
  town: [
    ['mountain', 'la montaña'], ['river', 'el río'], ['house', 'la casa'], ['street', 'la calle'],
    ['market', 'el mercado'], ['sheep', 'la oveja'], ['wool', 'la lana'], ['blanket', 'la manta'],
    ['rain', 'la lluvia'], ['sun', 'el sol'], ['dog', 'el perro'], ['roof', 'el techo'],
  ],
  food: [
    ['potato', 'la papa'], ['corn', 'el maíz'], ['cheese', 'el queso'], ['bread', 'el pan'],
    ['milk', 'la leche'], ['egg', 'el huevo'], ['water', 'el agua'], ['soup', 'la sopa'],
    ['apple', 'la manzana'], ['rice', 'el arroz'], ['bean', 'el frijol'], ['salt', 'la sal'],
  ],
  body: [
    ['head', 'la cabeza'], ['hand', 'la mano'], ['foot', 'el pie'], ['eye', 'el ojo'],
    ['mouth', 'la boca'], ['tooth', 'el diente'], ['heart', 'el corazón'], ['arm', 'el brazo'],
    ['ear', 'la oreja'], ['stomach', 'el estómago'], ['back', 'la espalda'], ['knee', 'la rodilla'],
  ],
  family: [
    ['mother', 'la madre'], ['father', 'el padre'], ['sister', 'la hermana'], ['brother', 'el hermano'],
    ['grandmother', 'la abuela'], ['grandfather', 'el abuelo'], ['daughter', 'la hija'], ['son', 'el hijo'],
    ['aunt', 'la tía'], ['uncle', 'el tío'], ['friend', 'la amiga'], ['baby', 'el bebé'],
  ],
}

/** `answerIn` is the language the student writes. */
export function wordSheet({ topic, answerIn, seed }) {
  const next = random(seed)
  const pairs = shuffle(WORDS[topic], next).slice(0, COUNT.words)
  const rows = pairs.map(([en, es]) => (answerIn === 'en' ? { ask: es, answer: en } : { ask: en, answer: es }))
  return { rows, bank: shuffle(rows.map((row) => row.answer), next) }
}

function shuffle(list, next) {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = between(next, 0, i)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export const KINDS = [...Object.keys(MATH), 'words']

/** Turns whatever the address bar holds into choices that always make a sheet. */
export function readChoices(params, lang = 'en') {
  const one = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback)
  const seed = Number.parseInt(params.get('n') ?? '', 10)
  return {
    kind: one(params.get('kind'), KINDS, 'add'),
    level: Number(one(params.get('level'), ['1', '2', '3'], '1')),
    topic: one(params.get('topic'), Object.keys(WORDS), 'school'),
    answerIn: one(params.get('in'), ['en', 'es'], lang === 'en' ? 'es' : 'en'),
    answers: params.get('answers') === '1',
    seed: seed >= 1 && seed <= 9999 ? seed : 1,
  }
}

export function writeChoices(c) {
  const params = new URLSearchParams({ kind: c.kind })
  if (c.kind === 'words') {
    params.set('topic', c.topic)
    params.set('in', c.answerIn)
  } else {
    params.set('level', String(c.level))
  }
  if (c.answers) params.set('answers', '1')
  params.set('n', String(c.seed))
  return params
}
