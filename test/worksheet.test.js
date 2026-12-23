import assert from 'node:assert/strict'
import { test } from 'node:test'
import { COUNT, KINDS, MATH, WORDS, mathSheet, readChoices, wordSheet, writeChoices } from '../src/worksheet.js'

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1)
const check = {
  add: (a, b, x) => x === a + b,
  subtract: (a, b, x) => x === a - b && x > 0,
  multiply: (a, b, x) => x === a * b,
  divide: (a, b, x) => x * b === a && Number.isInteger(x) && b > 0,
}

for (const kind of Object.keys(MATH)) {
  for (const level of [1, 2, 3]) {
    test(`${kind} level ${level}: right answers, no repeats, always full`, () => {
      for (const seed of SEEDS) {
        const rows = mathSheet({ kind, level, seed })
        assert.equal(rows.length, COUNT.math)
        assert.equal(new Set(rows.map((r) => `${r.a},${r.b}`)).size, COUNT.math)
        for (const { a, b, answer } of rows) assert.ok(check[kind](a, b, answer), `${a} ${kind} ${b} = ${answer}`)
      }
    })
  }
}

test('level 2 needs no carrying or borrowing and level 3 always does', () => {
  for (const seed of SEEDS) {
    for (const { a, b } of mathSheet({ kind: 'add', level: 2, seed })) assert.ok((a % 10) + (b % 10) < 10)
    for (const { a, b } of mathSheet({ kind: 'add', level: 3, seed })) assert.ok((a % 10) + (b % 10) > 9)
    for (const { a, b } of mathSheet({ kind: 'subtract', level: 2, seed })) assert.ok(a % 10 >= b % 10)
    for (const { a, b } of mathSheet({ kind: 'subtract', level: 3, seed })) assert.ok(a % 10 < b % 10)
  }
})

test('the same number gives the same sheet and another number a different one', () => {
  const sheet = (seed) => JSON.stringify(mathSheet({ kind: 'add', level: 3, seed }))
  assert.equal(sheet(7), sheet(7))
  assert.notEqual(sheet(7), sheet(8))
})

test('word sheets ask in one language, answer in the other, and the bank holds every answer', () => {
  for (const topic of Object.keys(WORDS)) {
    assert.equal(new Set(WORDS[topic].map(([en]) => en)).size, WORDS[topic].length)
    for (const [answerIn, ask, answer] of [['en', 1, 0], ['es', 0, 1]]) {
      const { rows, bank } = wordSheet({ topic, answerIn, seed: 3 })
      assert.equal(rows.length, COUNT.words)
      assert.deepEqual([...bank].sort(), rows.map((r) => r.answer).sort())
      for (const row of rows) {
        assert.ok(WORDS[topic].some((pair) => pair[ask] === row.ask && pair[answer] === row.answer))
      }
    }
  }
})

test('any address makes a valid sheet, and choices survive the round trip', () => {
  const odd = readChoices(new URLSearchParams('kind=drop&level=9&n=-4&topic=x&in=fr'))
  assert.deepEqual(odd, { kind: 'add', level: 1, topic: 'school', answerIn: 'es', answers: false, seed: 1 })
  for (const kind of KINDS) {
    const c = { kind, level: 3, topic: 'food', answerIn: 'en', answers: true, seed: 42 }
    const back = readChoices(writeChoices(c))
    assert.equal(back.kind, kind)
    assert.equal(back.seed, 42)
    assert.equal(back.answers, true)
    if (kind === 'words') assert.deepEqual([back.topic, back.answerIn], ['food', 'en'])
    else assert.equal(back.level, 3)
  }
})
