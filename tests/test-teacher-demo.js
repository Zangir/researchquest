/* Tests: teacher analytics + demo seeder (integration over real curriculum) */
(function (global) {
  "use strict";

  var Util = global.RQ.Util;
  var Store = global.RQ.Store;
  var Engine = global.RQ.Engine;
  var Teacher = global.RQ.Teacher;
  var Demo = global.RQ.Demo;
  var data = global.RQ_DATA;

  var NOW = new Date(2026, 6, 17, 10, 0).getTime();

  function mcq(id, concept) {
    return { id: id, type: "mcq", concept: concept, prompt: "?", choices: ["right", "wrong"], answer: 0, explain: "" };
  }

  suite("Teacher analytics");

  test("progressFraction counts done nodes", function () {
    Store.init(Store.memoryBackend());
    var u = Store.createUser({ role: "student", name: "A" }, NOW);
    var nodes = data.chapter.nodes;
    assertEq(Teacher.progressFraction(u, nodes), 0);
    Store.setNodeDone(u, nodes[0].id, 90, NOW);
    Store.setNodeDone(u, nodes[1].id, 80, NOW);
    assertEq(Teacher.progressFraction(u, nodes), 2 / nodes.length);
  });

  test("weakestConcepts sorts by mistakes", function () {
    Store.init(Store.memoryBackend());
    var u = Store.createUser({ role: "student", name: "B" }, NOW);
    var s = Engine.createSession(
      [mcq("e1", "plagiarism"), mcq("e2", "citation"), mcq("e3", "plagiarism")],
      "exam",
      { hearts: 9 }
    );
    Engine.submit(s, 1); // plagiarism wrong
    Engine.submit(s, 1); // citation wrong
    Engine.submit(s, 1); // plagiarism wrong again
    Store.applySessionResult(u, s, "x", NOW);
    var weak = Teacher.weakestConcepts(u, data.concepts, 3);
    assertEq(weak[0].concept, "plagiarism");
    assertEq(weak[0].wrong, 2);
    assertEq(weak[0].term, "Plagiarism", "uses glossary term");
  });

  test("classConceptStats aggregates accuracy across students", function () {
    Store.init(Store.memoryBackend());
    var t = Store.createUser({ role: "teacher", name: "T" }, NOW);
    Store.createClass(t.id, "C", "ZZZZZ");
    var u1 = Store.createUser({ role: "student", name: "S1", classCode: "ZZZZZ" }, NOW);
    var u2 = Store.createUser({ role: "student", name: "S2", classCode: "ZZZZZ" }, NOW);
    var s1 = Engine.createSession([mcq("a", "research")], "exam", { hearts: 9 });
    Engine.submit(s1, 0); // correct
    Store.applySessionResult(u1, s1, "n1", NOW);
    var s2 = Engine.createSession([mcq("b", "research")], "exam", { hearts: 9 });
    Engine.submit(s2, 1); // wrong
    Store.applySessionResult(u2, s2, "n2", NOW);

    var stats = Teacher.classConceptStats(Store.classStudents("ZZZZZ"), data.concepts);
    assertEq(stats.length, 1);
    assertEq(stats[0].concept, "research");
    assertEq(stats[0].accuracy, 50, "1 of 2 correct");
    assertEq(stats[0].students, 2);
  });

  test("classKpis computes averages and activity", function () {
    Store.init(Store.memoryBackend());
    var t = Store.createUser({ role: "teacher", name: "T" }, NOW);
    Store.createClass(t.id, "C", "YYYYY");
    var u1 = Store.createUser({ role: "student", name: "S1", classCode: "YYYYY" }, NOW - 30 * Util.DAY_MS);
    u1.activity[Util.dayKey(NOW - Util.DAY_MS)] = 20; // active yesterday
    var u2 = Store.createUser({ role: "student", name: "S2", classCode: "YYYYY" }, NOW - 30 * Util.DAY_MS);
    u2.activity[Util.dayKey(NOW - 20 * Util.DAY_MS)] = 10; // inactive 20 days
    var kpis = Teacher.classKpis(Store.classStudents("YYYYY"), data.chapter.nodes, NOW);
    assertEq(kpis.students, 2);
    assertEq(kpis.activeThisWeek, 1);
  });

  suite("Demo seeder");

  test("seed creates teacher, class QUEST1, six students with progress", function () {
    Store.init(Store.memoryBackend());
    var res = Demo.seed(NOW);
    assert(res, "seed ran");
    assert(Store.classByCode("QUEST1"), "class exists");
    var students = Store.classStudents("QUEST1");
    assertEq(students.length, 6);
    var withProgress = students.filter(function (s) {
      return Object.keys(s.progress).length > 0;
    });
    assert(withProgress.length >= 4, "most demo students have progress");
    var teacher = Store.user(Store.classByCode("QUEST1").teacherId);
    assertEq(teacher.role, "teacher");
    assertEq(teacher.name, "Ms. Rivera");
  });

  test("seed creates mentor threads (one answered, one open)", function () {
    Store.init(Store.memoryBackend());
    Demo.seed(NOW);
    var threads = Store.classThreads(["QUEST1"]);
    assert(threads.length >= 2, "2+ threads");
    var open = threads.filter(function (t) { return t.status === "open"; });
    var answered = threads.filter(function (t) { return t.status === "answered"; });
    assert(open.length >= 1, "open thread exists");
    assert(answered.length >= 1, "answered thread exists");
    assert(answered[0].messages.length >= 2, "answered thread has a reply");
  });

  test("seed is idempotent", function () {
    Store.init(Store.memoryBackend());
    assert(Demo.seed(NOW), "first seed runs");
    assertEq(Demo.seed(NOW), null, "second seed is a no-op");
    assertEq(Store.classStudents("QUEST1").length, 6, "no duplicates");
  });

  test("demo students have coherent analytics (dashboard-ready)", function () {
    Store.init(Store.memoryBackend());
    Demo.seed(NOW);
    var students = Store.classStudents("QUEST1");
    var nodes = data.chapter.nodes;
    for (var i = 0; i < students.length; i++) {
      var sum = Teacher.studentSummary(students[i], nodes, data.concepts, NOW);
      assert(sum.progress >= 0 && sum.progress <= 1, "progress in range");
      assert(sum.xp >= 0, "xp non-negative");
      assert(sum.lastActive <= NOW + Util.DAY_MS, "lastActive sane");
      assert(sum.placement, "placement label set");
    }
    var stats = Teacher.classConceptStats(students, data.concepts);
    assert(stats.length >= 5, "class heatmap has 5+ concepts, got " + stats.length);
  });

  test("full student journey completes ALL courses (every block works)", function () {
    Store.init(Store.memoryBackend());
    var u = Store.createUser({ role: "student", name: "Journey" }, NOW);
    Store.login(u.id);
    var nodes = data.allNodes;
    var when = NOW;
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      var mode = node.kind === "exam" ? "exam" : node.kind === "gate" || node.kind === "applied" ? "practice" : "lesson";
      var s = Engine.createSession(node.exercises, mode, { hearts: 99 });
      var guard = 0;
      while (!s.done && !s.failed && guard++ < 400) {
        Engine.submit(s, Demo.correctAnswerFor(Engine.current(s)));
      }
      assert(s.done && !s.failed, node.course + "/" + node.id + " completes");
      var res = Store.applySessionResult(u, s, node.id, when);
      assert(res.perfect, node.id + " perfect run");
      when += Util.DAY_MS;
    }
    assertEq(Teacher.progressFraction(u, nodes), 1, "all courses 100%");
    assert(u.badges.chapter1, "chapter champion earned");
    assert(u.badges.streak7, "7-day streak from daily play");
    assert(u.economy.crystals >= 100, "crystals accumulate");
    assert(u.badges.crystals100, "collector badge");
    // Course-completion auto slots now fill the portfolio.
    var slots = data.portfolioSlots.filter(function (sl) { return sl.kind === "auto"; });
    slots.forEach(function (slot) {
      var p = u.progress[slot.node];
      assert(p && p.status === "done", slot.id + " certificate earned");
    });
  });

  test("demo seeds Aliya's portfolio (wizard done, contest submitted)", function () {
    Store.init(Store.memoryBackend());
    Demo.seed(NOW);
    var students = Store.classStudents("QUEST1");
    var aliya = students[0];
    var ws = Store.wizardState(aliya, "project1");
    assert(ws && ws.done, "Aliya's research project completed");
    assert(ws.answers.rq && ws.answers.rq.indexOf("?") !== -1, "artifact holds a real RQ");
    assertEq(aliya.portfolio.contests.daryn.status, "submitted", "contest goal advanced");
    assert(aliya.badges.scientist, "Real Researcher badge");
    assert(Store.portfolioStrength(aliya, data.portfolioSlots) > 0, "strength meter moves");
  });
})(typeof window !== "undefined" ? window : globalThis);
