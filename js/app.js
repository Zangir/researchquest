/* ResearchQuest — router, HUD, tab bar, bootstrap */
(function (global) {
  "use strict";

  var Util = global.RQ.Util;
  var Store = global.RQ.Store;
  var SRS = global.RQ.SRS;
  var Player = global.RQ.Player;

  var App = {};
  global.RQ.App = App;

  App.go = function (hash) {
    if (location.hash === hash) App.render();
    else location.hash = hash;
  };

  App.toast = function (msg) {
    var toastEl = document.getElementById("toast");
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(App._toastTimer);
    App._toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2200);
  };

  /* ---------- chrome (HUD + tabs) ---------- */

  function hudHtml(user) {
    if (!user) return "";
    if (user.role === "teacher" || user.role === "admin") {
      return (
        '<div class="hud"><div class="hud-inner">' +
        '<span class="hud-brand">🐦‍⬛ ResearchQuest</span>' +
        '<span class="grow"></span>' +
        (user.role === "admin" ? '<span class="pill gold">ADMIN</span> ' : "") +
        '<span class="hud-stat">' + user.avatar + " " + Util.escapeHtml(user.name) + "</span>" +
        "</div></div>"
      );
    }
    var now = Date.now();
    var hearts = Store.heartsNow(user, now);
    var streak = Store.streakAlive(user, now);
    return (
      '<div class="hud"><div class="hud-inner">' +
      '<span class="hud-stat streak" title="Day streak"><span class="ico">🔥</span>' + streak + "</span>" +
      '<span class="hud-stat crystals" title="Crystals"><span class="ico">💎</span>' + user.economy.crystals + "</span>" +
      '<span class="hud-stat" title="Total XP" style="color:var(--gold-dark)"><span class="ico">⚡</span>' + user.economy.xp + "</span>" +
      '<span class="hud-stat hearts" title="Hearts — refill 1/hour"><span class="ico">❤️</span>' + hearts + "</span>" +
      "</div></div>"
    );
  }

  function tabsHtml(user, route) {
    if (!user) return "";
    function tab(hash, ico, label, active, dot) {
      return (
        '<button class="tab' + (active ? " active" : "") + '" data-go="' + hash + '">' +
        (dot ? '<span class="dot"></span>' : "") +
        '<span class="ico">' + ico + "</span>" + label + "</button>"
      );
    }
    var html = '<nav class="tabbar"><div class="tabbar-inner">';
    if (user.role === "admin") {
      html +=
        tab("#/admin", "🛠️", "Content", route.indexOf("#/admin") === 0 && route.indexOf("users") === -1 && route.indexOf("data") === -1) +
        tab("#/admin-users", "👥", "Users", route === "#/admin-users") +
        tab("#/home", "👀", "Preview", route === "#/home" || route === "#/courses") +
        tab("#/admin-data", "📦", "Data", route === "#/admin-data");
    } else if (user.role === "teacher") {
      html +=
        tab("#/teacher", "🏫", "Class", route === "#/teacher" || route.indexOf("#/teacher-student/") === 0) +
        tab("#/teacher-inbox", "📥", "Inbox", route.indexOf("teacher-inbox") !== -1, Store.openThreadsForTeacher(Store.teacherClasses(user.id).map(function (c) { return c.code; })) > 0) +
        tab("#/teacher-profile", "👤", "Profile", route.indexOf("teacher-profile") !== -1);
    } else {
      var due = SRS.dueCount(user.srs, Date.now());
      html +=
        tab("#/home", "🗺️", "Learn", route === "#/home" || route === "#/courses") +
        tab("#/review", "🧠", "Practice", route === "#/review", due > 0) +
        tab("#/quest", "🎒", "Quest", route === "#/quest" || route === "#/contests" || route.indexOf("#/wizard/") === 0) +
        tab("#/mentor", "💬", "Mentor", route === "#/mentor", Store.unreadForStudent(user.id) > 0) +
        tab("#/profile", "👤", "Profile", route === "#/profile");
    }
    return html + "</div></nav>";
  }

  /* ---------- routes ---------- */

  function modeForNode(node) {
    if (node.kind === "exam") return "exam";
    if (node.kind === "gate" || node.kind === "applied") return "practice";
    return "lesson";
  }

  App.render = function () {
    var root = document.getElementById("app");
    var route = location.hash || "#/";
    var user = Store.currentUser();
    var content = document.createElement("div");
    var inSession = route.indexOf("#/lesson/") === 0 || route.indexOf("#/session/") === 0 || route === "#/placement";

    // Auth guard
    if (!user && route !== "#/" && route !== "#/new") {
      location.hash = "#/";
      return;
    }

    // Leaving a session route mid-play (browser Back, manual hash edit) must
    // kill the session — its document-level key handler would otherwise keep
    // submitting answers into a detached DOM.
    if (!inSession && Player.active()) Player.quit();

    // Role fences. Admins may go anywhere (incl. student surface, to preview
    // content as a learner); teachers and students keep their own areas.
    if (user) {
      var studentOnly =
        inSession || route === "#/home" || route === "#/review" || route === "#/profile" ||
        route === "#/mentor" || route === "#/placement-intro" || route === "#/courses" ||
        route === "#/quest" || route === "#/contests" || route.indexOf("#/wizard/") === 0;
      if (user.role === "teacher" && studentOnly) return App.go("#/teacher");
      if (user.role === "student" && route.indexOf("#/teacher") === 0) return App.go("#/home");
      if (user.role !== "admin" && route.indexOf("#/admin") === 0) {
        return App.go(user.role === "teacher" ? "#/teacher" : "#/home");
      }
    }

    root.innerHTML = "";
    if (!inSession && user) root.insertAdjacentHTML("beforeend", hudHtml(user));
    root.appendChild(content);

    if (route === "#/" || route === "") {
      if (user) return App.go(user.role === "teacher" ? "#/teacher" : user.role === "admin" ? "#/admin" : "#/home");
      global.RQ.VAuth.welcome(content);
    } else if (route === "#/admin") {
      global.RQ.VAdmin.content(content);
    } else if (route === "#/admin-users") {
      global.RQ.VAdmin.users(content);
    } else if (route === "#/admin-data") {
      global.RQ.VAdmin.data(content);
    } else if (route.indexOf("#/admin-course/") === 0) {
      global.RQ.VAdmin.course(content, route.slice("#/admin-course/".length));
    } else if (route.indexOf("#/admin-chapter/") === 0) {
      var chParts = route.slice("#/admin-chapter/".length).split("/");
      global.RQ.VAdmin.chapter(content, chParts[0], chParts[1]);
    } else if (route.indexOf("#/admin-node/") === 0) {
      global.RQ.VAdmin.node(content, route.slice("#/admin-node/".length));
    } else if (route.indexOf("#/admin-ex/") === 0) {
      var exParts = route.slice("#/admin-ex/".length).split("/");
      global.RQ.VAdmin.exercise(content, exParts[0], exParts.slice(1).join("/"));
    } else if (route === "#/new") {
      global.RQ.VAuth.create(content);
    } else if (route === "#/placement-intro") {
      if (user.placement) return App.go("#/home");
      global.RQ.VAuth.placementIntro(content);
    } else if (route === "#/placement") {
      // One placement per student — no reward farming, no re-skipping.
      if (user.placement) return App.go("#/home");
      var placementNode = {
        id: "placement",
        title: global.RQ_DATA.placement.title,
        exercises: global.RQ_DATA.placement.exercises
      };
      Player.start(placementNode, "placement", content);
    } else if (route.indexOf("#/lesson/") === 0) {
      var nodeId = route.slice("#/lesson/".length);
      var node = global.RQ_DATA.nodeById(nodeId);
      if (!node) return App.go("#/home");
      // Sequential unlocking is enforced here, not just in the path UI —
      // deep links can't jump the queue (or sit the exam early). Locking is
      // evaluated within the node's own course.
      var courseNodes = global.RQ_DATA.courseNodes(node.course);
      var nodeIdx = courseNodes.indexOf(node);
      var states = global.RQ.VStudent.nodeStates(user, courseNodes);
      if (states[nodeIdx] === "locked") {
        App.toast("🔒 Complete the previous step first!");
        return App.go("#/home");
      }
      var mode = modeForNode(node);
      if (global.RQ.Engine.HEART_MODES[mode] && Store.heartsNow(user) <= 0) {
        App.toast("💔 No hearts! Practice to earn one.");
        return App.go("#/review");
      }
      Player.start(node, mode, content);
    } else if (route === "#/session/review" || route === "#/session/free") {
      var exercises = global.RQ.VStudent.buildReviewExercises(user, route === "#/session/free");
      if (!exercises.length) return App.go("#/review");
      Player.start({ id: null, title: "Review", exercises: exercises }, "review", content);
    } else if (route === "#/home") {
      if (user.role === "teacher") return App.go("#/teacher");
      if (!user.activeCourse) return App.go("#/courses");
      global.RQ.VStudent.home(content);
    } else if (route === "#/courses") {
      global.RQ.VStudent.coursePicker(content);
    } else if (route === "#/quest") {
      global.RQ.VQuest.home(content);
    } else if (route === "#/contests") {
      global.RQ.VQuest.contests(content);
    } else if (route.indexOf("#/wizard/") === 0) {
      global.RQ.VQuest.wizard(content, route.slice("#/wizard/".length));
    } else if (route === "#/review") {
      global.RQ.VStudent.review(content);
    } else if (route === "#/profile") {
      global.RQ.VStudent.profile(content);
    } else if (route === "#/mentor") {
      global.RQ.VStudent.mentor(content);
    } else if (route.indexOf("#/thread/") === 0) {
      global.RQ.VStudent.thread(content, route.slice("#/thread/".length));
    } else if (route === "#/teacher") {
      if (user.role !== "teacher") return App.go("#/home");
      global.RQ.VTeacher.dashboard(content);
    } else if (route.indexOf("#/teacher-student/") === 0) {
      global.RQ.VTeacher.studentDetail(content, route.slice("#/teacher-student/".length));
    } else if (route === "#/teacher-inbox") {
      global.RQ.VTeacher.inbox(content);
    } else if (route === "#/teacher-profile") {
      renderTeacherProfile(content);
    } else {
      App.go("#/");
      return;
    }

    if (!inSession && user) root.insertAdjacentHTML("beforeend", tabsHtml(user, route));
    root.querySelectorAll(".tab").forEach(function (tabBtn) {
      tabBtn.onclick = function () {
        App.go(tabBtn.getAttribute("data-go"));
      };
    });
  };

  function renderTeacherProfile(el) {
    var user = Store.currentUser();
    var classes = Store.teacherClasses(user.id);
    el.innerHTML =
      '<div class="shell">' +
      '<div class="center mt16"><div class="avatar-big">' + user.avatar + "</div>" +
      '<h1 class="screen-title">' + Util.escapeHtml(user.name) + "</h1>" +
      '<span class="pill violet">Teacher</span></div>' +
      '<div class="card mt24"><b>Your classes</b>' +
      classes
        .map(function (c) {
          return (
            '<div class="list-tile mt8"><span class="ico">🏫</span><div class="grow"><b>' +
            Util.escapeHtml(c.name) + '</b><div class="muted small">' + Store.classStudents(c.code).length +
            ' students</div></div><span class="pill violet" style="letter-spacing:.1em">' + c.code + "</span></div>"
          );
        })
        .join("") +
      "</div>" +
      '<button class="btn ghost mt24" id="switchProfile">Switch profile</button>' +
      "</div>";
    el.querySelector("#switchProfile").onclick = function () {
      Store.logout();
      App.go("#/");
    };
  }

  /* ---------- PWA: install prompt + service worker ---------- */

  App.installPrompt = null;

  App.promptInstall = function () {
    if (App.installPrompt) {
      App.installPrompt.prompt();
      App.installPrompt = null;
      return;
    }
    var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
    alert(
      isIOS
        ? "Install on iPhone/iPad:\n\n1. Tap the Share button (square with arrow) in Safari\n2. Scroll and tap “Add to Home Screen”\n3. Tap Add — ResearchQuest appears as an app!"
        : "Install:\n\nAndroid (Chrome): menu ⋮ → “Install app” / “Add to Home screen”.\nDesktop (Chrome/Edge): the install icon in the address bar."
    );
  };

  /* ---------- content sync (published pack on GitHub) ---------- */

  /** Apply the best available content at startup:
   *  this device's admin WIP → published pack → built-in files. */
  App.applyBootContent = function () {
    var pack = Store.effectiveContent();
    if (!pack) return;
    try {
      var errs = global.RQ.Validate.content(pack);
      if (errs.length) throw new Error(errs[0]);
      global.RQ_DATA.rebuild(pack);
    } catch (e) {
      Store.clearContentOverride();
      Store.clearRemotePack();
      global.RQ_DATA.rebuild(null);
    }
  };

  /** Pull the latest published pack from the site (content/pack.json).
   *  When an admin publishes a course, every device picks it up here. */
  App.refreshPublishedContent = function (onDone) {
    if (typeof fetch === "undefined") return;
    fetch("content/pack.json?ts=" + Date.now(), { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("no published pack");
        return res.json();
      })
      .then(function (pack) {
        var changed = JSON.stringify(pack) !== JSON.stringify(Store.remotePack());
        if (changed && global.RQ.Validate.content(pack).length === 0) {
          Store.saveRemotePack(pack);
          // A device with its own admin WIP keeps its local edits on screen.
          if (!Store.contentOverride()) {
            global.RQ_DATA.rebuild(pack);
            App.toast("📚 Course content updated!");
            App.render();
          }
        }
        if (onDone) onDone(changed);
      })
      .catch(function () {
        if (onDone) onDone(false);
      });
  };

  /* ---------- boot ---------- */

  App.boot = function () {
    Store.init(window.localStorage);
    global.RQ.Demo.seed();

    App.applyBootContent();
    App.refreshPublishedContent();

    if (
      "serviceWorker" in navigator &&
      (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")
    ) {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    }
    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      App.installPrompt = e;
    });

    Store.onChange(function () {
      /* re-render happens on navigation; HUD numbers refresh there */
    });
    window.addEventListener("hashchange", App.render);
    App.render();
  };

  if (typeof document !== "undefined" && !global.RQ_GALLERY) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", App.boot);
    } else {
      App.boot();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
