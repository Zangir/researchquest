/* ResearchQuest — Quest tab: portfolio, guided project wizards, contests.
 *
 * The portfolio starts as placeholder slots and fills as the student
 * completes wizards, tracks contest goals, and passes course checkpoints —
 * building an admissions-ready record of real work.
 */
(function (global) {
  "use strict";

  var Util = global.RQ.Util;
  var Store = global.RQ.Store;
  var Engine = global.RQ.Engine;

  var VQuest = {};

  function wizardById(id) {
    var list = global.RQ_DATA.wizards;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function wizardUnlocked(user, wizard) {
    if (!wizard.unlockNode) return true;
    var p = user.progress[wizard.unlockNode];
    return !!(p && p.status === "done");
  }

  /* ================= QUEST HOME (portfolio) ================= */

  VQuest.home = function (el) {
    var user = Store.currentUser();
    var data = global.RQ_DATA;
    var strength = Store.portfolioStrength(user, data.portfolioSlots);

    var slotsHtml = data.portfolioSlots
      .map(function (slot) {
        var state = "empty";
        var status = slot.hint;
        var clickable = true;
        if (slot.kind === "wizard") {
          var wizard = wizardById(slot.wizard);
          var ws = Store.wizardState(user, slot.wizard);
          if (!wizardUnlocked(user, wizard)) {
            state = "locked";
            status = "🔒 " + wizard.unlockLabel;
            clickable = false;
          } else if (ws && ws.done) {
            state = "filled";
            status = "✅ Completed — tap to view";
          } else if (ws) {
            state = "started";
            status = "▶ In progress — step " + (ws.step + 1) + " of " + wizard.steps.length;
          }
        } else if (slot.kind === "contest") {
          var goals = Object.keys(user.portfolio.contests);
          if (goals.length) {
            var anyFinished = goals.some(function (g) { return user.portfolio.contests[g].status === "finished"; });
            state = anyFinished ? "filled" : "started";
            status = goals.length + " goal" + (goals.length > 1 ? "s" : "") + " tracked — tap to manage";
          }
        } else if (slot.kind === "auto") {
          var p = user.progress[slot.node];
          if (p && p.status === "done") {
            state = "filled";
            status = "✅ Earned!";
          }
          clickable = false;
        }
        return (
          '<button class="slot-card ' + state + '" data-slot="' + slot.id + '" ' + (clickable ? "" : "disabled") + ">" +
          '<span class="sicon">' + (state === "empty" ? "➕" : slot.icon) + "</span>" +
          "<span class='grow'><b>" + Util.escapeHtml(slot.title) + "</b>" +
          '<div class="muted small">' + Util.escapeHtml(status) + "</div></span>" +
          (clickable ? '<span style="color:var(--muted)">›</span>' : "") +
          "</button>"
        );
      })
      .join("");

    var level = strength >= 80 ? "🥇 Gold profile" : strength >= 45 ? "🥈 Silver profile" : strength > 0 ? "🥉 Bronze profile" : "🌱 Just starting";

    el.innerHTML =
      '<div class="shell">' +
      '<h1 class="screen-title">🎒 Quest</h1>' +
      '<p class="screen-sub">Real projects, real contests — your portfolio for university applications.</p>' +
      '<div class="card"><div class="row"><b class="grow">Portfolio strength</b><span class="pill gold">' + level + "</span></div>" +
      '<div class="strength-wrap"><div class="strength-track"><div class="strength-fill" style="width:' + strength + '%"></div></div></div>' +
      '<p class="muted small">' + strength + "% — every filled slot is a concrete story for applications to top universities. Admissions officers love finished projects and contest entries.</p></div>" +
      '<div class="mt16">' + slotsHtml + "</div>" +
      '<div class="tutor-tip"><span class="m">🐦‍⬛</span><div><b>Pip says:</b> start with the Research Project — it takes a few short sessions, and I\'ll guide every step. Then take it to a real contest!</div></div>' +
      "</div>";

    el.querySelectorAll(".slot-card:not([disabled])").forEach(function (btn) {
      btn.onclick = function () {
        var slotId = btn.getAttribute("data-slot");
        var slot = null;
        for (var i = 0; i < global.RQ_DATA.portfolioSlots.length; i++) {
          if (global.RQ_DATA.portfolioSlots[i].id === slotId) slot = global.RQ_DATA.portfolioSlots[i];
        }
        if (slot.kind === "wizard") global.RQ.App.go("#/wizard/" + slot.wizard);
        else if (slot.kind === "contest") global.RQ.App.go("#/contests");
      };
    });
  };

  /* ================= WIZARD PLAYER ================= */

  VQuest.wizard = function (el, wizardId) {
    var user = Store.currentUser();
    var wizard = wizardById(wizardId);
    if (!wizard) return global.RQ.App.go("#/quest");
    if (!wizardUnlocked(user, wizard)) {
      global.RQ.App.toast("🔒 " + wizard.unlockLabel);
      return global.RQ.App.go("#/quest");
    }
    var ws = Store.wizardState(user, wizardId) || { step: 0, answers: {}, done: false };
    if (ws.done) return VQuest.artifact(el, wizard, ws);

    var stepIndex = Math.min(ws.step, wizard.steps.length - 1);
    var step = wizard.steps[stepIndex];

    var dots = wizard.steps
      .map(function (s, i) {
        return "<span class='" + (i < stepIndex ? "done" : i === stepIndex ? "now" : "") + "'></span>";
      })
      .join("");

    var body = "";
    if (step.kind === "choice") {
      body =
        '<div class="choices">' +
        step.options
          .map(function (opt, i) {
            return '<button class="choice" data-opt="' + i + '"><span class="key">' + opt.icon + "</span><span>" + Util.escapeHtml(opt.label) + "</span></button>";
          })
          .join("") +
        "</div>";
    } else if (step.kind === "text") {
      var prev = ws.answers[step.id] || "";
      body =
        '<textarea id="wizText" class="typein-input" rows="3" placeholder="' + Util.escapeHtml(step.placeholder || "") + '">' +
        Util.escapeHtml(prev) + "</textarea>" +
        '<div class="muted small mt8" id="wizHints"></div>';
    } else if (step.kind === "checklist") {
      body = step.items
        .map(function (item, i) {
          return (
            '<button class="check-row" data-chk="' + i + '"><span class="box"></span>' +
            "<span>" + item.icon + " " + Util.escapeHtml(item.label) + "</span></button>"
          );
        })
        .join("");
    }

    el.innerHTML =
      '<div class="shell">' +
      '<div class="row mt8"><button class="btn ghost slim" id="backBtn">← Quest</button>' +
      '<span class="grow center" style="font-weight:900">' + wizard.icon + " " + Util.escapeHtml(wizard.title) + "</span>" +
      '<span style="width:70px"></span></div>' +
      '<div class="wizard-step-dots">' + dots + "</div>" +
      '<div class="card">' +
      '<span class="pill violet">Step ' + (stepIndex + 1) + " of " + wizard.steps.length + "</span>" +
      '<h3 style="margin:8px 0 4px;font-size:19px">' + Util.escapeHtml(step.title) + "</h3>" +
      '<p style="font-weight:600;font-size:14.5px">' + Util.escapeHtml(step.prompt) + "</p>" +
      '<div class="mt16">' + body + "</div>" +
      '<button class="btn green mt16" id="wizNext" disabled>Save & continue</button>' +
      "</div>" +
      '<div class="tutor-tip"><span class="m">🐦‍⬛</span><div><b>Pip\'s tip:</b> ' + Util.escapeHtml(step.tip || "") + "</div></div>" +
      "</div>";

    var nextBtn = el.querySelector("#wizNext");
    var pending = null;

    if (step.kind === "choice") {
      el.querySelectorAll(".choice").forEach(function (btn) {
        btn.onclick = function () {
          el.querySelectorAll(".choice").forEach(function (b) { b.classList.remove("selected"); });
          btn.classList.add("selected");
          pending = step.options[parseInt(btn.getAttribute("data-opt"), 10)].label;
          nextBtn.disabled = false;
        };
      });
    } else if (step.kind === "text") {
      var ta = el.querySelector("#wizText");
      var hints = el.querySelector("#wizHints");
      var onEdit = function () {
        pending = ta.value;
        var res = Engine.evaluateChecks(step.checks || [], ta.value);
        nextBtn.disabled = !res.pass;
        hints.innerHTML = res.pass
          ? '<span style="color:var(--green-dark);font-weight:800">✓ Looks great!</span>'
          : res.failed.map(function (h) { return "• " + Util.escapeHtml(h); }).join("<br>");
      };
      ta.oninput = onEdit;
      if (ta.value) onEdit();
      setTimeout(function () { ta.focus(); }, 50);
    } else if (step.kind === "checklist") {
      var checked = {};
      el.querySelectorAll(".check-row").forEach(function (row) {
        row.onclick = function () {
          var i = row.getAttribute("data-chk");
          checked[i] = !checked[i];
          row.classList.toggle("on", checked[i]);
          row.querySelector(".box").textContent = checked[i] ? "✓" : "";
          nextBtn.disabled = Object.keys(checked).filter(function (k) { return checked[k]; }).length < step.items.length;
        };
      });
      pending = "confirmed";
    }

    nextBtn.onclick = function () {
      if (pending == null) return;
      var result = Store.wizardSaveStep(user, wizard, stepIndex, pending);
      if (result.finished) {
        if (result.badge) global.RQ.App.toast("🏅 Badge: " + result.badge.name);
        global.RQ.App.toast("🎉 " + wizard.title + " complete! +" + (wizard.crystals || 0) + " 💎");
      }
      global.RQ.App.render();
    };

    el.querySelector("#backBtn").onclick = function () {
      global.RQ.App.go("#/quest");
    };
  };

  /* ================= ARTIFACT VIEW (completed wizard) ================= */

  VQuest.artifact = function (el, wizard, ws) {
    var fields = wizard.steps
      .filter(function (s) { return s.kind !== "checklist"; })
      .map(function (s) {
        return (
          '<div class="artifact-field"><div class="lbl">' + Util.escapeHtml(s.title) + '</div>' +
          '<div class="val">' + Util.escapeHtml(ws.answers[s.id] || "—") + "</div></div>"
        );
      })
      .join("");

    el.innerHTML =
      '<div class="shell">' +
      '<button class="btn ghost slim mt8" id="backBtn">← Quest</button>' +
      '<div class="artifact-card mt16">' +
      '<div class="row"><span style="font-size:34px">' + wizard.icon + '</span>' +
      "<div><h3>" + Util.escapeHtml(wizard.artifactTitle) + "</h3>" +
      '<div class="muted small">by ' + Util.escapeHtml(Store.currentUser().name) + " · " + new Date(ws.completedAt).toLocaleDateString() + "</div></div></div>" +
      fields +
      "</div>" +
      '<div class="tutor-tip"><span class="m">🐦‍⬛</span><div><b>Pip says:</b> this is portfolio material! Show it to your teacher, present it at the school science fair, or grow it into a contest entry.</div></div>' +
      '<button class="btn mt16" id="redoBtn">✏️ Improve it (edit answers)</button>' +
      "</div>";

    el.querySelector("#backBtn").onclick = function () {
      global.RQ.App.go("#/quest");
    };
    el.querySelector("#redoBtn").onclick = function () {
      var user = Store.currentUser();
      var state = Store.wizardState(user, wizard.id);
      state.done = false;
      state.step = 0;
      Store.save();
      global.RQ.App.render();
    };
  };

  /* ================= CONTESTS ================= */

  VQuest.contests = function (el) {
    var user = Store.currentUser();
    var data = global.RQ_DATA;

    var cardsHtml = data.contests
      .map(function (contest) {
        var goal = user.portfolio.contests[contest.id];
        var actions;
        if (!goal) {
          actions = '<button class="btn tiny" data-set="' + contest.id + '">Set as goal</button>';
        } else {
          var stageIdx = Store.CONTEST_STAGES.indexOf(goal.status);
          var pills = Store.CONTEST_STAGES.map(function (stage, i) {
            var cls = i < stageIdx ? "green" : i === stageIdx ? "gold" : "grey";
            return '<span class="pill ' + cls + '">' + stage + "</span>";
          }).join(" → ");
          actions =
            '<div class="mt8">' + pills + "</div>" +
            '<div class="row mt8">' +
            (goal.status !== "finished"
              ? '<button class="btn tiny" data-adv="' + contest.id + '">' +
                (goal.status === "preparing" ? "Mark submitted" : "Mark finished") + "</button>"
              : '<span class="pill green">🎉 In your portfolio!</span>') +
            '<button class="btn tiny" data-drop="' + contest.id + '" style="background:var(--red);box-shadow:0 3px 0 var(--red-dark)">Drop</button>' +
            "</div>";
        }
        return (
          '<div class="contest-card">' +
          '<div class="row"><span style="font-size:26px">' + contest.icon + '</span><b class="grow">' + Util.escapeHtml(contest.name) + "</b></div>" +
          '<div class="mt8"><span class="pill violet">' + Util.escapeHtml(contest.scope) + "</span></div>" +
          '<p class="small mt8" style="font-weight:600">' + Util.escapeHtml(contest.desc) + "</p>" +
          '<div class="season">📅 ' + Util.escapeHtml(contest.season) + "</div>" +
          '<div class="mt8">' + actions + "</div>" +
          "</div>"
        );
      })
      .join("");

    el.innerHTML =
      '<div class="shell">' +
      '<button class="btn ghost slim mt8" id="backBtn">← Quest</button>' +
      '<h1 class="screen-title mt8">🏆 Real contests</h1>' +
      '<p class="screen-sub">Take your project to a real stage. Set a goal, track your journey, fill your portfolio.</p>' +
      cardsHtml +
      '<p class="muted small center">Dates and rules change every year — always verify on the official site or with your teacher.</p>' +
      "</div>";

    el.querySelector("#backBtn").onclick = function () {
      global.RQ.App.go("#/quest");
    };
    el.querySelectorAll("[data-set]").forEach(function (btn) {
      btn.onclick = function () {
        var badge = Store.setContestGoal(user, btn.getAttribute("data-set"));
        global.RQ.App.toast("🎯 Goal set — go get it!");
        if (badge) global.RQ.App.toast("🏅 Badge: " + badge.name);
        global.RQ.App.render();
      };
    });
    el.querySelectorAll("[data-adv]").forEach(function (btn) {
      btn.onclick = function () {
        Store.advanceContest(user, btn.getAttribute("data-adv"));
        global.RQ.App.toast("🚀 Progress logged!");
        global.RQ.App.render();
      };
    });
    el.querySelectorAll("[data-drop]").forEach(function (btn) {
      btn.onclick = function () {
        if (confirm("Drop this contest goal?")) {
          Store.dropContestGoal(user, btn.getAttribute("data-drop"));
          global.RQ.App.render();
        }
      };
    });
  };

  global.RQ.VQuest = VQuest;
})(typeof window !== "undefined" ? window : globalThis);
