/* ResearchQuest — content validation (shared by the admin editor and tests).
 * Mirrors the rules the automated content tests enforce, so admin-authored
 * content meets the same quality bar as built-in content. */
(function (global) {
  "use strict";

  var Validate = {};

  var TYPES = { info: 1, mcq: 1, truefalse: 1, fillblank: 1, typein: 1, match: 1, order: 1, scenario: 1 };

  /** Validate one exercise. Returns an array of human-readable errors (empty = valid). */
  Validate.exercise = function (ex, concepts) {
    var errs = [];
    function need(cond, msg) {
      if (!cond) errs.push(msg);
    }
    need(ex && typeof ex === "object", "exercise must be an object");
    if (!ex) return errs;
    need(ex.id && /^[A-Za-z0-9_-]+$/.test(ex.id), "id required (letters/digits/dashes)");
    need(TYPES[ex.type], "unknown type: " + ex.type);
    if (!TYPES[ex.type]) return errs;

    if (ex.type === "info") {
      need(ex.title && ex.title.length >= 2, "info card needs a title");
      need(ex.text && ex.text.length >= 40, "info card needs at least ~40 characters of teaching text");
      return errs;
    }

    need(ex.concept && concepts && concepts[ex.concept], "concept must exist in the glossary (got: " + ex.concept + ")");
    need(typeof ex.explain === "string" && ex.explain.length > 0, "explain text required — it teaches after the answer");

    switch (ex.type) {
      case "mcq":
      case "scenario": {
        need(ex.prompt, "prompt required");
        if (ex.type === "scenario") need(ex.context, "scenario needs a context story");
        need(Array.isArray(ex.choices) && ex.choices.length >= 3 && ex.choices.length <= 5, "3–5 choices required");
        if (Array.isArray(ex.choices)) {
          var uniq = {};
          for (var i = 0; i < ex.choices.length; i++) {
            need(ex.choices[i] && ex.choices[i].length > 0, "choice " + (i + 1) + " is empty");
            need(!uniq[ex.choices[i]], "duplicate choice: " + ex.choices[i]);
            uniq[ex.choices[i]] = true;
          }
          need(Number.isInteger(ex.answer) && ex.answer >= 0 && ex.answer < ex.choices.length, "answer index out of range");
          var lens = ex.choices.map(function (c) { return (c || "").length; });
          var max = Math.max.apply(null, lens);
          if (ex.choices[ex.answer] && ex.choices[ex.answer].length === max && lens.filter(function (l) { return l === max; }).length === 1) {
            errs.push("heuristic warning: correct answer is the longest option — shorten it or lengthen a distractor");
          }
        }
        break;
      }
      case "truefalse":
        need(typeof ex.answer === "boolean", "answer must be true or false");
        need(ex.statement && ex.statement.length > 8, "statement required");
        break;
      case "fillblank": {
        need(ex.prompt, "prompt required");
        need(ex.text && ex.text.split("___").length === 2, "text must contain exactly one ___ blank");
        need(Array.isArray(ex.options) && ex.options.length >= 3, "3+ options required");
        if (Array.isArray(ex.options)) {
          need(ex.options.indexOf(ex.answer) !== -1, "answer must be one of the options");
          var u2 = {};
          ex.options.forEach(function (o) {
            need(!u2[o], "duplicate option: " + o);
            u2[o] = true;
          });
        }
        break;
      }
      case "typein":
        need(ex.prompt, "prompt required");
        if (ex.open) {
          need(Array.isArray(ex.checks) && ex.checks.length >= 1, "open typein needs at least one check");
          (ex.checks || []).forEach(function (c, i) {
            need(c.kind, "check " + (i + 1) + ": kind required");
            need(c.hint, "check " + (i + 1) + ": human hint required");
          });
        } else {
          need(typeof ex.answer === "string" && ex.answer.length > 0, "typed answer required");
          need((ex.answer || "").split(/\s+/).length <= 3, "typed answer must be short (1–3 words / a number)");
        }
        break;
      case "match": {
        need(Array.isArray(ex.pairs) && ex.pairs.length >= 3 && ex.pairs.length <= 5, "3–5 pairs required");
        var L = {};
        var R = {};
        (ex.pairs || []).forEach(function (pair, i) {
          need(Array.isArray(pair) && pair.length === 2 && pair[0] && pair[1], "pair " + (i + 1) + " must be [left, right]");
          if (pair && pair[0]) {
            need(!L[pair[0]], "duplicate left side: " + pair[0]);
            L[pair[0]] = true;
          }
          if (pair && pair[1]) {
            need(!R[pair[1]], "duplicate right side: " + pair[1]);
            R[pair[1]] = true;
          }
        });
        break;
      }
      case "order": {
        need(ex.prompt, "prompt required");
        need(Array.isArray(ex.items) && ex.items.length >= 3, "3+ items required");
        if (Array.isArray(ex.items) && Array.isArray(ex.correctOrder)) {
          need(ex.correctOrder.length === ex.items.length, "correctOrder must cover every item");
          var seen = {};
          ex.correctOrder.forEach(function (idx) {
            need(Number.isInteger(idx) && idx >= 0 && idx < ex.items.length, "correctOrder index out of range");
            need(!seen[idx], "correctOrder repeats an index");
            seen[idx] = true;
          });
        } else {
          need(Array.isArray(ex.correctOrder), "correctOrder array required");
        }
        break;
      }
    }
    return errs;
  };

  /** Validate a node (lesson/gate/applied/exam) shell. */
  Validate.node = function (node) {
    var errs = [];
    if (!node.id || !/^[A-Za-z0-9_-]+$/.test(node.id)) errs.push("node id required (letters/digits/dashes)");
    if (["lesson", "gate", "applied", "exam"].indexOf(node.kind) === -1) errs.push("kind must be lesson/gate/applied/exam");
    if (!node.title) errs.push("title required");
    if (!node.icon) errs.push("icon required");
    if (node.kind === "exam" && !(node.passMark >= 50 && node.passMark <= 100)) errs.push("exam needs a passMark between 50 and 100");
    return errs;
  };

  /** Validate a whole override {courses, concepts}: id uniqueness + per-item rules. */
  Validate.content = function (override) {
    var errs = [];
    var nodeIds = {};
    var exIds = {};
    if (!override || !Array.isArray(override.courses) || !override.courses.length) {
      return ["override needs a non-empty courses array"];
    }
    var concepts = override.concepts || {};
    override.courses.forEach(function (course) {
      if (!course.id || !course.title) errs.push("course needs id + title");
      (course.chapters || []).forEach(function (ch) {
        if (!ch.id || !ch.title) errs.push(course.id + ": chapter needs id + title");
        (ch.nodes || []).forEach(function (node) {
          Validate.node(node).forEach(function (e) {
            errs.push(node.id + ": " + e);
          });
          if (nodeIds[node.id]) errs.push("duplicate node id: " + node.id);
          nodeIds[node.id] = true;
          (node.exercises || []).forEach(function (ex) {
            if (exIds[ex.id]) errs.push("duplicate exercise id: " + ex.id);
            exIds[ex.id] = true;
            Validate.exercise(ex, concepts).forEach(function (e) {
              // heuristic warnings don't block a whole-content save
              if (e.indexOf("heuristic warning") === -1) errs.push(ex.id + ": " + e);
            });
          });
        });
      });
    });
    return errs;
  };

  global.RQ = global.RQ || {};
  global.RQ.Validate = Validate;
})(typeof window !== "undefined" ? window : globalThis);
