/* Tests: util + SRS + engine (pure logic) */
(function (global) {
  "use strict";

  var Util = global.RQ.Util;
  var SRS = global.RQ.SRS;
  var Engine = global.RQ.Engine;

  /* ================= util ================= */
  suite("Util");

  test("dayKey formats local date", function () {
    var ts = new Date(2026, 6, 17, 9, 30).getTime(); // 17 Jul 2026
    assertEq(Util.dayKey(ts), "2026-07-17");
  });

  test("daysBetween counts calendar days", function () {
    var a = new Date(2026, 6, 17, 23, 50).getTime();
    var b = new Date(2026, 6, 18, 0, 10).getTime();
    assertEq(Util.daysBetween(a, b), 1, "midnight crossing");
    assertEq(Util.daysBetween(b, a), -1, "reverse");
    assertEq(Util.daysBetween(a, a), 0, "same day");
    var c = new Date(2026, 11, 31).getTime();
    var d = new Date(2027, 0, 2).getTime();
    assertEq(Util.daysBetween(c, d), 2, "year boundary");
  });

  test("shuffle preserves elements", function () {
    var arr = [1, 2, 3, 4, 5, 6, 7, 8];
    var rng = Util.seededRng(42);
    var out = Util.shuffle(arr, rng);
    assertEq(out.length, 8);
    assertDeepEq(out.slice().sort(), arr.slice().sort());
    assertDeepEq(arr, [1, 2, 3, 4, 5, 6, 7, 8], "input untouched");
  });

  test("seededRng is deterministic in [0,1)", function () {
    var r1 = Util.seededRng(7);
    var r2 = Util.seededRng(7);
    for (var i = 0; i < 50; i++) {
      var v = r1();
      assertEq(v, r2(), "same sequence");
      assert(v >= 0 && v < 1, "in range");
    }
  });

  test("escapeHtml neutralises markup", function () {
    assertEq(Util.escapeHtml('<img src=x onerror="a">&\''), "&lt;img src=x onerror=&quot;a&quot;&gt;&amp;&#39;");
    assertEq(Util.escapeHtml(null), "");
  });

  test("pct rounds and handles zero denominator", function () {
    assertEq(Util.pct(1, 3), 33);
    assertEq(Util.pct(2, 3), 67);
    assertEq(Util.pct(5, 0), 0);
  });

  /* ================= SRS ================= */
  suite("SRS (spaced repetition)");

  var NOW = new Date(2026, 6, 17, 10, 0).getTime();

  test("correct answer moves concept up a box; wrong resets to 1", function () {
    var map = {};
    SRS.record(map, "research", true, NOW);
    assertEq(map.research.box, 2);
    assertEq(map.research.correct, 1);
    SRS.record(map, "research", true, NOW);
    assertEq(map.research.box, 3);
    SRS.record(map, "research", false, NOW);
    assertEq(map.research.box, 1, "reset on mistake");
    assertEq(map.research.wrong, 1);
  });

  test("box never exceeds max", function () {
    var map = {};
    for (var i = 0; i < 10; i++) SRS.record(map, "c", true, NOW);
    assertEq(map.c.box, SRS.MAX_BOX);
  });

  test("due dates follow intervals", function () {
    var map = {};
    SRS.record(map, "a", true, NOW); // box2 → +1 day
    assertEq(Util.daysBetween(NOW, map.a.due), 1);
    SRS.record(map, "a", true, NOW); // box3 → +2 days
    assertEq(Util.daysBetween(NOW, map.a.due), 2);
    SRS.record(map, "b", false, NOW); // box1 → due same day
    assertEq(Util.daysBetween(NOW, map.b.due), 0);
  });

  test("dueConcepts returns weakest first, respects due date", function () {
    var map = {};
    SRS.record(map, "strong", true, NOW - 3 * Util.DAY_MS); // box2, due 2 days ago
    SRS.record(map, "weak", false, NOW - Util.DAY_MS); // box1, due yesterday
    SRS.record(map, "future", true, NOW); // box2, due tomorrow
    var due = SRS.dueConcepts(map, NOW);
    assertEq(due.length, 2);
    assertEq(due[0].concept, "weak", "lowest box first");
    assertEq(SRS.dueCount(map, NOW), 2);
  });

  test("buildReview prefers pool, falls back to generated MCQ", function () {
    var meta = {
      a: { term: "Alpha", def: "First letter" },
      b: { term: "Beta", def: "Second letter" },
      c: { term: "Gamma", def: "Third letter" },
      d: { term: "Delta", def: "Fourth letter" }
    };
    var pool = { a: [{ id: "x1", type: "mcq", concept: "a", prompt: "?", choices: ["1", "2"], answer: 0, explain: "e" }] };
    var due = [
      { concept: "a", box: 1, due: 0 },
      { concept: "b", box: 1, due: 0 }
    ];
    var rng = Util.seededRng(1);
    var exercises = SRS.buildReview(due, meta, pool, { max: 10, rng: rng });
    assertEq(exercises.length, 2);
    for (var i = 0; i < exercises.length; i++) {
      var ex = exercises[i];
      if (ex.concept === "b") {
        assertEq(ex.type, "mcq");
        assertEq(ex.choices[ex.answer], "Beta", "generated MCQ keys the right term");
        assertEq(ex.choices.length, 4);
      }
    }
  });

  test("genDefinitionMcq builds valid distractors", function () {
    var meta = {
      a: { term: "Alpha", def: "First" },
      b: { term: "Beta", def: "Second" },
      c: { term: "Gamma", def: "Third" },
      d: { term: "Delta", def: "Fourth" },
      e: { term: "Epsilon", def: "Fifth" }
    };
    var rng = Util.seededRng(9);
    var ex = SRS.genDefinitionMcq("c", meta, Object.keys(meta), rng);
    assertEq(ex.choices.length, 4);
    assertEq(ex.choices[ex.answer], "Gamma");
    var unique = {};
    for (var i = 0; i < ex.choices.length; i++) unique[ex.choices[i]] = true;
    assertEq(Object.keys(unique).length, 4, "choices unique");
  });

  /* ================= Engine ================= */
  suite("Engine (session)");

  function mcq(id, concept) {
    return { id: id, type: "mcq", concept: concept || "c1", prompt: "?", choices: ["right", "wrong1", "wrong2"], answer: 0, explain: "because" };
  }

  test("grade: mcq / scenario / truefalse", function () {
    assert(Engine.grade(mcq("m1"), 0));
    assert(!Engine.grade(mcq("m1"), 1));
    var sc = { type: "scenario", choices: ["a", "b"], answer: 1 };
    assert(Engine.grade(sc, 1));
    var tfTrue = { type: "truefalse", answer: true };
    assert(Engine.grade(tfTrue, 0), "True choice index 0");
    assert(!Engine.grade(tfTrue, 1));
    var tfFalse = { type: "truefalse", answer: false };
    assert(Engine.grade(tfFalse, 1), "False choice index 1");
  });

  test("grade: fillblank is case/space insensitive", function () {
    var ex = { type: "fillblank", answer: "systematic" };
    assert(Engine.grade(ex, "systematic"));
    assert(Engine.grade(ex, "  Systematic "));
    assert(!Engine.grade(ex, "random"));
  });

  test("grade: order requires exact permutation", function () {
    var ex = { type: "order", items: ["a", "b", "c"], correctOrder: [0, 1, 2] };
    assert(Engine.grade(ex, [0, 1, 2]));
    assert(!Engine.grade(ex, [0, 2, 1]));
    assert(!Engine.grade(ex, [0, 1]));
    assert(!Engine.grade(ex, null));
  });

  test("grade: match correct only when no mistakes", function () {
    var ex = { type: "match", pairs: [["a", "1"]] };
    assert(Engine.grade(ex, { mistakes: 0 }));
    assert(!Engine.grade(ex, { mistakes: 2 }));
  });

  test("grade: typein closed — case/space tolerant, accept list, numeric commas", function () {
    var ex = { type: "typein", answer: "paraphrase", accept: ["paraphrasing"] };
    assert(Engine.grade(ex, "Paraphrase"));
    assert(Engine.grade(ex, "  paraphrasing  "));
    assert(Engine.grade(ex, "paraphrase."), "trailing period tolerated");
    assert(!Engine.grade(ex, "quotation"));
    var num = { type: "typein", answer: "4000", accept: ["4,000"] };
    assert(Engine.grade(num, "4000"));
    assert(Engine.grade(num, "4,000"));
    assert(!Engine.grade(num, "400"));
  });

  test("grade: typein open — rubric checks with hints", function () {
    var ex = {
      type: "typein",
      open: true,
      checks: [
        { kind: "regex", pattern: "^(to what extent|how)", flags: "i", hint: "start with a stem" },
        { kind: "includes", s: "?", hint: "end with ?" },
        { kind: "minWords", n: 6, hint: "6+ words" }
      ]
    };
    assert(Engine.grade(ex, "To what extent does homework improve grades?"));
    assert(!Engine.grade(ex, "Homework is bad"));
    var res = Engine.evaluateChecks(ex.checks, "Homework is bad");
    assertEq(res.failed.length, 3, "all three hints returned");
    assertEq(res.failed[0], "start with a stem");
    var numCheck = Engine.evaluateChecks([{ kind: "number", min: 4, max: 6, hint: "between 4 and 6" }], "5");
    assert(numCheck.pass, "number check in range");
    assert(!Engine.evaluateChecks([{ kind: "maxWords", n: 3, hint: "short" }], "one two three four").pass);
  });

  test("info cards: always pass, never scored, never cost hearts", function () {
    assert(Engine.grade({ type: "info" }, null));
    var s = Engine.createSession(
      [{ id: "i1", type: "info", title: "T", text: "..." }, mcq("m1")],
      "lesson",
      { hearts: 5 }
    );
    var ev = Engine.submit(s, null);
    assert(ev.correct && ev.info, "info event flagged");
    assertEq(s.results.length, 0, "info not in results");
    assertEq(s.hearts, 5);
    Engine.submit(s, 0);
    assert(s.done);
    assertEq(Engine.accuracy(s), 100, "accuracy over graded items only");
    assert(Engine.rewards(s, 0).perfect, "info doesn't break perfect");
  });

  test("lesson flow: wrong answers requeue and cost a heart", function () {
    var s = Engine.createSession([mcq("m1", "a"), mcq("m2", "b")], "lesson", { hearts: 5 });
    assertEq(Engine.current(s).id, "m1");
    var ev = Engine.submit(s, 1); // wrong
    assert(!ev.correct);
    assert(ev.requeued, "requeued to end");
    assertEq(s.hearts, 4);
    assertEq(Engine.current(s).id, "m2", "moved to next");
    Engine.submit(s, 0); // m2 correct
    assertEq(Engine.current(s).id, "m1", "m1 comes back");
    var ev2 = Engine.submit(s, 0); // m1 correct on retry
    assert(ev2.correct);
    assert(s.done);
    assertEq(s.firstTryCorrect, 1);
    assertEq(s.firstTryWrong, 1);
    assertEq(s.results.length, 2, "only first tries recorded");
    assertEq(Engine.accuracy(s), 50);
  });

  test("match mistakes never cost hearts", function () {
    var m = { id: "mt", type: "match", concept: "c", pairs: [["a", "1"], ["b", "2"]] };
    var s = Engine.createSession([m], "lesson", { hearts: 5 });
    var ev = Engine.submit(s, { mistakes: 3 });
    assert(!ev.correct);
    assertEq(s.hearts, 5, "hearts untouched");
    assert(s.done, "match not requeued");
  });

  test("session fails at zero hearts with work remaining", function () {
    var s = Engine.createSession([mcq("m1"), mcq("m2"), mcq("m3")], "lesson", { hearts: 1 });
    var ev = Engine.submit(s, 1);
    assert(ev.failed, "failed flag");
    assert(s.failed);
    assertDeepEq(Engine.rewards(s, 0).xp, 0, "no rewards on fail");
  });

  test("exam mode: no requeue, hearts on", function () {
    var s = Engine.createSession([mcq("m1"), mcq("m2")], "exam", { hearts: 5 });
    var ev = Engine.submit(s, 1); // wrong
    assert(!ev.requeued, "exam never requeues");
    assertEq(s.hearts, 4);
    Engine.submit(s, 0);
    assert(s.done);
    assertEq(Engine.accuracy(s), 50);
  });

  test("placement mode: heartless, no requeue", function () {
    var s = Engine.createSession([mcq("m1"), mcq("m2")], "placement", {});
    assertEq(s.hearts, null);
    Engine.submit(s, 1);
    Engine.submit(s, 0);
    assert(s.done);
  });

  test("review mode: heartless with requeue", function () {
    var s = Engine.createSession([mcq("m1")], "review", {});
    assertEq(s.hearts, null);
    var ev = Engine.submit(s, 2);
    assert(ev.requeued);
    Engine.submit(s, 0);
    assert(s.done);
  });

  test("rewards: perfect bonus and streak bonus capped", function () {
    var s = Engine.createSession([mcq("m1")], "lesson", { hearts: 5 });
    Engine.submit(s, 0);
    var r = Engine.rewards(s, 3);
    assert(r.perfect);
    assertEq(r.xp, Engine.REWARDS.lesson.xp + Engine.PERFECT_BONUS.xp);
    assertEq(r.crystals, Engine.REWARDS.lesson.crystals + Engine.PERFECT_BONUS.crystals + 3);
    var r2 = Engine.rewards(s, 99);
    assertEq(r2.crystals, Engine.REWARDS.lesson.crystals + Engine.PERFECT_BONUS.crystals + 5, "streak bonus caps at 5");
  });

  test("empty session is done immediately", function () {
    var s = Engine.createSession([], "lesson", { hearts: 5 });
    assert(s.done);
    assertEq(Engine.progress(s), 1);
  });

  test("placementOutcome maps score bands to skips", function () {
    var lessons = ["l1", "l2", "l3", "l4", "l5"];
    assertDeepEq(Engine.placementOutcome(3, 12, lessons).skipLessons, [], "low score no skip");
    assertEq(Engine.placementOutcome(3, 12, lessons).label, "Explorer");
    var inv = Engine.placementOutcome(5, 12, lessons);
    assertEq(inv.label, "Investigator");
    assertDeepEq(inv.skipLessons, ["l1"]);
    var sch = Engine.placementOutcome(8, 12, lessons);
    assertEq(sch.label, "Scholar");
    assertDeepEq(sch.skipLessons, ["l1", "l2"]);
    var res = Engine.placementOutcome(11, 12, lessons);
    assertEq(res.label, "Researcher");
    assertDeepEq(res.skipLessons, ["l1", "l2", "l3"]);
    assertDeepEq(Engine.placementOutcome(12, 12, ["only"]).skipLessons, [], "never skips past last lesson");
    assertEq(Engine.placementOutcome(0, 0, lessons).level, 0, "zero total safe");
  });
})(typeof window !== "undefined" ? window : globalThis);
