/* ResearchQuest — admin console: full content CRUD (courses → chapters →
 * nodes → exercises), user management, export/import.
 *
 * Edits work on a deep copy of the live content, are validated with the same
 * rules as the automated content tests, then stored as a local override and
 * hot-applied via RQ_DATA.rebuild() — the whole app updates instantly.
 */
(function (global) {
  "use strict";

  var Util = global.RQ.Util;
  var Store = global.RQ.Store;
  var Validate = global.RQ.Validate;

  var VAdmin = {};

  /* ================= content working-copy helpers ================= */

  function liveContent() {
    var D = global.RQ_DATA;
    return { v: 1, app: "ResearchQuest", courses: Util.deepClone(D.courses), concepts: Util.deepClone(D.concepts) };
  }

  /** Validate + persist + hot-apply. Returns [] on success or error list. */
  function saveContent(ov) {
    var errs = Validate.content(ov);
    if (errs.length) return errs;
    Store.saveContentOverride(ov);
    global.RQ_DATA.rebuild(ov);
    return [];
  }

  function findCourse(ov, courseId) {
    for (var i = 0; i < ov.courses.length; i++) {
      if (ov.courses[i].id === courseId) return ov.courses[i];
    }
    return null;
  }

  function findChapter(ov, courseId, chapterId) {
    var course = findCourse(ov, courseId);
    if (!course) return null;
    for (var i = 0; i < course.chapters.length; i++) {
      if (course.chapters[i].id === chapterId) return course.chapters[i];
    }
    return null;
  }

  function findNode(ov, nodeId) {
    for (var c = 0; c < ov.courses.length; c++) {
      for (var ch = 0; ch < ov.courses[c].chapters.length; ch++) {
        var nodes = ov.courses[c].chapters[ch].nodes;
        for (var n = 0; n < nodes.length; n++) {
          if (nodes[n].id === nodeId) return { course: ov.courses[c], chapter: ov.courses[c].chapters[ch], node: nodes[n], index: n };
        }
      }
    }
    return null;
  }

  function uid(prefix) {
    return prefix + "_" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  }

  /* ================= tiny form helpers ================= */

  function esc(s) {
    return Util.escapeHtml(s == null ? "" : String(s));
  }

  function fld(label, id, value, ph) {
    return (
      '<div class="field"><label>' + esc(label) + '</label><input id="' + id + '" value="' + esc(value) + '" placeholder="' + esc(ph || "") + '"></div>'
    );
  }

  function area(label, id, value, rows, ph) {
    return (
      '<div class="field"><label>' + esc(label) + '</label><textarea id="' + id + '" rows="' + (rows || 3) + '" placeholder="' +
      esc(ph || "") + '">' + esc(value) + "</textarea></div>"
    );
  }

  function sel(label, id, options, current) {
    return (
      '<div class="field"><label>' + esc(label) + '</label><select id="' + id + '">' +
      options.map(function (o) {
        var val = typeof o === "string" ? o : o[0];
        var text = typeof o === "string" ? o : o[1];
        return '<option value="' + esc(val) + '"' + (String(val) === String(current) ? " selected" : "") + ">" + esc(text) + "</option>";
      }).join("") +
      "</select></div>"
    );
  }

  function val(el, id) {
    var node = el.querySelector("#" + id);
    return node ? node.value : "";
  }

  function lines(text) {
    return text.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function errBox(errs) {
    if (!errs.length) return "";
    return (
      '<div class="card mt8" style="border-color:var(--red)"><b style="color:var(--red-dark)">Fix before saving:</b>' +
      '<ul style="margin-left:18px;font-size:13px;font-weight:600">' +
      errs.map(function (e) { return "<li>" + esc(e) + "</li>"; }).join("") +
      "</ul></div>"
    );
  }

  function crumbs(parts) {
    return (
      '<div class="row mt8" style="flex-wrap:wrap;gap:4px">' +
      parts.map(function (p, i) {
        var piece = p[1]
          ? '<button class="btn ghost slim" style="text-transform:none;letter-spacing:0;padding:6px 10px" data-go="' + p[1] + '">' + esc(p[0]) + "</button>"
          : "<b style='padding:6px 4px'>" + esc(p[0]) + "</b>";
        return piece + (i < parts.length - 1 ? "<span class='muted'>›</span>" : "");
      }).join("") +
      "</div>"
    );
  }

  function wireCrumbs(el) {
    el.querySelectorAll("[data-go]").forEach(function (b) {
      b.onclick = function () {
        global.RQ.App.go(b.getAttribute("data-go"));
      };
    });
  }

  /* ================= CONTENT: courses list ================= */

  VAdmin.content = function (el) {
    var D = global.RQ_DATA;
    var cards = D.courses
      .map(function (course) {
        var nodes = D.courseNodes(course.id);
        var exCount = nodes.reduce(function (a, n) { return a + n.exercises.length; }, 0);
        return (
          '<button class="course-card" data-course="' + course.id + '">' +
          '<span class="cicon" style="background:' + course.color + '22;border:2px solid ' + course.color + '">' + course.icon + "</span>" +
          '<span class="grow"><h3>' + esc(course.title) + "</h3>" +
          "<p>" + course.chapters.length + " chapters · " + nodes.length + " nodes · " + exCount + " exercises</p></span>" +
          '<span style="color:var(--muted);font-size:20px">✏️</span></button>'
        );
      })
      .join("");

    el.innerHTML =
      '<div class="shell">' +
      '<h1 class="screen-title">🛠️ Content</h1>' +
      '<p class="screen-sub">' +
      (D.override
        ? '<span class="pill gold">custom content active on this device</span>'
        : '<span class="pill grey">built-in content</span>') +
      " Edit anything — changes apply instantly and are validated like our own content.</p>" +
      cards +
      '<button class="btn mt8" id="newCourse">➕ New course</button>' +
      "</div>";

    el.querySelectorAll(".course-card").forEach(function (b) {
      b.onclick = function () {
        global.RQ.App.go("#/admin-course/" + b.getAttribute("data-course"));
      };
    });
    el.querySelector("#newCourse").onclick = function () {
      var ov = liveContent();
      var id = uid("crs");
      var lessonId = id + "_l1";
      ov.courses.push({
        id: id, icon: "🧩", color: "#0ea5e9", title: "New course", tagline: "Describe it…",
        chapters: [{
          id: id + "_ch1", icon: "📘", title: "Chapter 1", tagline: "First chapter",
          keywords: ["keyword one", "keyword two", "keyword three", "keyword four", "keyword five"],
          outcomes: { knowledge: ["Fact one", "Fact two", "Fact three"], skills: ["Skill one", "Skill two"] },
          nodes: [{
            kind: "lesson", id: lessonId, icon: "🌱", title: "First lesson", blurb: "Start here",
            exercises: [{
              id: lessonId + "_i1", type: "info", lesson: lessonId, icon: "📖", title: "Welcome",
              text: "This is your first theory card. Explain the concept here in a few short, simple sentences before asking any questions."
            }]
          }]
        }]
      });
      var errs = saveContent(ov);
      if (errs.length) global.RQ.App.toast("⚠️ " + errs[0]);
      else global.RQ.App.go("#/admin-course/" + id);
    };
  };

  /* ================= CONTENT: course editor ================= */

  VAdmin.course = function (el, courseId) {
    var D = global.RQ_DATA;
    var course = D.courseById[courseId];
    if (!course) return global.RQ.App.go("#/admin");

    var chaptersHtml = course.chapters
      .map(function (ch) {
        return (
          '<button class="list-tile" style="width:100%;cursor:pointer;text-align:left" data-ch="' + ch.id + '">' +
          '<span class="ico">' + ch.icon + '</span><div class="grow"><b>' + esc(ch.title) + '</b>' +
          '<div class="muted small">' + ch.nodes.length + " nodes</div></div><span>✏️</span></button>"
        );
      })
      .join("");

    el.innerHTML =
      '<div class="shell">' +
      crumbs([["🛠️ Content", "#/admin"], [course.icon + " " + course.title, null]]) +
      '<div class="card mt16"><b>Course settings</b>' +
      fld("Title", "cTitle", course.title) +
      fld("Icon (emoji)", "cIcon", course.icon) +
      fld("Tagline", "cTag", course.tagline) +
      fld("Color (hex)", "cColor", course.color) +
      '<button class="btn slim" id="saveCourse">Save</button> ' +
      '<button class="btn slim red" id="delCourse" style="margin-left:8px">Delete course</button>' +
      "</div>" +
      '<div class="mt16"><b class="screen-sub">Chapters</b></div>' +
      chaptersHtml +
      '<button class="btn ghost mt8" id="newChapter">➕ New chapter</button>' +
      '<div id="errs"></div>' +
      "</div>";

    wireCrumbs(el);
    el.querySelectorAll("[data-ch]").forEach(function (b) {
      b.onclick = function () {
        global.RQ.App.go("#/admin-chapter/" + courseId + "/" + b.getAttribute("data-ch"));
      };
    });
    el.querySelector("#saveCourse").onclick = function () {
      var ov = liveContent();
      var c = findCourse(ov, courseId);
      c.title = val(el, "cTitle");
      c.icon = val(el, "cIcon");
      c.tagline = val(el, "cTag");
      c.color = val(el, "cColor") || "#6d5ae6";
      var errs = saveContent(ov);
      el.querySelector("#errs").innerHTML = errBox(errs);
      if (!errs.length) {
        global.RQ.App.toast("✅ Saved");
        global.RQ.App.render();
      }
    };
    el.querySelector("#delCourse").onclick = function () {
      if (!confirm("Delete this whole course (all chapters and lessons)?")) return;
      var ov = liveContent();
      ov.courses = ov.courses.filter(function (c) { return c.id !== courseId; });
      var errs = saveContent(ov);
      if (errs.length) el.querySelector("#errs").innerHTML = errBox(errs);
      else global.RQ.App.go("#/admin");
    };
    el.querySelector("#newChapter").onclick = function () {
      var ov = liveContent();
      var c = findCourse(ov, courseId);
      var chId = uid("ch");
      c.chapters.push({
        id: chId, icon: "📘", title: "New chapter", tagline: "",
        keywords: ["keyword one", "keyword two", "keyword three", "keyword four", "keyword five"],
        outcomes: { knowledge: ["Fact one", "Fact two", "Fact three"], skills: ["Skill one", "Skill two"] },
        nodes: []
      });
      var errs = saveContent(ov);
      if (errs.length) el.querySelector("#errs").innerHTML = errBox(errs);
      else global.RQ.App.go("#/admin-chapter/" + courseId + "/" + chId);
    };
  };

  /* ================= CONTENT: chapter editor ================= */

  VAdmin.chapter = function (el, courseId, chapterId) {
    var D = global.RQ_DATA;
    var course = D.courseById[courseId];
    var chapter = null;
    if (course) {
      course.chapters.forEach(function (ch) {
        if (ch.id === chapterId) chapter = ch;
      });
    }
    if (!chapter) return global.RQ.App.go("#/admin");

    var nodesHtml = chapter.nodes
      .map(function (node, i) {
        return (
          '<div class="list-tile"><span class="ico">' + node.icon + '</span>' +
          '<div class="grow"><b>' + esc(node.title) + '</b><div class="muted small">' + node.kind +
          " · " + node.exercises.length + " exercises</div></div>" +
          '<button class="btn tiny" data-edit="' + node.id + '">Edit</button>' +
          '<button class="btn tiny ghost" data-up="' + i + '" ' + (i === 0 ? "disabled" : "") + ' style="box-shadow:none">▲</button>' +
          '<button class="btn tiny ghost" data-down="' + i + '" ' + (i === chapter.nodes.length - 1 ? "disabled" : "") + ' style="box-shadow:none">▼</button>' +
          "</div>"
        );
      })
      .join("");

    var oc = chapter.outcomes || { knowledge: [], skills: [] };
    el.innerHTML =
      '<div class="shell">' +
      crumbs([["🛠️ Content", "#/admin"], [course.icon + " " + course.title, "#/admin-course/" + courseId], [chapter.icon + " " + chapter.title, null]]) +
      '<div class="card mt16"><b>Chapter settings</b>' +
      fld("Title", "chTitle", chapter.title) +
      fld("Icon (emoji)", "chIcon", chapter.icon) +
      fld("Tagline", "chTag", chapter.tagline || "") +
      fld("Keywords (comma-separated, 5+)", "chKw", (chapter.keywords || []).join(", ")) +
      area("Outcomes — you will KNOW (one per line, 3+)", "chKnow", oc.knowledge.join("\n"), 3) +
      area("Outcomes — you will BE ABLE TO (one per line, 2+)", "chSkill", oc.skills.join("\n"), 2) +
      '<button class="btn slim" id="saveCh">Save</button> ' +
      '<button class="btn slim red" id="delCh" style="margin-left:8px">Delete chapter</button>' +
      "</div>" +
      '<div class="mt16"><b class="screen-sub">Path nodes (in order)</b></div>' +
      (nodesHtml || '<p class="muted small">No nodes yet — add the first lesson.</p>') +
      '<div class="row mt8">' +
      '<button class="btn ghost slim" id="newLesson">➕ Lesson</button>' +
      '<button class="btn ghost slim" id="newExam">➕ Checkpoint (exam)</button>' +
      "</div>" +
      '<div id="errs"></div>' +
      "</div>";

    wireCrumbs(el);
    el.querySelectorAll("[data-edit]").forEach(function (b) {
      b.onclick = function () {
        global.RQ.App.go("#/admin-node/" + b.getAttribute("data-edit"));
      };
    });
    function move(from, to) {
      var ov = liveContent();
      var ch = findChapter(ov, courseId, chapterId);
      var item = ch.nodes.splice(from, 1)[0];
      ch.nodes.splice(to, 0, item);
      saveContent(ov);
      global.RQ.App.render();
    }
    el.querySelectorAll("[data-up]").forEach(function (b) {
      b.onclick = function () {
        var i = parseInt(b.getAttribute("data-up"), 10);
        move(i, i - 1);
      };
    });
    el.querySelectorAll("[data-down]").forEach(function (b) {
      b.onclick = function () {
        var i = parseInt(b.getAttribute("data-down"), 10);
        move(i, i + 1);
      };
    });
    el.querySelector("#saveCh").onclick = function () {
      var ov = liveContent();
      var ch = findChapter(ov, courseId, chapterId);
      ch.title = val(el, "chTitle");
      ch.icon = val(el, "chIcon");
      ch.tagline = val(el, "chTag");
      ch.keywords = val(el, "chKw").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
      ch.outcomes = { knowledge: lines(val(el, "chKnow")), skills: lines(val(el, "chSkill")) };
      var errs = saveContent(ov);
      el.querySelector("#errs").innerHTML = errBox(errs);
      if (!errs.length) {
        global.RQ.App.toast("✅ Saved");
        global.RQ.App.render();
      }
    };
    el.querySelector("#delCh").onclick = function () {
      if (!confirm("Delete this chapter and everything in it?")) return;
      var ov = liveContent();
      var c = findCourse(ov, courseId);
      c.chapters = c.chapters.filter(function (ch) { return ch.id !== chapterId; });
      var errs = saveContent(ov);
      if (errs.length) el.querySelector("#errs").innerHTML = errBox(errs);
      else global.RQ.App.go("#/admin-course/" + courseId);
    };
    function addNode(kind) {
      var ov = liveContent();
      var ch = findChapter(ov, courseId, chapterId);
      var id = uid(kind === "exam" ? "exm" : "lsn");
      var node = { kind: kind, id: id, icon: kind === "exam" ? "🏁" : "🌱", title: kind === "exam" ? "Checkpoint" : "New lesson", blurb: "", exercises: [] };
      if (kind === "exam") node.passMark = 70;
      else node.exercises.push({
        id: id + "_i1", type: "info", lesson: id, icon: "📖", title: "Welcome",
        text: "This is your first theory card. Teach the concept here in a few short, simple sentences before asking questions."
      });
      ch.nodes.push(node);
      var errs = saveContent(ov);
      if (errs.length) el.querySelector("#errs").innerHTML = errBox(errs);
      else global.RQ.App.go("#/admin-node/" + id);
    }
    el.querySelector("#newLesson").onclick = function () { addNode("lesson"); };
    el.querySelector("#newExam").onclick = function () { addNode("exam"); };
  };

  /* ================= CONTENT: node editor ================= */

  var EX_TYPES = [
    ["info", "📖 Theory card"], ["mcq", "🔘 Multiple choice"], ["scenario", "🎭 Scenario"],
    ["truefalse", "⚖️ True / False"], ["fillblank", "⬜ Fill the blank"], ["typein", "⌨️ Type-in"],
    ["match", "🔗 Match pairs"], ["order", "🔢 Order steps"]
  ];

  VAdmin.node = function (el, nodeId) {
    var D = global.RQ_DATA;
    var node = D.nodeById(nodeId);
    if (!node) return global.RQ.App.go("#/admin");
    var course = D.courseById[node.course];

    var exHtml = node.exercises
      .map(function (ex, i) {
        var label = ex.type === "info" ? ex.title : ex.prompt || ex.statement || ex.id;
        return (
          '<div class="list-tile"><span class="pill violet">' + ex.type + '</span>' +
          '<div class="grow" style="min-width:0"><b class="small">' + esc(String(label).slice(0, 60)) + "</b></div>" +
          '<button class="btn tiny" data-ex="' + ex.id + '">Edit</button>' +
          '<button class="btn tiny ghost" data-up="' + i + '" ' + (i === 0 ? "disabled" : "") + ' style="box-shadow:none">▲</button>' +
          '<button class="btn tiny ghost" data-down="' + i + '" ' + (i === node.exercises.length - 1 ? "disabled" : "") + ' style="box-shadow:none">▼</button>' +
          '<button class="btn tiny red" data-del="' + ex.id + '">✕</button>' +
          "</div>"
        );
      })
      .join("");

    el.innerHTML =
      '<div class="shell">' +
      crumbs([["🛠️ Content", "#/admin"], [course.icon + " " + course.title, "#/admin-course/" + course.id],
        [node.chapter, "#/admin-chapter/" + course.id + "/" + node.chapter], [node.icon + " " + node.title, null]]) +
      '<div class="card mt16"><b>Node settings</b>' +
      fld("Title", "nTitle", node.title) +
      fld("Icon (emoji)", "nIcon", node.icon) +
      fld("Blurb (subtitle)", "nBlurb", node.blurb || "") +
      sel("Kind", "nKind", [["lesson", "lesson"], ["gate", "gate (terminology)"], ["applied", "applied tasks"], ["exam", "exam / checkpoint"]], node.kind) +
      fld("Pass mark % (exams only)", "nPass", node.passMark || "") +
      '<button class="btn slim" id="saveNode">Save</button> ' +
      '<button class="btn slim red" id="delNode" style="margin-left:8px">Delete node</button>' +
      "</div>" +
      '<div class="mt16"><b class="screen-sub">Exercises (' + node.exercises.length + ")</b></div>" +
      (exHtml || '<p class="muted small">Empty — add the first exercise.</p>') +
      '<div class="card mt8"><b>Add exercise</b><div class="row mt8" style="flex-wrap:wrap;gap:6px">' +
      EX_TYPES.map(function (t) {
        return '<button class="btn tiny ghost" data-new="' + t[0] + '" style="text-transform:none">' + t[1] + "</button>";
      }).join("") +
      "</div></div>" +
      '<div id="errs"></div>' +
      "</div>";

    wireCrumbs(el);
    el.querySelectorAll("[data-ex]").forEach(function (b) {
      b.onclick = function () {
        global.RQ.App.go("#/admin-ex/" + nodeId + "/" + b.getAttribute("data-ex"));
      };
    });
    el.querySelectorAll("[data-new]").forEach(function (b) {
      b.onclick = function () {
        global.RQ.App.go("#/admin-ex/" + nodeId + "/new:" + b.getAttribute("data-new"));
      };
    });
    function move(from, to) {
      var ov = liveContent();
      var f = findNode(ov, nodeId);
      var item = f.node.exercises.splice(from, 1)[0];
      f.node.exercises.splice(to, 0, item);
      saveContent(ov);
      global.RQ.App.render();
    }
    el.querySelectorAll("[data-up]").forEach(function (b) {
      b.onclick = function () { var i = parseInt(b.getAttribute("data-up"), 10); move(i, i - 1); };
    });
    el.querySelectorAll("[data-down]").forEach(function (b) {
      b.onclick = function () { var i = parseInt(b.getAttribute("data-down"), 10); move(i, i + 1); };
    });
    el.querySelectorAll("[data-del]").forEach(function (b) {
      b.onclick = function () {
        if (!confirm("Delete this exercise?")) return;
        var ov = liveContent();
        var f = findNode(ov, nodeId);
        f.node.exercises = f.node.exercises.filter(function (ex) { return ex.id !== b.getAttribute("data-del"); });
        var errs = saveContent(ov);
        if (errs.length) el.querySelector("#errs").innerHTML = errBox(errs);
        else global.RQ.App.render();
      };
    });
    el.querySelector("#saveNode").onclick = function () {
      var ov = liveContent();
      var f = findNode(ov, nodeId);
      f.node.title = val(el, "nTitle");
      f.node.icon = val(el, "nIcon");
      f.node.blurb = val(el, "nBlurb");
      f.node.kind = val(el, "nKind");
      var pm = parseInt(val(el, "nPass"), 10);
      if (f.node.kind === "exam") f.node.passMark = isNaN(pm) ? 70 : pm;
      else delete f.node.passMark;
      var errs = saveContent(ov);
      el.querySelector("#errs").innerHTML = errBox(errs);
      if (!errs.length) {
        global.RQ.App.toast("✅ Saved");
        global.RQ.App.render();
      }
    };
    el.querySelector("#delNode").onclick = function () {
      if (!confirm("Delete this node and all its exercises?")) return;
      var ov = liveContent();
      var f = findNode(ov, nodeId);
      f.chapter.nodes = f.chapter.nodes.filter(function (n) { return n.id !== nodeId; });
      var errs = saveContent(ov);
      if (errs.length) el.querySelector("#errs").innerHTML = errBox(errs);
      else global.RQ.App.go("#/admin-chapter/" + f.course.id + "/" + f.chapter.id);
    };
  };

  /* ================= CONTENT: exercise editor ================= */

  VAdmin.exercise = function (el, nodeId, exId) {
    var D = global.RQ_DATA;
    var node = D.nodeById(nodeId);
    if (!node) return global.RQ.App.go("#/admin");
    var course = D.courseById[node.course];

    var isNew = exId.indexOf("new:") === 0;
    var type = isNew ? exId.slice(4) : null;
    var ex = null;
    if (!isNew) {
      node.exercises.forEach(function (e) {
        if (e.id === exId) ex = e;
      });
      if (!ex) return global.RQ.App.go("#/admin-node/" + nodeId);
      type = ex.type;
    } else {
      ex = { id: uid("ex"), type: type };
    }

    var courseLessons = D.courseNodes(course.id).filter(function (n) { return n.kind === "lesson"; });
    var conceptOpts = Object.keys(D.concepts).sort().map(function (cid) {
      return [cid, D.concepts[cid].term + " (" + cid + ")"];
    });

    var body = "";
    if (type === "info") {
      body = fld("Icon (emoji)", "eIcon", ex.icon || "📖") + fld("Card title", "eTitle", ex.title || "") +
        area("Teaching text (2–4 short sentences; \\n = paragraph break)", "eText", ex.text || "", 4);
    } else {
      body =
        sel("Concept (drives spaced repetition + teacher analytics)", "eConcept", conceptOpts, ex.concept || conceptOpts[0][0]) +
        '<div class="row" style="gap:6px">' +
        '<div class="grow">' + fld("…or NEW concept id (kebab-case)", "eNewCid", "", "e.g. my-term") + "</div>" +
        '<div class="grow">' + fld("New concept term", "eNewTerm", "", "shown to students") + "</div>" +
        "</div>" +
        fld("New concept definition (if creating one)", "eNewDef", "", "one clear sentence") +
        sel("Lesson tag (which lesson this belongs to)", "eLesson",
          courseLessons.map(function (l) { return [l.id, l.title]; }),
          ex.lesson || (node.kind === "lesson" ? node.id : courseLessons.length ? courseLessons[0].id : node.id)) +
        fld("Mascot tip (optional, shown above the exercise)", "eTip", ex.tip || "") +
        area("Explain (shown after answering — teach the fact!)", "eExplain", ex.explain || "", 2);

      if (type === "mcq" || type === "scenario") {
        body += (type === "scenario" ? area("Context (mini-story)", "eContext", ex.context || "", 2) : "") +
          fld("Prompt (the question)", "ePrompt", ex.prompt || "") +
          area("Choices — one per line (3–5)", "eChoices", (ex.choices || []).join("\n"), 4) +
          fld("Correct choice — line number (1 = first line)", "eAnswer", ex.answer != null ? ex.answer + 1 : 1);
      } else if (type === "truefalse") {
        body += area("Statement", "eStatement", ex.statement || "", 2) +
          sel("Answer", "eAnswer", [["true", "True"], ["false", "False"]], String(ex.answer));
      } else if (type === "fillblank") {
        body += fld("Prompt", "ePrompt", ex.prompt || "Complete the sentence.") +
          area("Sentence with exactly one ___ blank", "eText", ex.text || "", 2) +
          area("Options — one per line (3–4)", "eOptions", (ex.options || []).join("\n"), 3) +
          fld("Correct option (must match one line)", "eAnswer", ex.answer || "");
      } else if (type === "typein") {
        body += fld("Prompt", "ePrompt", ex.prompt || "") +
          area("Context (optional)", "eContext", ex.context || "", 2) +
          sel("Mode", "eOpen", [["closed", "Closed — exact word/number"], ["open", "Open — free writing checked by rubric"]], ex.open ? "open" : "closed") +
          fld("Closed: correct answer (1–3 words / number)", "eAnswer", ex.answer || "") +
          fld("Closed: also accept (comma-separated)", "eAccept", (ex.accept || []).join(", ")) +
          area('Open: checks JSON, e.g. [{"kind":"minWords","n":6,"hint":"6+ words"}]', "eChecks", ex.checks ? JSON.stringify(ex.checks) : "", 3) +
          fld("Placeholder (optional)", "ePh", ex.placeholder || "");
      } else if (type === "match") {
        body += fld("Prompt", "ePrompt", ex.prompt || "Match the pairs:") +
          area("Pairs — one per line as:  left | right  (3–5 lines)", "ePairs",
            (ex.pairs || []).map(function (p) { return p[0] + " | " + p[1]; }).join("\n"), 4);
      } else if (type === "order") {
        body += fld("Prompt", "ePrompt", ex.prompt || "Put the steps in order:") +
          area("Items — one per line, IN THE CORRECT ORDER (shuffled at play)", "eItems",
            ex.items ? ex.correctOrder.map(function (i) { return ex.items[i]; }).join("\n") : "", 4);
      }
    }

    el.innerHTML =
      '<div class="shell">' +
      crumbs([["🛠️ Content", "#/admin"], [node.icon + " " + node.title, "#/admin-node/" + nodeId],
        [(isNew ? "New " : "Edit ") + type, null]]) +
      '<div class="card mt16">' + body +
      '<button class="btn" id="saveEx">' + (isNew ? "Add exercise" : "Save changes") + "</button>" +
      "</div>" +
      '<div id="errs"></div>' +
      "</div>";

    wireCrumbs(el);
    el.querySelector("#saveEx").onclick = function () {
      var ov = liveContent();
      var f = findNode(ov, nodeId);
      var out = { id: ex.id, type: type };

      if (type === "info") {
        out.lesson = node.kind === "lesson" ? node.id : (val(el, "eLesson") || node.id);
        out.icon = val(el, "eIcon") || "📖";
        out.title = val(el, "eTitle");
        out.text = val(el, "eText");
      } else {
        // new concept?
        var newCid = val(el, "eNewCid").trim();
        if (newCid) {
          ov.concepts[newCid] = { term: val(el, "eNewTerm").trim() || newCid, def: val(el, "eNewDef").trim() || "—" };
          out.concept = newCid;
        } else {
          out.concept = val(el, "eConcept");
        }
        out.lesson = val(el, "eLesson");
        var tip = val(el, "eTip").trim();
        if (tip) out.tip = tip;
        out.explain = val(el, "eExplain");

        if (type === "mcq" || type === "scenario") {
          if (type === "scenario") out.context = val(el, "eContext");
          out.prompt = val(el, "ePrompt");
          out.choices = lines(val(el, "eChoices"));
          out.answer = parseInt(val(el, "eAnswer"), 10) - 1;
        } else if (type === "truefalse") {
          out.statement = val(el, "eStatement");
          out.answer = val(el, "eAnswer") === "true";
        } else if (type === "fillblank") {
          out.prompt = val(el, "ePrompt");
          out.text = val(el, "eText");
          out.options = lines(val(el, "eOptions"));
          out.answer = val(el, "eAnswer");
        } else if (type === "typein") {
          out.prompt = val(el, "ePrompt");
          var ctx = val(el, "eContext").trim();
          if (ctx) out.context = ctx;
          var ph = val(el, "ePh").trim();
          if (ph) out.placeholder = ph;
          if (val(el, "eOpen") === "open") {
            out.open = true;
            try {
              out.checks = JSON.parse(val(el, "eChecks") || "[]");
            } catch (e) {
              el.querySelector("#errs").innerHTML = errBox(["checks JSON is invalid: " + e.message]);
              return;
            }
          } else {
            out.answer = val(el, "eAnswer").trim();
            var acc = val(el, "eAccept").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
            if (acc.length) out.accept = acc;
          }
        } else if (type === "match") {
          out.prompt = val(el, "ePrompt");
          out.pairs = lines(val(el, "ePairs")).map(function (line) {
            var parts = line.split("|");
            return [String(parts[0] || "").trim(), String(parts.slice(1).join("|") || "").trim()];
          });
        } else if (type === "order") {
          out.prompt = val(el, "ePrompt");
          out.items = lines(val(el, "eItems"));
          out.correctOrder = out.items.map(function (_, i) { return i; });
        }
      }

      var errs = Validate.exercise(out, ov.concepts);
      var blocking = errs.filter(function (e) { return e.indexOf("heuristic warning") === -1; });
      if (blocking.length) {
        el.querySelector("#errs").innerHTML = errBox(errs);
        return;
      }

      if (isNew) f.node.exercises.push(out);
      else {
        for (var i = 0; i < f.node.exercises.length; i++) {
          if (f.node.exercises[i].id === ex.id) f.node.exercises[i] = out;
        }
      }
      var saveErrs = saveContent(ov);
      if (saveErrs.length) {
        el.querySelector("#errs").innerHTML = errBox(saveErrs);
        return;
      }
      global.RQ.App.toast(errs.length ? "✅ Saved (with a style warning)" : "✅ Saved");
      global.RQ.App.go("#/admin-node/" + nodeId);
    };
  };

  /* ================= USERS ================= */

  VAdmin.users = function (el) {
    var me = Store.currentUser();
    var rows = Store.allUsers()
      .map(function (u) {
        return (
          "<tr><td>" + u.avatar + " <b>" + esc(u.name) + "</b>" + (u.demo ? ' <span class="pill grey">demo</span>' : "") + "</td>" +
          '<td><span class="pill ' + (u.role === "admin" ? "gold" : u.role === "teacher" ? "violet" : "green") + '">' + u.role + "</span></td>" +
          "<td>" + u.economy.xp + "</td><td>" + u.economy.crystals + "</td>" +
          '<td><button class="btn tiny" data-gem="' + u.id + '">+500💎</button> ' +
          '<button class="btn tiny gold" data-heart="' + u.id + '">❤️ refill</button> ' +
          (u.id !== me.id ? '<button class="btn tiny red" data-del="' + u.id + '">delete</button>' : "") +
          "</td></tr>"
        );
      })
      .join("");

    el.innerHTML =
      '<div class="shell wide">' +
      '<h1 class="screen-title">👥 Users</h1>' +
      '<p class="screen-sub">Every profile on this device. Admin actions apply instantly.</p>' +
      '<div class="card" style="overflow-x:auto"><table class="roster"><thead><tr>' +
      "<th>User</th><th>Role</th><th>XP</th><th>💎</th><th>Actions</th></tr></thead><tbody>" +
      rows + "</tbody></table></div>" +
      "</div>";

    el.querySelectorAll("[data-gem]").forEach(function (b) {
      b.onclick = function () {
        var u = Store.user(b.getAttribute("data-gem"));
        u.economy.crystals += 500;
        Store.save();
        global.RQ.App.toast("💎 +500 for " + u.name);
        global.RQ.App.render();
      };
    });
    el.querySelectorAll("[data-heart]").forEach(function (b) {
      b.onclick = function () {
        var u = Store.user(b.getAttribute("data-heart"));
        u.economy.hearts = Store.HEART_MAX;
        Store.save();
        global.RQ.App.toast("❤️ refilled for " + u.name);
        global.RQ.App.render();
      };
    });
    el.querySelectorAll("[data-del]").forEach(function (b) {
      b.onclick = function () {
        var u = Store.user(b.getAttribute("data-del"));
        if (!confirm("Delete " + u.name + " and their data?")) return;
        Store.deleteUser(u.id);
        global.RQ.App.render();
      };
    });
  };

  /* ================= DATA (export / import / reset) ================= */

  VAdmin.data = function (el) {
    var D = global.RQ_DATA;
    var exCount = D.allNodes.reduce(function (a, n) { return a + n.exercises.length; }, 0);
    var localOv = Store.contentOverride();
    var remote = Store.remotePack();
    var sourcePill = localOv
      ? '<span class="pill gold">local edits (not yet published)</span>'
      : remote
        ? '<span class="pill green">published pack (synced to everyone)</span>'
        : '<span class="pill grey">built-in content</span>';

    el.innerHTML =
      '<div class="shell">' +
      '<h1 class="screen-title">📦 Data</h1>' +
      '<p class="screen-sub">Publish your content to GitHub and every installed app pulls it automatically on launch.</p>' +
      '<div class="card"><b>Status</b>' +
      '<div class="mt8">' +
      sourcePill +
      ' <span class="pill violet">' + D.courses.length + " courses</span> <span class='pill violet'>" +
      D.allNodes.length + " nodes</span> <span class='pill violet'>" + exCount + " exercises</span>" +
      "</div></div>" +
      '<div class="card mt16"><b>🌍 Publish to all devices</b>' +
      '<p class="muted small">Pushes the current content to the app\'s GitHub storage (content/pack.json). Every phone with the app — installed or in the browser — receives it on next launch. Needs a GitHub token with write access to the repo (kept only on this device).</p>' +
      '<div class="field"><label>GitHub token</label><input id="ghToken" type="password" autocomplete="off" placeholder="github_pat_… or ghp_…" value="' + esc(Store.adminToken()) + '"></div>' +
      '<div class="row" style="flex-wrap:wrap;gap:8px">' +
      '<button class="btn slim green" id="publishBtn">🌍 Publish now</button>' +
      '<button class="btn slim ghost" id="fetchBtn">🔄 Fetch latest published</button>' +
      "</div>" +
      '<div class="muted small mt8" id="pubStatus"></div>' +
      "</div>" +
      '<div class="card mt16"><b>⬇️ Export content pack</b>' +
      '<p class="muted small">Download the full content (courses + glossary) as JSON.</p>' +
      '<button class="btn slim" id="exportBtn">Download JSON</button> ' +
      '<button class="btn slim ghost" id="copyBtn" style="margin-left:8px">Copy to clipboard</button>' +
      "</div>" +
      '<div class="card mt16"><b>⬆️ Import content pack</b>' +
      '<p class="muted small">Paste a content pack JSON — it is validated with the same rules as built-in content, then applied instantly.</p>' +
      '<div class="field"><textarea id="importArea" rows="4" placeholder=\'{"v":1,"courses":[...],"concepts":{...}}\'></textarea></div>' +
      '<button class="btn slim" id="importBtn">Validate & apply</button>' +
      "</div>" +
      '<div class="card mt16"><b>♻️ Reset content</b>' +
      '<p class="muted small">Drop all custom edits on this device and return to the built-in courses.</p>' +
      '<button class="btn slim red" id="resetBtn">Reset to built-in</button>' +
      "</div>" +
      '<div class="card mt16"><b>🔑 Admin access</b>' +
      '<p class="muted small">New admins sign up with the access code: <b>' + Store.ADMIN_CODE + "</b> (MVP shared code — real auth ships with the backend).</p>" +
      "</div>" +
      '<div id="errs"></div>' +
      '<button class="btn ghost mt16" id="switchProfile">Switch profile</button>' +
      "</div>";

    el.querySelector("#publishBtn").onclick = function () {
      var token = val(el, "ghToken").trim();
      var status = el.querySelector("#pubStatus");
      if (!token) {
        status.innerHTML = '<span style="color:var(--red-dark);font-weight:700">Add a GitHub token first (github.com → Settings → Developer settings → Fine-grained tokens → this repo → Contents: Read and write).</span>';
        return;
      }
      Store.saveAdminToken(token);
      var pack = liveContent();
      pack.publishedAt = new Date().toISOString();
      pack.publishedBy = Store.currentUser().name;
      var errs = Validate.content(pack);
      if (errs.length) {
        el.querySelector("#errs").innerHTML = errBox(errs);
        return;
      }
      status.textContent = "Publishing…";
      Store.publishContent(token, pack)
        .then(function () {
          Store.saveRemotePack(pack);
          Store.clearContentOverride();
          global.RQ_DATA.rebuild(pack);
          global.RQ.App.toast("🌍 Published — all devices get it on next launch!");
          global.RQ.App.render();
        })
        .catch(function (e) {
          status.innerHTML = '<span style="color:var(--red-dark);font-weight:700">' + esc(e.message) + "</span>";
        });
    };
    el.querySelector("#fetchBtn").onclick = function () {
      var status = el.querySelector("#pubStatus");
      status.textContent = "Checking…";
      global.RQ.App.refreshPublishedContent(function (changed) {
        status.textContent = changed ? "Updated to the latest published pack." : "Already up to date (or nothing published yet).";
      });
    };
    el.querySelector("#exportBtn").onclick = function () {
      var json = JSON.stringify(liveContent(), null, 1);
      var blob = new Blob([json], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "researchquest-content.json";
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    };
    el.querySelector("#copyBtn").onclick = function () {
      var json = JSON.stringify(liveContent());
      if (navigator.clipboard) {
        navigator.clipboard.writeText(json).then(function () {
          global.RQ.App.toast("📋 Copied " + Math.round(json.length / 1024) + " KB");
        });
      } else {
        global.RQ.App.toast("Clipboard unavailable — use Download");
      }
    };
    el.querySelector("#importBtn").onclick = function () {
      var raw = val(el, "importArea").trim();
      if (!raw) return;
      var ov;
      try {
        ov = JSON.parse(raw);
      } catch (e) {
        el.querySelector("#errs").innerHTML = errBox(["JSON parse error: " + e.message]);
        return;
      }
      var errs = saveContent(ov);
      el.querySelector("#errs").innerHTML = errBox(errs);
      if (!errs.length) {
        global.RQ.App.toast("✅ Content pack applied!");
        global.RQ.App.render();
      }
    };
    el.querySelector("#resetBtn").onclick = function () {
      if (!confirm("Drop all custom content edits on this device?")) return;
      Store.clearContentOverride();
      var fallback = Store.remotePack();
      global.RQ_DATA.rebuild(fallback && Validate.content(fallback).length === 0 ? fallback : null);
      global.RQ.App.toast(fallback ? "♻️ Back to the published pack" : "♻️ Built-in content restored");
      global.RQ.App.render();
    };
    el.querySelector("#switchProfile").onclick = function () {
      Store.logout();
      global.RQ.App.go("#/");
    };
  };

  global.RQ.VAdmin = VAdmin;
})(typeof window !== "undefined" ? window : globalThis);
