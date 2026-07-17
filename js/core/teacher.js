/* ResearchQuest — teacher analytics (pure functions over user objects) */
(function (global) {
  "use strict";

  var Util = global.RQ.Util;
  var SRS = global.RQ.SRS;

  var Teacher = {};

  /** Progress fraction 0..1 across the chapter's path nodes. */
  Teacher.progressFraction = function (user, nodes) {
    if (!nodes.length) return 0;
    var done = 0;
    for (var i = 0; i < nodes.length; i++) {
      var p = user.progress[nodes[i].id];
      if (p && p.status === "done") done += 1;
    }
    return done / nodes.length;
  };

  /** Last activity timestamp (max of activity days / thread messages / creation). */
  Teacher.lastActive = function (user) {
    var last = user.createdAt || 0;
    for (var day in user.activity) {
      var ts = new Date(day + "T12:00:00").getTime();
      if (ts > last) last = ts;
    }
    for (var cid in user.srs) {
      var item = user.srs[cid];
      if (item.lastSeen && item.lastSeen > last) last = item.lastSeen;
    }
    return last;
  };

  /**
   * Weakest concepts for a student: sorted by wrong count desc, then accuracy.
   * Returns [{concept, term, wrong, accuracy}]
   */
  Teacher.weakestConcepts = function (user, conceptsMeta, limit) {
    var rows = [];
    for (var cid in user.mistakes) {
      var meta = conceptsMeta[cid];
      var srsItem = user.srs[cid];
      rows.push({
        concept: cid,
        term: meta ? meta.term : cid,
        wrong: user.mistakes[cid],
        accuracy: srsItem ? SRS.accuracy(srsItem) : 0
      });
    }
    rows.sort(function (a, b) {
      return b.wrong - a.wrong || a.accuracy - b.accuracy;
    });
    return rows.slice(0, limit || 3);
  };

  /**
   * Class-wide concept accuracy heatmap.
   * Returns [{concept, term, correct, wrong, accuracy, students}] sorted weakest first.
   */
  Teacher.classConceptStats = function (students, conceptsMeta) {
    var agg = {};
    for (var i = 0; i < students.length; i++) {
      var srs = students[i].srs;
      for (var cid in srs) {
        var item = srs[cid];
        if (!agg[cid]) agg[cid] = { concept: cid, correct: 0, wrong: 0, students: 0 };
        agg[cid].correct += item.correct;
        agg[cid].wrong += item.wrong;
        agg[cid].students += 1;
      }
    }
    var rows = [];
    for (var key in agg) {
      var row = agg[key];
      var total = row.correct + row.wrong;
      row.accuracy = total ? Math.round((row.correct / total) * 100) : 0;
      row.term = conceptsMeta[key] ? conceptsMeta[key].term : key;
      rows.push(row);
    }
    rows.sort(function (a, b) {
      return a.accuracy - b.accuracy;
    });
    return rows;
  };

  /** Roster row summary for the class table. */
  Teacher.studentSummary = function (user, nodes, conceptsMeta, now) {
    now = now || Date.now();
    return {
      id: user.id,
      name: user.name,
      avatar: user.avatar,
      xp: user.economy.xp,
      crystals: user.economy.crystals,
      streak: global.RQ.Store.streakAlive(user, now),
      progress: Teacher.progressFraction(user, nodes),
      placement: user.placement ? user.placement.label : null,
      lastActive: Teacher.lastActive(user),
      weakest: Teacher.weakestConcepts(user, conceptsMeta, 2),
      dueReviews: SRS.dueCount(user.srs, now)
    };
  };

  /** Class KPI header numbers. */
  Teacher.classKpis = function (students, nodes, now) {
    now = now || Date.now();
    var active7 = 0;
    var totalProgress = 0;
    var totalXp = 0;
    for (var i = 0; i < students.length; i++) {
      var u = students[i];
      totalProgress += Teacher.progressFraction(u, nodes);
      totalXp += u.economy.xp;
      if (now - Teacher.lastActive(u) < 7 * Util.DAY_MS) active7 += 1;
    }
    var n = students.length;
    return {
      students: n,
      activeThisWeek: active7,
      avgProgress: n ? Math.round((totalProgress / n) * 100) : 0,
      totalXp: totalXp
    };
  };

  global.RQ.Teacher = Teacher;
})(typeof window !== "undefined" ? window : globalThis);
