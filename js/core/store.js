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

  var Store = {};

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
    { id: "chapter1", icon: "🏆", name: "Chapter Champion", desc: "Pass the Chapter 1 exam" }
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

  /* ---------------- accounts ---------------- */

  Store.createUser = function (opts, now) {
    now = now || Date.now();
    var st = Store.state();
    var user = {
      id: Util.uid("u"),
      role: opts.role, // 'student' | 'teacher'
      name: opts.name,
      avatar: opts.avatar || (opts.role === "teacher" ? "🦉" : "🙂"),
      classCode: opts.classCode || null,
      createdAt: now,
      demo: !!opts.demo,
      // student fields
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
      if (session.mode === "exam" && nodeId && nodeId.indexOf("exam") !== -1) grant("chapter1");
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
