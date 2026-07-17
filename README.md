# 🐦‍⬛💎 ResearchQuest

**Learn to research, one quest at a time.** A Duolingo-style web app that teaches research skills to IB students, starting with the Extended Essay (first assessment 2027 syllabus).

> ⚠️ ResearchQuest is an independent study tool. It is **not** affiliated with, endorsed by, or licensed by the International Baccalaureate Organization (IB). All lesson content is original wording teaching generally applicable research concepts.

## What's inside (MVP)

**For students**
- 🧭 **Placement quiz** — 12 questions find your level; test out of up to 3 lessons
- 🗺️ **Learning path** — Chapter 1 "Research Foundations": 5 bite-size lessons → terminology gate → applied scenario challenges → chapter exam
- 🎮 **Six exercise types** — multiple choice, true/false, fill-the-blank, match pairs, order-the-steps, applied scenarios
- 💎 **Gamification** — crystals, XP, hearts (regenerate hourly), daily streaks, streak freezes, 9 badges
- 🧠 **Spaced repetition** — Leitner-box review scheduler resurfaces each concept on the day you'd start forgetting it; mistakes come back sooner
- 💬 **Ask a mentor** — send questions to your teacher from any lesson

**For teachers**
- 🏫 **Class dashboard** — roster with progress, XP, streaks, last-active
- 🔥 **Concept heatmap** — see exactly which concepts the class struggles with (reteach candidates in red)
- 👤 **Per-student drill-down** — path progress + personal weak spots
- 📥 **Mentor inbox** — answer student questions
- 🔑 **Class codes** — students join your class with a 5-letter code

**Demo mode:** the app seeds a demo class — code **QUEST1**, teacher "Ms. Rivera", six students with realistic histories — so the teacher dashboard is explorable instantly.

## Run it

It's a zero-dependency static site. Either:

```bash
# just open it
open index.html

# or serve it
python3 -m http.server 8080   # → http://localhost:8080
```

## Tests

Two layers, zero dependencies:

```bash
tests/run.sh       # 83 unit/integration/content tests on macOS JavaScriptCore (no Node)
tests/e2e-run.sh   # browser E2E: headless Chrome drives the real UI, 48 checks
```

The jsc suite covers: session engine (grading all 6 exercise types, requeue, hearts, rewards), spaced-repetition scheduler (incl. one-box-per-session rule and failed-session recording), streak/freeze logic, economy, badges, placement banding, mentor Q&A flows, teacher analytics, demo seeder, path-unlock ordering, and integrity checks over all 90 curriculum exercises (unique ids, valid answers, concept coverage, self-grading sanity, answer-position variety).

The E2E clicks through the complete journey in a real browser: signup → placement (with deliberate mistakes) → path → full lesson → spaced-repetition review → mentor question → teacher dashboard, drill-down and reply → student unread → persistence across reload.

## Architecture

```
index.html          zero-build SPA shell
css/styles.css      design system (crystal theme)
js/core/            pure logic, DOM-free & fully testable
  util.js             helpers, seeded RNG, date math
  srs.js              Leitner spaced-repetition scheduler
  engine.js           session engine: queue, grading, hearts, rewards
  store.js            state + persistence (localStorage; swappable backend)
  teacher.js          class analytics (pure functions)
  demo.js             demo-class seeder (runs the real engine)
js/data/            curriculum as data — new chapters are new data files
  concepts.js         30-term glossary (powers review generation + analytics)
  lessons.js          5 lessons × ~10 exercises
  chapter.js          gate, applied tasks, exam, placement, path assembly
js/ui/              thin views over the core
tests/              jsc test suite + runner
```

MVP accounts are device-local profiles (like Netflix profiles) linked by class code — a real backend (auth + sync) is the first post-MVP step and replaces `store.js` without touching the UI.
