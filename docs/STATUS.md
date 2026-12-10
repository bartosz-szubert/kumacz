# Status

**Phase:** Pilot test build (implementation accepted; device/child checks pending)

Older Done and Handoff entries: [STATUS_ARCHIVE.md](STATUS_ARCHIVE.md).

## In progress

_No agent task running. P09 device checks and P10 observations are pending._

## Resume point

- The published [pilot](https://bartosz-szubert.github.io/kumacz/) opens profiles and runs nine exercises with per-step saving/resume; audio preview is at `?preview=audio`. See [PILOT_SESSION.md](PILOT_SESSION.md).
- **Znam / Jeszcze nie** and both Polish prompts are accepted; retain the exact approved recordings and pictures. PRD decisions remain ordered D-86, D-87, D-88.
- Owner-supplied Claude review (2026-11-13): main types/build OK, 74 Vitest and 43 Chromium cases pass, all Pages publications successful; no blocking findings.
- Profiles use format 2; answer history, app settings and IndexedDB schema remain 1. Atomic migrations/writes preserve progress on failure. See [DATA_LAYER.md](DATA_LAYER.md).
- Accepted pilot limitation: after all seven words are introduced without errors, the first three repeat. Full word selection remains P14.

## Next

1. Complete P09 on the Android tablet with Chrome, including online audio, cached replay in airplane mode while the page stays open, a complete session, resume, both themes and instructions.
2. Run P10 using the [pilot observation protocol](PILOT_PROTOCOL.md). Keep raw observations local and record combined findings without personal data.
3. Start P11 after completing P10. The pre-P11 decisions are complete (D-89–D-98). P13 (Leitner policy) was prepared earlier by the owner's choice; see [LEITNER_POLICY.md](LEITNER_POLICY.md).
4. Verify WebKit when its binary is available. P12 upgrade recovery, P27 general migrations and imports, P33 whole-minute validation and P36 offline preparation remain in the [implementation plan](IMPLEMENTATION.md).

## Done

- 2026-12-10 · The owner chose U-17 variant A. D-105: fixed lesson path with one play button; superseded decision-log entries marked. All concept-review items (U-01–U-17) are now decided.

- 2026-12-10 · The owner chose U-16 variant A. D-104: short phrases on the flashcard back are a v1.1 candidate.

- 2026-12-10 · The owner chose U-15 variant A. D-103: one device per family in v1.0, said at first launch; backup sign on the start screen.

- 2026-12-10 · The owner chose U-14 variant A. D-102: agent checks each new English word against a British pronunciation reference before the owner's listening.

- 2026-12-10 · The owner chose U-13 variant B. D-101: picture-to-word unlocks after correct listen-and-tap answers on two different days.

- 2026-12-10 · The owner chose U-12 variant A. D-100 / F-46: automatic instruction at the first exercise of each type; problem screens with one large retry button and a spoken request to call a parent.

- 2026-12-10 · The owner chose U-11 variant A. D-99: one sticker per day for the first completed session, from the level's word pictures without repetition.

- 2026-12-10 · P13 Leitner policy prepared ahead of P11 (owner's choice): pure scheduling functions with 18 tests; not yet used by the app. Merge pending owner approval.

- 2026-11-22 · Shortened the public README, linked the published pilot and added a maintenance rule to AGENTS.md.

- 2026-11-18 · The owner chose U-10 variant A. D-98 keeps three exercise types and the parent-set starting level in the MVP, and defers context questions and the skip-level test.

- 2026-11-18 · The owner chose U-09 variant A. D-97 schedules the three-week family test P29A once the learning flow and Level 1 are ready.

- 2026-11-18 · The owner chose U-07 variant A. D-96 adds two vocabulary counts to the parent summary and a listening-practice suggestion to the difficult-word list.

- 2026-11-18 · The owner chose U-06 variant A. D-95 specifies a parent-led listening check before and after the MVP test, supplemented by in-app retention data.

## Handoff log

- 2026-12-10 · Claude · Recorded D-105 and marked superseded decisions on `docs/lesson-path-and-superseded` · P14 applies the lesson path; no concept-review items remain. Next: P09 device checks and P10.

- 2026-12-10 · Claude · Recorded D-104 on `docs/phrase-candidate` · No MVP change; discuss U-17 next.

- 2026-12-10 · Claude · Recorded D-103 on `docs/one-device-backup-hint` · P25 and P34 apply it; discuss U-16 next.

- 2026-12-10 · Claude · Recorded D-102 on `docs/pronunciation-check` · Apply it in every C1 lesson task; discuss U-15 next.

- 2026-12-10 · Claude · Recorded D-101 on `docs/reading-gate` · P15 must store or derive answer dates for the two-day rule; discuss U-14 next.

- 2026-12-10 · Claude · Recorded D-100 / F-46 on `docs/child-voice-guidance` · P12, P20 and P21 must apply F-46; show the final Polish texts to the owner before generating audio. Discuss U-13 next.

- 2026-12-10 · Claude · Recorded D-99 (daily sticker) on `docs/daily-sticker` · P22 and P28 must follow the updated F-19; discuss U-12 next.

- 2026-12-10 · Claude · Prepared P13 on `feature/p13-leitner-policy` · P14–P16 should use `src/domain/leitner.ts` instead of the pilot's own next-day placement; flags `hasCorrect*` stay with P15.

- 2026-11-22 · Codex · Recorded owner approval to merge the README refresh in PR #38 · P09 device checks and P10 are next.

- 2026-11-18 · Codex · Recorded owner approval to merge U-10 PR #37 with D-98 · Complete the P09 device checks and P10 before starting P11.

- 2026-11-18 · Codex · Recorded owner approval to merge U-09 PR #36 with D-97 · Discuss U-10 next. P11 follows P10 and the remaining decisions.

- 2026-11-18 · Codex · Recorded owner approval to merge U-07 PR #35 with D-96 · Discuss U-09 next. Complete P10 and the remaining decisions before P11.

- 2026-11-18 · Codex · Recorded owner approval to merge U-06 PR #34 with D-95 · Discuss U-07 next. Complete P10 and the remaining decisions before P11.
