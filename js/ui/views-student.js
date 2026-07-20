/* ResearchQuest — student views: home path, review hub, profile, mentor */
(function (global) {
  "use strict";

  var Util = global.RQ.Util;
  var Store = global.RQ.Store;
  var SRS = global.RQ.SRS;

  var VStudent = {};

  /* ================= HOME — the learning path ================= */

  /** Compute each node's state: done | available | locked. Linear unlock. */
  VStudent.nodeStates = function (user, nodes) {
    var states = [];
    var unlocked = true;
    for (var i = 0; i < nodes.length; i++) {
      var p = user.progress[nodes[i].id];
      if (p && p.status === "done") {
        states.push("done");
      } else if (unlocked) {
        states.push("available");
        unlocked = false;
      } else {
        states.push("locked");
      }
    }
    // First non-done node is available; everything after stays locked.
    // (A completed node can always be replayed.)
    return states;
  };

  function nodeHtml(node, state, index, user) {
    var cls = state === "done" ? "completed" : state;
    if (node.kind === "gate" || node.kind === "applied") cls += " special";
    if (node.kind === "exam") cls += " exam";

    var stateIco = state === "done" ? "✓" : state === "locked" ? "🔒" : node.kind === "exam" ? "⚔️" : "★";
    var offset = [0, -60, 60, 0, -60, 60, 0, 0][index % 8];
    var bubble = state === "available" ? '<div class="start-bubble" style="left:50%">START</div>' : "";
    var progressNote = "";
    var p = user.progress[node.id];
    if (p && p.status === "done") {
      progressNote = p.testedOut ? "tested out" : "best " + p.bestScore + "%";
    }

    return (
      (index > 0 ? '<div class="path-connector"></div>' : "") +
      '<div class="path-node-wrap"><div style="position:relative;transform:translateX(' + offset + 'px)">' +
      bubble +
      '<button class="path-node ' + cls + '" data-node="' + node.id + '" ' +
      (state === "locked" ? "disabled" : "") + ' aria-label="' + Util.escapeHtml(node.title) + '">' +
      "<span>" + node.icon + "</span>" +
      '<span class="state-ico">' + stateIco + "</span>" +
      "</button>" +
      '<div class="path-label">' + Util.escapeHtml(node.title) +
      (progressNote ? '<div class="sub">' + progressNote + "</div>" : "") +
      "</div>" +
      "</div></div>"
    );
  }

  function chapterBanner(course, chapter, idx) {
    var outcomes = chapter.outcomes || { knowledge: [], skills: [] };
    var keywords = chapter.keywords || [];
    return (
      '<div class="unit-banner" style="background:' + course.color + ';box-shadow:0 4px 0 rgba(0,0,0,.22)">' +
      '<div class="row"><h2 class="grow">' + chapter.icon + " " + Util.escapeHtml(chapter.title) + "</h2>" +
      '<button class="course-chip" data-goals="' + chapter.id + '">🎯 Goals</button></div>' +
      "<p>" + Util.escapeHtml(chapter.tagline || "") + "</p>" +
      '<div class="outcomes-panel hidden" id="goals-' + chapter.id + '">' +
      "<h4>You will know</h4><ul>" +
      outcomes.knowledge.map(function (k) { return "<li>" + Util.escapeHtml(k) + "</li>"; }).join("") +
      "</ul><h4>You will be able to</h4><ul>" +
      outcomes.skills.map(function (s) { return "<li>" + Util.escapeHtml(s) + "</li>"; }).join("") +
      "</ul><h4>Keywords</h4>" +
      '<div class="keyword-chips">' +
      keywords.map(function (kw) { return "<span>" + Util.escapeHtml(kw) + "</span>"; }).join("") +
      "</div></div></div>"
    );
  }

  VStudent.home = function (el) {
    var user = Store.currentUser();
    var data = global.RQ_DATA;
    var course = data.courseById[user.activeCourse];
    if (!course) {
      global.RQ.App.go("#/courses");
      return;
    }
    var nodes = data.courseNodes(course.id);
    var states = VStudent.nodeStates(user, nodes);
    var due = SRS.dueCount(user.srs, Date.now());

    var reviewBanner =
      due > 0
        ? '<button class="card row mt8" id="reviewBanner" style="width:100%;cursor:pointer;border-color:var(--teal);text-align:left;margin-bottom:8px">' +
          '<span style="font-size:28px">🧠</span><div class="grow"><b>' + due + " concept" + (due > 1 ? "s" : "") +
          ' ready for review</b><div class="muted small">Beat the forgetting curve — earn 💎 and a ❤️</div></div><span>›</span></button>'
        : "";

    var body = "";
    var flat = 0;
    for (var c = 0; c < course.chapters.length; c++) {
      var chapter = course.chapters[c];
      body += chapterBanner(course, chapter, c);
      body += '<div class="path">';
      for (var n = 0; n < chapter.nodes.length; n++, flat++) {
        body += nodeHtml(chapter.nodes[n], states[flat], n, user);
      }
      body += "</div>";
    }

    el.innerHTML =
      '<div class="shell">' +
      '<div class="row" style="margin:4px 0 10px">' +
      '<span style="font-size:26px">' + course.icon + "</span>" +
      '<b class="grow" style="font-size:16px">' + Util.escapeHtml(course.title) + "</b>" +
      '<button class="btn ghost slim" id="switchCourse" style="text-transform:none;letter-spacing:0">🔁 Courses</button>' +
      "</div>" +
      reviewBanner +
      body +
      "</div>";

    el.querySelectorAll(".path-node").forEach(function (btn) {
      btn.onclick = function () {
        global.RQ.App.go("#/lesson/" + btn.getAttribute("data-node"));
      };
    });
    el.querySelectorAll("[data-goals]").forEach(function (btn) {
      btn.onclick = function () {
        var panel = el.querySelector("#goals-" + btn.getAttribute("data-goals"));
        if (panel) panel.classList.toggle("hidden");
      };
    });
    var switchBtn = el.querySelector("#switchCourse");
    if (switchBtn)
      switchBtn.onclick = function () {
        global.RQ.App.go("#/courses");
      };
    var rb = el.querySelector("#reviewBanner");
    if (rb)
      rb.onclick = function () {
        global.RQ.App.go("#/review");
      };
  };

  /* ================= COURSE PICKER ================= */

  VStudent.coursePicker = function (el) {
    var user = Store.currentUser();
    var data = global.RQ_DATA;

    var cards = data.courses
      .map(function (course) {
        var nodes = data.courseNodes(course.id);
        var done = 0;
        for (var i = 0; i < nodes.length; i++) {
          var p = user.progress[nodes[i].id];
          if (p && p.status === "done") done += 1;
        }
        var pct = Util.pct(done, nodes.length);
        var lessons = nodes.filter(function (n) { return n.kind === "lesson"; }).length;
        return (
          '<button class="course-card" data-course="' + course.id + '">' +
          '<span class="cicon" style="background:' + course.color + '22;border:2px solid ' + course.color + '">' + course.icon + "</span>" +
          '<span class="grow"><h3>' + Util.escapeHtml(course.title) + "</h3>" +
          "<p>" + Util.escapeHtml(course.tagline) + "</p>" +
          '<span class="cprog" style="color:' + course.color + '">' +
          course.chapters.length + " chapters · " + lessons + " lessons · " +
          (pct > 0 ? pct + "% done" : "start now") + "</span></span>" +
          '<span style="color:var(--muted);font-size:20px">›</span>' +
          "</button>"
        );
      })
      .join("");

    el.innerHTML =
      '<div class="shell">' +
      '<h1 class="screen-title">📚 Choose your course</h1>' +
      '<p class="screen-sub">Three journeys, one goal: make you a real researcher. Progress is saved in all of them.</p>' +
      cards +
      "</div>";

    el.querySelectorAll(".course-card").forEach(function (btn) {
      btn.onclick = function () {
        var courseId = btn.getAttribute("data-course");
        Store.setActiveCourse(user, courseId);
        var course = data.courseById[courseId];
        // The EE course opens with the placement quiz on first visit.
        if (course.hasPlacement && !user.placement) global.RQ.App.go("#/placement-intro");
        else global.RQ.App.go("#/home");
      };
    });
  };

  /* ================= REVIEW hub ================= */

  VStudent.review = function (el) {
    var user = Store.currentUser();
    var now = Date.now();
    var due = SRS.dueConcepts(user.srs, now);
    var data = global.RQ_DATA;

    var listHtml = due
      .slice(0, 8)
      .map(function (item) {
        var meta = data.concepts[item.concept];
        var strength = Math.round(SRS.strength(item) * 100);
        return (
          '<div class="list-tile"><span class="ico">' + (item.box <= 2 ? "🔴" : item.box === 3 ? "🟡" : "🟢") + "</span>" +
          "<div class='grow'><b>" + Util.escapeHtml(meta ? meta.term : item.concept) + "</b>" +
          '<div class="mini-progress mt8" style="width:100%"><div style="width:' + strength + '%"></div></div></div>' +
          '<span class="pill grey">box ' + item.box + "</span></div>"
        );
      })
      .join("");

    el.innerHTML =
      '<div class="shell">' +
      '<h1 class="screen-title">🧠 Practice</h1>' +
      '<p class="screen-sub">Spaced repetition brings concepts back on the day you\'d start forgetting them.</p>' +
      (due.length
        ? '<button class="btn green" id="startReview">Review ' + Math.min(due.length, 10) + " due concept" + (Math.min(due.length, 10) > 1 ? "s" : "") + "</button>" +
          '<div class="mt16">' + listHtml + "</div>"
        : '<div class="card center"><div style="font-size:44px">🌤️</div><b>All clear!</b>' +
          '<p class="muted small mt8">Nothing due right now. Complete lessons to plant new concepts, then return tomorrow to water them.</p></div>' +
          '<button class="btn ghost mt16" id="freePractice">Practice anyway (random mix)</button>') +
      "</div>";

    var start = el.querySelector("#startReview");
    if (start)
      start.onclick = function () {
        global.RQ.App.go("#/session/review");
      };
    var free = el.querySelector("#freePractice");
    if (free)
      free.onclick = function () {
        global.RQ.App.go("#/session/free");
      };
  };

  /** Build review exercise list for current user (used by router). */
  VStudent.buildReviewExercises = function (user, free) {
    var data = global.RQ_DATA;
    var now = Date.now();
    var rng = Math.random;
    if (!free) {
      var due = SRS.dueConcepts(user.srs, now);
      return SRS.buildReview(due, data.concepts, data.exercisesByConcept, { max: 10, rng: rng });
    }
    // Free practice: random concepts from the glossary.
    var ids = Util.shuffle(Object.keys(data.concepts), rng).slice(0, 8);
    var fake = ids.map(function (id) {
      return { concept: id, box: 1, due: now };
    });
    return SRS.buildReview(fake, data.concepts, data.exercisesByConcept, { max: 8, rng: rng });
  };

  /* ================= PROFILE ================= */

  VStudent.profile = function (el) {
    var user = Store.currentUser();
    var now = Date.now();
    Store.heartsNow(user, now);
    var data = global.RQ_DATA;

    // 7-day XP chart
    var days = [];
    var maxXp = 1;
    for (var d = 6; d >= 0; d--) {
      var key = Util.dayKey(now - d * Util.DAY_MS);
      var xp = user.activity[key] || 0;
      maxXp = Math.max(maxXp, xp);
      days.push({ label: key.slice(8), xp: xp });
    }
    var chartHtml = days
      .map(function (day) {
        var h = Math.round((day.xp / maxXp) * 80);
        return (
          '<div class="bar-col"><div class="bar" style="height:' + Math.max(3, h) + 'px' +
          (day.xp === 0 ? ";background:var(--line)" : "") + '"></div><span class="lbl">' + day.label + "</span></div>"
        );
      })
      .join("");

    // badges
    var badgesHtml = Store.BADGES.map(function (b) {
      var got = user.badges[b.id];
      return (
        '<div class="badge' + (got ? "" : " locked") + '" title="' + Util.escapeHtml(b.desc) + '">' +
        '<div class="ico">' + b.icon + '</div><div class="name">' + Util.escapeHtml(b.name) + "</div></div>"
      );
    }).join("");

    // concept strength
    var strengthHtml = Object.keys(user.srs)
      .map(function (cid) {
        return { cid: cid, item: user.srs[cid] };
      })
      .sort(function (a, b) {
        return a.item.box - b.item.box;
      })
      .slice(0, 10)
      .map(function (row) {
        var meta = data.concepts[row.cid];
        var pctv = Math.round(SRS.strength(row.item) * 100);
        var color = row.item.box <= 2 ? "var(--red)" : row.item.box === 3 ? "var(--gold)" : "var(--green)";
        return (
          '<div class="heat-row"><div class="heat-label">' + Util.escapeHtml(meta ? meta.term : row.cid) + "</div>" +
          '<div class="heat-track"><div class="heat-fill" style="width:' + Math.max(6, pctv) + "%;background:" + color + '"></div></div></div>'
        );
      })
      .join("");

    var classInfo = user.classCode
      ? '<span class="pill violet">class ' + Util.escapeHtml(user.classCode) + "</span>"
      : '<span class="pill grey">no class joined</span>';

    var freezes = user.economy.freezes;

    var joinHtml = !user.classCode
      ? '<div class="card mt16" style="border-color:var(--gold)"><b>🏫 Join a class</b>' +
        '<p class="muted small">Enter your teacher’s class code to unlock mentor questions and appear in their dashboard. Try <b>QUEST1</b> for the demo class.</p>' +
        '<div class="row mt8"><input id="joinCode" maxlength="6" placeholder="CODE" autocomplete="off" ' +
        'style="text-transform:uppercase;flex:1;border:2px solid var(--line);border-radius:12px;padding:10px;font-weight:800;font-family:inherit;font-size:15px;min-width:0">' +
        '<button class="btn slim" id="joinBtn">Join</button></div></div>'
      : "";

    var hearts = user.economy.hearts;
    var heartLine = hearts >= Store.HEART_MAX
      ? "Full ❤️ " + hearts + "/" + Store.HEART_MAX
      : "❤️ " + hearts + "/" + Store.HEART_MAX + " — next in " + Math.ceil(Store.msToNextHeart(user, now) / 60000) + "m";

    el.innerHTML =
      '<div class="shell">' +
      '<div class="center mt16"><div class="avatar-big">' + user.avatar + "</div>" +
      '<h1 class="screen-title" style="margin-bottom:2px">' + Util.escapeHtml(user.name) + "</h1>" +
      classInfo +
      (user.placement && user.placement.label ? ' <span class="pill gold">🧭 ' + user.placement.label + "</span>" : "") +
      "</div>" +
      '<div class="stat-chips mt16">' +
      '<div class="stat-chip xp"><div class="val">' + user.economy.xp + '</div><div class="lbl">total XP</div></div>' +
      '<div class="stat-chip gems"><div class="val">' + user.economy.crystals + ' 💎</div><div class="lbl">crystals</div></div>' +
      '<div class="stat-chip"><div class="val">🔥 ' + Store.streakAlive(user, now) + '</div><div class="lbl">day streak</div></div>' +
      "</div>" +
      joinHtml +
      '<div class="card mt16"><b>Last 7 days</b><div class="bar-chart">' + chartHtml + "</div></div>" +
      '<div class="card mt16"><b>💎 Crystal shop</b>' +
      '<div class="list-tile mt8"><span class="ico">❤️</span><div class="grow"><b>Full heart refill</b><div class="muted small">' +
      Store.HEART_REFILL_COST + " crystals · " + heartLine + '</div></div><button class="btn tiny" id="buyHearts">Buy</button></div>' +
      '<div class="list-tile" style="margin-bottom:0"><span class="ico">🧊</span><div class="grow"><b>Streak freeze (' + freezes + '/2 held)</b>' +
      '<div class="muted small">' + Store.STREAK_FREEZE_COST + " crystals — saves your streak for one missed day</div></div>" +
      '<button class="btn tiny" id="buyFreeze">Buy</button></div>' +
      "</div>" +
      '<div class="card mt16"><b>🏅 Badges</b><div class="badge-grid mt8">' + badgesHtml + "</div></div>" +
      (strengthHtml
        ? '<div class="card mt16"><b>📊 Concept strength</b><p class="muted small">Weakest first — practice brings them back.</p><div class="mt8">' +
          strengthHtml + "</div></div>"
        : "") +
      '<button class="btn ghost mt24" id="switchProfile">Switch profile</button>' +
      '<button class="btn red mt8" id="resetAll" style="opacity:.85">Reset ALL app data</button>' +
      "</div>";

    var joinBtn = el.querySelector("#joinBtn");
    if (joinBtn)
      joinBtn.onclick = function () {
        var code = (el.querySelector("#joinCode").value || "").trim().toUpperCase();
        if (!code) return;
        if (!Store.classByCode(code)) {
          global.RQ.App.toast("Class code “" + code + "” not found");
          return;
        }
        user.classCode = code;
        Store.save();
        global.RQ.App.toast("🏫 Joined class " + code + "!");
        global.RQ.App.render();
      };

    el.querySelector("#buyHearts").onclick = function () {
      if (Store.buyHeartRefill(user, Date.now())) global.RQ.App.toast("❤️ Hearts refilled!");
      else global.RQ.App.toast("Not enough crystals (need " + Store.HEART_REFILL_COST + ")");
      global.RQ.App.render();
    };
    el.querySelector("#buyFreeze").onclick = function () {
      if (Store.buyStreakFreeze(user)) global.RQ.App.toast("🧊 Streak freeze equipped!");
      else global.RQ.App.toast(user.economy.freezes >= 2 ? "You already hold 2 freezes" : "Not enough crystals (need " + Store.STREAK_FREEZE_COST + ")");
      global.RQ.App.render();
    };
    el.querySelector("#switchProfile").onclick = function () {
      Store.logout();
      global.RQ.App.go("#/");
    };
    el.querySelector("#resetAll").onclick = function () {
      if (confirm("Delete ALL profiles and progress on this device? This cannot be undone.")) {
        Store.resetAll();
        global.RQ.Demo.seed(); // keep the QUEST1 demo class alive after a wipe
        global.RQ.App.go("#/");
      }
    };
  };

  /* ================= MENTOR (student side) ================= */

  VStudent.mentor = function (el) {
    var user = Store.currentUser();
    var threads = Store.studentThreads(user.id);
    var data = global.RQ_DATA;

    var threadsHtml = threads.length
      ? threads
          .map(function (t) {
            var last = t.messages[t.messages.length - 1];
            var unread = last.from === "teacher" && t.studentRead < last.ts;
            return (
              '<div class="thread" data-t="' + t.id + '">' +
              '<div class="row"><span class="subj">' + (unread ? "🔴 " : "") + Util.escapeHtml(t.subject) + '</span><span class="grow"></span>' +
              '<span class="pill ' + (t.status === "open" ? "gold" : "green") + '">' + (t.status === "open" ? "waiting" : "answered") + "</span></div>" +
              '<div class="muted small mt8">' + Util.escapeHtml(last.text.slice(0, 90)) + (last.text.length > 90 ? "…" : "") + "</div>" +
              '<div class="muted small">' + Util.timeAgo(t.updatedAt) + "</div>" +
              "</div>"
            );
          })
          .join("")
      : '<div class="card center"><div style="font-size:40px">🐦‍⬛</div><p class="muted small mt8">No questions yet. Stuck on anything? Your mentor is one message away.</p></div>';

    var lessonOptions = (data.lessonsAll || [])
      .map(function (lesson) {
        return '<option value="' + lesson.id + '">' + lesson.courseIcon + " " + Util.escapeHtml(lesson.title) + "</option>";
      })
      .join("");

    var noClassWarning = !user.classCode
      ? '<div class="card mt8" style="border-color:var(--gold)"><b>⚠️ No class joined</b><p class="muted small">Questions go to your class teacher. Join a class from a code (ask your teacher, or use demo code QUEST1) by creating your profile with it.</p></div>'
      : "";

    el.innerHTML =
      '<div class="shell">' +
      '<h1 class="screen-title">💬 Mentor</h1>' +
      '<p class="screen-sub">Ask your teacher for research advice — they see your question in their dashboard.</p>' +
      noClassWarning +
      '<div class="card">' +
      '<div class="field"><label>Topic</label><select id="qLesson"><option value="">General question</option>' + lessonOptions + "</select></div>" +
      '<div class="field"><label>Subject</label><input id="qSubject" maxlength="60" placeholder="e.g. Is my research question too broad?"></div>' +
      '<div class="field"><label>Your question</label><textarea id="qText" rows="3" maxlength="600" placeholder="Describe what you\'re stuck on…"></textarea></div>' +
      '<button class="btn" id="askBtn"' + (user.classCode ? "" : " disabled") + ">Send to mentor</button>" +
      "</div>" +
      '<div class="mt24"><b class="screen-sub">Your questions</b></div>' +
      threadsHtml +
      "</div>";

    el.querySelector("#askBtn").onclick = function () {
      var subject = el.querySelector("#qSubject").value.trim();
      var text = el.querySelector("#qText").value.trim();
      var lessonId = el.querySelector("#qLesson").value || null;
      if (!subject || !text) {
        global.RQ.App.toast("Add a subject and your question first");
        return;
      }
      var res = Store.askMentor(user, subject, text, lessonId);
      global.RQ.App.toast("📨 Sent to your mentor!");
      if (res.badge) global.RQ.App.toast("🏅 Badge: " + res.badge.name);
      global.RQ.App.render();
    };

    el.querySelectorAll(".thread").forEach(function (tEl) {
      tEl.onclick = function () {
        global.RQ.App.go("#/thread/" + tEl.getAttribute("data-t"));
      };
    });
  };

  /** Shared thread view (student + teacher). */
  VStudent.thread = function (el, threadId) {
    var user = Store.currentUser();
    var st = Store.state();
    var thread = null;
    for (var i = 0; i < st.threads.length; i++) {
      if (st.threads[i].id === threadId) thread = st.threads[i];
    }
    if (!thread) {
      el.innerHTML = '<div class="shell"><p>Thread not found.</p></div>';
      return;
    }
    // Ownership: only the asking student or the teacher of that class may
    // open a thread — mentor Q&A is private.
    var klass = Store.classByCode(thread.classCode || "");
    var isOwner = user.role === "student" && thread.studentId === user.id;
    var isClassTeacher = user.role === "teacher" && !!klass && klass.teacherId === user.id;
    if (!isOwner && !isClassTeacher) {
      global.RQ.App.toast("🔒 That conversation isn't yours");
      global.RQ.App.go(user.role === "teacher" ? "#/teacher-inbox" : "#/mentor");
      return;
    }
    Store.markThreadRead(thread, user.role === "teacher" ? "teacher" : "student");

    var student = Store.user(thread.studentId);
    var msgsHtml = thread.messages
      .map(function (m) {
        var mine = (user.role === "teacher") === (m.from === "teacher");
        var who = m.from === "teacher" ? "Mentor" : student ? student.name : "Student";
        return (
          '<div class="msg ' + (mine ? "me" : "them") + '"><div>' +
          '<div class="who">' + Util.escapeHtml(who) + " · " + Util.timeAgo(m.ts) + "</div>" +
          '<div class="bubble">' + Util.escapeHtml(m.text) + "</div>" +
          "</div></div>"
        );
      })
      .join("");

    var backRoute = user.role === "teacher" ? "#/teacher-inbox" : "#/mentor";

    el.innerHTML =
      '<div class="shell">' +
      '<button class="btn ghost slim" id="backBtn">← Back</button>' +
      '<div class="card mt16"><b>' + Util.escapeHtml(thread.subject) + "</b>" +
      (thread.lessonId ? ' <span class="pill violet">' + Util.escapeHtml(thread.lessonId) + "</span>" : "") +
      '<div class="mt8">' + msgsHtml + "</div>" +
      '<div class="field mt8"><textarea id="replyText" rows="2" maxlength="600" placeholder="Write a reply…"></textarea></div>' +
      '<button class="btn" id="replyBtn">Reply</button>' +
      "</div></div>";

    el.querySelector("#backBtn").onclick = function () {
      global.RQ.App.go(backRoute);
    };
    el.querySelector("#replyBtn").onclick = function () {
      var text = el.querySelector("#replyText").value.trim();
      if (!text) return;
      Store.replyThread(thread, user.role === "teacher" ? "teacher" : "student", text);
      global.RQ.App.render();
    };
  };

  global.RQ.VStudent = VStudent;
})(typeof window !== "undefined" ? window : globalThis);
