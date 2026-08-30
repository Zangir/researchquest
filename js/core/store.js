/* ResearchQuest — state store: accounts, progress, economy, mentor threads.
 *
 * MVP persistence is a single JSON blob in localStorage (injectable backend
 * for tests). Multi-profile on one device: students and teachers are
 * "profiles" linked by class code — a real backend replaces this layer later
 * without touching the UI (all reads go through Store.*).
 */
(function (global) {
  "use strict";

  var Util = global.RQ.Util;
  var SRS = global.RQ.SRS;
  var Engine = global.RQ.Engine;

  var KEY = "rq_state_v1";
  var CONTENT_KEY = "rq_content_v1";

  var Store = {};

  /** Access code required to create an admin profile (MVP: shared code —
   * this is a device-local app; real auth arrives with the backend). */
  Store.ADMIN_CODE = "PIP-ADMIN";

  Store.HEART_MAX = 5;
  Store.HEART_REFILL_MS = 60 * 60 * 1000; // 1 heart per hour
  Store.HEART_REFILL_COST = 300; // crystals for instant full refill
  Store.STREAK_FREEZE_COST = 150;

  Store.BADGES = [
    { id: "placement", icon: "🧭", name: "Pathfinder", desc: "Complete the placement quiz" },
    { id: "first_lesson", icon: "🌱", name: "First Steps", desc: "Complete your first lesson" },
    { id: "perfect", icon: "🎯", name: "Perfectionist", desc: "Finish a lesson with no mistakes" },
    { id: "streak3", icon: "🔥", name: "On Fire", desc: "Reach a 3-day streak" },
    { id: "streak7", icon: "☄️", name: "Unstoppable", desc: "Reach a 7-day streak" },
    { id: "crystals100", icon: "💎", name: "Collector", desc: "Hold 100 crystals" },
    { id: "reviewer", icon: "🧠", name: "Memory Master", desc: "Complete 5 review sessions" },
    { id: "curious", icon: "💬", name: "Curious Mind", desc: "Ask your mentor a question" },
    { id: "chapter1", icon: "🏆", name: "Chapter Champion", desc: "Pass a chapter exam" },
    { id: "scientist", icon: "🧪", name: "Real Researcher", desc: "Complete the guided research project" },
    { id: "founder", icon: "🚀", name: "Founder", desc: "Build your startup one-pager" },
    { id: "goalgetter", icon: "🥇", name: "Goal Setter", desc: "Set a real contest as your goal" }
  ];

  /* ---------------- backend ---------------- */

  var backend = null;
  var listeners = [];
  var cache = null;

  Store.init = function (storageBackend) {
    backend = storageBackend;
    cache = null;
    return Store.state();
  };

  Store.memoryBackend = function () {
    var map = {};
    return {
      getItem: function (k) {
        return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : null;
      },
      setItem: function (k, v) {
        map[k] = String(v);
      },
      removeItem: function (k) {
        delete map[k];
      }
    };
  };

  function blank() {
    return {
      v: 1,
      users: {},
      order: [],
      currentUserId: null,
      classes: {}, // code -> {code, name, teacherId, createdAt}
      threads: [] // mentor Q&A
    };
  }

  Store.state = function () {
    if (cache) return cache;
    var raw = backend.getItem(KEY);
    if (!raw) {
      cache = blank();
      return cache;
    }
    try {
      cache = JSON.parse(raw);
    } catch (e) {
      cache = blank();
    }
    // Migration: users created before the course/portfolio update.
    for (var id in cache.users) {
      var u = cache.users[id];
      if (!("activeCourse" in u)) u.activeCourse = u.placement ? "ee" : null;
      if (!u.portfolio) u.portfolio = { wizards: {}, contests: {} };
    }
    return cache;
  };

  Store.save = function () {
    backend.setItem(KEY, JSON.stringify(Store.state()));
    for (var i = 0; i < listeners.length; i++) listeners[i]();
  };

  Store.onChange = function (fn) {
    listeners.push(fn);
  };

  Store.resetAll = function () {
    cache = blank();
    Store.save();
  };

  /* ---------------- admin content override ---------------- */

  Store.contentOverride = function () {
    var raw = backend.getItem(CONTENT_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  };

  Store.saveContentOverride = function (override) {
    backend.setItem(CONTENT_KEY, JSON.stringify(override));
  };

  Store.clearContentOverride = function () {
    backend.removeItem(CONTENT_KEY);
  };

  /* ---------------- published content ("database on GitHub") ----------------
   * Admins publish the content pack to content/pack.json in the GitHub repo
   * (via the Contents API with a personal token stored only on their device).
   * Every client fetches the published pack on startup — so a course created
   * by an admin appears on all phones. */

  var REMOTE_KEY = "rq_remote_pack_v1";
  var TOKEN_KEY = "rq_admin_gh_token";

  Store.PUBLISH_API = "https://api.github.com/repos/Zangir/researchquest/contents/content/pack.json";

  Store.remotePack = function () {
    var raw = backend.getItem(REMOTE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  };

  Store.saveRemotePack = function (pack) {
    backend.setItem(REMOTE_KEY, JSON.stringify(pack));
  };

  Store.clearRemotePack = function () {
    backend.removeItem(REMOTE_KEY);
  };

  /** Content precedence: this device's admin WIP → published pack → built-in. */
  Store.effectiveContent = function () {
    return Store.contentOverride() || Store.remotePack() || null;
  };

  Store.adminToken = function () {
    return backend.getItem(TOKEN_KEY) || "";
  };

  Store.saveAdminToken = function (token) {
    if (token) backend.setItem(TOKEN_KEY, token);
    else backend.removeItem(TOKEN_KEY);
  };

  /**
   * Publish a content pack to the GitHub repo (Contents API PUT).
   * fetchImpl is injectable for tests. Resolves {ok, status, message}.
   */
  Store.publishContent = function (token, pack, fetchImpl) {
    var doFetch = fetchImpl || (typeof fetch !== "undefined" ? fetch : null);
    if (!doFetch) return Promise.reject(new Error("fetch unavailable"));
    var headers = {
      Authorization: "Bearer " + token,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28"
    };
    // Existing file's sha is required to update; 404 means first publish.
    return doFetch(Store.PUBLISH_API, { headers: headers })
      .then(function (res) {
        if (res.status === 404) return null;
        if (!res.ok) throw new Error("GitHub read failed: HTTP " + res.status);
        return res.json();
      })
      .then(function (existing) {
        var body = {
          message: "Publish content pack from the admin console",
          content: global.RQ.Util.b64encode(JSON.stringify(pack))
        };
        if (existing && existing.sha) body.sha = existing.sha;
        return doFetch(Store.PUBLISH_API, {
          method: "PUT",
          headers: headers,
          body: JSON.stringify(body)
        });
      })
      .then(function (res) {
        if (!res.ok) throw new Error("GitHub write failed: HTTP " + res.status + (res.status === 401 || res.status === 403 ? " — check the token and its repo permissions" : ""));
        return { ok: true, status: res.status };
      });
  };

  /** Admin: remove a user (and their mentor threads). */
  Store.deleteUser = function (id) {
    var st = Store.state();
    delete st.users[id];
    st.order = st.order.filter(function (uid) {
      return uid !== id;
    });
    st.threads = st.threads.filter(function (t) {
      return t.studentId !== id;
    });
    if (st.currentUserId === id) st.currentUserId = null;
    Store.save();
  };

  /* ---------------- accounts ---------------- */

  Store.createUser = function (opts, now) {
    now = now || Date.now();
    var st = Store.state();
    var user = {
      id: Util.uid("u"),
      role: opts.role, // 'student' | 'teacher' | 'admin'
      name: opts.name,
      avatar: opts.avatar || (opts.role === "teacher" ? "🦉" : opts.role === "admin" ? "🛡️" : "🙂"),
      classCode: opts.classCode || null,
      createdAt: now,
      demo: !!opts.demo,
      // student fields
      activeCourse: opts.activeCourse || null,
      portfolio: { wizards: {}, contests: {} },
      placement: null, // {score,total,label,skipLessons}
      progress: {}, // nodeId -> {status, bestScore, times, completedAt}
      srs: {},
      economy: { crystals: 0, xp: 0, hearts: Store.HEART_MAX, heartsTs: now, freezes: 0 },
      streak: { count: 0, lastDay: null },
      badges: {},
      counters: { lessons: 0, reviews: 0, exams: 0, questions: 0 },
      activity: {}, // dayKey -> xp earned
      mistakes: {} // conceptId -> wrong count (teacher analytics)
    };
    st.users[user.id] = user;
    st.order.push(user.id);
    Store.save();
    return user;
  };

  Store.user = function (id) {
    return Store.state().users[id] || null;
  };

  Store.currentUser = function () {
    var st = Store.state();
    return st.currentUserId ? st.users[st.currentUserId] || null : null;
  };

  Store.login = function (id) {
    var st = Store.state();
    if (!st.users[id]) throw new Error("no such user");
    st.currentUserId = id;
    Store.save();
    return st.users[id];
  };

  Store.logout = function () {
    Store.state().currentUserId = null;
    Store.save();
  };

  Store.allUsers = function () {
    var st = Store.state();
    return st.order.map(function (id) {
      return st.users[id];
    });
  };

  /* ---------------- classes ---------------- */

  Store.genClassCode = function (rng) {
    var random = rng || Math.random;
    var alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    var st = Store.state();
    for (var attempt = 0; attempt < 50; attempt++) {
      var code = "";
      for (var i = 0; i < 5; i++) code += alphabet[Math.floor(random() * alphabet.length)];
      if (!st.classes[code]) return code;
    }
    throw new Error("could not generate class code");
  };

  Store.createClass = function (teacherId, name, code) {
    var st = Store.state();
    code = code || Store.genClassCode();
    st.classes[code] = { code: code, name: name, teacherId: teacherId, createdAt: Date.now() };
    Store.save();
    return st.classes[code];
  };

  Store.classByCode = function (code) {
    return Store.state().classes[(code || "").toUpperCase()] || null;
  };

  Store.teacherClasses = function (teacherId) {
    var st = Store.state();
    var out = [];
    for (var code in st.classes) {
      if (st.classes[code].teacherId === teacherId) out.push(st.classes[code]);
    }
    return out;
  };

  Store.classStudents = function (code) {
    return Store.allUsers().filter(function (u) {
      return u.role === "student" && u.classCode === code;
    });
  };

  /* ---------------- hearts / economy ---------------- */

  /** Apply time-based heart regeneration. Returns current heart count. */
  Store.heartsNow = function (user, now) {
    now = now || Date.now();
    var eco = user.economy;
    if (eco.hearts >= Store.HEART_MAX) {
      eco.heartsTs = now;
      return eco.hearts;
    }
    var elapsed = now - eco.heartsTs;
    var gained = Math.floor(elapsed / Store.HEART_REFILL_MS);
    if (gained > 0) {
      eco.hearts = Math.min(Store.HEART_MAX, eco.hearts + gained);
      eco.heartsTs = eco.hearts >= Store.HEART_MAX ? now : eco.heartsTs + gained * Store.HEART_REFILL_MS;
    }
    return eco.hearts;
  };

  Store.msToNextHeart = function (user, now) {
    now = now || Date.now();
    Store.heartsNow(user, now);
    if (user.economy.hearts >= Store.HEART_MAX) return 0;
    return Store.HEART_REFILL_MS - (now - user.economy.heartsTs);
  };

  Store.spendHearts = function (user, n, now) {
    Store.heartsNow(user, now);
    if (user.economy.hearts >= Store.HEART_MAX) user.economy.heartsTs = now || Date.now();
    user.economy.hearts = Math.max(0, user.economy.hearts - n);
  };

  Store.addHearts = function (user, n) {
    user.economy.hearts = Math.min(Store.HEART_MAX, user.economy.hearts + n);
  };

  Store.buyHeartRefill = function (user, now) {
    if (user.economy.crystals < Store.HEART_REFILL_COST) return false;
    user.economy.crystals -= Store.HEART_REFILL_COST;
    user.economy.hearts = Store.HEART_MAX;
    user.economy.heartsTs = now || Date.now();
    Store.save();
    return true;
  };

  Store.buyStreakFreeze = function (user) {
    if (user.economy.freezes >= 2) return false;
    if (user.economy.crystals < Store.STREAK_FREEZE_COST) return false;
    user.economy.crystals -= Store.STREAK_FREEZE_COST;
    user.economy.freezes += 1;
    Store.save();
    return true;
  };

  /* ---------------- streak ---------------- */

  /**
   * Update streak given activity at `now`. Called when a session completes.
   * Freeze logic: a single missed day consumes a freeze and keeps the streak.
   */
  Store.touchStreak = function (user, now) {
    now = now || Date.now();
    var today = Util.dayKey(now);
    var s = user.streak;
    if (s.lastDay === today) return s.count;
    if (s.lastDay == null) {
      s.count = 1;
    } else {
      var gap = Util.daysBetween(new Date(s.lastDay + "T12:00:00").getTime(), now);
      if (gap === 1) {
        s.count += 1;
      } else if (gap === 2 && user.economy.freezes > 0) {
        user.economy.freezes -= 1;
        s.count += 1;
      } else if (gap > 1) {
        s.count = 1;
      }
    }
    s.lastDay = today;
    return s.count;
  };

  /** Current effective streak for display (0 if broken and unfrozen). */
  Store.streakAlive = function (user, now) {
    now = now || Date.now();
    var s = user.streak;
    if (s.lastDay == null) return 0;
    var gap = Util.daysBetween(new Date(s.lastDay + "T12:00:00").getTime(), now);
    if (gap <= 1) return s.count;
    if (gap === 2 && user.economy.freezes > 0) return s.count;
    return 0;
  };

  /* ---------------- progress ---------------- */

  Store.nodeProgress = function (user, nodeId) {
    return user.progress[nodeId] || null;
  };

  Store.setNodeDone = function (user, nodeId, score, now) {
    now = now || Date.now();
    var p = user.progress[nodeId] || { status: "done", bestScore: 0, times: 0, completedAt: null };
    p.status = "done";
    p.bestScore = Math.max(p.bestScore, score);
    p.times += 1;
    p.completedAt = p.completedAt || now;
    user.progress[nodeId] = p;
  };

  /**
   * Record a session's first-try results into SRS + the mistake log.
   * One box movement per concept per session (a concept seen in three
   * exercises must not jump three boxes in one sitting); a concept counts as
   * correct only if every first-try answer for it was correct.
   * Also called for FAILED sessions (exam under pass mark, hearts exhausted)
   * so weak concepts still come back sooner and teachers still see them.
   */
  Store.recordSessionSrs = function (user, session, now) {
    now = now || Date.now();
    var perConcept = {};
    for (var i = 0; i < session.results.length; i++) {
      var r = session.results[i];
      if (!r.concept) continue;
      if (!(r.concept in perConcept)) perConcept[r.concept] = true;
      if (!r.correct) {
        perConcept[r.concept] = false;
        user.mistakes[r.concept] = (user.mistakes[r.concept] || 0) + 1;
      }
    }
    for (var cid in perConcept) {
      SRS.record(user.srs, cid, perConcept[cid], now);
    }
  };

  /**
   * Grant a completed session's rewards to the user and update streak,
   * activity log, counters, badges. Returns {xp, crystals, perfect, accuracy,
   * streak, newBadges:[badge]}.
   */
  Store.applySessionResult = function (user, session, nodeId, now) {
    now = now || Date.now();
    var streakBefore = user.streak.count;
    var streakNow = Store.touchStreak(user, now);
    var rewards = Engine.rewards(session, streakNow);

    user.economy.xp += rewards.xp;
    user.economy.crystals += rewards.crystals;

    var day = Util.dayKey(now);
    user.activity[day] = (user.activity[day] || 0) + rewards.xp;

    Store.recordSessionSrs(user, session, now);

    if (nodeId) Store.setNodeDone(user, nodeId, rewards.accuracy, now);

    if (session.mode === "lesson") user.counters.lessons += 1;
    if (session.mode === "review") {
      user.counters.reviews += 1;
      Store.addHearts(user, 1); // reviewing earns a heart back
    }
    if (session.mode === "exam") user.counters.exams += 1;

    var newBadges = Store.checkBadges(user, session, nodeId, now);
    Store.save();

    return {
      xp: rewards.xp,
      crystals: rewards.crystals,
      perfect: rewards.perfect,
      accuracy: rewards.accuracy,
      streak: streakNow,
      streakGrew: streakNow > streakBefore,
      newBadges: newBadges
    };
  };

  Store.grantBadge = function (user, badgeId, now) {
    if (user.badges[badgeId]) return null;
    user.badges[badgeId] = now || Date.now();
    var meta = null;
    for (var i = 0; i < Store.BADGES.length; i++) {
      if (Store.BADGES[i].id === badgeId) meta = Store.BADGES[i];
    }
    return meta;
  };

  Store.checkBadges = function (user, session, nodeId, now) {
    var earned = [];
    function grant(id) {
      var b = Store.grantBadge(user, id, now);
      if (b) earned.push(b);
    }
    if (session) {
      if (session.mode === "lesson" && user.counters.lessons >= 1) grant("first_lesson");
      if (session.mode === "lesson" && session.firstTryWrong === 0) grant("perfect");
      if (session.mode === "exam" && nodeId) grant("chapter1");
    }
    if (user.streak.count >= 3) grant("streak3");
    if (user.streak.count >= 7) grant("streak7");
    if (user.economy.crystals >= 100) grant("crystals100");
    if (user.counters.reviews >= 5) grant("reviewer");
    if (user.counters.questions >= 1) grant("curious");
    // Pathfinder is for actually taking the quiz, not skipping it.
    if (user.placement && user.placement.total > 0) grant("placement");
    return earned;
  };

  /* ---------------- placement ---------------- */

  Store.applyPlacement = function (user, outcome, now) {
    now = now || Date.now();
    user.placement = outcome;
    for (var i = 0; i < outcome.skipLessons.length; i++) {
      var p = user.progress[outcome.skipLessons[i]] || { status: "done", bestScore: 0, times: 0, completedAt: now };
      p.status = "done";
      p.testedOut = true;
      p.bestScore = Math.max(p.bestScore, 100);
      user.progress[outcome.skipLessons[i]] = p;
    }
    var badge = outcome.total > 0 ? Store.grantBadge(user, "placement", now) : null;
    Store.checkBadges(user, null, null, now); // e.g. crystals100 via placement reward
    Store.save();
    return badge;
  };

  /* ---------------- courses ---------------- */

  Store.setActiveCourse = function (user, courseId) {
    user.activeCourse = courseId;
    Store.save();
  };

  /* ---------------- quests: wizards, contests, portfolio ---------------- */

  Store.wizardState = function (user, wizardId) {
    return user.portfolio.wizards[wizardId] || null;
  };

  /**
   * Save a wizard step's answer and advance. Completing the final step pays
   * out crystals/XP, touches the streak, and grants the wizard's badge.
   * Returns {state, badge, finished}.
   */
  Store.wizardSaveStep = function (user, wizard, stepIndex, value, now) {
    now = now || Date.now();
    var w = user.portfolio.wizards[wizard.id] || { step: 0, answers: {}, done: false, startedAt: now };
    var step = wizard.steps[stepIndex];
    if (!step) throw new Error("bad wizard step " + stepIndex);
    w.answers[step.id] = value;
    if (stepIndex === w.step) w.step = stepIndex + 1;
    user.portfolio.wizards[wizard.id] = w;

    var badge = null;
    if (w.step >= wizard.steps.length && !w.done) {
      w.done = true;
      w.completedAt = now;
      user.economy.crystals += wizard.crystals || 0;
      user.economy.xp += 20;
      var day = Util.dayKey(now);
      user.activity[day] = (user.activity[day] || 0) + 20;
      Store.touchStreak(user, now);
      if (wizard.badge) badge = Store.grantBadge(user, wizard.badge, now);
      Store.checkBadges(user, null, null, now);
    }
    Store.save();
    return { state: w, badge: badge, finished: !!w.done };
  };

  Store.CONTEST_STAGES = ["preparing", "submitted", "finished"];

  Store.setContestGoal = function (user, contestId, now) {
    if (user.portfolio.contests[contestId]) return null;
    user.portfolio.contests[contestId] = { status: "preparing", ts: now || Date.now(), note: "" };
    var badge = Store.grantBadge(user, "goalgetter", now);
    Store.save();
    return badge;
  };

  Store.advanceContest = function (user, contestId, note, now) {
    var c = user.portfolio.contests[contestId];
    if (!c) return null;
    var i = Store.CONTEST_STAGES.indexOf(c.status);
    if (i < Store.CONTEST_STAGES.length - 1) c.status = Store.CONTEST_STAGES[i + 1];
    if (note != null) c.note = note;
    c.ts = now || Date.now();
    Store.save();
    return c;
  };

  Store.dropContestGoal = function (user, contestId) {
    delete user.portfolio.contests[contestId];
    Store.save();
  };

  /**
   * Portfolio strength 0..100 over the slot definitions.
   * wizard slots: done 1 / started 0.5 · contest slot: finished 1,
   * submitted 0.75, preparing 0.5 (best across goals) · auto slots: node done.
   */
  Store.portfolioStrength = function (user, slots) {
    var score = 0;
    for (var i = 0; i < slots.length; i++) {
      var slot = slots[i];
      if (slot.kind === "wizard") {
        var w = user.portfolio.wizards[slot.wizard];
        score += w ? (w.done ? 1 : 0.5) : 0;
      } else if (slot.kind === "contest") {
        var best = 0;
        for (var cid in user.portfolio.contests) {
          var st = user.portfolio.contests[cid].status;
          best = Math.max(best, st === "finished" ? 1 : st === "submitted" ? 0.75 : 0.5);
        }
        score += best;
      } else if (slot.kind === "auto") {
        var p = user.progress[slot.node];
        score += p && p.status === "done" ? 1 : 0;
      }
    }
    return Math.round((score / slots.length) * 100);
  };

  /* ---------------- mentor Q&A ---------------- */

  Store.askMentor = function (student, subject, text, lessonId, now) {
    now = now || Date.now();
    var st = Store.state();
    var thread = {
      id: Util.uid("t"),
      studentId: student.id,
      classCode: student.classCode,
      subject: subject,
      lessonId: lessonId || null,
      status: "open",
      createdAt: now,
      updatedAt: now,
      studentRead: now,
      teacherRead: null,
      messages: [{ from: "student", text: text, ts: now }]
    };
    st.threads.push(thread);
    student.counters.questions += 1;
    var badge = Store.grantBadge(student, "curious", now);
    Store.save();
    return { thread: thread, badge: badge };
  };

  Store.replyThread = function (thread, from, text, now) {
    now = now || Date.now();
    thread.messages.push({ from: from, text: text, ts: now });
    thread.updatedAt = now;
    if (from === "teacher") {
      thread.status = "answered";
      thread.teacherRead = now;
    } else {
      thread.status = "open";
      thread.studentRead = now;
    }
    Store.save();
    return thread;
  };

  Store.studentThreads = function (studentId) {
    return Store.state()
      .threads.filter(function (t) {
        return t.studentId === studentId;
      })
      .sort(function (a, b) {
        return b.updatedAt - a.updatedAt;
      });
  };

  Store.classThreads = function (codes) {
    var set = {};
    for (var i = 0; i < codes.length; i++) set[codes[i]] = true;
    return Store.state()
      .threads.filter(function (t) {
        return set[t.classCode];
      })
      .sort(function (a, b) {
        if (a.status !== b.status) return a.status === "open" ? -1 : 1;
        return b.updatedAt - a.updatedAt;
      });
  };

  /** Threads with a teacher reply the student hasn't opened yet. */
  Store.unreadForStudent = function (studentId) {
    return Store.studentThreads(studentId).filter(function (t) {
      var last = t.messages[t.messages.length - 1];
      return last.from === "teacher" && t.studentRead < last.ts;
    }).length;
  };

  Store.openThreadsForTeacher = function (codes) {
    return Store.classThreads(codes).filter(function (t) {
      return t.status === "open";
    }).length;
  };

  Store.markThreadRead = function (thread, role, now) {
    now = now || Date.now();
    if (role === "student") thread.studentRead = now;
    else thread.teacherRead = now;
    Store.save();
  };

  global.RQ.Store = Store;
})(typeof window !== "undefined" ? window : globalThis);
