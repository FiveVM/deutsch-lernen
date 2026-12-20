# Deutsch Lernen · University German I
Stage 4 · 2026-12-20

- 353 new practice questions (Vorkurs + Lektion 1–9, 123 active knowledge points). Use the expandable course navigation. Four pending topics remain outside scored practice.
- 333 legacy questions are archived separately, with the original ids, wordings, option order and answers. The legacy storage namespace and PWA icon/manifest identity are preserved.
- Every available Chinese translation is opt-in. Translation prompts and listening tapes distinguish instructions from reference answers, and reference answers/transcripts are not available in the visible UI before submission.
- course.js is derived from the stage-3 data; raw personal notes, source IDs and error evidence are deliberately not published.
- app.js implements grading, interaction, history, review, backup, accessibility alternatives and device German text-to-speech. The device must have a German speech voice; otherwise listening displays an unavailable state with navigation to skip.
- sync.js keeps per-account storage, immutable attempts, unique UUIDs, offline queue and the existing public-key authentication with row-level security. Legacy rows continue to use lesson "Lektion 8"; current questions use "V" or "L1" through "L9". Current answer payloads have a DL3 prefix and JSON value, with stable option/zone IDs.
- The database supports is_correct = null only for DL3 translation self-review rows, marked 自评题（不计正确率）. The app excludes those attempts from accuracy and wrong-answer totals.
- The app uses the same GitHub Pages URL. The service worker cache is versioned and includes all quiz assets. Older browsers without touch or speech support retain click/keyboard alternatives and ordinary quiz functionality.
- Core mock-backed tests validate data integrity, all 353 grading paths, legacy indexes, privacy-safe published data, offline and sync round trips, account separation, repeat review, backup and display-state logic. Production login and real device TTS/touch testing remain Stage 5 acceptance work. No real learning records were created by the automated tests.
