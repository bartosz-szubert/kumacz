import type { WordProgress } from './learningData.ts'

// Pure Leitner scheduling (F-12–F-14, F-38). Dates are device-local calendar dates, YYYY-MM-DD (D-67).
// Callers pass only checked answers (listen and tap, picture to word); flashcard self-assessment
// never reaches this module (D-33), and ungraded audio failures are not answers (F-41).

export type Box = WordProgress['box']
export type LocalDate = string

export const REVIEW_INTERVAL_DAYS: Readonly<Record<Box, number>> = { 1: 1, 2: 2, 3: 4, 4: 7, 5: 14 }

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/

function parse(date: LocalDate): Date {
  const match = DATE.exec(date)
  const parsed = match ? new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))) : undefined
  if (!parsed || parsed.toISOString().slice(0, 10) !== date) throw new Error(`Invalid local date: ${date}`)
  return parsed
}

// Calendar arithmetic on the date itself, so DST changes never shift the result.
export function addLocalDays(date: LocalDate, days: number): LocalDate {
  if (!Number.isSafeInteger(days) || days < 0) throw new Error('Days must be a non-negative integer')
  const next = parse(date)
  next.setUTCDate(next.getUTCDate() + days)
  return next.toISOString().slice(0, 10)
}

export function localDateOf(epochMs: number): LocalDate {
  const at = new Date(epochMs)
  if (!Number.isFinite(at.getTime())) throw new Error('Invalid time')
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`
}

function scheduled(box: Box, today: LocalDate): LocalDate {
  return addLocalDays(today, REVIEW_INTERVAL_DAYS[box])
}

function checkBox(box: number): asserts box is Box {
  if (!Number.isInteger(box) || box < 1 || box > 5) throw new Error(`Invalid box: ${box}`)
}

/** A newly introduced word starts in box 1, due from the next calendar date (F-12, D-52). */
export function introduceWord(wordId: string, today: LocalDate): WordProgress {
  if (!wordId) throw new Error('Word ID is required')
  return { wordId, box: 1, dueOn: scheduled(1, today), introduced: true, unconfirmed: false,
    lastPromotedOn: null, hasCorrectAnswer: false, hasCorrectListenAndTap: false }
}

/** Due from the start of its date; an overdue word stays due (F-13). */
export function isDue(word: WordProgress, today: LocalDate): boolean {
  parse(today)
  return parse(word.dueOn).getTime() <= parse(today).getTime()
}

export type BoxChange = 'promoted' | 'demoted' | 'none'

/**
 * Applies one checked answer to the word's box and schedule. Only an answer given while the word is
 * due changes them: correct promotes one box at most once per day (D-32, D-45), wrong moves two
 * boxes down, not below box 1 (D-51). Answers outside a due review change nothing here; difficult
 * words and retries use the answer history instead (F-06, F-28).
 */
export function applyCheckedAnswer(word: WordProgress, correct: boolean, today: LocalDate): { word: WordProgress; change: BoxChange } {
  checkBox(word.box)
  if (!isDue(word, today)) return { word: { ...word }, change: 'none' }
  if (correct) {
    if (word.lastPromotedOn === today) return { word: { ...word }, change: 'none' }
    const box = Math.min(5, word.box + 1) as Box
    return { word: { ...word, box, dueOn: scheduled(box, today), lastPromotedOn: today, unconfirmed: false }, change: 'promoted' }
  }
  const box = Math.max(1, word.box - 2) as Box
  return { word: { ...word, box, dueOn: scheduled(box, today) }, change: 'demoted' }
}

/** Boxes 4–5 count as mastered unless the word still awaits its first correct due review (F-14, F-38). */
export function isMastered(word: WordProgress): boolean {
  checkBox(word.box)
  return word.box >= 4 && !word.unconfirmed
}

/**
 * Words below the parent-set starting level (F-17, D-98) that have no progress yet enter reviews
 * as unconfirmed, spread at random and as evenly as possible over boxes 3, 4 and 5 (F-38, D-53).
 * Existing progress is kept; only new entries are returned.
 */
export function seedBypassedWords(wordIds: readonly string[], existing: readonly WordProgress[], today: LocalDate,
  random: () => number = Math.random): WordProgress[] {
  if (new Set(wordIds).size !== wordIds.length || wordIds.some((id) => !id)) throw new Error('Word IDs must be unique')
  parse(today)
  const known = new Set(existing.map((word) => word.wordId))
  const fresh = wordIds.filter((id) => !known.has(id))
  // Fisher–Yates shuffle, then deal boxes 3, 4, 5 in turn: counts differ by at most one.
  for (let i = fresh.length - 1; i > 0; i--) {
    const draw = random()
    if (!Number.isFinite(draw) || draw < 0 || draw >= 1) throw new Error('Invalid random draw')
    const j = Math.floor(draw * (i + 1))
    ;[fresh[i], fresh[j]] = [fresh[j]!, fresh[i]!]
  }
  const boxes: Box[] = [3, 4, 5]
  return fresh.map((wordId, index) => {
    const box = boxes[index % 3]!
    return { wordId, box, dueOn: scheduled(box, today), introduced: false, unconfirmed: true,
      lastPromotedOn: null, hasCorrectAnswer: false, hasCorrectListenAndTap: false }
  })
}
