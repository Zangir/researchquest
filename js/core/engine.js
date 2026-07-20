/* ResearchQuest — lesson session engine (pure logic, no DOM)
 *
 * A session is a queue of exercises. Duolingo-style rules:
 *  - wrong answers requeue the exercise at the end (lesson/review modes)
 *  - hearts are lost on wrong answers in lesson/exam modes
 *  - XP + crystals are computed from first-try accuracy and mode
 */
(function (global) {
  "use strict";

  var Util = global.RQ.Util;

  var Engine = {};

  Engine.MODES = ["lesson", "review", "placement", "exam", "practice"];

  /** Modes where a wrong answer costs a heart. */
  Engine.HEART_MODES = { lesson: true, exam: true };
  /** Modes where missed exercises repeat until answered correctly. */
  Engine.REQUEUE_MODES = { lesson: true, review: true, practice: true };

  Engine.REWARDS = {
    lesson: { xp: 10, crystals: 10 },
    review: { xp: 5, crystals: 5 },
    practice: { xp: 5, crystals: 5 },
    exam: { xp: 20, crystals: 25 },
    placement: { xp: 10, crystals: 15 }
  };
  Engine.PERFECT_BONUS = { xp: 5, crystals: 5 };

  /**
   * Create a session state object.
   * exercises: authored array; mode: see MODES; hearts: starting hearts or
   * Infinity-like null for heartless modes.
   */
  Engine.createSession = function (exercises, mode, opts) {
    opts = opts || {};
    if (Engine.MODES.indexOf(mode) === -1) throw new Error("bad mode: " + mode);
    var queue = exercises.map(function (ex, i) {
      return { ex: Util.deepClone(ex), origIndex: i, attempts: 0 };
    });
    if (opts.shuffle) queue = Util.shuffle(queue, opts.rng);
    return {
      mode: mode,
      queue: queue,
      pos: 0,
      totalPlanned: queue.length,
      firstTryCorrect: 0,
      firstTryWrong: 0,
      results: [], // {exId, concept, correct (first try), attempts}
      hearts: Engine.HEART_MODES[mode] ? (opts.hearts != null ? opts.hearts : 5) : null,
      failed: false,
      done: queue.length === 0,
      streakInSession: 0,
      maxCombo: 0
    };
  };

  Engine.current = function (s) {
    if (s.done || s.failed) return null;
    var entry = s.queue[s.pos];
    return entry ? entry.ex : null;
  };

  /**
   * Fraction 0..1 for the progress bar. Counts RESOLVED exercises (left the
   * queue), so requeued misses keep the bar honest instead of hitting 100%
   * while retries are still pending.
   */
  Engine.progress = function (s) {
    if (!s.totalPlanned) return 1;
    return Util.clamp((s.totalPlanned - s.queue.length) / s.totalPlanned, 0, 1);
  };

  /* ---------------- open-answer validation ---------------- */

  /**
   * Evaluate rubric checks against free text. Used by open typein exercises
   * and the project-wizard steps. Returns {pass, failed: [hint strings]}.
   * Check kinds: minWords {n}, maxWords {n}, regex {pattern, flags},
   * includes {s}, endsWith {s}, number {min?, max?}.
   */
  Engine.evaluateChecks = function (checks, text) {
    var t = String(text == null ? "" : text).trim();
    var failed = [];
    for (var i = 0; i < (checks || []).length; i++) {
      var c = checks[i];
      var ok = true;
      if (c.kind === "minWords") ok = t.split(/\s+/).filter(Boolean).length >= c.n;
      else if (c.kind === "maxWords") ok = t.split(/\s+/).filter(Boolean).length <= c.n;
      else if (c.kind === "regex") ok = new RegExp(c.pattern, c.flags || "i").test(t);
      else if (c.kind === "includes") ok = t.toLowerCase().indexOf(String(c.s).toLowerCase()) !== -1;
      else if (c.kind === "endsWith") ok = t.slice(-String(c.s).length) === c.s;
      else if (c.kind === "number") {
        var num = parseFloat(t.replace(",", "."));
        ok = !isNaN(num) && (c.min == null || num >= c.min) && (c.max == null || num <= c.max);
      }
      if (!ok) failed.push(c.hint || "requirement not met");
    }
    return { pass: failed.length === 0, failed: failed };
  };

  /** Normalise a typed answer for comparison. */
  function normalizeTyped(s) {
    return String(s == null ? "" : s).trim().toLowerCase().replace(/\s+/g, " ").replace(/[.!]+$/, "");
  }

  /**
   * Grade an answer for an exercise, without touching session state.
   * Answer format by type:
   *  mcq / truefalse / scenario: choice index (number, in authored order)
   *  fillblank: token string
   *  typein: typed string — matched against answer + accept[] (case/space
   *          insensitive); numeric answers compare as numbers; `open: true`
   *          exercises are graded by rubric `checks` instead
   *  order: array of item indexes in chosen order
   *  match: {mistakes: n} — match exercises complete in the UI; grading is
   *         "correct" when finished with 0 mis-taps, else counts as a miss
   *         for SRS but never blocks progress.
   *  info: theory card — always "correct", excluded from scoring.
   */
  Engine.grade = function (ex, answer) {
    switch (ex.type) {
      case "info":
        return true;
      case "mcq":
      case "scenario":
        return answer === ex.answer;
      case "truefalse":
        return answer === (ex.answer ? 0 : 1); // choices are ["True","False"]
      case "fillblank":
        return String(answer).trim().toLowerCase() === String(ex.answer).trim().toLowerCase();
      case "typein": {
        if (ex.open) return Engine.evaluateChecks(ex.checks, answer).pass;
        var typed = normalizeTyped(answer);
        var wanted = [ex.answer].concat(ex.accept || []);
        for (var w = 0; w < wanted.length; w++) {
          var target = normalizeTyped(wanted[w]);
          if (typed === target) return true;
          // numeric tolerance: "4000" matches "4,000"
          var a = parseFloat(typed.replace(/[\s,]/g, ""));
          var b = parseFloat(target.replace(/[\s,]/g, ""));
          if (!isNaN(a) && !isNaN(b) && String(b) === target.replace(/[\s,]/g, "") && a === b) return true;
        }
        return false;
      }
      case "order":
        if (!Array.isArray(answer) || answer.length !== ex.correctOrder.length) return false;
        for (var i = 0; i < answer.length; i++) {
          if (answer[i] !== ex.correctOrder[i]) return false;
        }
        return true;
      case "match":
        return !answer || !answer.mistakes;
      default:
        throw new Error("unknown exercise type: " + ex.type);
    }
  };

  /** Human-readable correct answer for the feedback banner. */
  Engine.correctAnswerText = function (ex) {
    switch (ex.type) {
      case "info":
        return "";
      case "mcq":
      case "scenario":
        return ex.choices[ex.answer];
      case "truefalse":
        return ex.answer ? "True" : "False";
      case "fillblank":
        return ex.answer;
      case "typein":
        return ex.open ? "" : ex.answer;
      case "order":
        return ex.correctOrder
          .map(function (idx, n) {
            return n + 1 + ". " + ex.items[idx];
          })
          .join("  ");
      case "match":
        return "";
      default:
        return "";
    }
  };

  /**
   * Submit an answer for the current exercise. Mutates and returns an event:
   * {correct, firstTry, explain, correctText, heartsLeft, requeued, done, failed}
   */
  Engine.submit = function (s, answer) {
    if (s.done || s.failed) throw new Error("session over");
    var entry = s.queue[s.pos];
    var ex = entry.ex;

    // Theory cards advance the session but never touch scoring, hearts, SRS.
    if (ex.type === "info") {
      s.queue.splice(s.pos, 1);
      if (s.queue.length === 0) s.done = true;
      return { correct: true, info: true, firstTry: true, explain: "", correctText: "", heartsLeft: s.hearts, requeued: false, done: s.done, failed: false };
    }

    var correct = Engine.grade(ex, answer);
    var firstTry = entry.attempts === 0;
    entry.attempts += 1;

    var requeued = false;

    if (firstTry) {
      // First-try outcome is what counts for score + SRS.
      s.results.push({
        exId: ex.id,
        concept: ex.concept || null,
        lesson: ex.lesson || null,
        correct: correct,
        type: ex.type
      });
      if (correct) s.firstTryCorrect += 1;
      else s.firstTryWrong += 1;
    }

    if (correct) {
      s.streakInSession += 1;
      s.maxCombo = Math.max(s.maxCombo, s.streakInSession);
      s.queue.splice(s.pos, 1);
    } else {
      s.streakInSession = 0;
      // Match exercises always complete in the UI; slips log as mistakes for
      // SRS but never cost hearts (mirrors Duolingo's match behaviour).
      if (s.hearts != null && ex.type !== "match") s.hearts = Math.max(0, s.hearts - 1);
      if (Engine.REQUEUE_MODES[s.mode] && ex.type !== "match") {
        var item = s.queue.splice(s.pos, 1)[0];
        s.queue.push(item);
        requeued = true;
      } else {
        s.queue.splice(s.pos, 1);
      }
    }

    if (s.hearts === 0 && s.queue.length > 0) s.failed = true;
    if (s.queue.length === 0) s.done = true;

    return {
      correct: correct,
      firstTry: firstTry,
      explain: ex.explain || "",
      correctText: Engine.correctAnswerText(ex),
      heartsLeft: s.hearts,
      requeued: requeued,
      done: s.done,
      failed: s.failed
    };
  };

  /** Accuracy % over planned exercises (first-try). */
  Engine.accuracy = function (s) {
    var total = s.firstTryCorrect + s.firstTryWrong;
    return Util.pct(s.firstTryCorrect, total);
  };

  /**
   * Final rewards for a completed session.
   * streakCount feeds a small streak bonus (capped) to reward consistency.
   */
  Engine.rewards = function (s, streakCount) {
    if (!s.done || s.failed) return { xp: 0, crystals: 0, perfect: false, accuracy: Engine.accuracy(s) };
    var base = Engine.REWARDS[s.mode];
    var perfect = s.firstTryWrong === 0 && s.totalPlanned > 0;
    var xp = base.xp;
    var crystals = base.crystals;
    if (perfect) {
      xp += Engine.PERFECT_BONUS.xp;
      crystals += Engine.PERFECT_BONUS.crystals;
    }
    crystals += Math.min(5, Math.max(0, streakCount || 0)); // streak bonus, capped at +5
    return { xp: xp, crystals: crystals, perfect: perfect, accuracy: Engine.accuracy(s) };
  };

  /* ---------------- placement scoring ---------------- */

  /**
   * Map a placement result to a start level.
   * Returns {level, label, skipLessons: [lessonIds]} given ordered lesson ids.
   */
  Engine.placementOutcome = function (correct, total, lessonIds) {
    var ratio = total ? correct / total : 0;
    var skip = 0;
    var label = "Explorer";
    if (ratio >= 0.85) {
      skip = 3;
      label = "Researcher";
    } else if (ratio >= 0.6) {
      skip = 2;
      label = "Scholar";
    } else if (ratio >= 0.35) {
      skip = 1;
      label = "Investigator";
    }
    skip = Math.min(skip, Math.max(0, lessonIds.length - 1));
    return {
      level: skip,
      label: label,
      score: correct,
      total: total,
      skipLessons: lessonIds.slice(0, skip)
    };
  };

  global.RQ.Engine = Engine;
})(typeof window !== "undefined" ? window : globalThis);
