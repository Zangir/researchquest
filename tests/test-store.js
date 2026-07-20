/* Tests: store — accounts, classes, hearts, streaks, rewards, mentor Q&A */
(function (global) {
  "use strict";

  var Util = global.RQ.Util;
  var Store = global.RQ.Store;
  var Engine = global.RQ.Engine;

  var NOW = new Date(2026, 6, 17, 10, 0).getTime();
  var HOUR = 3600 * 1000;

  function fresh() {
    Store.init(Store.memoryBackend());
    return Store.state();
  }

  function mcq(id, concept) {
    return { id: id, type: "mcq", concept: concept || "research", prompt: "?", choices: ["right", "wrong"], answer: 0, explain: "" };
  }

  function playPerfectLesson(user, nodeId, when, count) {
    var exs = [];
    for (var i = 0; i < (count || 3); i++) exs.push(mcq(nodeId + "_e" + i, "research"));
    var s = Engine.createSession(exs, "lesson", { hearts: 5 });
    while (!s.done) Engine.submit(s, 0);
    return Store.applySessionResult(user, s, nodeId, when);
  }

  suite("Store: accounts & classes");

  test("createUser / login / currentUser round-trip", function () {
    fresh();
    var u = Store.createUser({ role: "student", name: "Alex", avatar: "🦊" }, NOW);
    assertEq(Store.currentUser(), null);
    Store.login(u.id);
    assertEq(Store.currentUser().name, "Alex");
    Store.logout();
    assertEq(Store.currentUser(), null);
    assertThrows(function () {
      Store.login("nope");
    });
  });

  test("state persists through backend JSON round-trip", function () {
    var backend = Store.memoryBackend();
    Store.init(backend);
    var u = Store.createUser({ role: "student", name: "Kim" }, NOW);
    Store.login(u.id);
    // Re-init from the same backend (fresh cache) — like a page reload.
    Store.init(backend);
    assertEq(Store.currentUser().name, "Kim");
  });

  test("classes: create, join by code, roster", function () {
    fresh();
    var t = Store.createUser({ role: "teacher", name: "Ms. T" }, NOW);
    var klass = Store.createClass(t.id, "IB 2027", "ABC12");
    assertEq(Store.classByCode("abc12").name, "IB 2027", "case-insensitive lookup");
    Store.createUser({ role: "student", name: "S1", classCode: "ABC12" }, NOW);
    Store.createUser({ role: "student", name: "S2", classCode: "ABC12" }, NOW);
    Store.createUser({ role: "student", name: "S3", classCode: null }, NOW);
    assertEq(Store.classStudents("ABC12").length, 2);
    assertEq(Store.teacherClasses(t.id).length, 1);
    assertEq(klass.code, "ABC12");
  });

  test("genClassCode: 5 chars from safe alphabet, unique", function () {
    fresh();
    var rng = Util.seededRng(3);
    var code = Store.genClassCode(rng);
    assertEq(code.length, 5);
    assert(/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{5}$/.test(code), "alphabet excludes lookalikes");
  });

  suite("Store: hearts");

  test("hearts regenerate 1 per hour up to max", function () {
    fresh();
    var u = Store.createUser({ role: "student", name: "H" }, NOW);
    u.economy.hearts = 2;
    u.economy.heartsTs = NOW;
    assertEq(Store.heartsNow(u, NOW + 130 * 60000), 4, "130min → +2");
    var remaining = Store.msToNextHeart(u, NOW + 130 * 60000);
    assertEq(remaining, 50 * 60000, "50 minutes to next");
    assertEq(Store.heartsNow(u, NOW + 100 * HOUR), 5, "caps at max");
  });

  test("buyHeartRefill spends crystals only when affordable", function () {
    fresh();
    var u = Store.createUser({ role: "student", name: "H" }, NOW);
    u.economy.hearts = 1;
    u.economy.crystals = 10;
    assertEq(Store.buyHeartRefill(u, NOW), false);
    u.economy.crystals = Store.HEART_REFILL_COST + 20;
    assertEq(Store.buyHeartRefill(u, NOW), true);
    assertEq(u.economy.hearts, Store.HEART_MAX);
    assertEq(u.economy.crystals, 20);
  });

  suite("Store: streaks");

  test("streak grows on consecutive days, once per day", function () {
    fresh();
    var u = Store.createUser({ role: "student", name: "S" }, NOW);
    assertEq(Store.touchStreak(u, NOW), 1);
    assertEq(Store.touchStreak(u, NOW + HOUR), 1, "same day no double count");
    assertEq(Store.touchStreak(u, NOW + Util.DAY_MS), 2);
    assertEq(Store.touchStreak(u, NOW + 2 * Util.DAY_MS), 3);
  });

  test("missed day resets streak (no freeze)", function () {
    fresh();
    var u = Store.createUser({ role: "student", name: "S" }, NOW);
    Store.touchStreak(u, NOW);
    Store.touchStreak(u, NOW + Util.DAY_MS);
    assertEq(Store.touchStreak(u, NOW + 3 * Util.DAY_MS), 1, "gap of 2 days resets");
  });

  test("streak freeze survives one missed day and is consumed", function () {
    fresh();
    var u = Store.createUser({ role: "student", name: "S" }, NOW);
    u.economy.freezes = 1;
    Store.touchStreak(u, NOW);
    Store.touchStreak(u, NOW + Util.DAY_MS); // streak 2
    assertEq(Store.touchStreak(u, NOW + 3 * Util.DAY_MS), 3, "freeze bridges the gap");
    assertEq(u.economy.freezes, 0, "freeze consumed");
  });

  test("streakAlive reflects breaks without mutating", function () {
    fresh();
    var u = Store.createUser({ role: "student", name: "S" }, NOW);
    Store.touchStreak(u, NOW);
    assertEq(Store.streakAlive(u, NOW + Util.DAY_MS), 1, "next day still alive");
    assertEq(Store.streakAlive(u, NOW + 3 * Util.DAY_MS), 0, "broken");
    assertEq(u.streak.count, 1, "not mutated");
  });

  test("buyStreakFreeze caps at 2", function () {
    fresh();
    var u = Store.createUser({ role: "student", name: "S" }, NOW);
    u.economy.crystals = 1000;
    assert(Store.buyStreakFreeze(u));
    assert(Store.buyStreakFreeze(u));
    assertEq(Store.buyStreakFreeze(u), false, "max 2 held");
    assertEq(u.economy.crystals, 1000 - 2 * Store.STREAK_FREEZE_COST);
  });

  suite("Store: session results & badges");

  test("applySessionResult grants rewards, SRS, progress, badges", function () {
    fresh();
    var u = Store.createUser({ role: "student", name: "P" }, NOW);
    Store.login(u.id);
    var res = playPerfectLesson(u, "l1", NOW, 3);
    assert(res.perfect);
    assertEq(res.accuracy, 100);
    assertEq(u.economy.xp, res.xp);
    assertEq(u.economy.crystals, res.crystals);
    assertEq(u.progress.l1.status, "done");
    assertEq(u.progress.l1.bestScore, 100);
    assertEq(u.counters.lessons, 1);
    assert(u.srs.research, "SRS seeded");
    assertEq(u.srs.research.box, 2, "one box move per concept per session, even with 3 exercises");
    assertEq(u.activity[Util.dayKey(NOW)], res.xp, "activity log");
    var badgeIds = Object.keys(u.badges);
    assert(badgeIds.indexOf("first_lesson") !== -1, "first_lesson badge");
    assert(badgeIds.indexOf("perfect") !== -1, "perfect badge");
  });

  test("mistakes feed the mistake log for teacher analytics", function () {
    fresh();
    var u = Store.createUser({ role: "student", name: "M" }, NOW);
    var s = Engine.createSession([mcq("e1", "plagiarism"), mcq("e2", "citation")], "lesson", { hearts: 5 });
    Engine.submit(s, 1); // wrong on plagiarism → requeued
    Engine.submit(s, 0); // citation right
    Engine.submit(s, 0); // plagiarism retry right
    Store.applySessionResult(u, s, "l4", NOW);
    assertEq(u.mistakes.plagiarism, 1);
    assertEq(u.mistakes.citation, undefined);
    assertEq(u.srs.plagiarism.box, 1, "wrong first try → box 1");
  });

  test("review sessions restore a heart and count toward reviewer badge", function () {
    fresh();
    var u = Store.createUser({ role: "student", name: "R" }, NOW);
    u.economy.hearts = 2;
    for (var i = 0; i < 5; i++) {
      var s = Engine.createSession([mcq("r" + i, "research")], "review", {});
      Engine.submit(s, 0);
      Store.applySessionResult(u, s, null, NOW + i * HOUR);
    }
    assertEq(u.counters.reviews, 5);
    assert(u.badges.reviewer, "reviewer badge at 5 reviews");
    assert(u.economy.hearts > 2, "hearts restored");
  });

  test("exam completion grants chapter badge", function () {
    fresh();
    var u = Store.createUser({ role: "student", name: "E" }, NOW);
    var s = Engine.createSession([mcq("x1"), mcq("x2")], "exam", { hearts: 5 });
    Engine.submit(s, 0);
    Engine.submit(s, 0);
    Store.applySessionResult(u, s, "exam1", NOW);
    assert(u.badges.chapter1, "chapter1 badge");
  });

  test("streak badges unlock at 3 days", function () {
    fresh();
    var u = Store.createUser({ role: "student", name: "F" }, NOW);
    playPerfectLesson(u, "l1", NOW, 1);
    playPerfectLesson(u, "l2", NOW + Util.DAY_MS, 1);
    playPerfectLesson(u, "l3", NOW + 2 * Util.DAY_MS, 1);
    assertEq(u.streak.count, 3);
    assert(u.badges.streak3, "streak3 badge");
  });

  suite("Store: placement");

  test("applyPlacement marks skipped lessons as tested out", function () {
    fresh();
    var u = Store.createUser({ role: "student", name: "PL" }, NOW);
    var outcome = Engine.placementOutcome(8, 12, ["l1", "l2", "l3", "l4", "l5"]);
    Store.applyPlacement(u, outcome, NOW);
    assertEq(u.placement.label, "Scholar");
    assertEq(u.progress.l1.status, "done");
    assert(u.progress.l1.testedOut);
    assertEq(u.progress.l2.status, "done");
    assertEq(u.progress.l3, undefined, "l3 not skipped");
    assert(u.badges.placement, "placement badge");
  });

  suite("Store: quests & portfolio");

  test("wizard steps save, completion pays out crystals + badge + streak", function () {
    fresh();
    var u = Store.createUser({ role: "student", name: "W" }, NOW);
    var wizard = {
      id: "wtest",
      badge: "scientist",
      crystals: 50,
      steps: [
        { id: "s1", kind: "choice" },
        { id: "s2", kind: "text" },
        { id: "s3", kind: "checklist" }
      ]
    };
    var r1 = Store.wizardSaveStep(u, wizard, 0, "Environment", NOW);
    assertEq(r1.state.step, 1);
    assertEq(r1.finished, false);
    assertEq(u.economy.crystals, 0, "no payout mid-wizard");
    Store.wizardSaveStep(u, wizard, 1, "my topic text", NOW);
    var r3 = Store.wizardSaveStep(u, wizard, 2, "confirmed", NOW);
    assert(r3.finished, "wizard complete");
    assert(r3.badge && r3.badge.id === "scientist", "badge granted");
    assertEq(u.economy.crystals, 50);
    assertEq(u.streak.count, 1, "wizard completion touches streak");
    assertEq(Store.wizardState(u, "wtest").answers.s2, "my topic text");
    // Editing an earlier step later must not re-pay.
    Store.wizardSaveStep(u, wizard, 1, "edited", NOW);
    assertEq(u.economy.crystals, 50, "no double payout");
  });

  test("contest goals: set → advance → drop, with Goal Setter badge", function () {
    fresh();
    var u = Store.createUser({ role: "student", name: "C" }, NOW);
    var badge = Store.setContestGoal(u, "daryn", NOW);
    assert(badge && badge.id === "goalgetter");
    assertEq(u.portfolio.contests.daryn.status, "preparing");
    assertEq(Store.setContestGoal(u, "daryn", NOW), null, "no duplicate goal");
    Store.advanceContest(u, "daryn", "submitted my project", NOW);
    assertEq(u.portfolio.contests.daryn.status, "submitted");
    Store.advanceContest(u, "daryn", null, NOW);
    assertEq(u.portfolio.contests.daryn.status, "finished");
    Store.advanceContest(u, "daryn", null, NOW);
    assertEq(u.portfolio.contests.daryn.status, "finished", "no advance past final stage");
    Store.dropContestGoal(u, "daryn");
    assertEq(u.portfolio.contests.daryn, undefined);
  });

  test("portfolioStrength blends wizards, contests and course milestones", function () {
    fresh();
    var u = Store.createUser({ role: "student", name: "P" }, NOW);
    var slots = [
      { id: "a", kind: "wizard", wizard: "w1" },
      { id: "b", kind: "contest" },
      { id: "c", kind: "auto", node: "exam1" }
    ];
    assertEq(Store.portfolioStrength(u, slots), 0);
    u.portfolio.wizards.w1 = { step: 2, answers: {}, done: false };
    assertEq(Store.portfolioStrength(u, slots), 17, "started wizard = 0.5/3");
    u.portfolio.wizards.w1.done = true;
    u.portfolio.contests.zerde = { status: "submitted" };
    Store.setNodeDone(u, "exam1", 90, NOW);
    assertEq(Store.portfolioStrength(u, slots), 92, "1 + 0.75 + 1 of 3");
  });

  test("legacy users are migrated with activeCourse + portfolio", function () {
    var backend = Store.memoryBackend();
    Store.init(backend);
    var u = Store.createUser({ role: "student", name: "Old" }, NOW);
    u.placement = { score: 5, total: 12, label: "Investigator", skipLessons: [] };
    delete u.activeCourse;
    delete u.portfolio;
    Store.save();
    Store.init(backend); // reload from JSON — migration path
    var migrated = Store.allUsers()[0];
    assertEq(migrated.activeCourse, "ee", "placed legacy user lands in the EE course");
    assert(migrated.portfolio && migrated.portfolio.wizards, "portfolio backfilled");
  });

  suite("Store: mentor Q&A");

  test("ask → teacher reply → unread → read flow", function () {
    fresh();
    var t = Store.createUser({ role: "teacher", name: "T" }, NOW);
    Store.createClass(t.id, "C", "KLASS");
    var stu = Store.createUser({ role: "student", name: "S", classCode: "KLASS" }, NOW);

    var res = Store.askMentor(stu, "Help!", "Is my RQ too broad?", "l2", NOW);
    assert(res.thread.id, "thread created");
    assert(res.badge && res.badge.id === "curious", "curious badge");
    assertEq(stu.counters.questions, 1);

    assertEq(Store.openThreadsForTeacher(["KLASS"]), 1, "teacher sees open question");
    assertEq(Store.unreadForStudent(stu.id), 0, "student has nothing unread yet");

    Store.replyThread(res.thread, "teacher", "Try narrowing to one platform.", NOW + HOUR);
    assertEq(res.thread.status, "answered");
    assertEq(Store.openThreadsForTeacher(["KLASS"]), 0);
    assertEq(Store.unreadForStudent(stu.id), 1, "student sees unread reply");

    Store.markThreadRead(res.thread, "student", NOW + 2 * HOUR);
    assertEq(Store.unreadForStudent(stu.id), 0);

    Store.replyThread(res.thread, "student", "Thanks!", NOW + 3 * HOUR);
    assertEq(res.thread.status, "open", "student reply reopens");
    assertEq(Store.classThreads(["KLASS"]).length, 1);
    assertEq(Store.studentThreads(stu.id)[0].messages.length, 3);
  });

  test("threads are scoped to class codes", function () {
    fresh();
    var t = Store.createUser({ role: "teacher", name: "T" }, NOW);
    Store.createClass(t.id, "C1", "AAAAA");
    var s1 = Store.createUser({ role: "student", name: "S1", classCode: "AAAAA" }, NOW);
    var s2 = Store.createUser({ role: "student", name: "S2", classCode: "BBBBB" }, NOW);
    Store.askMentor(s1, "Q1", "text", null, NOW);
    Store.askMentor(s2, "Q2", "text", null, NOW);
    assertEq(Store.classThreads(["AAAAA"]).length, 1, "only own class");
  });
})(typeof window !== "undefined" ? window : globalThis);
