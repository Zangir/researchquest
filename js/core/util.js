/* ResearchQuest — shared utilities (browser + jsc test compatible) */
(function (global) {
  "use strict";

  var Util = {};

  /** Milliseconds in one day. */
  Util.DAY_MS = 24 * 60 * 60 * 1000;

  /** Generate a short unique id. */
  Util.uid = function (prefix) {
    Util._uidCounter = (Util._uidCounter || 0) + 1;
    var rand = Math.floor(Math.random() * 1679616).toString(36);
    return (prefix || "id") + "_" + Date.now().toString(36) + rand + Util._uidCounter;
  };

  /** Local-time day key like "2026-07-17" for a timestamp (ms). */
  Util.dayKey = function (ts) {
    var d = new Date(ts);
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" + m : m) + "-" + (day < 10 ? "0" + day : day);
  };

  /** Whole local calendar days between two timestamps (b - a). */
  Util.daysBetween = function (aTs, bTs) {
    var a = new Date(aTs);
    var b = new Date(bTs);
    var aMid = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime();
    var bMid = new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime();
    return Math.round((bMid - aMid) / Util.DAY_MS);
  };

  Util.clamp = function (v, min, max) {
    return Math.max(min, Math.min(max, v));
  };

  /** Deterministic shuffle when rng provided; Math.random otherwise. Returns new array. */
  Util.shuffle = function (arr, rng) {
    var random = rng || Math.random;
    var out = arr.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(random() * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  };

  /** Mulberry32 seeded RNG — deterministic sequences for tests/review generation. */
  Util.seededRng = function (seed) {
    var t = seed >>> 0;
    return function () {
      t += 0x6d2b79f5;
      var r = t;
      r = Math.imul(r ^ (r >>> 15), r | 1);
      r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  };

  /** Pick n random distinct items (excluding predicate matches). */
  Util.sample = function (arr, n, rng) {
    return Util.shuffle(arr, rng).slice(0, n);
  };

  /** Unicode-safe base64 (GitHub Contents API payloads; jsc has no btoa). */
  Util.b64encode = function (str) {
    var bytes = [];
    for (var i = 0; i < str.length; i++) {
      var code = str.codePointAt(i);
      if (code > 0xffff) i++; // surrogate pair consumed
      if (code < 0x80) bytes.push(code);
      else if (code < 0x800) {
        bytes.push(0xc0 | (code >> 6), 0x80 | (code & 63));
      } else if (code < 0x10000) {
        bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 63), 0x80 | (code & 63));
      } else {
        bytes.push(0xf0 | (code >> 18), 0x80 | ((code >> 12) & 63), 0x80 | ((code >> 6) & 63), 0x80 | (code & 63));
      }
    }
    var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    var out = "";
    for (var b = 0; b < bytes.length; b += 3) {
      var b1 = bytes[b];
      var b2 = bytes[b + 1];
      var b3 = bytes[b + 2];
      out += alphabet[b1 >> 2];
      out += alphabet[((b1 & 3) << 4) | (b2 === undefined ? 0 : b2 >> 4)];
      out += b2 === undefined ? "=" : alphabet[((b2 & 15) << 2) | (b3 === undefined ? 0 : b3 >> 6)];
      out += b3 === undefined ? "=" : alphabet[b3 & 63];
    }
    return out;
  };

  Util.escapeHtml = function (s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  Util.pct = function (num, den) {
    if (!den) return 0;
    return Math.round((num / den) * 100);
  };

  Util.deepClone = function (obj) {
    return JSON.parse(JSON.stringify(obj));
  };

  /** "3d ago" style relative label. */
  Util.timeAgo = function (ts, now) {
    var diff = (now || Date.now()) - ts;
    if (diff < 60000) return "just now";
    if (diff < 3600000) return Math.floor(diff / 60000) + "m ago";
    if (diff < Util.DAY_MS) return Math.floor(diff / 3600000) + "h ago";
    var d = Math.floor(diff / Util.DAY_MS);
    return d + "d ago";
  };

  global.RQ = global.RQ || {};
  global.RQ.Util = Util;
})(typeof window !== "undefined" ? window : globalThis);
