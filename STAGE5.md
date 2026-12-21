# Stage 5 · Acceptance and repair (2026-12-21)

Same application URL, manifest identity, database tables, answer/card identifiers, legacy option order and correct answer mappings. No destructive migration.

## Content
- 353 new questions, 333 archived questions, 123 active topics, 4 explicitly pending topics. All 686 questions render, and new questions retain their original answer representations.
- Correct the swapped L6 listening transcript translations; complete translation masks for all five ordering questions; clarify the Vorkurs prompt and alternative standard neuter pronoun keines.
- Six archive fill-ins no longer duplicate articles/pronouns; six archive questions state necessary semantic/word-order conditions. The old stems remain accepted when importing old progress-export files. No option texts or answer indices were changed.
- 1,235 default textbook cards and 58 opt-in textbook names/context cards. Correct Internet's plural handling, add missing Dativ information for zuhören, clarify selected grammar notes and the möchte/ mögen presentation. Preserve all card IDs, units, source layers and personal review histories.

## Reliability
- Quiz drafts remain submittable when the same answer is synchronized from another tab/device. Expanded review translations stay expanded during background sync if the answer is unchanged.
- Vocabulary pages through all remote rows even when the server uses a smaller page limit; rereads durable local events rather than relying on potentially stale memory, and replays the active round after cross-tab updates.
- Version-pinned, SHA-256-verified offline assets. The service worker only installs a fully verified release; avoids refreshing different files independently into a mixed-version cache. It retains the previous cache while older tabs finish.

## Verification
- `node tests/core-sync.cjs`: all answer encodings, grading, history, offline queues, guest/account migration, cross-device and backup mocks.
- `node --test tests/words-test.mjs`: 14 engine tests.
- `node tests/stage5-audit.cjs`: content and release checks.
- Chromium/Playwright local tests: 686 question DOM renders, 9 question types, touch-size viewport interactions, reveal, retry, navigation, quiz/vocabulary offline reload, concurrent same-account drafts; 13 display widths and 10+1 word-card round; fake auth/REST, duplicate retry, isolated account restore; speech mocked.
- Production database read-only verification: row-level security enabled on both answer_records and de_vocab_events; no anonymous SELECT/INSERT, authenticated SELECT/INSERT only for own rows, no client UPDATE/DELETE.
- Native phone speech/audio and actual user's own login/device behavior require owner verification. No official final exam scope has been assumed. The full-text teacher-designated translation passage and other pending content remain unconfirmed. The final audit reviewed question/answer mappings and card metadata, not a new exhaustive human proofread of every original photograph.
