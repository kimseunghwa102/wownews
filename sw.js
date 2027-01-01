// WOW News service worker: network first, cached copy when offline.
var CACHE = 'wownews-v9';
var SHELL = ['./', './index.html', './tv/', './powermap/', './manifest.webmanifest', './icons/icon-192.png'];
function keyOf(req) { var u = new URL(req.url); return u.origin + u.pathname; }
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(fetch(req).then(function (res) {
    if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(keyOf(req), copy); }); }
    return res;
  }).catch(function () {
    return caches.match(keyOf(req)).then(function (hit) { return hit || caches.match('./index.html'); });
  }));
});
