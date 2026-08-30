# 🐦‍⬛💎 ResearchQuest

**Learn to research, one quest at a time.** A Duolingo-style learning platform with three courses — IB Extended Essay, Academic Writing, and Research → Startup — plus a guided real-research project, contest goals, and a student portfolio.

> ⚠️ ResearchQuest is an independent study tool. It is **not** affiliated with, endorsed by, or licensed by the International Baccalaureate Organization (IB). All lesson content is original wording teaching generally applicable research concepts.

## What's inside

**Three courses (222 exercises, 58 concepts)**
- 📜 **IB Extended Essay** — Research Foundations: 5 lessons → terminology gate → applied scenarios → chapter exam, plus a 12-question placement quiz that skips what you already know
- ✍️ **Academic Writing** — Choosing Your Topic · Writing the Paper (4 lessons + 2 checkpoints)
- 🚀 **Research → Startup (DeepTech)** — From Research to Idea · Building & Testing (4 lessons + 2 checkpoints, incl. runway-math and pitch-writing tasks)

**Theory-first pedagogy**
- 📖 Every lesson OPENS with short **theory cards** (simple-language mini-textbook), then questions test what was just taught
- ⌨️ **Type-in answers** — words, numbers, and free-written production tasks graded by a live rubric (write your own research question; the app coaches you check by check)
- 🎯 Every chapter declares **learning outcomes** (know / be able to) and **keywords**
- 🛡️ No answer heuristics: choices are shuffled and the correct option is never predictably the longest (enforced by tests)

**Quest: real projects → portfolio → contests**
- 🧪 **My First Research Project** — a 9-step guided wizard (topic funnel → RQ with rubric self-check → evidence with sources → conclusion → reflection) tutored by Pip; produces a shareable project card
- 🚀 **Startup One-Pager** — unlocked via the startup course
- 🏆 **Real contests** — Kazakhstan's Зерде, Daryn science projects, ISEF and more, with goal tracking (preparing → submitted → finished)
- 🎒 **Portfolio** — placeholder slots fill as you complete projects, contests, and course certificates; a strength meter shows how application-ready your record is

**Game engine**
- 💎 Crystals, XP, hearts (regenerate hourly), daily streaks + freezes, 12 badges, crystal shop
- 🧠 Leitner spaced repetition across all courses — weak concepts return sooner
- 💬 Mentor Q&A between students and teachers via class codes

**For teachers**
- 🏫 Dashboard: roster with cross-course progress, portfolio strength, streaks, last-active
- 🔥 Concept heatmap (reteach candidates in red) + per-student drill-down by course
- 📥 Mentor inbox

**Demo mode:** the app seeds a demo class — code **QUEST1**, teacher "Ms. Rivera", an admin "Root", and six students with realistic histories including a completed research project and a live contest goal.

## 📱 Mobile app (PWA)

ResearchQuest is an installable Progressive Web App — same features, app-like experience, works offline:

- **iPhone / iPad:** open the site in Safari → Share → **Add to Home Screen**
- **Android:** open in Chrome → the **Install app** prompt (or menu ⋮ → *Add to Home screen*)
- **Desktop:** install icon in Chrome/Edge address bar

Full offline support via a service worker (bump `VERSION` in `sw.js` on each deploy). The same codebase wraps into App Store / Google Play binaries later via Capacitor once developer accounts exist.

## 🛡️ Admin console

Admins can do everything with content and users — sign up via **"I'm an administrator"** with access code **`PIP-ADMIN`** (or use the demo **Root** profile):

- **Content:** create/edit/delete courses, chapters, lessons, checkpoints and every exercise type through forms — validated with the same rules as built-in content (including the no-longest-answer heuristic check) and hot-applied instantly
- **Users:** view all profiles, grant crystals, refill hearts, delete users
- **Data:** export the full content pack as JSON, import a pack (validated), reset to built-in content

MVP note: content edits live on the editing device (localStorage) — share via export/import; the v0.2 backend makes them global.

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
tests/run.sh       # 95 unit/integration/content tests on macOS JavaScriptCore (no Node)
tests/e2e-run.sh   # browser E2E: headless Chrome drives the real UI, 67 checks
```

The jsc suite covers: session engine (grading all 8 exercise types incl. theory cards and rubric-checked type-ins), spaced-repetition scheduler, streak/freeze/economy/badges, placement banding, wizard + contest + portfolio logic, mentor flows, teacher analytics, demo seeder, path unlocking per course, a full simulated journey through **every node of all three courses**, and integrity checks over all 222 exercises — including the anti-heuristic rule (correct answer must not be predictably the longest: now 0%, down from 82%) and satisfiability of every open writing task.

The E2E clicks through the complete journey in a real browser: signup → course picker → placement → theory-first lesson with typed answers → spaced-repetition review → mentor question → project wizard with live rubric → contest goal → course switch → teacher dashboard, drill-down and reply → student unread → persistence.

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
js/data/            curriculum as data — new courses are new data files
  concepts.js         glossary (powers review generation + analytics)
  lessons.js          EE lessons (theory cards + exercises)
  chapter.js          EE gate, applied tasks, exam, placement
  writing.js          Academic Writing course (2 chapters)
  startup.js          Research → Startup course (2 chapters)
  quests.js           project wizards, contests, portfolio slots
  courses.js          course assembly + cross-course indexes
js/ui/              thin views over the core (incl. course picker + Quest tab)
tests/              jsc test suite + browser E2E harness
```

MVP accounts are device-local profiles (like Netflix profiles) linked by class code — a real backend (auth + sync) is the first post-MVP step and replaces `store.js` without touching the UI.
