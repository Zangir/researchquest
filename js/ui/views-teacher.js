/* ResearchQuest — teacher views: dashboard, student detail, mentor inbox */
(function (global) {
  "use strict";

  var Util = global.RQ.Util;
  var Store = global.RQ.Store;
  var Teacher = global.RQ.Teacher;
  var SRS = global.RQ.SRS;

  var VTeacher = {};

  function teacherClassCodes(user) {
    return Store.teacherClasses(user.id).map(function (c) {
      return c.code;
    });
  }

  /* ================= DASHBOARD ================= */

  VTeacher.dashboard = function (el) {
    var user = Store.currentUser();
    var data = global.RQ_DATA;
    var nodes = data.allNodes;
    var classes = Store.teacherClasses(user.id);
    var now = Date.now();

    if (!classes.length) {
      Store.createClass(user.id, user.name + "'s class");
      classes = Store.teacherClasses(user.id);
    }
    var klass = classes[0];
    var students = Store.classStudents(klass.code);
    var kpis = Teacher.classKpis(students, nodes, now);
    var conceptStats = Teacher.classConceptStats(students, data.concepts).slice(0, 6);
    var openQs = Store.openThreadsForTeacher(teacherClassCodes(user));

    var rosterHtml = students.length
      ? '<table class="roster"><thead><tr><th>Student</th><th>Progress</th><th>XP</th><th>🔥</th><th>🎒 Portfolio</th><th>Weakest concept</th><th>Last active</th></tr></thead><tbody>' +
        students
          .map(function (s) {
            var sum = Teacher.studentSummary(s, nodes, data.concepts, now);
            var weakest = sum.weakest.length ? sum.weakest[0].term : "—";
            var strength = Store.portfolioStrength(s, data.portfolioSlots);
            return (
              '<tr class="clickable" data-s="' + s.id + '">' +
              "<td>" + s.avatar + " <b>" + Util.escapeHtml(s.name) + "</b></td>" +
              '<td><div class="mini-progress"><div style="width:' + Math.round(sum.progress * 100) + '%"></div></div> ' +
              '<span class="muted small">' + Math.round(sum.progress * 100) + "%</span></td>" +
              "<td>" + sum.xp + "</td>" +
              "<td>" + (sum.streak > 0 ? sum.streak : '<span class="muted">0</span>') + "</td>" +
              '<td><span class="pill ' + (strength >= 45 ? "gold" : strength > 0 ? "violet" : "grey") + '">' + strength + "%</span></td>" +
              '<td><span class="pill ' + (sum.weakest.length ? "red" : "green") + '">' + Util.escapeHtml(weakest) + "</span></td>" +
              '<td class="muted small">' + Util.timeAgo(sum.lastActive, now) + "</td>" +
              "</tr>"
            );
          })
          .join("") +
        "</tbody></table>"
      : '<div class="center muted" style="padding:24px">No students yet — share your class code!</div>';

    var heatHtml = conceptStats.length
      ? conceptStats
          .map(function (row) {
            var color = row.accuracy < 55 ? "var(--red)" : row.accuracy < 75 ? "var(--gold)" : "var(--green)";
            return (
              '<div class="heat-row"><div class="heat-label">' + Util.escapeHtml(row.term) + "</div>" +
              '<div class="heat-track"><div class="heat-fill" style="width:' + Math.max(5, row.accuracy) + "%;background:" + color + '"></div></div>' +
              '<b class="small" style="width:44px;text-align:right">' + row.accuracy + "%</b></div>"
            );
          })
          .join("")
      : '<p class="muted small">No answer data yet.</p>';

    el.innerHTML =
      '<div class="shell wide">' +
      '<h1 class="screen-title">🎓 ' + Util.escapeHtml(klass.name) + "</h1>" +
      '<p class="screen-sub">Class code: <b style="color:var(--brand);letter-spacing:.12em">' + klass.code +
      "</b> — students enter it when creating their profile.</p>" +
      '<div class="kpi-row">' +
      '<div class="kpi"><div class="val">' + kpis.students + '</div><div class="lbl">students</div></div>' +
      '<div class="kpi"><div class="val">' + kpis.activeThisWeek + '</div><div class="lbl">active this week</div></div>' +
      '<div class="kpi"><div class="val">' + kpis.avgProgress + '%</div><div class="lbl">avg progress</div></div>' +
      '<div class="kpi"><div class="val">' + openQs + '</div><div class="lbl">open questions</div></div>' +
      "</div>" +
      (openQs > 0
        ? '<button class="card row" id="inboxBtn" style="width:100%;cursor:pointer;border-color:var(--gold);text-align:left;margin-bottom:16px">' +
          '<span style="font-size:26px">📥</span><div class="grow"><b>' + openQs + " student question" + (openQs > 1 ? "s" : "") +
          ' waiting</b><div class="muted small">Answer in the mentor inbox</div></div><span>›</span></button>'
        : "") +
      '<div class="card"><b>👩‍🎓 Roster</b><div class="mt8" style="overflow-x:auto">' + rosterHtml + "</div></div>" +
      '<div class="card mt16"><b>🧠 Class concept mastery</b><p class="muted small">Average accuracy — weakest concepts first. Red = reteach candidates.</p>' +
      '<div class="mt8">' + heatHtml + "</div></div>" +
      "</div>";

    el.querySelectorAll("tr.clickable").forEach(function (row) {
      row.onclick = function () {
        global.RQ.App.go("#/teacher-student/" + row.getAttribute("data-s"));
      };
    });
    var inboxBtn = el.querySelector("#inboxBtn");
    if (inboxBtn)
      inboxBtn.onclick = function () {
        global.RQ.App.go("#/teacher-inbox");
      };
  };

  /* ================= STUDENT DETAIL ================= */

  VTeacher.studentDetail = function (el, studentId) {
    var data = global.RQ_DATA;
    var nodes = data.allNodes;
    var s = Store.user(studentId);
    var now = Date.now();
    if (!s) {
      el.innerHTML = '<div class="shell"><p>Student not found.</p></div>';
      return;
    }
    var sum = Teacher.studentSummary(s, nodes, data.concepts, now);

    var nodesHtml = data.courses
      .map(function (course) {
        var courseNodes = data.courseNodes(course.id);
        var done = courseNodes.filter(function (n) {
          var p = s.progress[n.id];
          return p && p.status === "done";
        }).length;
        if (done === 0 && course.id !== s.activeCourse) {
          return (
            '<div class="list-tile"><span class="ico">' + course.icon + '</span><div class="grow"><b>' +
            Util.escapeHtml(course.title) + '</b></div><span class="pill grey">not started</span></div>'
          );
        }
        var rows = courseNodes
          .map(function (node) {
            var p = s.progress[node.id];
            var state = p && p.status === "done" ? (p.testedOut ? "⏩ tested out" : "✅ " + p.bestScore + "%") : "—";
            return (
              '<div class="list-tile" style="margin-left:12px"><span class="ico">' + node.icon + '</span><div class="grow"><b>' +
              Util.escapeHtml(node.title) + '</b></div><span class="pill ' +
              (p && p.status === "done" ? "green" : "grey") + '">' + state + "</span></div>"
            );
          })
          .join("");
        return (
          '<div class="row mt8" style="font-weight:900">' + course.icon + " " + Util.escapeHtml(course.title) +
          ' <span class="pill violet">' + done + "/" + courseNodes.length + "</span></div>" + rows
        );
      })
      .join("");

    var weakHtml = Teacher.weakestConcepts(s, data.concepts, 5)
      .map(function (w) {
        return (
          '<div class="heat-row"><div class="heat-label">' + Util.escapeHtml(w.term) + "</div>" +
          '<div class="heat-track"><div class="heat-fill" style="width:' + Math.max(5, w.accuracy) + '%;background:var(--red)"></div></div>' +
          '<span class="small muted" style="width:90px;text-align:right">' + w.wrong + " mistakes</span></div>"
        );
      })
      .join("");

    el.innerHTML =
      '<div class="shell">' +
      '<button class="btn ghost slim" id="backBtn">← Class</button>' +
      '<div class="center mt16"><div class="avatar-big">' + s.avatar + "</div>" +
      '<h1 class="screen-title" style="margin-bottom:2px">' + Util.escapeHtml(s.name) + "</h1>" +
      (sum.placement ? '<span class="pill gold">🧭 ' + sum.placement + "</span>" : '<span class="pill grey">no placement yet</span>') +
      "</div>" +
      '<div class="stat-chips mt16">' +
      '<div class="stat-chip xp"><div class="val">' + sum.xp + '</div><div class="lbl">XP</div></div>' +
      '<div class="stat-chip"><div class="val">🔥 ' + sum.streak + '</div><div class="lbl">streak</div></div>' +
      '<div class="stat-chip acc"><div class="val">' + Math.round(sum.progress * 100) + '%</div><div class="lbl">progress</div></div>' +
      '<div class="stat-chip"><div class="val">' + sum.dueReviews + '</div><div class="lbl">due reviews</div></div>' +
      "</div>" +
      '<div class="card mt16"><b>🗺️ Path progress</b><div class="mt8">' + nodesHtml + "</div></div>" +
      (weakHtml
        ? '<div class="card mt16"><b>🔎 Where ' + Util.escapeHtml(s.name) + ' struggles</b><p class="muted small">Concepts by mistakes — talk these through in your next session.</p><div class="mt8">' + weakHtml + "</div></div>"
        : '<div class="card mt16 center muted small">No mistakes recorded yet 🎉</div>') +
      "</div>";

    el.querySelector("#backBtn").onclick = function () {
      global.RQ.App.go("#/teacher");
    };
  };

  /* ================= MENTOR INBOX ================= */

  VTeacher.inbox = function (el) {
    var user = Store.currentUser();
    var threads = Store.classThreads(teacherClassCodes(user));

    var threadsHtml = threads.length
      ? threads
          .map(function (t) {
            var student = Store.user(t.studentId);
            var last = t.messages[t.messages.length - 1];
            return (
              '<div class="thread" data-t="' + t.id + '">' +
              '<div class="row"><span style="font-size:22px">' + (student ? student.avatar : "🎒") + "</span>" +
              '<span class="subj">' + Util.escapeHtml(t.subject) + '</span><span class="grow"></span>' +
              '<span class="pill ' + (t.status === "open" ? "gold" : "green") + '">' + (t.status === "open" ? "needs reply" : "answered") + "</span></div>" +
              '<div class="muted small mt8"><b>' + Util.escapeHtml(student ? student.name : "?") + ":</b> " +
              Util.escapeHtml(last.text.slice(0, 100)) + (last.text.length > 100 ? "…" : "") + "</div>" +
              '<div class="muted small">' + Util.timeAgo(t.updatedAt) + (t.lessonId ? ' · <span class="pill violet">' + Util.escapeHtml(t.lessonId) + "</span>" : "") + "</div>" +
              "</div>"
            );
          })
          .join("")
      : '<div class="card center"><div style="font-size:40px">📭</div><p class="muted small mt8">No student questions yet. When students tap “Ask mentor”, their questions appear here.</p></div>';

    el.innerHTML =
      '<div class="shell">' +
      '<h1 class="screen-title">📥 Mentor inbox</h1>' +
      '<p class="screen-sub">Student questions from your classes — open ones first.</p>' +
      threadsHtml +
      "</div>";

    el.querySelectorAll(".thread").forEach(function (tEl) {
      tEl.onclick = function () {
        global.RQ.App.go("#/thread/" + tEl.getAttribute("data-t"));
      };
    });
  };

  global.RQ.VTeacher = VTeacher;
})(typeof window !== "undefined" ? window : globalThis);
