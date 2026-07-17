/* Tests: cross-module user-flow integration (path unlocking, multi-day SRS,
 * review building over the real curriculum). */
(function (global) {
  "use strict";

  var Util = global.RQ.Util;
  var Store = global.RQ.Store;
  var Engine = global.RQ.Engine;
  var SRS = global.RQ.SRS;
  var VStudent = global.RQ.VStudent;
  var data = global.RQ_DATA;

  var NOW = new Date(2026, 6, 17, 10, 0).getTime();

  function correctAnswerFor(ex) {
    switch (ex.type) {
      case "mcq":
      case "scenario":
        return ex.answer;
      case "truefalse":
        return ex.answer ? 0 : 1;
      case "fillblank":
        return ex.answer;
      case "order":
        return ex.correctOrder.slice();
      case "match":
        return { mistakes: 0 };
      default:
        return null;
    }
  }

  function playNode(user, node, mode, when, wrongConceptSet) {
    var s = Engine.createSession(node.exercises, mode, { hearts: 99 });
    var guard = 0;
    var wronged = {};
    while (!s.done && !s.failed && guard++ < 400) {
      var ex = Engine.current(s);
      var makeWrong = wrongConceptSet && wrongConceptSet[ex.concept] && !wronged[ex.id] && ex.type === "mcq";
      if (makeWrong) {
        wronged[ex.id] = true;
        Engine.submit(s, (ex.answer + 1) % ex.choices.length);
      } else {
        Engine.submit(s, correctAnswerFor(ex));
      }
    }
    return Store.applySessionResult(user, s, node.id, when);
  }

  suite("Flows: path unlocking");

  test("fresh student: only first lesson available", function () {
    Store.init(Store.memoryBackend());
    var u = Store.createUser({ role: "student", name: "N" }, NOW);
    var states = VStudent.nodeStates(u, data.chapter.nodes);
    assertDeepEq(states, ["available", "locked", "locked", "locked", "locked", "locked", "locked", "locked"]);
  });

  test("placement skip-2 unlocks lesson 3, gate stays gated", function () {
    Store.init(Store.memoryBackend());
    var u = Store.createUser({ role: "student", name: "P" }, NOW);
    Store.applyPlacement(u, Engine.placementOutcome(8, 12, data.lessonOrder), NOW);
    var states = VStudent.nodeStates(u, data.chapter.nodes);
    assertDeepEq(states, ["done", "done", "available", "locked", "locked", "locked", "locked", "locked"]);
  });

  test("completing nodes unlocks strictly in path order through the exam", function () {
    Store.init(Store.memoryBackend());
    var u = Store.createUser({ role: "student", name: "O" }, NOW);
    var nodes = data.chapter.nodes;
    for (var i = 0; i < nodes.length; i++) {
      var states = VStudent.nodeStates(u, nodes);
      assertEq(states[i], "available", "node " + i + " (" + nodes[i].id + ") available in turn");
      var mode = nodes[i].kind === "exam" ? "exam" : nodes[i].kind === "lesson" ? "lesson" : "practice";
      playNode(u, nodes[i], mode, NOW + i * Util.DAY_MS);
    }
    var finalStates = VStudent.nodeStates(u, nodes);
    for (var j = 0; j < finalStates.length; j++) assertEq(finalStates[j], "done");
  });

  test("max placement never skips the gate or later lessons", function () {
    Store.init(Store.memoryBackend());
    var u = Store.createUser({ role: "student", name: "M" }, NOW);
    Store.applyPlacement(u, Engine.placementOutcome(12, 12, data.lessonOrder), NOW);
    var states = VStudent.nodeStates(u, data.chapter.nodes);
    assertDeepEq(states.slice(0, 4), ["done", "done", "done", "available"], "gate is the first live node");
    assertEq(states[4], "locked", "l4 not skipped");
  });

  suite("Flows: spaced repetition across days");

  test("concepts come back on later days; mistakes come back sooner", function () {
    Store.init(Store.memoryBackend());
    var u = Store.createUser({ role: "student", name: "R" }, NOW);
    var l1 = data.chapter.nodes[0];

    // Day 0: complete lesson 1 perfectly → everything lands in box 2.
    playNode(u, l1, "lesson", NOW);
    assertEq(SRS.dueCount(u.srs, NOW), 0, "nothing due right after");
    var day1 = NOW + Util.DAY_MS;
    assert(SRS.dueCount(u.srs, day1) >= 4, "l1 concepts due next day");

    // Day 1: review — one concept answered wrong, rest right.
    var due = SRS.dueConcepts(u.srs, day1);
    var wrongConcept = due[0].concept;
    var exercises = SRS.buildReview(due, data.concepts, data.exercisesByConcept, { max: 10, rng: Util.seededRng(5) });
    var s = Engine.createSession(exercises, "review", {});
    var guard = 0;
    while (!s.done && guard++ < 100) {
      var ex = Engine.current(s);
      if (ex.concept === wrongConcept && !s.results.some(function (r) { return r.concept === wrongConcept; })) {
        Engine.submit(s, ex.type === "mcq" || ex.type === "scenario" ? (ex.answer + 1) % ex.choices.length : correctAnswerFor(ex));
      } else {
        Engine.submit(s, correctAnswerFor(ex));
      }
    }
    Store.applySessionResult(u, s, null, day1);

    assertEq(u.srs[wrongConcept].box, 1, "missed concept dropped to box 1");
    assertEq(Util.daysBetween(day1, u.srs[wrongConcept].due), 0, "missed concept due same day");
    var day2 = NOW + 2 * Util.DAY_MS;
    var dueDay2 = SRS.dueConcepts(u.srs, day2).map(function (i) { return i.concept; });
    assert(dueDay2.indexOf(wrongConcept) !== -1, "missed concept back in the queue");
    assertEq(dueDay2[0], wrongConcept, "weakest concept surfaces first");
  });

  test("review builder over real curriculum yields gradeable exercises", function () {
    Store.init(Store.memoryBackend());
    var u = Store.createUser({ role: "student", name: "B" }, NOW);
    // Seed three weak concepts directly.
    SRS.record(u.srs, "research-question", false, NOW);
    SRS.record(u.srs, "plagiarism", false, NOW);
    SRS.record(u.srs, "viva-voce", false, NOW);
    Store.login(u.id);
    var exercises = VStudent.buildReviewExercises(u, false);
    assert(exercises.length === 3, "one exercise per due concept, got " + exercises.length);
    for (var i = 0; i < exercises.length; i++) {
      var ex = exercises[i];
      assert(Engine.grade(ex, correctAnswerFor(ex)), "review exercise " + i + " self-grades");
      assert(data.concepts[ex.concept], "tagged with real concept");
    }
  });

  test("free practice works even with an empty SRS", function () {
    Store.init(Store.memoryBackend());
    var u = Store.createUser({ role: "student", name: "F" }, NOW);
    Store.login(u.id);
    var exercises = VStudent.buildReviewExercises(u, true);
    assert(exercises.length >= 6, "free practice builds a session, got " + exercises.length);
    for (var i = 0; i < exercises.length; i++) {
      assert(Engine.grade(exercises[i], correctAnswerFor(exercises[i])), "free exercise " + i + " self-grades");
    }
  });

  suite("Flows: audit regressions");

  test("failed sessions still record SRS + mistakes (B-8)", function () {
    Store.init(Store.memoryBackend());
    var u = Store.createUser({ role: "student", name: "FX" }, NOW);
    var exs = [
      { id: "f1", type: "mcq", concept: "criteria", lesson: "l5", prompt: "?", choices: ["a", "b", "c"], answer: 0, explain: "" },
      { id: "f2", type: "mcq", concept: "rpf", lesson: "l5", prompt: "?", choices: ["a", "b", "c"], answer: 0, explain: "" }
    ];
    var s = Engine.createSession(exs, "exam", { hearts: 5 });
    Engine.submit(s, 1); // wrong
    Engine.submit(s, 0); // right
    // Simulate a below-pass-mark exam: applySessionResult is NOT called.
    Store.recordSessionSrs(u, s, NOW);
    assertEq(u.srs.criteria.box, 1, "missed concept lands in box 1");
    assertEq(u.mistakes.criteria, 1, "mistake logged for teacher analytics");
    assertEq(u.srs.rpf.box, 2, "correct concept still advances");
    assertEq(u.economy.xp, 0, "no rewards on a failed session");
  });

  test("progress bar stays honest while requeued misses are pending (B-14)", function () {
    var exs = [
      { id: "p1", type: "mcq", concept: "research", prompt: "?", choices: ["a", "b"], answer: 0, explain: "" },
      { id: "p2", type: "mcq", concept: "research", prompt: "?", choices: ["a", "b"], answer: 0, explain: "" }
    ];
    var s = Engine.createSession(exs, "lesson", { hearts: 5 });
    assertEq(Engine.progress(s), 0);
    Engine.submit(s, 1); // wrong → requeued
    assertEq(Engine.progress(s), 0, "miss does not advance the bar");
    Engine.submit(s, 0); // p2 right
    assertEq(Engine.progress(s), 0.5);
    Engine.submit(s, 0); // p1 retry right
    assertEq(Engine.progress(s), 1);
    assert(s.done);
  });

  test("skipping placement grants no Pathfinder badge; taking it does (B-16)", function () {
    Store.init(Store.memoryBackend());
    var skipper = Store.createUser({ role: "student", name: "SK" }, NOW);
    var badge = Store.applyPlacement(skipper, Engine.placementOutcome(0, 0, []), NOW);
    assertEq(badge, null, "no badge returned on skip");
    assertEq(skipper.badges.placement, undefined, "no badge stored on skip");

    var taker = Store.createUser({ role: "student", name: "TK" }, NOW);
    var badge2 = Store.applyPlacement(taker, Engine.placementOutcome(6, 12, data.lessonOrder), NOW);
    assert(badge2 && badge2.id === "placement", "badge granted for the real quiz");
  });

  test("crystals100 badge detected when placement reward crosses 100 (audit gap)", function () {
    Store.init(Store.memoryBackend());
    var u = Store.createUser({ role: "student", name: "CR" }, NOW);
    u.economy.crystals = 105;
    Store.applyPlacement(u, Engine.placementOutcome(6, 12, data.lessonOrder), NOW);
    assert(u.badges.crystals100, "collector badge granted outside a session");
  });

  test("true/false answers are mixed, not a constant pattern (B-1 adjacent)", function () {
    var trues = 0;
    var falses = 0;
    for (var i = 0; i < data.lessons.length; i++) {
      for (var e = 0; e < data.lessons[i].exercises.length; e++) {
        var ex = data.lessons[i].exercises[e];
        if (ex.type === "truefalse") {
          if (ex.answer) trues += 1;
          else falses += 1;
        }
      }
    }
    assert(trues >= 2, "at least 2 TRUE answers, got " + trues);
    assert(falses >= 2, "at least 2 FALSE answers, got " + falses);
  });

  suite("Flows: hearts & review interplay");

  test("failing a lesson costs hearts; review restores one; lesson can resume", function () {
    Store.init(Store.memoryBackend());
    var u = Store.createUser({ role: "student", name: "H" }, NOW);
    Store.login(u.id);
    var l1 = data.chapter.nodes[0];

    // Burn all 5 hearts on lesson mistakes (match excluded from heart loss).
    var s = Engine.createSession(l1.exercises, "lesson", { hearts: Store.heartsNow(u, NOW) });
    var guard = 0;
    while (!s.failed && !s.done && guard++ < 200) {
      var ex = Engine.current(s);
      if (ex.type === "match") Engine.submit(s, { mistakes: 0 });
      else if (ex.type === "mcq" || ex.type === "scenario" || ex.type === "truefalse") Engine.submit(s, 99);
      else if (ex.type === "fillblank") Engine.submit(s, "__wrong__");
      else Engine.submit(s, []);
    }
    assert(s.failed, "session failed at 0 hearts");
    u.economy.hearts = 0;
    u.economy.heartsTs = NOW;

    // A review session gives one heart back.
    var due = [{ concept: "research", box: 1, due: NOW }];
    var reviewExs = SRS.buildReview(due, data.concepts, data.exercisesByConcept, { max: 3, rng: Util.seededRng(2) });
    var rs = Engine.createSession(reviewExs, "review", {});
    guard = 0;
    while (!rs.done && guard++ < 50) Engine.submit(rs, correctAnswerFor(Engine.current(rs)));
    Store.applySessionResult(u, rs, null, NOW + 60000);
    assertEq(u.economy.hearts, 1, "review restored exactly one heart");

    // And time alone restores the rest.
    assertEq(Store.heartsNow(u, NOW + 10 * 3600 * 1000), 5, "full regen after 10h");
  });
})(typeof window !== "undefined" ? window : globalThis);
