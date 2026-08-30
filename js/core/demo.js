/* ResearchQuest — demo class seeder.
 *
 * Seeds a demo teacher ("Ms. Rivera") with class code QUEST1 and six students
 * with realistic play histories, so a first-time visitor can immediately
 * experience the teacher dashboard, mentor Q&A loop, and leaderboard.
 */
(function (global) {
  "use strict";

  var Util = global.RQ.Util;
  var Store = global.RQ.Store;
  var Engine = global.RQ.Engine;

  var Demo = {};

  Demo.CLASS_CODE = "QUEST1";

  Demo.isSeeded = function () {
    return !!Store.classByCode(Demo.CLASS_CODE);
  };

  /**
   * Simulate a completed session for a user on a given day (deterministic
   * via seeded rng) by running the real engine over a node's exercises.
   */
  function simulateSession(user, node, mode, accuracyTarget, ts, rng) {
    // Generous hearts so simulated low-accuracy students still finish sessions.
    var session = Engine.createSession(node.exercises, mode, { hearts: 99 });
    var guard = 0;
    while (!session.done && !session.failed && guard < 500) {
      guard += 1;
      var ex = Engine.current(session);
      if (!ex) break;
      var firstTry = rng() < accuracyTarget;
      var answer = correctAnswerFor(ex);
      if (!firstTry) {
        // Deliberately wrong once, engine requeues (or not, per mode).
        Engine.submit(session, wrongAnswerFor(ex));
        if (session.done || session.failed) break;
        continue;
      }
      Engine.submit(session, answer);
    }
    if (session.done && !session.failed) {
      Store.applySessionResult(user, session, node.id, ts);
    }
    return session;
  }

  /* Candidate answers for open (rubric-checked) typein exercises — diverse
   * enough to satisfy any sane check combination. Tests also use this to
   * prove every open exercise is actually passable. */
  var OPEN_BANK = [
    "To what extent does this project help students because it saves time every single day?",
    "How can our new method help farmers since it measures soil water quickly and cheaply for everyone?",
    "Why do students sleep less when they watch short videos late at night on school days?",
    "The new sensor helps farmers to save water because it measures soil moisture every 50 minutes.",
    "Plastic waste on local beaches harms seabirds, as our class counted 120 items in one hour.",
    "I noticed that students in my school waste thirty minutes every day queuing for lunch food.",
    "Our app helps busy students to skip the queue and eat lunch on time every day.",
    "What is the effect of daily reading practice on vocabulary growth for grade nine students?"
  ];

  function passingOpenAnswer(ex) {
    var Engine = global.RQ.Engine;
    for (var i = 0; i < OPEN_BANK.length; i++) {
      if (Engine.evaluateChecks(ex.checks || [], OPEN_BANK[i]).pass) return OPEN_BANK[i];
    }
    return null; // unsatisfiable — content tests treat this as a failure
  }

  function correctAnswerFor(ex) {
    switch (ex.type) {
      case "info":
        return true;
      case "mcq":
      case "scenario":
        return ex.answer;
      case "truefalse":
        return ex.answer ? 0 : 1;
      case "fillblank":
        return ex.answer;
      case "typein":
        return ex.open ? passingOpenAnswer(ex) : ex.answer;
      case "order":
        return ex.correctOrder.slice();
      case "match":
        return { mistakes: 0 };
      default:
        return null;
    }
  }

  function wrongAnswerFor(ex) {
    switch (ex.type) {
      case "info":
        return true; // theory cards cannot be wrong
      case "mcq":
      case "scenario":
        return (ex.answer + 1) % ex.choices.length;
      case "truefalse":
        return ex.answer ? 1 : 0;
      case "fillblank":
      case "typein":
        return "__wrong__";
      case "order":
        return ex.correctOrder.slice().reverse();
      case "match":
        return { mistakes: 2 };
      default:
        return null;
    }
  }

  Demo.correctAnswerFor = correctAnswerFor;
  Demo.wrongAnswerFor = wrongAnswerFor;
  Demo.passingOpenAnswer = passingOpenAnswer;

  Demo.seed = function (now) {
    if (Demo.isSeeded()) return null;
    now = now || Date.now();
    var rng = Util.seededRng(20260717);
    var data = global.RQ_DATA;
    var nodes = data.chapter.nodes;

    var teacher = Store.createUser(
      { role: "teacher", name: "Ms. Rivera", avatar: "🦉", demo: true },
      now - 21 * Util.DAY_MS
    );
    Store.createClass(teacher.id, "IB Class of 2027", Demo.CLASS_CODE);

    // Demo admin so testers can explore the admin console instantly.
    Store.createUser({ role: "admin", name: "Root", avatar: "🛡️", demo: true }, now - 21 * Util.DAY_MS);

    var studentSpecs = [
      { name: "Aliya", avatar: "🦊", nodesDone: 6, accuracy: 0.93, daysAgoStart: 14, streaky: true },
      { name: "Marco", avatar: "🐼", nodesDone: 4, accuracy: 0.82, daysAgoStart: 12, streaky: true },
      { name: "Sana", avatar: "🦄", nodesDone: 3, accuracy: 0.74, daysAgoStart: 10, streaky: false },
      { name: "Diego", avatar: "🐸", nodesDone: 2, accuracy: 0.6, daysAgoStart: 9, streaky: false },
      { name: "Mei", avatar: "🐱", nodesDone: 1, accuracy: 0.55, daysAgoStart: 5, streaky: false },
      { name: "Tom", avatar: "🐨", nodesDone: 0, accuracy: 0.5, daysAgoStart: 3, streaky: false }
    ];

    var students = [];
    for (var i = 0; i < studentSpecs.length; i++) {
      var spec = studentSpecs[i];
      var created = now - spec.daysAgoStart * Util.DAY_MS;
      var student = Store.createUser(
        { role: "student", name: spec.name, avatar: spec.avatar, classCode: Demo.CLASS_CODE, demo: true },
        created
      );

      // Placement for everyone who has started.
      var placementScore = Math.round(spec.accuracy * 12);
      var outcome = Engine.placementOutcome(placementScore, 12, []);
      outcome.skipLessons = [];
      Store.applyPlacement(student, outcome, created);

      // Play sessions spread across days: one node per ~2 days.
      for (var n = 0; n < spec.nodesDone && n < nodes.length; n++) {
        var dayOffset = Math.min(spec.daysAgoStart - 1, Math.round((spec.nodesDone - n) * 1.7));
        var ts = now - dayOffset * Util.DAY_MS + (n % 3) * 3600e3;
        var node = nodes[n];
        var mode = node.kind === "exam" ? "exam" : node.kind === "gate" || node.kind === "applied" ? "practice" : "lesson";
        simulateSession(student, node, mode, spec.accuracy, ts, rng);
      }
      // Streaky students did something today/yesterday.
      if (spec.streaky && spec.nodesDone > 0) {
        var reviewNode = { id: null, exercises: nodes[0].exercises.slice(0, 4) };
        simulateSession(student, reviewNode, "review", spec.accuracy, now - 6 * 3600e3, rng);
      }
      student.activeCourse = "ee";
      students.push(student);
    }

    // Multi-course + portfolio flavour so the dashboard demos the full story.
    var startupNodes = data.courseNodes ? data.courseNodes("startup") : [];
    if (startupNodes.length) {
      simulateSession(students[1], startupNodes[0], "lesson", 0.85, now - 26 * 3600e3, rng);
      students[1].activeCourse = "startup";
    }
    var wiz = (data.wizards || [])[0];
    if (wiz) {
      var aliya = students[0];
      var demoAnswers = {
        area: "Health & mind",
        topic: "how short videos affect my classmates' sleep",
        rq: "To what extent does late-night short-video use reduce sleep hours among grade 11 students?",
        rubric: "confirmed",
        sources: "Academic papers — deep and reliable",
        evidence1: "Teens using screens after 22:00 sleep about 40 minutes less on average — Sleep Foundation report",
        evidence2: "In our class survey, 18 of 24 students said they watch videos in bed on school nights — my own data",
        conclusion: "Based on the published report and my class survey, late-night short videos most likely cut sleep meaningfully for most students.",
        reflect: "I was surprised how consistent the numbers were. Next time I would survey more classes and compare weekdays with weekends."
      };
      for (var wi = 0; wi < wiz.steps.length; wi++) {
        Store.wizardSaveStep(aliya, wiz, wi, demoAnswers[wiz.steps[wi].id] || "confirmed", now - 5 * 3600e3);
      }
      Store.setContestGoal(aliya, "daryn", now - 4 * 3600e3);
      Store.advanceContest(aliya, "daryn", "", now - 3 * 3600e3);
    }

    // Mentor Q&A threads: one answered, one open.
    var t1 = Store.askMentor(
      students[2],
      "Is my research question too broad?",
      "Hi Ms. Rivera! My draft question is 'How does social media affect students?' — the lesson said questions like this are too broad. How do I narrow it down without making it boring?",
      "l2",
      now - 2 * Util.DAY_MS
    ).thread;
    Store.replyThread(
      t1,
      "teacher",
      "Great instinct, Sana! Try naming (1) a specific platform, (2) a specific effect, and (3) a specific group. For example: 'To what extent does short-form video use affect homework completion among IB students?' — see how each vague word became concrete?",
      now - 1.6 * Util.DAY_MS
    );
    Store.replyThread(t1, "student", "Ohh that makes sense — thank you! I'll bring a new draft tomorrow.", now - 1.2 * Util.DAY_MS);
    t1.status = "answered";

    Store.askMentor(
      students[3],
      "Confused about primary vs secondary",
      "If I watch an interview on YouTube that someone else recorded, is that a primary or secondary source? The lesson example was about interviews I conduct myself…",
      "l3",
      now - 5 * 3600e3
    );

    Store.save();
    return { teacher: teacher, students: students };
  };

  global.RQ.Demo = Demo;
})(typeof window !== "undefined" ? window : globalThis);
