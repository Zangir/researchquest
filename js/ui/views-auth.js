/* ResearchQuest — welcome, profile picker, account creation */
(function (global) {
  "use strict";

  var Util = global.RQ.Util;
  var Store = global.RQ.Store;

  var VAuth = {};

  var STUDENT_AVATARS = ["🦊", "🐼", "🦄", "🐸", "🐱", "🐨", "🦁", "🐙", "🦋", "🐢"];
  var TEACHER_AVATARS = ["🦉", "🐘", "🦅", "🐳"];

  VAuth.welcome = function (el) {
    var users = Store.allUsers();
    var profilesHtml = "";
    if (users.length) {
      profilesHtml =
        '<div class="card mt24"><div class="screen-sub" style="margin-bottom:10px">Continue as…</div><div class="profile-list">' +
        users
          .map(function (u) {
            return (
              '<button class="profile-item" data-id="' + u.id + '">' +
              '<span class="pava">' + u.avatar + "</span>" +
              "<div><div>" + Util.escapeHtml(u.name) + "</div>" +
              '<div class="meta">' + (u.role === "teacher" ? "🎓 Teacher" : u.role === "admin" ? "🛡️ Admin" : "🎒 Student") +
              (u.demo ? " · demo" : "") + "</div></div>" +
              '<span class="grow"></span><span style="color:var(--muted)">›</span>' +
              "</button>"
            );
          })
          .join("") +
        "</div></div>";
    }

    el.innerHTML =
      '<div class="shell">' +
      '<div class="hero">' +
      '<div class="logo">🐦‍⬛💎</div>' +
      "<h1>ResearchQuest</h1>" +
      "<p>Learn to research, one quest at a time.<br>Bite-size lessons for the IB Extended Essay.</p>" +
      "</div>" +
      '<button class="btn mt24" id="newAccount">Get started</button>' +
      '<button class="btn ghost mt8" id="installBtn">📲 Install as an app</button>' +
      '<a class="btn gold mt8" style="display:block;text-align:center;text-decoration:none" ' +
      'href="https://github.com/Zangir/researchquest/releases/latest/download/ResearchQuest.apk">🤖 Download Android app (.apk)</a>' +
      profilesHtml +
      '<p class="muted small center mt24">' + Util.escapeHtml(global.RQ_DATA.meta.disclaimer) + "</p>" +
      "</div>";

    el.querySelector("#newAccount").onclick = function () {
      global.RQ.App.go("#/new");
    };
    el.querySelector("#installBtn").onclick = function () {
      global.RQ.App.promptInstall();
    };
    el.querySelectorAll(".profile-item").forEach(function (btn) {
      btn.onclick = function () {
        var user = Store.login(btn.getAttribute("data-id"));
        global.RQ.App.go(user.role === "teacher" ? "#/teacher" : "#/home");
      };
    });
  };

  VAuth.create = function (el) {
    el.innerHTML =
      '<div class="shell">' +
      '<h1 class="screen-title">Who are you?</h1>' +
      '<p class="screen-sub">Pick your role to set up your account.</p>' +
      '<div class="role-cards">' +
      '<button class="role-card" id="roleStudent"><span class="ico">🎒</span>Student<span class="sub">Learn research skills through quests</span></button>' +
      '<button class="role-card" id="roleTeacher"><span class="ico">🎓</span>Teacher<span class="sub">Track your class and mentor students</span></button>' +
      "</div>" +
      '<div id="formArea" class="mt24"></div>' +
      '<button class="btn ghost mt16" id="backBtn">← Back</button>' +
      '<p class="center mt8"><button id="roleAdmin" style="background:none;border:none;color:var(--muted);font-weight:700;font-size:12px;cursor:pointer;text-decoration:underline">I\'m an administrator</button></p>' +
      "</div>";

    el.querySelector("#backBtn").onclick = function () {
      global.RQ.App.go("#/");
    };
    el.querySelector("#roleStudent").onclick = function () {
      renderForm(el, "student");
    };
    el.querySelector("#roleTeacher").onclick = function () {
      renderForm(el, "teacher");
    };
    el.querySelector("#roleAdmin").onclick = function () {
      renderForm(el, "admin");
    };
  };

  var ADMIN_AVATARS = ["🛡️", "🧙", "🤖", "👑"];

  function renderForm(el, role) {
    var area = el.querySelector("#formArea");
    var avatars = role === "teacher" ? TEACHER_AVATARS : role === "admin" ? ADMIN_AVATARS : STUDENT_AVATARS;
    var avatarHtml = avatars
      .map(function (a, i) {
        return '<button class="avatar-opt' + (i === 0 ? " selected" : "") + '" data-a="' + a + '">' + a + "</button>";
      })
      .join("");

    var extraField;
    if (role === "student") {
      extraField =
        '<div class="field"><label>Class code (optional)</label>' +
        '<input id="fCode" maxlength="6" placeholder="e.g. QUEST1" autocomplete="off" style="text-transform:uppercase">' +
        '<div class="muted small mt8">Your teacher gives you this. Try <b>QUEST1</b> to join the demo class!</div></div>';
    } else if (role === "teacher") {
      extraField =
        '<div class="field"><label>Name your class</label>' +
        '<input id="fClass" maxlength="30" placeholder="e.g. IB Class of 2027"></div>';
    } else {
      extraField =
        '<div class="field"><label>Admin access code</label>' +
        '<input id="fAdminCode" maxlength="20" placeholder="ask the platform owner" autocomplete="off">' +
        '<div class="muted small mt8">Admins can create and edit courses, manage users and export/import content.</div></div>';
    }

    var ctaText = role === "teacher" ? "Create teacher account" : role === "admin" ? "Create admin account" : "Start learning";
    area.innerHTML =
      '<div class="card">' +
      '<div class="field"><label>Your name</label><input id="fName" maxlength="20" placeholder="' +
      (role === "teacher" ? "e.g. Mr. Chen" : role === "admin" ? "e.g. Zangir" : "e.g. Alex") + '"></div>' +
      '<div class="field"><label>Choose your avatar</label><div class="avatar-picker">' + avatarHtml + "</div></div>" +
      extraField +
      '<button class="btn" id="createBtn">' + ctaText + "</button>" +
      '<div class="muted small mt8 center" id="formErr"></div>' +
      "</div>";

    var chosen = avatars[0];
    area.querySelectorAll(".avatar-opt").forEach(function (btn) {
      btn.onclick = function () {
        area.querySelectorAll(".avatar-opt").forEach(function (b) { b.classList.remove("selected"); });
        btn.classList.add("selected");
        chosen = btn.getAttribute("data-a");
      };
    });

    area.querySelector("#createBtn").onclick = function () {
      var name = area.querySelector("#fName").value.trim();
      var err = area.querySelector("#formErr");
      if (!name) {
        err.textContent = "Please enter your name.";
        return;
      }
      if (role === "student") {
        var code = (area.querySelector("#fCode").value || "").trim().toUpperCase() || null;
        if (code && !Store.classByCode(code)) {
          err.textContent = "Class code “" + code + "” not found. Leave it empty or use QUEST1.";
          return;
        }
        var student = Store.createUser({ role: "student", name: name, avatar: chosen, classCode: code });
        Store.login(student.id);
        global.RQ.App.go("#/courses");
      } else if (role === "admin") {
        var adminCode = (area.querySelector("#fAdminCode").value || "").trim();
        if (adminCode !== Store.ADMIN_CODE) {
          err.textContent = "Wrong admin code.";
          return;
        }
        var admin = Store.createUser({ role: "admin", name: name, avatar: chosen });
        Store.login(admin.id);
        global.RQ.App.go("#/admin");
      } else {
        var className = area.querySelector("#fClass").value.trim() || name + "'s class";
        var teacher = Store.createUser({ role: "teacher", name: name, avatar: chosen });
        Store.createClass(teacher.id, className);
        Store.login(teacher.id);
        global.RQ.App.go("#/teacher");
      }
    };
  }

  /* Placement intro — offered once after signup, skippable */
  VAuth.placementIntro = function (el) {
    el.innerHTML =
      '<div class="shell">' +
      '<div class="hero"><div class="logo">🧭</div>' +
      "<h1>Find your level</h1>" +
      "<p>12 quick questions. Score high and you'll skip ahead —<br>no hearts lost, no pressure.</p></div>" +
      '<div class="card mt16">' +
      '<div class="list-tile"><span class="ico">⚡</span><div><b>Fast</b><div class="muted small">About 3 minutes</div></div></div>' +
      '<div class="list-tile"><span class="ico">⏩</span><div><b>Skip what you know</b><div class="muted small">Test out of up to 3 lessons</div></div></div>' +
      '<div class="list-tile" style="margin-bottom:0"><span class="ico">💎</span><div><b>Earn crystals</b><div class="muted small">Rewards either way</div></div></div>' +
      "</div>" +
      '<button class="btn mt24" id="startPl">Start placement</button>' +
      '<button class="btn ghost mt8" id="skipPl">Skip — start from Lesson 1</button>' +
      "</div>";

    el.querySelector("#startPl").onclick = function () {
      global.RQ.App.go("#/placement");
    };
    el.querySelector("#skipPl").onclick = function () {
      var user = Store.currentUser();
      var Engine = global.RQ.Engine;
      Store.applyPlacement(user, Engine.placementOutcome(0, 0, []), Date.now());
      global.RQ.App.go("#/home");
    };
  };

  global.RQ.VAuth = VAuth;
})(typeof window !== "undefined" ? window : globalThis);
