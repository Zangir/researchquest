/* ResearchQuest — lesson player view (renders a session, all exercise types) */
(function (global) {
  "use strict";

  var Util = global.RQ.Util;
  var Engine = global.RQ.Engine;
  var Store = global.RQ.Store;
  var SRS = global.RQ.SRS;

  var Player = {};

  /* ---------- tiny audio (Web Audio beeps, no assets) ---------- */
  var audioCtx = null;
  function beep(freqs, dur) {
    try {
      if (typeof AudioContext === "undefined" && typeof webkitAudioContext === "undefined") return;
      audioCtx = audioCtx || new (typeof AudioContext !== "undefined" ? AudioContext : webkitAudioContext)();
      var t = audioCtx.currentTime;
      for (var i = 0; i < freqs.length; i++) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = freqs[i];
        gain.gain.setValueAtTime(0.12, t + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.09 + (dur || 0.18));
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(t + i * 0.09);
        osc.stop(t + i * 0.09 + (dur || 0.18) + 0.02);
      }
    } catch (e) {
      /* audio is decoration; never break the app */
    }
  }
  var sndGood = function () { beep([523, 659, 784]); };
  var sndBad = function () { beep([196, 165], 0.25); };
  var sndDone = function () { beep([523, 659, 784, 1047], 0.22); };

  function confetti() {
    var colors = ["#6d5ae6", "#22b8e6", "#f5a623", "#35c75a", "#ef4a5a"];
    for (var i = 0; i < 60; i++) {
      var piece = document.createElement("div");
      piece.className = "confetti-piece";
      piece.style.left = Math.random() * 100 + "vw";
      piece.style.background = colors[i % colors.length];
      piece.style.animationDuration = 1.4 + Math.random() * 1.6 + "s";
      piece.style.animationDelay = Math.random() * 0.5 + "s";
      piece.style.width = 6 + Math.random() * 8 + "px";
      piece.style.height = 6 + Math.random() * 8 + "px";
      document.body.appendChild(piece);
      setTimeout(function (el) { el.remove(); }.bind(null, piece), 3600);
    }
  }

  /* ---------- session state (module-level; one active session) ---------- */
  var S = null; // {session, node, mode, answer, submitted, matchState, orderState}

  Player.start = function (node, mode, container) {
    var user = Store.currentUser();
    var opts = { shuffle: mode === "review" };
    if (Engine.HEART_MODES[mode]) {
      opts.hearts = Store.heartsNow(user);
    }
    var exercises = node.exercises;
    S = {
      node: node,
      mode: mode,
      session: Engine.createSession(exercises, mode, opts),
      answer: null,
      submitted: null,
      startHearts: opts.hearts != null ? opts.hearts : null
    };
    Player.renderExercise(container);
  };

  Player.active = function () {
    return !!S;
  };

  /** Current exercise object or null — read-only hook for E2E tests/debugging. */
  Player.currentExercise = function () {
    return S ? Engine.current(S.session) : null;
  };

  /** Session status snapshot — read-only hook for E2E tests/debugging. */
  Player.sessionState = function () {
    if (!S) return null;
    return { mode: S.mode, done: S.session.done, failed: S.session.failed, hearts: S.session.hearts };
  };

  function detachKeys() {
    if (Player._lastKeyHandler) {
      document.removeEventListener("keydown", Player._lastKeyHandler);
      Player._lastKeyHandler = null;
    }
  }

  function attachKeys(handler) {
    detachKeys();
    var safe = function (e) {
      if (!S) return;
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      handler(e);
    };
    Player._lastKeyHandler = safe;
    document.addEventListener("keydown", safe);
  }

  Player.quit = function () {
    S = null;
    detachKeys();
  };

  /* ---------- rendering ---------- */

  Player.renderExercise = function (container) {
    var session = S.session;
    var ex = Engine.current(session);
    if (!ex) return Player.renderResults(container);

    S.answer = null;
    S.submitted = null;
    S.matchState = null;
    S.orderState = null;
    S.keyHandler = null;

    var heartsHtml = "";
    if (session.hearts != null) {
      heartsHtml = '<div class="player-hearts">❤️ ' + session.hearts + "</div>";
    } else if (S.mode === "review") {
      heartsHtml = '<div class="player-hearts" style="color:var(--teal)">🧠</div>';
    }

    var progress = Math.round(Engine.progress(session) * 100);

    var body = "";
    var tipHtml = ex.tip
      ? '<div class="mascot-line"><div class="mascot">🐦‍⬛</div><div class="speech">' + Util.escapeHtml(ex.tip) + "</div></div>"
      : "";
    var contextHtml = ex.context
      ? '<div class="context-box">' + Util.escapeHtml(ex.context).replace(/\n/g, "<br>") + "</div>"
      : "";

    switch (ex.type) {
      case "info":
        body = renderInfo(ex);
        break;
      case "mcq":
      case "scenario":
        body = renderChoices(ex.choices, true);
        break;
      case "truefalse":
        contextHtml += '<div class="context-box">“' + Util.escapeHtml(ex.statement) + "”</div>";
        body = renderChoices(["True", "False"], false);
        break;
      case "fillblank":
        body = renderFillblank(ex);
        break;
      case "typein":
        body = renderTypein(ex);
        break;
      case "match":
        body = renderMatch(ex);
        break;
      case "order":
        body = renderOrder(ex);
        break;
    }

    var promptText = ex.prompt || (ex.type === "truefalse" ? "True or false?" : "");

    container.innerHTML =
      '<div class="shell">' +
      '<div class="player-top">' +
      '<button class="player-quit" id="quitBtn" aria-label="Quit session">✕</button>' +
      '<div class="progress-track"><div class="progress-fill" style="width:' + progress + '%"></div></div>' +
      heartsHtml +
      "</div>" +
      '<div class="exercise">' +
      tipHtml +
      "<h3>" + Util.escapeHtml(promptText) + "</h3>" +
      contextHtml +
      body +
      "</div>" +
      "</div>" +
      '<div class="checkbar"><div class="checkbar-inner">' +
      '<button class="btn green" id="checkBtn" disabled>Check</button>' +
      "</div></div>" +
      '<div class="feedback" id="feedback"><div class="feedback-inner"><div class="feedback-panel" id="feedbackPanel"></div></div></div>';

    wireExercise(container, ex);
  };

  function renderInfo(ex) {
    return (
      '<div class="learn-card">' +
      '<div class="learn-icon">' + (ex.icon || "📖") + "</div>" +
      '<div class="learn-title">' + Util.escapeHtml(ex.title || "") + "</div>" +
      '<div class="learn-text">' + Util.escapeHtml(ex.text || "").replace(/\n/g, "<br><br>") + "</div>" +
      "</div>"
    );
  }

  function renderTypein(ex) {
    var field = ex.open
      ? '<textarea id="typeinInput" class="typein-input" rows="3" autocomplete="off" spellcheck="false" placeholder="' +
        Util.escapeHtml(ex.placeholder || "Write your answer…") + '"></textarea>'
      : '<input id="typeinInput" class="typein-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' +
        Util.escapeHtml(ex.placeholder || "Type your answer…") + '">';
    return '<div class="typein-wrap">' + field + "</div>";
  }

  function renderChoices(choices, shuffled) {
    // Display order is shuffled but data-idx keeps the AUTHORED index, so
    // grading, reveal, and analytics never depend on screen position.
    var order = choices.map(function (_, i) {
      return i;
    });
    if (shuffled) order = Util.shuffle(order);
    var html = '<div class="choices">';
    for (var k = 0; k < order.length; k++) {
      var i = order[k];
      html +=
        '<button class="choice" data-idx="' + i + '">' +
        '<span class="key">' + (k + 1) + "</span>" +
        "<span>" + Util.escapeHtml(choices[i]) + "</span>" +
        "</button>";
    }
    return html + "</div>";
  }

  function renderFillblank(ex) {
    var parts = ex.text.split("___");
    var html =
      '<div class="blank-sentence">' +
      Util.escapeHtml(parts[0]) +
      '<span class="blank-slot" id="blankSlot">&nbsp;</span>' +
      Util.escapeHtml(parts[1] || "") +
      "</div>";
    html += '<div class="token-bank">';
    var tokens = Util.shuffle(ex.options);
    for (var i = 0; i < tokens.length; i++) {
      html += '<button class="token" data-token="' + Util.escapeHtml(tokens[i]) + '">' + Util.escapeHtml(tokens[i]) + "</button>";
    }
    return html + "</div>";
  }

  function renderMatch(ex) {
    var lefts = [];
    var rights = [];
    for (var i = 0; i < ex.pairs.length; i++) {
      lefts.push({ text: ex.pairs[i][0], pair: i });
      rights.push({ text: ex.pairs[i][1], pair: i });
    }
    lefts = Util.shuffle(lefts);
    rights = Util.shuffle(rights);
    var html = '<div class="match-grid"><div class="match-col">';
    for (var l = 0; l < lefts.length; l++) {
      html += '<button class="match-item" data-side="L" data-pair="' + lefts[l].pair + '">' + Util.escapeHtml(lefts[l].text) + "</button>";
    }
    html += '</div><div class="match-col">';
    for (var r = 0; r < rights.length; r++) {
      html += '<button class="match-item" data-side="R" data-pair="' + rights[r].pair + '">' + Util.escapeHtml(rights[r].text) + "</button>";
    }
    return html + "</div></div>";
  }

  function renderOrder(ex) {
    var html = '<div class="order-area" id="orderArea"></div><div class="token-bank" id="orderBank">';
    var items = Util.shuffle(
      ex.items.map(function (text, idx) {
        return { text: text, idx: idx };
      })
    );
    for (var i = 0; i < items.length; i++) {
      html += '<button class="token" data-idx="' + items[i].idx + '">' + Util.escapeHtml(items[i].text) + "</button>";
    }
    return html + "</div>";
  }

  /* ---------- wiring ---------- */

  function wireExercise(container, ex) {
    var checkBtn = container.querySelector("#checkBtn");
    var quitBtn = container.querySelector("#quitBtn");

    quitBtn.onclick = function () {
      if (confirm("Quit this session? Progress in it will be lost.")) {
        Player.quit();
        global.RQ.App.go(Store.currentUser().role === "teacher" ? "#/teacher" : "#/home");
      }
    };

    if (ex.type === "info") {
      checkBtn.textContent = "Continue";
      checkBtn.disabled = false;
      S.answer = true;
      S.keyHandler = function (e) {
        if (e.key === "Enter" && !S.submitted) checkBtn.click();
      };
    } else if (ex.type === "typein") {
      var input = container.querySelector("#typeinInput");
      input.oninput = function () {
        S.answer = input.value;
        checkBtn.disabled = input.value.trim().length === 0;
      };
      // Enter submits from inside the field (the global handler ignores
      // events originating in inputs).
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && !checkBtn.disabled && !S.submitted) {
          e.preventDefault();
          checkBtn.click();
        }
      });
      setTimeout(function () {
        input.focus();
      }, 50);
    } else if (ex.type === "mcq" || ex.type === "scenario" || ex.type === "truefalse") {
      var choices = container.querySelectorAll(".choice");
      choices.forEach(function (btn) {
        btn.onclick = function () {
          choices.forEach(function (b) { b.classList.remove("selected"); });
          btn.classList.add("selected");
          S.answer = parseInt(btn.getAttribute("data-idx"), 10);
          checkBtn.disabled = false;
        };
      });
      // Keyboard 1..n
      S.keyHandler = function (e) {
        var n = parseInt(e.key, 10);
        if (n >= 1 && n <= choices.length && !S.submitted) choices[n - 1].click();
        if (e.key === "Enter" && !checkBtn.disabled && !S.submitted) checkBtn.click();
      };
    } else if (ex.type === "fillblank") {
      var slot = container.querySelector("#blankSlot");
      var tokens = container.querySelectorAll(".token");
      tokens.forEach(function (tok) {
        tok.onclick = function () {
          tokens.forEach(function (t) { t.classList.remove("selected"); });
          tok.classList.add("selected");
          S.answer = tok.getAttribute("data-token");
          slot.textContent = S.answer;
          checkBtn.disabled = false;
        };
      });
      S.keyHandler = function (e) {
        if (e.key === "Enter" && !checkBtn.disabled && !S.submitted) checkBtn.click();
      };
    } else if (ex.type === "match") {
      wireMatch(container, ex, checkBtn);
    } else if (ex.type === "order") {
      wireOrder(container, ex, checkBtn);
    }

    if (S.keyHandler) attachKeys(S.keyHandler);
    else detachKeys(); // match/order set no handler — drop the previous one

    checkBtn.onclick = function () {
      if (S.answer == null || S.submitted) return;
      submitAnswer(container, ex);
    };
  }

  function wireMatch(container, ex, checkBtn) {
    checkBtn.parentElement.parentElement.classList.add("hidden"); // match auto-completes
    S.matchState = { selectedL: null, selectedR: null, matched: 0, mistakes: 0 };
    var items = container.querySelectorAll(".match-item");
    items.forEach(function (btn) {
      btn.onclick = function () {
        var side = btn.getAttribute("data-side");
        var ms = S.matchState;
        if (side === "L") {
          container.querySelectorAll('.match-item[data-side="L"]').forEach(function (b) { b.classList.remove("selected"); });
          btn.classList.add("selected");
          ms.selectedL = btn;
        } else {
          container.querySelectorAll('.match-item[data-side="R"]').forEach(function (b) { b.classList.remove("selected"); });
          btn.classList.add("selected");
          ms.selectedR = btn;
        }
        if (ms.selectedL && ms.selectedR) {
          var ok = ms.selectedL.getAttribute("data-pair") === ms.selectedR.getAttribute("data-pair");
          var L = ms.selectedL;
          var R = ms.selectedR;
          ms.selectedL = null;
          ms.selectedR = null;
          if (ok) {
            L.classList.remove("selected");
            R.classList.remove("selected");
            L.classList.add("matched");
            R.classList.add("matched");
            ms.matched += 1;
            beep([660]);
            if (ms.matched === ex.pairs.length) {
              S.answer = { mistakes: ms.mistakes };
              setTimeout(function () { submitAnswer(container, ex); }, 350);
            }
          } else {
            ms.mistakes += 1;
            sndBad();
            L.classList.add("shake");
            R.classList.add("shake");
            setTimeout(function () {
              L.classList.remove("shake", "selected");
              R.classList.remove("shake", "selected");
            }, 380);
          }
        }
      };
    });
  }

  function wireOrder(container, ex, checkBtn) {
    S.orderState = [];
    var area = container.querySelector("#orderArea");
    var bank = container.querySelector("#orderBank");

    function redraw() {
      area.innerHTML = "";
      for (var i = 0; i < S.orderState.length; i++) {
        var idx = S.orderState[i];
        var slotEl = document.createElement("div");
        slotEl.className = "order-slot";
        slotEl.innerHTML = '<span class="num">' + (i + 1) + "</span><span>" + Util.escapeHtml(ex.items[idx]) + "</span>";
        slotEl.setAttribute("data-pos", i);
        slotEl.onclick = function () {
          // Return item to bank
          var pos = parseInt(this.getAttribute("data-pos"), 10);
          var returned = S.orderState.splice(pos, 1)[0];
          var tok = bank.querySelector('.token[data-idx="' + returned + '"]');
          if (tok) tok.classList.remove("used");
          redraw();
        };
        area.appendChild(slotEl);
      }
      S.answer = S.orderState.length === ex.items.length ? S.orderState.slice() : null;
      checkBtn.disabled = S.answer == null;
    }

    bank.querySelectorAll(".token").forEach(function (tok) {
      tok.onclick = function () {
        if (tok.classList.contains("used")) return;
        tok.classList.add("used");
        S.orderState.push(parseInt(tok.getAttribute("data-idx"), 10));
        redraw();
      };
    });
    redraw();
  }

  /* ---------- submit & feedback ---------- */

  function submitAnswer(container, ex) {
    var event = Engine.submit(S.session, S.answer);
    S.submitted = event;

    // Theory cards advance silently — no banner, no sound, no heart writes.
    if (event.info) {
      if (S.session.done) return Player.renderResults(container);
      return Player.renderExercise(container);
    }

    // Persist heart loss immediately for heart modes.
    if (S.session.hearts != null) {
      var user = Store.currentUser();
      user.economy.hearts = S.session.hearts;
      Store.save();
    }

    // Reveal correct/wrong on choice UIs (compare authored data-idx, since
    // display order is shuffled).
    if (ex.type === "mcq" || ex.type === "scenario" || ex.type === "truefalse") {
      var correctIdx = ex.type === "truefalse" ? (ex.answer ? 0 : 1) : ex.answer;
      var choiceEls = container.querySelectorAll(".choice");
      choiceEls.forEach(function (b) {
        b.disabled = true;
        var authored = parseInt(b.getAttribute("data-idx"), 10);
        if (authored === correctIdx) b.classList.add("correct");
        else if (authored === S.answer && !event.correct) b.classList.add("wrong");
      });
    }

    if (event.correct) sndGood();
    else sndBad();

    showFeedback(container, ex, event);
  }

  function showFeedback(container, ex, event) {
    var fb = container.parentElement.querySelector("#feedback") || container.querySelector("#feedback");
    var panel = container.querySelector("#feedbackPanel") || fb.querySelector("#feedbackPanel");
    var checkbar = container.querySelector(".checkbar");
    if (checkbar) checkbar.classList.add("hidden");

    var title, cls;
    if (event.correct) {
      var praises = ["Excellent!", "Nailed it!", "Correct!", "Brilliant!", "You got it!"];
      title = "✅ " + praises[Math.floor(Math.random() * praises.length)];
      cls = "good";
      if (ex.type === "match" && S.answer && S.answer.mistakes === 0) title = "✅ Perfect matching!";
    } else if (ex.type === "match") {
      title = "🟡 Completed — " + S.answer.mistakes + " slip" + (S.answer.mistakes > 1 ? "s" : "") + " on the way";
      cls = "good";
    } else {
      title = "❌ Not quite";
      cls = "bad";
    }

    var detail = "";
    if (!event.correct && ex.type === "typein" && ex.open) {
      // Open answers fail on rubric checks — show which ones, as coaching.
      var failed = Engine.evaluateChecks(ex.checks, S.answer).failed;
      detail +=
        '<div class="feedback-explain"><b>Almost — check:</b><br>' +
        failed.map(function (h) { return "• " + Util.escapeHtml(h); }).join("<br>") +
        "</div>";
    } else if (!event.correct && ex.type !== "match" && event.correctText) {
      detail += '<div class="feedback-explain"><b>Answer:</b> ' + Util.escapeHtml(event.correctText) + "</div>";
    }
    if (event.explain) {
      detail += '<div class="feedback-explain">' + Util.escapeHtml(event.explain) + "</div>";
    }
    if (event.requeued) {
      detail += '<div class="feedback-explain muted small">↩️ This one will come back around — you\'ll get it!</div>';
    }

    panel.innerHTML =
      '<div class="feedback-title">' + title + "</div>" +
      detail +
      '<button class="btn ' + (cls === "good" ? "green" : "red") + '" id="continueBtn">Continue</button>';

    fb.className = "feedback show " + cls;

    var cont = panel.querySelector("#continueBtn");
    cont.focus();
    cont.onclick = function () {
      fb.className = "feedback";
      if (S.session.failed) return Player.renderOutOfHearts(container);
      if (S.session.done) return Player.renderResults(container);
      Player.renderExercise(container);
    };
    attachKeys(function (e) {
      if (e.key === "Enter") cont.click();
    });
  }

  /* ---------- end screens ---------- */

  Player.renderOutOfHearts = function (container) {
    detachKeys();
    var user = Store.currentUser();
    user.economy.hearts = 0;
    // Keep heartsTs untouched: regen credit accrued before failing still counts.
    // The failed run still feeds spaced repetition + teacher analytics.
    Store.recordSessionSrs(user, S.session);
    Store.save();
    container.innerHTML =
      '<div class="shell"><div class="results">' +
      '<div class="big-emoji">💔</div>' +
      "<h2>Out of hearts!</h2>" +
      '<p class="muted">Hearts refill 1 per hour — or earn one instantly with a review session.</p>' +
      '<div class="mt24"><button class="btn teal" id="goReview">🧠 Practice to earn a heart</button></div>' +
      '<div class="mt8"><button class="btn ghost" id="goHome">Back to path</button></div>' +
      "</div></div>";
    container.querySelector("#goReview").onclick = function () {
      Player.quit();
      global.RQ.App.go("#/review");
    };
    container.querySelector("#goHome").onclick = function () {
      Player.quit();
      global.RQ.App.go("#/home");
    };
  };

  Player.renderResults = function (container) {
    detachKeys();
    var user = Store.currentUser();
    var session = S.session;
    var node = S.node;
    var mode = S.mode;

    // Placement is special: compute outcome, no rewards pipeline.
    if (mode === "placement") return renderPlacementResults(container, user, session);

    var accuracy = Engine.accuracy(session);
    var passMark = node.passMark || 0;
    var passed = !passMark || accuracy >= passMark;

    if (!passed) {
      // Below the pass mark: no rewards/progress, but the attempt still feeds
      // spaced repetition and the teacher's weak-concept analytics.
      Store.recordSessionSrs(user, session);
      Store.save();
      container.innerHTML =
        '<div class="shell"><div class="results">' +
        '<div class="big-emoji">🛡️</div>' +
        "<h2>So close!</h2>" +
        '<p class="muted">You scored <b>' + accuracy + "%</b> — the trial needs " + passMark + "%. Review your weak spots and try again!</p>" +
        '<div class="stat-chips"><div class="stat-chip acc"><div class="val">' + accuracy + '%</div><div class="lbl">accuracy</div></div></div>' +
        '<button class="btn" id="goHome">Back to path</button>' +
        "</div></div>";
      container.querySelector("#goHome").onclick = function () {
        Player.quit();
        global.RQ.App.go("#/home");
      };
      return;
    }

    var result = Store.applySessionResult(user, session, node.id, Date.now());
    sndDone();
    confetti();

    var badgeHtml = "";
    for (var i = 0; i < result.newBadges.length; i++) {
      var b = result.newBadges[i];
      badgeHtml +=
        '<div class="list-tile"><span class="ico">' + b.icon + "</span><div><b>Badge unlocked: " +
        Util.escapeHtml(b.name) + "</b><div class='muted small'>" + Util.escapeHtml(b.desc) + "</div></div></div>";
    }

    var titles = {
      lesson: "Lesson complete!",
      review: "Review complete!",
      practice: "Challenge complete!",
      exam: "Trial passed! 👑"
    };
    var emoji = result.perfect ? "🌟" : mode === "exam" ? "🏆" : "🎉";

    container.innerHTML =
      '<div class="shell"><div class="results">' +
      '<div class="big-emoji">' + emoji + "</div>" +
      "<h2>" + (titles[mode] || "Complete!") + "</h2>" +
      (result.perfect ? '<p style="color:var(--gold-dark);font-weight:800">PERFECT — no mistakes!</p>' : "") +
      '<div class="stat-chips">' +
      '<div class="stat-chip xp"><div class="val">+' + result.xp + '</div><div class="lbl">XP</div></div>' +
      '<div class="stat-chip gems"><div class="val">+' + result.crystals + ' 💎</div><div class="lbl">crystals</div></div>' +
      '<div class="stat-chip acc"><div class="val">' + result.accuracy + '%</div><div class="lbl">accuracy</div></div>' +
      "</div>" +
      (result.streakGrew
        ? '<div class="list-tile"><span class="ico">🔥</span><div><b>Streak: ' + result.streak + " day" + (result.streak > 1 ? "s" : "") + '!</b><div class="muted small">Come back tomorrow to keep it alive.</div></div></div>'
        : "") +
      (mode === "review"
        ? '<div class="list-tile"><span class="ico">❤️</span><div><b>+1 heart earned</b><div class="muted small">Reviewing restores a heart.</div></div></div>'
        : "") +
      badgeHtml +
      '<button class="btn mt16" id="goHome">Continue</button>' +
      "</div></div>";

    container.querySelector("#goHome").onclick = function () {
      Player.quit();
      global.RQ.App.go("#/home");
    };
  };

  function renderPlacementResults(container, user, session) {
    var data = global.RQ_DATA;
    var now = Date.now();
    var outcome = Engine.placementOutcome(session.firstTryCorrect, session.totalPlanned, data.lessonOrder);
    // Rewards first (so badge checks inside applyPlacement see the crystals),
    // then SRS/mistakes so placement seeds the review system + analytics.
    var reward = Engine.REWARDS.placement;
    user.economy.crystals += reward.crystals;
    user.economy.xp += reward.xp;
    user.activity[Util.dayKey(now)] = (user.activity[Util.dayKey(now)] || 0) + reward.xp;
    Store.touchStreak(user, now);
    Store.recordSessionSrs(user, session, now);
    var badge = Store.applyPlacement(user, outcome, now);
    Store.save();
    sndDone();
    confetti();

    var skippedHtml = "";
    if (outcome.skipLessons.length) {
      var names = outcome.skipLessons.map(function (id) {
        for (var j = 0; j < data.lessons.length; j++) {
          if (data.lessons[j].id === id) return data.lessons[j].title;
        }
        return id;
      });
      skippedHtml =
        '<div class="list-tile"><span class="ico">⏩</span><div><b>Tested out of ' + names.length + " lesson" + (names.length > 1 ? "s" : "") + "</b>" +
        '<div class="muted small">' + Util.escapeHtml(names.join(" · ")) + "</div></div></div>";
    }

    var badgeHtml = badge
      ? '<div class="list-tile"><span class="ico">' + badge.icon + '</span><div><b>Badge unlocked: ' +
        Util.escapeHtml(badge.name) + '</b><div class="muted small">' + Util.escapeHtml(badge.desc) + "</div></div></div>"
      : "";

    container.innerHTML =
      '<div class="shell"><div class="results">' +
      '<div class="big-emoji">🧭</div>' +
      "<h2>You're " + (/^[AEIOU]/.test(outcome.label) ? "an" : "a") + " " + outcome.label + "!</h2>" +
      '<p class="muted">' + outcome.score + " / " + outcome.total + " correct</p>" +
      '<div class="stat-chips">' +
      '<div class="stat-chip acc"><div class="val">' + Util.pct(outcome.score, outcome.total) + '%</div><div class="lbl">score</div></div>' +
      '<div class="stat-chip gems"><div class="val">+' + reward.crystals + ' 💎</div><div class="lbl">crystals</div></div>' +
      '<div class="stat-chip xp"><div class="val">+' + reward.xp + '</div><div class="lbl">XP</div></div>' +
      "</div>" +
      skippedHtml +
      badgeHtml +
      '<p class="muted small mt8">Your path is ready — lessons you tested out of are marked complete.</p>' +
      '<button class="btn mt16" id="goHome">Start my quest</button>' +
      "</div></div>";

    container.querySelector("#goHome").onclick = function () {
      Player.quit();
      global.RQ.App.go("#/home");
    };
  }

  global.RQ.Player = Player;
})(typeof window !== "undefined" ? window : globalThis);
