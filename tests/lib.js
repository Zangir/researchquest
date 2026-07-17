/* Tiny test framework for jsc (JavaScriptCore CLI) and browsers. */
(function (global) {
  "use strict";

  var out = typeof print !== "undefined" ? print : console.log.bind(console);

  var T = { pass: 0, fail: 0, failures: [], suite: "" };

  global.suite = function (name) {
    T.suite = name;
    out("\n== " + name + " ==");
  };

  global.test = function (name, fn) {
    try {
      fn();
      T.pass += 1;
      out("  ok " + name);
    } catch (e) {
      T.fail += 1;
      T.failures.push(T.suite + " > " + name + ": " + (e && e.message ? e.message : String(e)));
      out("  FAIL " + name + " — " + (e && e.message ? e.message : String(e)));
    }
  };

  global.assert = function (cond, msg) {
    if (!cond) throw new Error(msg || "assertion failed");
  };

  global.assertEq = function (actual, expected, msg) {
    if (actual !== expected) {
      throw new Error((msg ? msg + ": " : "") + "expected " + JSON.stringify(expected) + ", got " + JSON.stringify(actual));
    }
  };

  global.assertDeepEq = function (actual, expected, msg) {
    var a = JSON.stringify(actual);
    var b = JSON.stringify(expected);
    if (a !== b) throw new Error((msg ? msg + ": " : "") + "expected " + b + ", got " + a);
  };

  global.assertThrows = function (fn, msg) {
    var threw = false;
    try {
      fn();
    } catch (e) {
      threw = true;
    }
    if (!threw) throw new Error(msg || "expected function to throw");
  };

  global.testSummary = function () {
    out("\n----------------------------------------");
    out(T.pass + " passed, " + T.fail + " failed");
    if (T.fail) {
      out("\nFailures:");
      for (var i = 0; i < T.failures.length; i++) out("  • " + T.failures[i]);
      out("TESTS FAILED");
      throw new Error("TESTS FAILED: " + T.fail + " failure(s)");
    }
    out("ALL TESTS PASSED");
  };
})(typeof window !== "undefined" ? window : globalThis);
