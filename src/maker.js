import { SIGN, mathSheet, readChoices, wordSheet, writeChoices } from './worksheet.js'

const words = JSON.parse(document.querySelector('#words').textContent)
const form = document.querySelector('#maker')
const desk = document.querySelector('#desk')
const notice = document.querySelector('#notice')
const field = (id) => form.querySelector(`#${id}`)
let choices = readChoices(new URLSearchParams(location.search), words.lang)

function make(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

function paper(isAnswers) {
  const { kind, level, topic, answerIn, seed } = choices
  const p = words.paper
  const page = make('article', 'paper')
  const top = make('header')
  if (isAnswers) {
    top.append(make('h2', '', p.answers))
  } else {
    top.append(make('p', 'blank', p.name), make('p', 'blank date', p.date))
    page.append(top)
  }
  if (isAnswers) page.append(top)
  const about = kind === 'words' ? words.topics[topic] : words.levels[kind][level - 1]

  if (kind === 'words') {
    const { rows, bank } = wordSheet({ topic, answerIn, seed })
    const askIn = answerIn === 'en' ? 'es' : 'en'
    if (!isAnswers) page.append(make('h2', '', p.words[answerIn]))
    const list = make('ol', 'word-rows')
    for (const row of rows) {
      const item = make('li')
      const ask = make('span', '', row.ask)
      ask.lang = askIn
      const answer = make('span', isAnswers ? 'answer' : 'rule', isAnswers ? row.answer : '')
      answer.lang = answerIn
      item.append(ask, answer)
      list.append(item)
    }
    page.append(list)
    if (!isAnswers) {
      const box = make('div', 'bank')
      const line = make('p', '', bank.map((word) => word.replaceAll(' ', '\u00a0')).join(', '))
      line.lang = answerIn
      box.append(make('h3', '', p.bank), line)
      page.append(box)
    }
  } else {
    if (!isAnswers) page.append(make('h2', '', p.math[kind]))
    const list = make('ol', kind === 'divide' ? 'sums across' : 'sums')
    for (const { a, b, answer } of mathSheet({ kind, level, seed })) {
      const item = make('li')
      const sum = make('div', 'sum')
      if (kind === 'divide') {
        sum.append(make('span', '', `${a} ${SIGN.divide} ${b} =`))
      } else {
        sum.append(make('span', '', String(a)), make('span', 'last', `${SIGN[kind]} ${b}`))
      }
      sum.append(make('span', 'result', isAnswers ? String(answer) : ''))
      item.append(sum)
      list.append(item)
    }
    page.append(list)
  }
  const foot = make('footer')
  foot.append(make('span', '', `${words.kinds[kind]}: ${about}`), make('span', '', `${p.sheet} ${seed}`))
  page.append(foot)
  return page
}

function draw() {
  const isWords = choices.kind === 'words'
  for (const node of form.querySelectorAll('[data-for]')) node.hidden = (node.dataset.for === 'words') !== isWords
  if (!isWords) {
    field('level').replaceChildren(...words.levels[choices.kind].map((label, i) => new Option(label, String(i + 1))))
  }
  field('kind').value = choices.kind
  field('level').value = String(choices.level)
  field('topic').value = choices.topic
  field('in').value = choices.answerIn
  field('answers').checked = choices.answers
  if (document.activeElement !== field('n')) field('n').value = String(choices.seed)
  desk.replaceChildren(paper(false), ...(choices.answers ? [paper(true)] : []))
}

function change(next) {
  choices = next
  notice.textContent = ''
  draw()
  try {
    history.replaceState(null, '', `?${writeChoices(choices)}`)
  } catch {
    // Some embedded views refuse this. The sheet still works; only the address stays put.
  }
}

form.addEventListener('input', () => {
  const next = readChoices(new URLSearchParams(new FormData(form)), words.lang)
  change({ ...next, seed: field('n').validity.valid && field('n').value ? next.seed : choices.seed })
})
field('n').addEventListener('blur', () => {
  field('n').value = String(choices.seed)
})
field('another').addEventListener('click', () => {
  let seed = choices.seed
  while (seed === choices.seed) seed = 1 + Math.floor(Math.random() * 9999)
  change({ ...choices, seed })
})
form.addEventListener('submit', (event) => {
  event.preventDefault()
  let opened = false
  addEventListener('beforeprint', () => (opened = true), { once: true })
  window.print()
  if (!opened) notice.textContent = words.printFailed
})

draw()
