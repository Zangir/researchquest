/* ResearchQuest — service worker: full offline support for the PWA.
 *
 * Strategy: precache the entire app shell on install (everything is static);
 * cache-first at runtime with background refresh. Bump VERSION on every
 * deploy — the browser refetches sw.js on each visit, a changed VERSION
 * installs the new cache and activate cleans up the old one.
 */
var VERSION = "rq-v0.4.0";

var ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/styles.css",
  "./js/core/util.js",
  "./js/core/srs.js",
  "./js/core/engine.js",
  "./js/core/store.js",
  "./js/core/teacher.js",
  "./js/core/validate.js",
  "./js/core/demo.js",
  "./js/data/concepts.js",
  "./js/data/lessons.js",
  "./js/data/chapter.js",
  "./js/data/writing.js",
  "./js/data/startup.js",
  "./js/data/quests.js",
  "./js/data/courses.js",
  "./js/ui/player.js",
  "./js/ui/views-auth.js",
  "./js/ui/views-student.js",
  "./js/ui/views-quest.js",
  "./js/ui/views-teacher.js",
  "./js/ui/views-admin.js",
  "./js/app.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches
      .open(VERSION)
      .then(function (cache) {
        return cache.addAll(ASSETS);
      })
      .then(function () {
        return self.skipWaiting();
      })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches
      .keys()
      .then(function (keys) {
        return Promise.all(
          keys
            .filter(function (k) {
              return k !== VERSION;
            })
            .map(function (k) {
              return caches.delete(k);
            })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  var url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  // The published content pack must always come from the network when
  // online (admins push course updates there) — never serve it stale.
  if (url.pathname.indexOf("/content/") !== -1) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      // Serve cached instantly; refresh the cache in the background.
      var refresh = fetch(req)
        .then(function (res) {
          if (res && res.status === 200) {
            var copy = res.clone();
            caches.open(VERSION).then(function (cache) {
              cache.put(req, copy);
            });
          }
          return res;
        })
        .catch(function () {
          return cached;
        });
      return cached || refresh;
    })
  );
});
