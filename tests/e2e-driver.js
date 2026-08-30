/* ResearchQuest — browser E2E driver.
 *
 * Runs inside tests/e2e.html in a real browser (headless Chrome in CI).
 * Drives the ACTUAL UI — real clicks on real rendered buttons — through the
 * complete product loop:
 *   signup → placement (with 2 deliberate mistakes) → path → complete a
 *   lesson → spaced-repetition review → ask mentor → teacher answers from
 *   dashboard → student sees unread reply → profile badges.
 * Result is written to document.title: "E2E PASS (n checks)" or "E2E FAIL: …".
 */
(function () {
  "use strict";

  var steps = [];
  var checks = 0;
  var logEl;

  function log(msg) {
    steps.push(msg);
    if (!logEl) logEl = document.getElementById("e2elog");
    if (logEl) logEl.textContent = steps.join("\n");
  }

  /** Report the outcome as an HTTP request — it lands in the static server's
   * access log, which the runner script polls (headless Chrome's own exit
   * behaviour is unreliable across versions). */
  function signal(path) {
    try {
      fetch("/__e2e__/" + path).catch(function () {});
    } catch (e) {
      /* file:// runs have no server; title still carries the result */
    }
  }

  function fail(msg) {
    log("FAIL: " + msg);
    document.title = "E2E FAIL: " + msg;
    signal("FAIL_" + encodeURIComponent(msg).slice(0, 180));
    throw new Error("E2E FAIL: " + msg);
  }

  function ok(cond, msg) {
    if (!cond) fail(msg);
    checks += 1;
    log("ok " + msg);
  }

  function $(sel) {
    return document.querySelector(sel);
  }

  function $all(sel) {
    return Array.prototype.slice.call(document.querySelectorAll(sel));
  }

  function tick(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms || 30);
    });
  }

  function bodyHas(text) {
    return document.body.textContent.indexOf(text) !== -1;
  }

  function clickTab(hash) {
    var tab = $all(".tab").filter(function (t) {
      return t.getAttribute("data-go") === hash;
    })[0];
    if (!tab) fail("tab not found: " + hash);
    tab.click();
  }

  /* ---- answering machinery (drives the real player DOM) ---- */

  async function answerCurrent(correct) {
    var ex = RQ.Player.currentExercise();
    if (!ex) fail("no current exercise");
    switch (ex.type) {
      case "info": {
        $("#checkBtn").click(); // "Continue" — theory card, no grading
        break;
      }
      case "typein": {
        var input = $("#typeinInput");
        if (!input) fail("typein input missing for " + ex.id);
        var val = correct ? (ex.open ? RQ.Demo.passingOpenAnswer(ex) : ex.answer) : "zz";
        input.value = val;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        await tick(15);
        $("#checkBtn").click();
        break;
      }
      case "mcq":
      case "scenario":
      case "truefalse": {
        var right = ex.type === "truefalse" ? (ex.answer ? 0 : 1) : ex.answer;
        var idx = correct ? right : (right + 1) % (ex.type === "truefalse" ? 2 : ex.choices.length);
        var btn = $('.choice[data-idx="' + idx + '"]');
        if (!btn) fail("choice button missing for " + ex.id);
        btn.click();
        await tick(15);
        $("#checkBtn").click();
        break;
      }
      case "fillblank": {
        var want = correct ? ex.answer : ex.options.filter(function (o) { return o !== ex.answer; })[0];
        var tok = $all(".token").filter(function (t) { return t.getAttribute("data-token") === want; })[0];
        if (!tok) fail("token missing for " + ex.id);
        tok.click();
        await tick(15);
        $("#checkBtn").click();
        break;
      }
      case "order": {
        var seq = correct ? ex.correctOrder : ex.correctOrder.slice().reverse();
        for (var i = 0; i < seq.length; i++) {
          var t = $all("#orderBank .token").filter(function (b) {
            return parseInt(b.getAttribute("data-idx"), 10) === seq[i] && !b.classList.contains("used");
          })[0];
          if (!t) fail("order token missing for " + ex.id);
          t.click();
          await tick(10);
        }
        $("#checkBtn").click();
        break;
      }
      case "match": {
        if (!correct) {
          // one deliberate mismatch first
          $all('.match-item[data-side="L"]')[0].click();
          await tick(10);
          var wrongR = $all('.match-item[data-side="R"]').filter(function (r) {
            return r.getAttribute("data-pair") !== $all('.match-item[data-side="L"]')[0].getAttribute("data-pair");
          })[0];
          wrongR.click();
          await tick(420);
        }
        for (var p = 0; p < ex.pairs.length; p++) {
          var L = $all('.match-item[data-side="L"]').filter(function (b) {
            return b.getAttribute("data-pair") === String(p) && !b.classList.contains("matched");
          })[0];
          var R = $all('.match-item[data-side="R"]').filter(function (b) {
            return b.getAttribute("data-pair") === String(p) && !b.classList.contains("matched");
          })[0];
          if (!L || !R) fail("match tiles missing for " + ex.id);
          L.click();
          await tick(10);
          R.click();
          await tick(20);
        }
        await tick(450); // auto-submit delay
        break;
      }
      default:
        fail("unknown exercise type " + ex.type);
    }
    await tick(30);
  }

  async function clickContinue() {
    var cont = $("#continueBtn");
    if (!cont) fail("continue button missing");
    cont.click();
    await tick(30);
  }

  /** Play the whole active session; wrongPlan maps 0-based question index → true for a deliberate first-try mistake. Info cards advance without feedback. */
  async function playSession(wrongPlan) {
    var firstTryIndex = 0;
    var seenIds = {};
    var guard = 0;
    while (RQ.Player.currentExercise() && guard++ < 300) {
      var ex = RQ.Player.currentExercise();
      if (ex.type === "info") {
        await answerCurrent(true);
        await tick(30); // no feedback banner — next exercise renders directly
        continue;
      }
      var isRetry = !!seenIds[ex.id];
      seenIds[ex.id] = true;
      var wantWrong = !isRetry && wrongPlan && wrongPlan[firstTryIndex];
      if (!isRetry) firstTryIndex += 1;
      await answerCurrent(!wantWrong);
      await clickContinue();
    }
    if (guard >= 300) fail("session did not terminate");
    return firstTryIndex;
  }

  /* ---- the scripted journey ---- */

  async function run() {
    await tick(60); // let App.boot render

    // Headless Chrome auto-dismisses dialogs (confirm() → false) — accept all.
    window.confirm = function () {
      return true;
    };

    // Clean slate + demo class, exactly like a first visit.
    RQ.Store.resetAll();
    RQ.Store.clearContentOverride();
    RQ.Store.clearRemotePack();
    RQ_DATA.rebuild(null);
    RQ.Demo.seed();
    location.hash = "#/";
    RQ.App.render();
    await tick(40);

    log("— welcome —");
    ok($("#newAccount"), "welcome screen renders");
    ok($all(".profile-item").length === 8, "8 demo profiles listed (teacher + admin + 6 students)");
    ok($("#installBtn"), "PWA install button present");
    ok(bodyHas("not affiliated"), "IB disclaimer shown");

    log("— signup —");
    $("#newAccount").click();
    await tick(40);
    ok($("#roleStudent"), "role picker renders");
    $("#roleStudent").click();
    await tick(30);
    $("#fName").value = "Zed";
    $all(".avatar-opt")[2].click();
    $("#fCode").value = "quest1";
    $("#createBtn").click();
    await tick(50);
    ok(RQ.Store.currentUser().classCode === "QUEST1", "class code joined (case-insensitive)");

    log("— course picker —");
    ok($all(".course-card").length === 3, "three courses offered");
    ok(bodyHas("Academic Writing") && bodyHas("Research → Startup"), "new subjects visible");
    $all(".course-card")[0].click(); // IB Extended Essay
    await tick(50);
    ok(bodyHas("Find your level"), "EE course opens with placement intro");

    log("— placement (wrong on Q4 & Q11) —");
    $("#startPl").click();
    await tick(50);
    ok(RQ.Player.currentExercise(), "placement session started");
    var answered = await playSession({ 3: true, 10: true });
    ok(answered === 12, "12 placement questions answered, got " + answered);
    ok(bodyHas("Scholar"), "10/12 → Scholar band");
    ok(bodyHas("Tested out of 2 lessons"), "tested out of 2 lessons");
    ok(bodyHas("+15") && bodyHas("crystals"), "placement crystals awarded");
    $("#goHome").click();
    await tick(50);

    log("— path —");
    ok($all(".path-node").length === 8, "path renders 8 nodes");
    ok(bodyHas("tested out"), "tested-out labels on skipped lessons");
    var avail = $(".path-node.available");
    ok(avail && avail.getAttribute("data-node") === "l3", "placement unlocked lesson 3");
    ok($("#reviewBanner"), "review banner appears (2 weak concepts from placement)");
    ok(bodyHas("2 concepts ready for review"), "due count = 2");
    var hud = $(".hud-stat.crystals");
    ok(hud && parseInt(hud.textContent.replace(/\D/g, ""), 10) >= 15, "HUD shows crystals");

    log("— complete lesson 3 —");
    avail.click();
    await tick(50);
    ok(RQ.Player.sessionState() && RQ.Player.sessionState().mode === "lesson", "lesson session started with hearts");
    await playSession(null);
    ok(bodyHas("Lesson complete"), "lesson results screen");
    ok(bodyHas("PERFECT"), "perfect run recognised");
    $("#goHome").click();
    await tick(50);
    ok($(".path-node.available").getAttribute("data-node") === "gate1", "Word Vault unlocked next");
    var crystalsAfter = parseInt($(".hud-stat.crystals").textContent.replace(/\D/g, ""), 10);
    ok(crystalsAfter >= 30, "crystals accumulated after lesson (" + crystalsAfter + ")");

    log("— spaced-repetition review —");
    $("#reviewBanner").click();
    await tick(50);
    ok(bodyHas("Practice"), "review hub renders");
    ok($("#startReview"), "start-review button present");
    $("#startReview").click();
    await tick(50);
    await playSession(null);
    ok(bodyHas("Review complete"), "review results screen");
    ok(bodyHas("+1 heart earned"), "review restores a heart");
    $("#goHome").click();
    await tick(50);
    ok(!$("#reviewBanner"), "review banner cleared after reviewing (boxes moved up)");

    log("— mentor: student asks —");
    clickTab("#/mentor");
    await tick(50);
    $("#qSubject").value = "E2E: is my question focused?";
    $("#qText").value = "My draft RQ is about music and people — the lesson said that is too broad?";
    $("#askBtn").click();
    await tick(50);
    ok(bodyHas("E2E: is my question focused?"), "thread appears in student list");
    ok(bodyHas("waiting"), "thread shows waiting status");

    log("— profile & badges —");
    clickTab("#/profile");
    await tick(50);
    var earned = $all(".badge:not(.locked)").length;
    ok(earned >= 4, "4+ badges earned (placement, first lesson, perfect, curious) — got " + earned);
    ok(bodyHas("Crystal shop"), "crystal shop renders");
    ok(bodyHas("🔥 1"), "streak of 1 shown");

    log("— quest & portfolio —");
    clickTab("#/quest");
    await tick(50);
    ok(bodyHas("Portfolio strength"), "quest tab renders with strength meter");
    ok($all(".slot-card").length >= 5, "portfolio placeholder slots listed");
    var projectSlot = $all(".slot-card").filter(function (s) { return s.textContent.indexOf("Research Project") !== -1; })[0];
    ok(projectSlot, "research project slot present");
    projectSlot.click();
    await tick(50);
    ok(bodyHas("Step 1 of"), "guided project wizard starts");
    ok(bodyHas("Pip's tip"), "tutor guidance shown");
    $all(".choice")[0].click();
    await tick(20);
    $("#wizNext").click();
    await tick(50);
    ok(bodyHas("Step 2 of"), "wizard advances to step 2");
    var wizText = $("#wizText");
    wizText.value = "zz";
    wizText.dispatchEvent(new Event("input", { bubbles: true }));
    await tick(20);
    ok($("#wizNext").disabled, "rubric blocks a too-short answer");
    wizText.value = "microplastics on Caspian Sea beaches near Aktau";
    wizText.dispatchEvent(new Event("input", { bubbles: true }));
    await tick(20);
    ok(!$("#wizNext").disabled, "live rubric passes a real answer");
    $("#wizNext").click();
    await tick(50);
    ok(bodyHas("Step 3 of"), "wizard progress persists step to step");
    clickTab("#/quest");
    await tick(40);
    ok(bodyHas("In progress — step 3"), "portfolio slot shows wizard progress");

    log("— contests —");
    var contestSlot = $all(".slot-card").filter(function (s) { return s.textContent.indexOf("Contest Entry") !== -1; })[0];
    contestSlot.click();
    await tick(50);
    ok(bodyHas("Zerde") || bodyHas("Зерде"), "Kazakhstan contests listed");
    $all("[data-set]")[0].click();
    await tick(40);
    ok(bodyHas("preparing"), "contest goal tracked with stages");
    $("#backBtn").click();
    await tick(40);

    log("— switch course to Academic Writing —");
    clickTab("#/home");
    await tick(40);
    $("#switchCourse").click();
    await tick(40);
    var awCard = $all(".course-card").filter(function (c) { return c.textContent.indexOf("Academic Writing") !== -1; })[0];
    awCard.click();
    await tick(50);
    ok(bodyHas("Choosing Your Topic"), "writing course chapter banner renders");
    $all("[data-goals]")[0].click();
    await tick(20);
    ok(bodyHas("You will know"), "learning outcomes panel reveals");
    var awNode = $(".path-node.available");
    ok(awNode, "first writing lesson unlocked");
    awNode.click();
    await tick(50);
    var firstEx = RQ.Player.currentExercise();
    ok(firstEx && firstEx.type === "info", "lesson opens with a theory card, not a question");
    await playSession(null);
    ok(bodyHas("Lesson complete"), "writing lesson (info + typein mix) completes");
    $("#goHome").click();
    await tick(50);

    log("— complete the ENTIRE EE path (gate, lessons, applied, exam) —");
    clickTab("#/home");
    await tick(40);
    $("#switchCourse").click();
    await tick(40);
    $all(".course-card").filter(function (c) { return c.textContent.indexOf("Extended Essay") !== -1; })[0].click();
    await tick(50);
    var remaining = ["gate1", "l4", "l5", "applied1", "exam1"];
    for (var ri = 0; ri < remaining.length; ri++) {
      var nodeBtn = $(".path-node.available");
      ok(nodeBtn && nodeBtn.getAttribute("data-node") === remaining[ri], "next node is " + remaining[ri]);
      nodeBtn.click();
      await tick(50);
      await playSession(null);
      if (remaining[ri] === "exam1") ok(bodyHas("Trial passed"), "chapter exam passed");
      $("#goHome").click();
      await tick(50);
    }
    ok($all(".path-node.completed").length === 8, "all 8 EE nodes completed");
    ok(!$(".path-node.available"), "nothing left to unlock in EE");

    log("— out of hearts → practice recovery —");
    $all(".path-node").filter(function (b) { return b.getAttribute("data-node") === "l4"; })[0].click();
    await tick(50);
    await playSession({ 0: true, 1: true, 2: true, 3: true, 4: true }); // burn all 5 hearts
    ok(bodyHas("Out of hearts"), "out-of-hearts screen shown");
    $("#goReview").click();
    await tick(50);
    ok($("#startReview"), "failed concepts are due for review immediately");
    $("#startReview").click();
    await tick(50);
    await playSession(null);
    ok(bodyHas("+1 heart earned"), "practice restored a heart");
    $("#goHome").click();
    await tick(50);

    log("— finish the research project wizard → artifact —");
    clickTab("#/quest");
    await tick(40);
    ok($all(".slot-card.locked").length >= 1, "startup one-pager slot locked until its course checkpoint");
    $all(".slot-card").filter(function (s) { return s.textContent.indexOf("Research Project") !== -1; })[0].click();
    await tick(50);
    var wizGuard = 0;
    while (bodyHas("Step ") && $("#wizNext") && wizGuard++ < 12) {
      var ta2 = $("#wizText");
      if (ta2) {
        ta2.value = "To what extent does homework improve real learning for grade nine students every week?";
        ta2.dispatchEvent(new Event("input", { bubbles: true }));
        await tick(20);
      } else if ($all(".check-row").length) {
        $all(".check-row").forEach(function (r) { r.click(); });
        await tick(20);
      } else if ($all(".choice").length) {
        $all(".choice")[0].click();
        await tick(20);
      }
      $("#wizNext").click();
      await tick(50);
    }
    ok(bodyHas("Mini Research Project"), "completed wizard renders the portfolio artifact");
    ok($("#redoBtn"), "artifact offers improve/edit");
    $("#backBtn").click();
    await tick(40);
    ok(bodyHas("Completed — tap to view"), "project slot marked completed");

    log("— contest goal lifecycle —");
    $all(".slot-card").filter(function (s) { return s.textContent.indexOf("Contest Entry") !== -1; })[0].click();
    await tick(40);
    $all("[data-adv]")[0].click();
    await tick(40);
    $all("[data-adv]")[0].click();
    await tick(40);
    ok(bodyHas("In your portfolio!"), "contest advanced preparing → submitted → finished");
    $("#backBtn").click();
    await tick(40);

    log("— switch to teacher —");
    clickTab("#/profile");
    await tick(40);
    $("#switchProfile").click();
    await tick(50);
    var rivera = $all(".profile-item").filter(function (p) { return p.textContent.indexOf("Ms. Rivera") !== -1; })[0];
    ok(rivera, "teacher profile listed");
    rivera.click();
    await tick(60);
    ok(bodyHas("Class code:"), "teacher dashboard renders");
    ok($all("tr.clickable").length === 7, "roster shows 7 students (6 demo + Zed)");
    ok($all(".heat-row").length >= 5, "class concept heatmap populated");
    ok($("#inboxBtn"), "open-questions banner visible");

    log("— teacher: student drill-down —");
    var zedRow = $all("tr.clickable").filter(function (r) { return r.textContent.indexOf("Zed") !== -1; })[0];
    ok(zedRow, "Zed appears in roster");
    zedRow.click();
    await tick(50);
    ok(bodyHas("Path progress"), "student detail renders");
    ok(bodyHas("tested out"), "tested-out lessons visible to teacher");
    $("#backBtn").click();
    await tick(40);

    log("— teacher: answer mentor question —");
    clickTab("#/teacher-inbox");
    await tick(50);
    var ourThread = $all(".thread").filter(function (t) { return t.textContent.indexOf("E2E: is my question focused?") !== -1; })[0];
    ok(ourThread, "student question in teacher inbox");
    ourThread.click();
    await tick(50);
    $("#replyText").value = "Good instinct! Name a genre, a group and one measurable effect.";
    $("#replyBtn").click();
    await tick(50);
    ok(bodyHas("Good instinct!"), "teacher reply appears in thread");

    log("— back to student: unread reply —");
    clickTab("#/teacher-profile");
    await tick(40);
    $("#switchProfile").click();
    await tick(50);
    var zed = $all(".profile-item").filter(function (p) { return p.textContent.indexOf("Zed") !== -1; })[0];
    zed.click();
    await tick(60);
    ok($all(".tab .dot").length >= 1, "unread dot on mentor tab");
    clickTab("#/mentor");
    await tick(50);
    ok(bodyHas("answered"), "thread marked answered");
    var thread = $all(".thread")[0];
    thread.click();
    await tick(50);
    ok(bodyHas("Good instinct!"), "student sees teacher reply");
    $("#replyText").value = "Thank you!";
    $("#replyBtn").click();
    await tick(40);
    ok(bodyHas("Thank you!"), "student reply posts");

    log("— persistence (reload simulation) —");
    var saved = RQ.Store.currentUser().id;
    RQ.Store.init(window.localStorage);
    ok(RQ.Store.currentUser() && RQ.Store.currentUser().id === saved, "state survives re-init from localStorage");
    ok(RQ.Store.currentUser().economy.crystals >= 30, "economy persisted");

    log("— admin console —");
    clickTab("#/profile");
    await tick(40);
    $("#switchProfile").click();
    await tick(40);
    $("#newAccount").click();
    await tick(40);
    $("#roleAdmin").click();
    await tick(30);
    $("#fName").value = "Boss";
    $("#fAdminCode").value = "WRONG";
    $("#createBtn").click();
    await tick(30);
    ok(bodyHas("Wrong admin code"), "wrong admin code rejected");
    $("#fAdminCode").value = "PIP-ADMIN";
    $("#createBtn").click();
    await tick(50);
    ok(bodyHas("built-in content"), "admin console renders (content tab)");
    ok($all(".course-card").length === 3, "admin sees 3 editable courses");

    log("— admin: edit a lesson —");
    $all(".course-card")[0].click();
    await tick(40);
    ok($("#cTitle"), "course editor form renders");
    $all("[data-ch]")[0].click();
    await tick(40);
    ok($("#chTitle"), "chapter editor form renders");
    $all("[data-edit]")[0].click();
    await tick(40);
    ok($("#nTitle"), "node editor form renders");
    var exCountBefore = $all("[data-ex]").length;
    $("#nTitle").value = "What is Research? (v2)";
    $("#saveNode").click();
    await tick(60);
    ok(RQ_DATA.nodeById("l1").title === "What is Research? (v2)", "edit applied live to the data layer");

    log("— admin: add an exercise —");
    $all("[data-new]").filter(function (b) { return b.getAttribute("data-new") === "mcq"; })[0].click();
    await tick(40);
    ok($("#eChoices"), "exercise form renders");
    $("#ePrompt").value = "Admin question: what makes research systematic?";
    $("#eChoices").value = "A method\nGuessing repeatedly until it works\nLuck and confidence";
    $("#eAnswer").value = "1";
    $("#eExplain").value = "A method — planned steps to gather and analyse evidence.";
    $("#saveEx").click();
    await tick(60);
    ok($all("[data-ex]").length === exCountBefore + 1, "exercise added to the lesson");

    log("— admin: data tab + reset —");
    clickTab("#/admin-data");
    await tick(40);
    ok(bodyHas("local edits (not yet published)"), "override status shown");
    ok($("#publishBtn") && $("#ghToken"), "publish-to-all-devices controls present");
    ok($("#exportBtn"), "export available");
    $("#resetBtn").click();
    await tick(60);
    ok(RQ_DATA.nodeById("l1").title === "What is Research?", "reset restores built-in content");

    log("— admin: create a whole new course and PLAY it —");
    clickTab("#/admin");
    await tick(40);
    $("#newCourse").click();
    await tick(50);
    ok($("#cTitle"), "new course opens in the editor");
    $("#cTitle").value = "Chess Thinking";
    $("#cIcon").value = "♟️";
    $("#saveCourse").click();
    await tick(50);
    $all("[data-ch]")[0].click();
    await tick(40);
    $all("[data-edit]")[0].click();
    await tick(40);
    var newNodeId = location.hash.slice("#/admin-node/".length);
    $all("[data-new]").filter(function (b) { return b.getAttribute("data-new") === "mcq"; })[0].click();
    await tick(40);
    $("#ePrompt").value = "How does a knight move?";
    $("#eChoices").value = "In an L-shape\nOnly straight lines forever\nDiagonally like a bishop";
    $("#eAnswer").value = "1";
    $("#eExplain").value = "Knights jump in an L: two squares one way, one square sideways.";
    $("#eNewCid").value = "chess-knight";
    $("#eNewTerm").value = "Knight move";
    $("#eNewDef").value = "The L-shaped jump unique to the knight";
    $("#saveEx").click();
    await tick(60);
    ok($all("[data-ex]").length === 2, "new course lesson has starter card + new question");
    clickTab("#/home");
    await tick(50);
    ok($all(".course-card").length === 4, "course picker shows the admin-created course");
    $all(".course-card").filter(function (c) { return c.textContent.indexOf("Chess Thinking") !== -1; })[0].click();
    await tick(50);
    ok(bodyHas("Chapter 1"), "new course path renders");
    $(".path-node.available").click();
    await tick(50);
    var chessFirst = RQ.Player.currentExercise();
    ok(chessFirst && chessFirst.type === "info", "admin course lesson opens with its theory card");
    await playSession(null);
    ok(bodyHas("Lesson complete"), "admin-created course is fully playable");
    $("#goHome").click();
    await tick(50);
    clickTab("#/admin-data");
    await tick(40);
    $("#resetBtn").click();
    await tick(60);
    ok(RQ_DATA.courses.length === 3, "cleanup: back to 3 built-in courses");

    document.title = "E2E PASS (" + checks + " checks)";
    log("E2E PASS (" + checks + " checks)");
    signal("PASS_" + checks + "_checks");
  }

  window.addEventListener("load", function () {
    run().catch(function (e) {
      var msg = (e && e.message ? e.message : String(e)) + " [after: " + (steps[steps.length - 1] || "start") + "]";
      if (document.title.indexOf("E2E FAIL") !== 0) {
        document.title = "E2E FAIL: " + msg;
        signal("FAIL_" + encodeURIComponent(msg).slice(0, 300));
      }
      log(String(e && e.stack ? e.stack : e));
    });
  });
})();
