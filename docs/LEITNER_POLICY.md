# Leitner policy — P13

Prepared 2026-12-10. Built before P11 by the product owner's choice, because it depends only on P06 and the P10 pilot cannot change it. No screen, storage or session code uses it yet; P14–P16 will.

[`src/domain/leitner.ts`](../src/domain/leitner.ts) holds pure functions with no React, storage or clock access. Callers pass today's device-local date (`localDateOf(Date.now())`).

| Function | Rule |
|---|---|
| `introduceWord(id, today)` | Box 1, first review due from the next calendar date (F-12, D-52) |
| `isDue(word, today)` | Due from the start of `dueOn`; overdue stays due (F-13, D-67) |
| `applyCheckedAnswer(word, correct, today)` | Only while due: correct moves up one box (max 5) at most once per day and confirms the word; wrong moves down two boxes (min 1). The next review follows the new box. Answers outside a due review change nothing (D-32, D-45, D-51, F-38) |
| `isMastered(word)` | Box 4–5 and not unconfirmed (F-14) |
| `seedBypassedWords(ids, existing, today, random)` | Words below the parent-set starting level without progress: unconfirmed, spread at random and as evenly as possible over boxes 3–5; existing progress is kept (F-17, F-38, D-53, D-98) |
| `addLocalDays`, `localDateOf` | Calendar-date arithmetic, unaffected by DST |

Intervals: box 1 → 1 day, 2 → 2, 3 → 4, 4 → 7, 5 → 14 (D-29).

**Caller contract.** Pass only checked answers (F-09, F-10, D-98). Flashcard self-assessment (D-33) and ungraded audio failures (F-41) never reach `applyCheckedAnswer`. Difficult words (F-28) and retries (F-06) use the answer history, not the box. Setting `hasCorrectAnswer` / `hasCorrectListenAndTap` belongs to P15.

The existing pilot (`pilotSession.ts`) keeps its own identical next-day placement; P14/P20 will switch to this module when the pilot session is replaced.

**Verification:** 18 Vitest cases (`npm test -- src/domain/leitner.test.ts`), including month/year/leap-day/DST boundaries, the daily promotion cap, demotion floor, early and overdue answers, confirmation and even seeding. Five deliberate rule mutations (demote by one, no daily cap, due only after the date, no confirmation, no box spreading) each failed the tests; the source was restored byte for byte. Full suite: 92 Vitest cases; `npm run check` passes.
