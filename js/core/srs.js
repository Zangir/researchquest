/* ResearchQuest — spaced repetition (Leitner boxes)
 *
 * Every exercise is tagged with a concept id. Answering an exercise updates
 * that concept's Leitner box: correct on first try moves it up, a mistake
 * sends it back to box 1. Each box maps to a review interval in days, so
 * concepts the student struggles with come back sooner — the "check the same
 * questions on different days" memory mechanic.
 */
(function (global) {
  "use strict";

  var Util = global.RQ.Util;

  var SRS = {};

  /** Review intervals in days for boxes 1..5. Box 5 is "mastered". */
  SRS.INTERVALS = [0, 1, 2, 4, 7];
  SRS.MAX_BOX = 5;

  SRS.newItem = function (conceptId, now) {
    return {
      concept: conceptId,
      box: 1,
      due: now,
      seen: 0,
      correct: 0,
      wrong: 0,
      lastResult: null,
      lastSeen: null
    };
  };

  /**
   * Record an answer for a concept. Mutates and returns the srs map
   * (object keyed by conceptId).
   */
  SRS.record = function (srsMap, conceptId, correct, now) {
    if (!conceptId) return srsMap;
    var item = srsMap[conceptId] || SRS.newItem(conceptId, now);
    item.seen += 1;
    item.lastSeen = now;
    item.lastResult = correct;
    if (correct) {
      item.correct += 1;
      item.box = Math.min(SRS.MAX_BOX, item.box + 1);
    } else {
      item.wrong += 1;
      item.box = 1;
    }
    var intervalDays = SRS.INTERVALS[item.box - 1];
    item.due = now + intervalDays * Util.DAY_MS;
    srsMap[conceptId] = item;
    return srsMap;
  };

  /** Concepts due for review at `now` (due date on or before today). */
  SRS.dueConcepts = function (srsMap, now) {
    var due = [];
    for (var key in srsMap) {
      if (!Object.prototype.hasOwnProperty.call(srsMap, key)) continue;
      var item = srsMap[key];
      if (Util.daysBetween(item.due, now) >= 0) due.push(item);
    }
    // Weakest first: lower box, then older due date.
    due.sort(function (a, b) {
      return a.box - b.box || a.due - b.due;
    });
    return due;
  };

  SRS.dueCount = function (srsMap, now) {
    return SRS.dueConcepts(srsMap, now).length;
  };

  /** Accuracy 0..100 for a concept item. */
  SRS.accuracy = function (item) {
    var total = item.correct + item.wrong;
    return total ? Math.round((item.correct / total) * 100) : 0;
  };

  /** Strength 0..1 used for UI meters (box normalised). */
  SRS.strength = function (item) {
    return (item.box - 1) / (SRS.MAX_BOX - 1);
  };

  /**
   * Build a review session's exercise list for the due concepts.
   * Prefers real exercises from the curriculum tagged with the concept;
   * falls back to auto-generated "pick the definition" MCQs from the glossary.
   *
   * conceptsMeta: {id: {term, def}}, exercisesByConcept: {id: [exercise,...]}
   */
  SRS.buildReview = function (dueItems, conceptsMeta, exercisesByConcept, opts) {
    opts = opts || {};
    var maxItems = opts.max || 10;
    var rng = opts.rng || Math.random;
    var allIds = Object.keys(conceptsMeta);
    var out = [];
    var picked = dueItems.slice(0, maxItems);

    for (var i = 0; i < picked.length; i++) {
      var item = picked[i];
      var pool = exercisesByConcept[item.concept] || [];
      var meta = conceptsMeta[item.concept];
      var useReal = pool.length > 0 && rng() < 0.6;
      if (useReal) {
        var ex = pool[Math.floor(rng() * pool.length)];
        out.push(Util.deepClone(ex));
      } else if (meta) {
        out.push(SRS.genDefinitionMcq(item.concept, conceptsMeta, allIds, rng));
      } else if (pool.length) {
        out.push(Util.deepClone(pool[Math.floor(rng() * pool.length)]));
      }
    }
    return out;
  };

  /** Auto-generate a definition MCQ for a concept from the glossary. */
  SRS.genDefinitionMcq = function (conceptId, conceptsMeta, allIds, rng) {
    var meta = conceptsMeta[conceptId];
    var distractorIds = allIds.filter(function (id) {
      return id !== conceptId && conceptsMeta[id];
    });
    var distractors = Util.sample(distractorIds, 3, rng).map(function (id) {
      return conceptsMeta[id].term;
    });
    var choices = Util.shuffle([meta.term].concat(distractors), rng);
    return {
      id: "rev_" + conceptId,
      type: "mcq",
      concept: conceptId,
      prompt: "Which term matches this definition?",
      context: meta.def,
      choices: choices,
      answer: choices.indexOf(meta.term),
      explain: meta.term + ": " + meta.def
    };
  };

  global.RQ.SRS = SRS;
})(typeof window !== "undefined" ? window : globalThis);
