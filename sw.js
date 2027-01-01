// 인터넷이 없어도 열리게 한다. 화면과 글꼴은 미리, 본문은 한 번 연 책만 담아 둔다. 낭독 소리는 용량이 커서 담지 않는다.
'use strict';
var VER = 'shell-e95d49ea', BOOKS = 'krv-f963de69';
var SHELL = ['./', 'app.css', 'fonts/fonts.css', 'fonts/hahmlet.woff2', 'js/books.js', 'js/core.js', 'js/cloth.js', 'js/frame.js', 'js/listen.js', 'js/pages.js', 'js/app.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VER).then(function (c) { return c.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { if (k !== VER && k !== BOOKS) return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
function fromCache(name, req, key) {
  return caches.open(name).then(function (c) {
    return c.match(key || req).then(function (r) {
      return r || fetch(req).then(function (n) { if (n.ok) c.put(key || req, n.clone()); return n; });
    });
  });
}
self.addEventListener('fetch', function (e) {
  var q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf('/audio/') >= 0) return;
  if (u.pathname.indexOf('/data/') >= 0) { e.respondWith(fromCache(BOOKS, q)); return; }
  if (q.mode === 'navigate') {
    var root = new URL('./', location.href).href;
    if (u.href.split('#')[0].split('?')[0].replace(/index\.html$/, '') === root) { e.respondWith(fromCache(VER, q, root)); return; }
    return;
  }
  e.respondWith(fromCache(VER, q));
});
