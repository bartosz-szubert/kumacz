import { describe, expect, it } from 'vitest'
import type { WordProgress } from './learningData.ts'
import {
  addLocalDays, applyCheckedAnswer, introduceWord, isDue, isMastered, localDateOf, REVIEW_INTERVAL_DAYS, seedBypassedWords,
} from './leitner.ts'

function word(patch: Partial<WordProgress> = {}): WordProgress {
  return { wordId: 'english.animal.cat', box: 1, dueOn: '2026-12-10', introduced: true, unconfirmed: false,
    lastPromotedOn: null, hasCorrectAnswer: false, hasCorrectListenAndTap: false, ...patch }
}

describe('local calendar dates (D-67)', () => {
  it('adds calendar days across month, year, leap-day and DST boundaries', () => {
    expect(addLocalDays('2026-01-31', 1)).toBe('2026-02-01')
    expect(addLocalDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addLocalDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(addLocalDays('2027-02-28', 1)).toBe('2027-03-01')
    expect(addLocalDays('2026-03-28', 1)).toBe('2026-03-29')
    expect(addLocalDays('2026-10-24', 7)).toBe('2026-10-31')
  })

  it('reads the device-local calendar date of a moment', () => {
    expect(localDateOf(new Date(2026, 2, 29, 23, 59).getTime())).toBe('2026-03-29')
    expect(localDateOf(new Date(2026, 9, 25, 0, 1).getTime())).toBe('2026-10-25')
  })

  it('rejects malformed or impossible dates', () => {
    expect(() => addLocalDays('2026-02-30', 1)).toThrow()
    expect(() => addLocalDays('2026-2-3', 1)).toThrow()
    expect(() => addLocalDays('2026-02-03', -1)).toThrow()
    expect(() => addLocalDays('2026-02-03', 1.5)).toThrow()
  })
})

describe('introduction (F-12, D-52)', () => {
  it('puts a new word in box 1, due from the next calendar date', () => {
    expect(introduceWord('english.animal.cat', '2026-12-31')).toEqual(word({ dueOn: '2027-01-01' }))
  })

  it('uses the approved intervals 1, 2, 4, 7 and 14 days (F-13, D-29)', () => {
    expect(REVIEW_INTERVAL_DAYS).toEqual({ 1: 1, 2: 2, 3: 4, 4: 7, 5: 14 })
  })
})

describe('due reviews', () => {
  it('is due from the start of its date and stays due while overdue', () => {
    const w = word({ dueOn: '2026-12-10' })
    expect(isDue(w, '2026-12-09')).toBe(false)
    expect(isDue(w, '2026-12-10')).toBe(true)
    expect(isDue(w, '2026-12-20')).toBe(true)
  })

  it('promotes one box on a correct due review and schedules from the new box', () => {
    const result = applyCheckedAnswer(word({ box: 2, dueOn: '2026-12-08' }), true, '2026-12-10')
    expect(result.change).toBe('promoted')
    expect(result.word).toMatchObject({ box: 3, dueOn: '2026-12-14', lastPromotedOn: '2026-12-10' })
  })

  it('keeps box 5 as the top box', () => {
    const result = applyCheckedAnswer(word({ box: 5 }), true, '2026-12-10')
    expect(result.change).toBe('promoted')
    expect(result.word).toMatchObject({ box: 5, dueOn: '2026-12-24' })
  })

  it('allows at most one promotion per word per day (D-32)', () => {
    const result = applyCheckedAnswer(word({ box: 2, lastPromotedOn: '2026-12-10' }), true, '2026-12-10')
    expect(result.change).toBe('none')
    expect(result.word).toEqual(word({ box: 2, lastPromotedOn: '2026-12-10' }))
  })

  it('moves two boxes down on a wrong due review, not below box 1 (D-51)', () => {
    expect(applyCheckedAnswer(word({ box: 5 }), false, '2026-12-10').word).toMatchObject({ box: 3, dueOn: '2026-12-14' })
    expect(applyCheckedAnswer(word({ box: 2 }), false, '2026-12-10').word).toMatchObject({ box: 1, dueOn: '2026-12-11' })
    const lowest = applyCheckedAnswer(word({ box: 1 }), false, '2026-12-10')
    expect(lowest.change).toBe('demoted')
    expect(lowest.word).toMatchObject({ box: 1, dueOn: '2026-12-11' })
  })

  it('confirms a word below the starting level on its first correct due review (F-38)', () => {
    const result = applyCheckedAnswer(word({ box: 4, introduced: false, unconfirmed: true }), true, '2026-12-10')
    expect(result.word).toMatchObject({ box: 5, unconfirmed: false })
    const wrong = applyCheckedAnswer(word({ box: 4, introduced: false, unconfirmed: true }), false, '2026-12-10')
    expect(wrong.word).toMatchObject({ box: 2, unconfirmed: true })
  })
})

describe('answers outside a due review (D-45, D-51)', () => {
  it('leaves box and schedule unchanged for correct and wrong practice', () => {
    const early = word({ box: 3, dueOn: '2026-12-12' })
    for (const correct of [true, false]) {
      const result = applyCheckedAnswer(early, correct, '2026-12-10')
      expect(result.change).toBe('none')
      expect(result.word).toEqual(early)
    }
  })

  it('does not mutate the input', () => {
    const input = word({ box: 2 })
    const copy = structuredClone(input)
    applyCheckedAnswer(input, true, '2026-12-10')
    expect(input).toEqual(copy)
  })
})

describe('mastery (F-14)', () => {
  it('counts boxes 4 and 5 unless the word is unconfirmed', () => {
    expect(isMastered(word({ box: 3 }))).toBe(false)
    expect(isMastered(word({ box: 4 }))).toBe(true)
    expect(isMastered(word({ box: 5 }))).toBe(true)
    expect(isMastered(word({ box: 5, unconfirmed: true }))).toBe(false)
  })
})

describe('words below the starting level (F-17, F-38, D-53)', () => {
  const ids = ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7']

  it('spreads unintroduced words evenly over boxes 3–5 as unconfirmed', () => {
    const seeded = seedBypassedWords(ids, [], '2026-12-10', () => 0.5)
    expect(seeded.map((w) => w.wordId).sort()).toEqual(ids)
    const counts = [3, 4, 5].map((box) => seeded.filter((w) => w.box === box).length)
    expect(counts.sort()).toEqual([2, 2, 3])
    for (const w of seeded) {
      expect(w).toMatchObject({ introduced: false, unconfirmed: true, lastPromotedOn: null,
        hasCorrectAnswer: false, hasCorrectListenAndTap: false })
      expect(w.dueOn).toBe(addLocalDays('2026-12-10', REVIEW_INTERVAL_DAYS[w.box]))
    }
  })

  it('keeps existing progress and does not seed it again', () => {
    const existing = [word({ wordId: 'w1', box: 2 })]
    const seeded = seedBypassedWords(ids, existing, '2026-12-10', () => 0.1)
    expect(seeded.map((w) => w.wordId)).not.toContain('w1')
    expect(seeded).toHaveLength(6)
  })

  it('uses the injected random source for placement', () => {
    const boxesWith = (draw: number) => seedBypassedWords(ids, [], '2026-12-10', () => draw).map((w) => `${w.wordId}:${w.box}`)
    expect(boxesWith(0)).not.toEqual(boxesWith(0.99))
    expect(() => seedBypassedWords(ids, [], '2026-12-10', () => 1)).toThrow()
  })

  it('rejects duplicate word IDs', () => {
    expect(() => seedBypassedWords(['w1', 'w1'], [], '2026-12-10', () => 0.5)).toThrow()
  })
})
