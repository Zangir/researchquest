/* Tests: curriculum content integrity — every exercise must be well-formed,
 * every concept exercised, the path assembled correctly. */
(function (global) {
  "use strict";

  var data = global.RQ_DATA;
  var Engine = global.RQ.Engine;

  var TYPES = { mcq: 1, truefalse: 1, fillblank: 1, match: 1, order: 1, scenario: 1 };
  var LESSON_IDS = { l1: 1, l2: 1, l3: 1, l4: 1, l5: 1 };

  function allExercises() {
    var out = [];
    function add(list, where) {
      for (var i = 0; i < list.length; i++) out.push({ ex: list[i], where: where });
    }
    for (var i = 0; i < data.lessons.length; i++) add(data.lessons[i].exercises, "lesson " + data.lessons[i].id);
    add(data.gate.exercises, "gate");
    add(data.applied.exercises, "applied");
    add(data.exam.exercises, "exam");
    add(data.placement.exercises, "placement");
    return out;
  }

  suite("Content: structure");

  test("chapter has expected node sequence", function () {
    var kinds = data.chapter.nodes.map(function (n) {
      return n.kind;
    });
    assertDeepEq(kinds, ["lesson", "lesson", "lesson", "gate", "lesson", "lesson", "applied", "exam"]);
  });

  test("lessonOrder matches the 5 lessons in path order", function () {
    assertDeepEq(data.lessonOrder, ["l1", "l2", "l3", "l4", "l5"]);
    var pathLessons = data.chapter.nodes
      .filter(function (n) {
        return n.kind === "lesson";
      })
      .map(function (n) {
        return n.id;
      });
    assertDeepEq(pathLessons, data.lessonOrder);
  });

  test("every lesson has 8+ exercises and an opening tip", function () {
    for (var i = 0; i < data.lessons.length; i++) {
      var lesson = data.lessons[i];
      assert(lesson.exercises.length >= 8, lesson.id + " has " + lesson.exercises.length);
      assert(lesson.exercises[0].tip, lesson.id + " first exercise should introduce with a tip");
      assert(lesson.title && lesson.icon && lesson.blurb, lesson.id + " metadata");
    }
  });

  test("exam has a pass mark and 10+ questions; placement has 12", function () {
    assert(data.exam.passMark >= 50 && data.exam.passMark <= 100);
    assert(data.exam.exercises.length >= 10);
    assertEq(data.placement.exercises.length, 12);
  });

  test("placement covers at least 2 questions per lesson", function () {
    var byLesson = {};
    for (var i = 0; i < data.placement.exercises.length; i++) {
      var l = data.placement.exercises[i].lesson;
      byLesson[l] = (byLesson[l] || 0) + 1;
    }
    for (var id in LESSON_IDS) {
      assert(byLesson[id] >= 2, id + " has " + (byLesson[id] || 0) + " placement questions");
    }
  });

  suite("Content: every exercise well-formed");

  test("ids unique across the whole curriculum", function () {
    var seen = {};
    var rows = allExercises();
    for (var i = 0; i < rows.length; i++) {
      var id = rows[i].ex.id;
      assert(id, "missing id in " + rows[i].where);
      assert(!seen[id], "duplicate id " + id);
      seen[id] = true;
    }
    assert(rows.length >= 85, "expected 85+ exercises, got " + rows.length);
  });

  test("every exercise: valid type, known concept, valid lesson tag, explain text", function () {
    var rows = allExercises();
    for (var i = 0; i < rows.length; i++) {
      var ex = rows[i].ex;
      var at = rows[i].where + "/" + ex.id;
      assert(TYPES[ex.type], at + ": bad type " + ex.type);
      assert(data.concepts[ex.concept], at + ": unknown concept " + ex.concept);
      assert(LESSON_IDS[ex.lesson], at + ": bad lesson tag " + ex.lesson);
      assert(typeof ex.explain === "string" && ex.explain.length > 0, at + ": missing explain");
    }
  });

  test("mcq/scenario: 3-5 unique choices, answer in range", function () {
    var rows = allExercises();
    for (var i = 0; i < rows.length; i++) {
      var ex = rows[i].ex;
      if (ex.type !== "mcq" && ex.type !== "scenario") continue;
      var at = rows[i].where + "/" + ex.id;
      assert(Array.isArray(ex.choices) && ex.choices.length >= 3 && ex.choices.length <= 5, at + ": choices count");
      assert(Number.isInteger(ex.answer) && ex.answer >= 0 && ex.answer < ex.choices.length, at + ": answer range");
      var uniq = {};
      for (var c = 0; c < ex.choices.length; c++) {
        assert(!uniq[ex.choices[c]], at + ": duplicate choice");
        uniq[ex.choices[c]] = true;
        assert(ex.choices[c].length > 0, at + ": empty choice");
      }
      assert(ex.prompt, at + ": missing prompt");
      if (ex.type === "scenario") assert(ex.context, at + ": scenario needs context");
    }
  });

  test("truefalse: boolean answer + statement", function () {
    var rows = allExercises();
    for (var i = 0; i < rows.length; i++) {
      var ex = rows[i].ex;
      if (ex.type !== "truefalse") continue;
      var at = rows[i].where + "/" + ex.id;
      assert(typeof ex.answer === "boolean", at + ": answer must be boolean");
      assert(ex.statement && ex.statement.length > 8, at + ": statement");
    }
  });

  test("fillblank: text has one blank, answer among 3+ unique options", function () {
    var rows = allExercises();
    for (var i = 0; i < rows.length; i++) {
      var ex = rows[i].ex;
      if (ex.type !== "fillblank") continue;
      var at = rows[i].where + "/" + ex.id;
      assertEq(ex.text.split("___").length, 2, at + ": exactly one ___ blank");
      assert(ex.options.length >= 3, at + ": 3+ options");
      assert(ex.options.indexOf(ex.answer) !== -1, at + ": answer must be an option");
      var uniq = {};
      for (var o = 0; o < ex.options.length; o++) {
        assert(!uniq[ex.options[o]], at + ": duplicate option");
        uniq[ex.options[o]] = true;
      }
    }
  });

  test("match: 3-5 pairs, sides unique", function () {
    var rows = allExercises();
    for (var i = 0; i < rows.length; i++) {
      var ex = rows[i].ex;
      if (ex.type !== "match") continue;
      var at = rows[i].where + "/" + ex.id;
      assert(ex.pairs.length >= 3 && ex.pairs.length <= 5, at + ": pair count");
      var left = {};
      var right = {};
      for (var p = 0; p < ex.pairs.length; p++) {
        assertEq(ex.pairs[p].length, 2, at + ": pair shape");
        assert(!left[ex.pairs[p][0]], at + ": duplicate left");
        assert(!right[ex.pairs[p][1]], at + ": duplicate right");
        left[ex.pairs[p][0]] = true;
        right[ex.pairs[p][1]] = true;
      }
    }
  });

  test("order: correctOrder is a permutation of items", function () {
    var rows = allExercises();
    for (var i = 0; i < rows.length; i++) {
      var ex = rows[i].ex;
      if (ex.type !== "order") continue;
      var at = rows[i].where + "/" + ex.id;
      assert(ex.items.length >= 3, at + ": 3+ items");
      assertEq(ex.correctOrder.length, ex.items.length, at + ": lengths match");
      var seen = {};
      for (var o = 0; o < ex.correctOrder.length; o++) {
        var idx = ex.correctOrder[o];
        assert(Number.isInteger(idx) && idx >= 0 && idx < ex.items.length, at + ": index range");
        assert(!seen[idx], at + ": repeated index");
        seen[idx] = true;
      }
    }
  });

  test("exercises grade correctly with their own declared answers", function () {
    // Sanity: the authored answer must pass the engine's grader.
    var rows = allExercises();
    for (var i = 0; i < rows.length; i++) {
      var ex = rows[i].ex;
      var at = rows[i].where + "/" + ex.id;
      var answer;
      switch (ex.type) {
        case "mcq":
        case "scenario":
          answer = ex.answer;
          break;
        case "truefalse":
          answer = ex.answer ? 0 : 1;
          break;
        case "fillblank":
          answer = ex.answer;
          break;
        case "order":
          answer = ex.correctOrder.slice();
          break;
        case "match":
          answer = { mistakes: 0 };
          break;
      }
      assert(Engine.grade(ex, answer), at + ": declared answer fails its own grader");
    }
  });

  suite("Content: concept coverage");

  test("every glossary concept is exercised somewhere", function () {
    var used = {};
    var rows = allExercises();
    for (var i = 0; i < rows.length; i++) used[rows[i].ex.concept] = true;
    for (var cid in data.concepts) {
      assert(used[cid], "concept never exercised: " + cid);
    }
  });

  test("every concept has term + def for review generation", function () {
    var count = 0;
    for (var cid in data.concepts) {
      var c = data.concepts[cid];
      assert(c.term && c.term.length > 1, cid + ": term");
      assert(c.def && c.def.length > 10, cid + ": def");
      count += 1;
    }
    assert(count >= 25, "expected 25+ concepts, got " + count);
  });

  test("exercisesByConcept index covers lesson concepts", function () {
    var lessonsConcepts = {};
    for (var i = 0; i < data.lessons.length; i++) {
      for (var e = 0; e < data.lessons[i].exercises.length; e++) {
        lessonsConcepts[data.lessons[i].exercises[e].concept] = true;
      }
    }
    for (var cid in lessonsConcepts) {
      assert(data.exercisesByConcept[cid] && data.exercisesByConcept[cid].length > 0, "index missing " + cid);
    }
  });

  test("meta has disclaimer (IP hygiene)", function () {
    assert(data.meta.disclaimer.indexOf("not affiliated") !== -1);
  });
})(typeof window !== "undefined" ? window : globalThis);
