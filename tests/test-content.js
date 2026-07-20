/* Tests: curriculum content integrity across ALL courses — every exercise
 * well-formed, theory-first lessons, no answer-length heuristics, quest data
 * references resolve. */
(function (global) {
  "use strict";

  var data = global.RQ_DATA;
  var Engine = global.RQ.Engine;
  var Demo = global.RQ.Demo;

  var TYPES = { info: 1, mcq: 1, truefalse: 1, fillblank: 1, typein: 1, match: 1, order: 1, scenario: 1 };

  var LESSON_IDS = {};
  data.allNodes.forEach(function (n) {
    if (n.kind === "lesson") LESSON_IDS[n.id] = true;
  });

  function allExercises() {
    var out = [];
    data.allNodes.forEach(function (node) {
      node.exercises.forEach(function (ex) {
        out.push({ ex: ex, where: node.course + "/" + node.id });
      });
    });
    data.placement.exercises.forEach(function (ex) {
      out.push({ ex: ex, where: "placement" });
    });
    return out;
  }

  suite("Content: course structure");

  test("three courses assembled with unique node ids", function () {
    assertEq(data.courses.length, 3);
    assertDeepEq(
      data.courses.map(function (c) { return c.id; }),
      ["ee", "writing", "startup"]
    );
    var seen = {};
    data.allNodes.forEach(function (n) {
      assert(!seen[n.id], "duplicate node id " + n.id);
      seen[n.id] = true;
      assert(n.course && n.chapter, n.id + " tagged with course+chapter");
    });
    assert(data.allNodes.length >= 20, "20+ nodes total, got " + data.allNodes.length);
  });

  test("EE chapter keeps its original node sequence", function () {
    var kinds = data.chapter.nodes.map(function (n) { return n.kind; });
    assertDeepEq(kinds, ["lesson", "lesson", "lesson", "gate", "lesson", "lesson", "applied", "exam"]);
  });

  test("every chapter has keywords + knowledge/skills outcomes", function () {
    data.courses.forEach(function (course) {
      course.chapters.forEach(function (ch) {
        var at = course.id + "/" + ch.id;
        assert(ch.keywords && ch.keywords.length >= 5, at + ": 5+ keywords");
        assert(ch.outcomes && ch.outcomes.knowledge.length >= 3, at + ": 3+ knowledge outcomes");
        assert(ch.outcomes.skills.length >= 2, at + ": 2+ skill outcomes");
        assert(ch.title && ch.icon, at + ": title+icon");
      });
    });
  });

  test("new-course chapters: 2+ lessons and a pass-marked checkpoint each", function () {
    ["writing", "startup"].forEach(function (courseId) {
      data.courseById[courseId].chapters.forEach(function (ch) {
        var lessons = ch.nodes.filter(function (n) { return n.kind === "lesson"; });
        var exams = ch.nodes.filter(function (n) { return n.kind === "exam"; });
        assert(lessons.length >= 2, courseId + "/" + ch.id + ": 2+ lessons");
        assertEq(exams.length, 1, courseId + "/" + ch.id + ": exactly one checkpoint");
        assert(exams[0].passMark >= 50, courseId + "/" + ch.id + ": pass mark set");
        assert(exams[0].exercises.length >= 8, courseId + "/" + ch.id + ": checkpoint 8+ questions");
      });
    });
  });

  suite("Content: theory-first pedagogy");

  test("every lesson starts with a theory card and holds 2+ info cards", function () {
    data.allNodes.forEach(function (node) {
      if (node.kind !== "lesson") return;
      assertEq(node.exercises[0].type, "info", node.id + ": lesson must OPEN with theory");
      var infos = node.exercises.filter(function (e) { return e.type === "info"; });
      assert(infos.length >= 2, node.id + ": 2+ info cards, got " + infos.length);
      infos.forEach(function (card) {
        assert(card.title && card.text && card.text.length > 60, node.id + "/" + card.id + ": card needs title + real text");
      });
    });
  });

  test("every lesson has at least one type-in exercise", function () {
    data.allNodes.forEach(function (node) {
      if (node.kind !== "lesson") return;
      var typeins = node.exercises.filter(function (e) { return e.type === "typein"; });
      assert(typeins.length >= 1, node.id + ": needs a typein, got " + typeins.length);
    });
  });

  test("checkpoints contain no info cards and no open typeins", function () {
    data.allNodes.forEach(function (node) {
      if (node.kind !== "exam") return;
      node.exercises.forEach(function (ex) {
        assert(ex.type !== "info", node.id + "/" + ex.id + ": no theory in exams");
        assert(!(ex.type === "typein" && ex.open), node.id + "/" + ex.id + ": no open typein in exams");
      });
    });
  });

  suite("Content: no answer heuristics");

  test("correct MCQ choice is NOT predictably the longest (≤40% overall, ≤45% per course)", function () {
    function ratio(rows) {
      var mcq = 0;
      var longest = 0;
      rows.forEach(function (row) {
        var ex = row.ex;
        if (ex.type !== "mcq" && ex.type !== "scenario") return;
        mcq += 1;
        var lens = ex.choices.map(function (c) { return c.length; });
        var max = Math.max.apply(null, lens);
        var maxCount = lens.filter(function (l) { return l === max; }).length;
        if (ex.choices[ex.answer].length === max && maxCount === 1) longest += 1;
      });
      return { mcq: mcq, longest: longest, pct: mcq ? (longest / mcq) * 100 : 0 };
    }
    var rows = allExercises();
    var overall = ratio(rows);
    assert(overall.pct <= 40, "overall longest-correct " + Math.round(overall.pct) + "% (" + overall.longest + "/" + overall.mcq + ")");
    data.courses.forEach(function (course) {
      var courseRows = rows.filter(function (r) { return r.where.indexOf(course.id + "/") === 0; });
      var cr = ratio(courseRows);
      assert(cr.pct <= 45, course.id + " longest-correct " + Math.round(cr.pct) + "%");
    });
  });

  test("true/false answers are mixed in every course", function () {
    data.courses.forEach(function (course) {
      var trues = 0;
      var falses = 0;
      data.courseNodes(course.id).forEach(function (node) {
        node.exercises.forEach(function (ex) {
          if (ex.type !== "truefalse") return;
          if (ex.answer) trues += 1;
          else falses += 1;
        });
      });
      assert(trues >= 1 && falses >= 1, course.id + ": TF mix (T:" + trues + " F:" + falses + ")");
    });
  });

  suite("Content: every exercise well-formed");

  test("ids unique across the whole curriculum (160+ exercises)", function () {
    var seen = {};
    var rows = allExercises();
    rows.forEach(function (row) {
      assert(row.ex.id, "missing id in " + row.where);
      assert(!seen[row.ex.id], "duplicate id " + row.ex.id);
      seen[row.ex.id] = true;
    });
    assert(rows.length >= 160, "expected 160+ exercises, got " + rows.length);
  });

  test("valid type, concept, lesson tag, explain on every graded exercise", function () {
    allExercises().forEach(function (row) {
      var ex = row.ex;
      var at = row.where + "/" + ex.id;
      assert(TYPES[ex.type], at + ": bad type " + ex.type);
      if (ex.type === "info") {
        assert(LESSON_IDS[ex.lesson] || row.where === "placement", at + ": info lesson tag");
        return;
      }
      assert(data.concepts[ex.concept], at + ": unknown concept " + ex.concept);
      assert(LESSON_IDS[ex.lesson], at + ": bad lesson tag " + ex.lesson);
      assert(typeof ex.explain === "string" && ex.explain.length > 0, at + ": missing explain");
    });
  });

  test("mcq/scenario: 3-5 unique choices, answer in range", function () {
    allExercises().forEach(function (row) {
      var ex = row.ex;
      if (ex.type !== "mcq" && ex.type !== "scenario") return;
      var at = row.where + "/" + ex.id;
      assert(Array.isArray(ex.choices) && ex.choices.length >= 3 && ex.choices.length <= 5, at + ": choices count");
      assert(Number.isInteger(ex.answer) && ex.answer >= 0 && ex.answer < ex.choices.length, at + ": answer range");
      var uniq = {};
      ex.choices.forEach(function (c) {
        assert(!uniq[c], at + ": duplicate choice");
        uniq[c] = true;
        assert(c.length > 0, at + ": empty choice");
      });
      assert(ex.prompt, at + ": missing prompt");
      if (ex.type === "scenario") assert(ex.context, at + ": scenario needs context");
    });
  });

  test("truefalse / fillblank / match / order structural rules", function () {
    allExercises().forEach(function (row) {
      var ex = row.ex;
      var at = row.where + "/" + ex.id;
      if (ex.type === "truefalse") {
        assert(typeof ex.answer === "boolean", at + ": boolean answer");
        assert(ex.statement && ex.statement.length > 8, at + ": statement");
      } else if (ex.type === "fillblank") {
        assertEq(ex.text.split("___").length, 2, at + ": exactly one blank");
        assert(ex.options.length >= 3, at + ": 3+ options");
        assert(ex.options.indexOf(ex.answer) !== -1, at + ": answer among options");
        var uniq = {};
        ex.options.forEach(function (o) {
          assert(!uniq[o], at + ": duplicate option");
          uniq[o] = true;
        });
      } else if (ex.type === "match") {
        assert(ex.pairs.length >= 3 && ex.pairs.length <= 5, at + ": pair count");
        var left = {};
        var right = {};
        ex.pairs.forEach(function (p) {
          assertEq(p.length, 2, at + ": pair shape");
          assert(!left[p[0]], at + ": duplicate left");
          assert(!right[p[1]], at + ": duplicate right");
          left[p[0]] = true;
          right[p[1]] = true;
        });
      } else if (ex.type === "order") {
        assert(ex.items.length >= 3, at + ": 3+ items");
        assertEq(ex.correctOrder.length, ex.items.length, at + ": lengths match");
        var seen = {};
        ex.correctOrder.forEach(function (idx) {
          assert(Number.isInteger(idx) && idx >= 0 && idx < ex.items.length, at + ": index range");
          assert(!seen[idx], at + ": repeated index");
          seen[idx] = true;
        });
      }
    });
  });

  test("typein: closed have short answers, open have hinted checks", function () {
    allExercises().forEach(function (row) {
      var ex = row.ex;
      if (ex.type !== "typein") return;
      var at = row.where + "/" + ex.id;
      if (ex.open) {
        assert(Array.isArray(ex.checks) && ex.checks.length >= 1, at + ": open needs checks");
        ex.checks.forEach(function (c) {
          assert(c.kind && c.hint, at + ": every check needs kind + hint");
        });
      } else {
        assert(typeof ex.answer === "string" && ex.answer.length > 0, at + ": closed needs answer");
        assert(ex.answer.split(/\s+/).length <= 3, at + ": typed answer must be short, got '" + ex.answer + "'");
      }
    });
  });

  test("every exercise passes its own grader (incl. open typeins via answer bank)", function () {
    allExercises().forEach(function (row) {
      var ex = row.ex;
      var at = row.where + "/" + ex.id;
      var answer = Demo.correctAnswerFor(ex);
      assert(answer !== null, at + ": open typein unsatisfiable by any reasonable answer");
      assert(Engine.grade(ex, answer), at + ": declared answer fails its own grader");
    });
  });

  suite("Content: concept coverage & quest integrity");

  test("every glossary concept is exercised somewhere", function () {
    var used = {};
    allExercises().forEach(function (row) {
      if (row.ex.concept) used[row.ex.concept] = true;
    });
    for (var cid in data.concepts) {
      assert(used[cid], "concept never exercised: " + cid);
    }
  });

  test("glossary has 50+ concepts with terms and definitions", function () {
    var count = 0;
    for (var cid in data.concepts) {
      var c = data.concepts[cid];
      assert(c.term && c.term.length > 1, cid + ": term");
      assert(c.def && c.def.length > 10, cid + ": def");
      count += 1;
    }
    assert(count >= 50, "expected 50+ concepts, got " + count);
  });

  test("placement: 12 questions, 2+ per EE lesson", function () {
    assertEq(data.placement.exercises.length, 12);
    var byLesson = {};
    data.placement.exercises.forEach(function (ex) {
      byLesson[ex.lesson] = (byLesson[ex.lesson] || 0) + 1;
    });
    data.lessonOrder.forEach(function (id) {
      assert(byLesson[id] >= 2, id + " has " + (byLesson[id] || 0) + " placement questions");
    });
  });

  test("portfolio slots and wizard unlocks reference real nodes/wizards", function () {
    var wizardIds = {};
    data.wizards.forEach(function (w) {
      wizardIds[w.id] = true;
      assert(w.steps.length >= 5, w.id + ": 5+ steps");
      w.steps.forEach(function (s) {
        assert(s.kind === "choice" || s.kind === "text" || s.kind === "checklist", w.id + "/" + s.id + ": step kind");
        if (s.kind === "text") assert(s.checks && s.checks.length, w.id + "/" + s.id + ": text step needs checks");
        if (s.kind === "choice") assert(s.options && s.options.length >= 3, w.id + "/" + s.id + ": choice options");
      });
      if (w.unlockNode) assert(data.nodeById(w.unlockNode), w.id + ": unlockNode " + w.unlockNode + " must exist");
    });
    data.portfolioSlots.forEach(function (slot) {
      if (slot.kind === "wizard") assert(wizardIds[slot.wizard], slot.id + ": wizard ref");
      if (slot.kind === "auto") assert(data.nodeById(slot.node), slot.id + ": node ref " + slot.node);
    });
    assert(data.contests.length >= 4, "4+ contests listed");
  });

  test("every wizard text step is satisfiable by the answer bank", function () {
    data.wizards.forEach(function (w) {
      w.steps.forEach(function (s) {
        if (s.kind !== "text") return;
        assert(Demo.passingOpenAnswer({ checks: s.checks }) !== null, w.id + "/" + s.id + ": unsatisfiable checks");
      });
    });
  });

  test("meta has disclaimer (IP hygiene)", function () {
    assert(data.meta.disclaimer.indexOf("not affiliated") !== -1);
  });
})(typeof window !== "undefined" ? window : globalThis);
