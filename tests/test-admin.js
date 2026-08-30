/* Tests: admin layer — content validation, override + hot rebuild, user
 * management. Runs LAST in the bundle and restores built-in content. */
(function (global) {
  "use strict";

  var Util = global.RQ.Util;
  var Store = global.RQ.Store;
  var Validate = global.RQ.Validate;
  var data = global.RQ_DATA;

  var NOW = new Date(2026, 6, 21, 10, 0).getTime();

  suite("Admin: content validation");

  test("valid exercises pass; broken ones are caught with readable errors", function () {
    var concepts = { research: { term: "Research", def: "..." } };
    assertDeepEq(
      Validate.exercise(
        { id: "ok1", type: "mcq", concept: "research", lesson: "l1", prompt: "?", choices: ["a", "bbbb", "cc"], answer: 0, explain: "e" },
        concepts
      ),
      []
    );
    assert(
      Validate.exercise({ id: "b1", type: "mcq", concept: "research", prompt: "?", choices: ["a", "b", "c"], answer: 7, explain: "e" }, concepts)
        .join(";").indexOf("answer index out of range") !== -1,
      "answer range caught"
    );
    assert(
      Validate.exercise({ id: "b2", type: "mcq", concept: "nope", prompt: "?", choices: ["a", "b", "c"], answer: 0, explain: "e" }, concepts)
        .join(";").indexOf("concept must exist") !== -1,
      "unknown concept caught"
    );
    assert(
      Validate.exercise({ id: "b3", type: "fillblank", concept: "research", prompt: "?", text: "no blank here", options: ["a", "b", "c"], answer: "a", explain: "e" }, concepts)
        .join(";").indexOf("exactly one ___") !== -1,
      "missing blank caught"
    );
    assert(
      Validate.exercise({ id: "b4", type: "match", concept: "research", pairs: [["a", "x"], ["b", "x"], ["c", "y"]], explain: "e" }, concepts)
        .join(";").indexOf("duplicate right side") !== -1,
      "duplicate match side caught"
    );
    assert(
      Validate.exercise({ id: "b5", type: "typein", concept: "research", prompt: "?", answer: "four words is too many", explain: "e" }, concepts)
        .join(";").indexOf("short") !== -1,
      "long typed answer caught"
    );
    assert(
      Validate.exercise({ id: "b6", type: "info", title: "T", text: "too short" }, concepts)
        .join(";").indexOf("teaching text") !== -1,
      "thin info card caught"
    );
  });

  test("the anti-heuristic warning fires but does not block", function () {
    var concepts = { research: { term: "R", def: "..." } };
    var errs = Validate.exercise(
      { id: "w1", type: "mcq", concept: "research", lesson: "l1", prompt: "?", choices: ["this is by far the longest correct answer", "b", "c"], answer: 0, explain: "e" },
      concepts
    );
    assertEq(errs.length, 1);
    assert(errs[0].indexOf("heuristic warning") === 0, "flagged as warning");
  });

  test("Validate.content catches duplicate ids across the pack", function () {
    var ov = Util.deepClone({ courses: data.courses, concepts: data.concepts });
    // duplicate an exercise id
    var l1 = null;
    ov.courses[0].chapters[0].nodes.forEach(function (n) {
      if (n.id === "l1") l1 = n;
    });
    l1.exercises.push(Util.deepClone(l1.exercises[1]));
    var errs = Validate.content(ov);
    assert(errs.join(";").indexOf("duplicate exercise id") !== -1, "dup id caught");
    assertDeepEq(Validate.content({ courses: data.courses, concepts: data.concepts }), [], "live content is valid");
  });

  suite("Admin: content override + hot rebuild");

  test("override applies instantly and reset restores built-in", function () {
    Store.init(Store.memoryBackend());
    var ov = { v: 1, courses: Util.deepClone(data.courses), concepts: Util.deepClone(data.concepts) };

    // Edit a lesson title + add a new mcq exercise with a new concept.
    var hit = null;
    ov.courses[0].chapters[0].nodes.forEach(function (n) {
      if (n.id === "l1") hit = n;
    });
    hit.title = "What is Research? (edited)";
    ov.concepts["adm-test"] = { term: "Admin Test", def: "A concept created by the admin editor for testing" };
    hit.exercises.push({
      id: "adm_ex1", type: "mcq", concept: "adm-test", lesson: "l1",
      prompt: "Admin-added question?", choices: ["right", "wrong one", "also wrong"], answer: 0, explain: "Because."
    });

    assertDeepEq(Validate.content(ov), [], "edited pack validates");
    Store.saveContentOverride(ov);
    data.rebuild(ov);

    assertEq(data.nodeById("l1").title, "What is Research? (edited)", "title live");
    assert(data.concepts["adm-test"], "new concept live");
    assert(data.exercisesByConcept["adm-test"].length === 1, "new exercise indexed for reviews");
    assert(data.override, "override flag set");
    assertEq(Store.contentOverride().courses[0].chapters[0].nodes.filter(function (n) { return n.id === "l1"; })[0].title,
      "What is Research? (edited)", "override persisted");

    // Engine can play the admin-added exercise.
    var Engine = global.RQ.Engine;
    var ex = data.exercisesByConcept["adm-test"][0];
    assert(Engine.grade(ex, 0), "admin exercise grades");

    // Reset.
    Store.clearContentOverride();
    data.rebuild(null);
    assertEq(data.nodeById("l1").title, "What is Research?", "built-in restored");
    assertEq(data.concepts["adm-test"], undefined, "admin concept gone");
    assert(!data.override, "override flag cleared");
  });

  test("corrupt override JSON is ignored safely", function () {
    Store.init(Store.memoryBackend());
    Store.saveContentOverride({ v: 1, courses: [], concepts: {} });
    assert(Validate.content(Store.contentOverride()).length > 0, "empty pack rejected by validator");
    data.rebuild(null); // app boot falls back to built-in on validation failure
    assertEq(data.courses.length, 3);
  });

  suite("Admin: publish to GitHub (content sync)");

  test("b64encode matches known vectors incl. unicode", function () {
    assertEq(Util.b64encode(""), "");
    assertEq(Util.b64encode("f"), "Zg==");
    assertEq(Util.b64encode("fo"), "Zm8=");
    assertEq(Util.b64encode("foo"), "Zm9v");
    assertEq(Util.b64encode("hello world"), "aGVsbG8gd29ybGQ=");
    assertEq(Util.b64encode("café"), "Y2Fmw6k=");
    assertEq(Util.b64encode("📜💎"), "8J+TnPCfko4=");
  });

  test("content precedence: local admin WIP > published pack > built-in", function () {
    Store.init(Store.memoryBackend());
    assertEq(Store.effectiveContent(), null, "nothing stored → built-in");
    Store.saveRemotePack({ v: 1, courses: [{ id: "r" }], concepts: {} });
    assertEq(Store.effectiveContent().courses[0].id, "r", "published pack used");
    Store.saveContentOverride({ v: 1, courses: [{ id: "local" }], concepts: {} });
    assertEq(Store.effectiveContent().courses[0].id, "local", "local WIP wins");
    Store.clearContentOverride();
    assertEq(Store.effectiveContent().courses[0].id, "r", "falls back to published");
    Store.clearRemotePack();
    assertEq(Store.effectiveContent(), null);
  });

  test("publishContent: first publish PUTs without sha; update includes sha; auth errors are readable", function () {
    var calls = [];
    function mockFetch(getStatus, getSha, putStatus) {
      return function (url, opts) {
        opts = opts || {};
        calls.push({ url: url, method: opts.method || "GET", body: opts.body ? JSON.parse(opts.body) : null, auth: (opts.headers || {}).Authorization });
        var isPut = opts.method === "PUT";
        var status = isPut ? putStatus : getStatus;
        return Promise.resolve({
          ok: status >= 200 && status < 300,
          status: status,
          json: function () {
            return Promise.resolve(getSha ? { sha: getSha } : {});
          }
        });
      };
    }

    var outcomes = [];
    // First publish: GET 404 → PUT (201) without sha.
    calls = [];
    Store.publishContent("tokA", { hello: 1 }, mockFetch(404, null, 201)).then(
      function (r) { outcomes.push(["first", r.ok, calls.map(function (c) { return c.method; }).join(","), calls[1].body.sha, calls[1].auth]); },
      function (e) { outcomes.push(["first-ERR", e.message]); }
    );
    if (typeof drainMicrotasks === "function") drainMicrotasks();
    // Update: GET 200 (sha=abc) → PUT (200) with sha.
    calls = [];
    Store.publishContent("tokB", { hello: 2 }, mockFetch(200, "abc", 200)).then(
      function (r) { outcomes.push(["update", r.ok, calls[1].body.sha]); },
      function (e) { outcomes.push(["update-ERR", e.message]); }
    );
    if (typeof drainMicrotasks === "function") drainMicrotasks();
    // Bad token: PUT 401 rejects with hint.
    calls = [];
    Store.publishContent("bad", { hello: 3 }, mockFetch(404, null, 401)).then(
      function () { outcomes.push(["auth", "unexpected-ok"]); },
      function (e) { outcomes.push(["auth-ERR", e.message]); }
    );
    if (typeof drainMicrotasks === "function") drainMicrotasks();

    assertEq(outcomes.length, 3, "all three flows settled (microtasks drained)");
    assertEq(outcomes[0][0], "first");
    assertEq(outcomes[0][1], true);
    assertEq(outcomes[0][2], "GET,PUT", "read then write");
    assertEq(outcomes[0][3], undefined, "no sha on first publish");
    assertEq(outcomes[0][4], "Bearer tokA");
    assertEq(outcomes[1][0], "update");
    assertEq(outcomes[1][2], "abc", "sha included on update");
    assertEq(outcomes[2][0], "auth-ERR");
    assert(outcomes[2][1].indexOf("401") !== -1 && outcomes[2][1].indexOf("token") !== -1, "readable auth error");
  });

  test("boot content application validates and falls back safely", function () {
    Store.init(Store.memoryBackend());
    var App = global.RQ.App;
    // A valid published pack applies at boot.
    var good = { v: 1, courses: Util.deepClone(data.courses), concepts: Util.deepClone(data.concepts) };
    good.courses[0].chapters[0].nodes.forEach(function (n) {
      if (n.id === "l1") n.title = "Synced from GitHub";
    });
    Store.saveRemotePack(good);
    App.applyBootContent();
    assertEq(data.nodeById("l1").title, "Synced from GitHub", "published pack applied on boot");
    // A broken pack is discarded and built-in restored.
    Store.saveRemotePack({ v: 1, courses: [], concepts: {} });
    App.applyBootContent();
    assertEq(data.nodeById("l1").title, "What is Research?", "invalid pack → built-in");
    assertEq(Store.remotePack(), null, "broken pack cleared");
    data.rebuild(null);
  });

  test("admin token stored and cleared locally", function () {
    Store.init(Store.memoryBackend());
    assertEq(Store.adminToken(), "");
    Store.saveAdminToken("ghp_x");
    assertEq(Store.adminToken(), "ghp_x");
    Store.saveAdminToken("");
    assertEq(Store.adminToken(), "");
  });

  suite("Admin: users & access");

  test("admin role created with shield avatar; demo seeds Root admin", function () {
    Store.init(Store.memoryBackend());
    var admin = Store.createUser({ role: "admin", name: "Z" }, NOW);
    assertEq(admin.avatar, "🛡️");
    assertEq(admin.role, "admin");
    global.RQ.Demo.seed(NOW);
    var admins = Store.allUsers().filter(function (u) { return u.role === "admin"; });
    assert(admins.length >= 2, "demo Root admin seeded");
    assertEq(Store.ADMIN_CODE, "PIP-ADMIN");
  });

  test("deleteUser removes the profile and its mentor threads", function () {
    Store.init(Store.memoryBackend());
    var t = Store.createUser({ role: "teacher", name: "T" }, NOW);
    Store.createClass(t.id, "C", "DDDDD");
    var s = Store.createUser({ role: "student", name: "S", classCode: "DDDDD" }, NOW);
    Store.askMentor(s, "Q", "text", null, NOW);
    assertEq(Store.classThreads(["DDDDD"]).length, 1);
    Store.deleteUser(s.id);
    assertEq(Store.user(s.id), null);
    assertEq(Store.classThreads(["DDDDD"]).length, 0, "threads cleaned up");
    assertEq(Store.allUsers().length, 1);
  });

  // Safety: leave the global data in built-in state for any later suites.
  data.rebuild(null);
})(typeof window !== "undefined" ? window : globalThis);
