// 인터넷이 없어도 열리게 하고, 받은 것을 다시 받지 않게 한다. 화면과 글꼴은 미리, 본문은 한 번 연 책만 담는다.
// 낭독 소리는 폰 용량을 차지하므로 담지 않는다.
'use strict';
// 파일마다 내용에서 뽑은 표가 붙는다(webtools/stamp.py). 앱을 고쳐 올려도 표가 바뀐 파일만 새로 받는다.
var FILES = {'./':'dfcaa826','app.css':'2b33abe0','fonts/fonts.css':'1f042200','fonts/hahmlet.woff2':'ebd95385','js/books.js':'a716c896','js/core.js':'4f1a0fe3','js/cloth.js':'c2c737eb','js/frame.js':'11cea88d','js/listen.js':'c1624d8e','js/pages.js':'46e984d5','js/app.js':'14fd673e','manifest.webmanifest':'12d2efef','icons/icon.svg':'778feaf4','icons/icon-192.png':'e761b149'}, LAZY = {'fonts/hahmlet-more.woff2':'3f56d91f'};
var SHELL = 'pieces66-files', BOOKS = 'pieces66-krv-29214787';
var ROOT = new URL('./', location.href).href;
function name(f) { return ROOT + (f === './' ? '' : f) + '?v=' + (FILES[f] || LAZY[f]); }

self.addEventListener('install', function (e) {
  e.waitUntil(Promise.all([caches.open(SHELL), caches.open(BOOKS)]).then(function (c) {
    return Promise.all(Object.keys(FILES).map(function (f) {
      return c[0].match(name(f)).then(function (r) {
        // 방금 연 화면이 받은 것과 같으면 내용은 다시 오지 않는다
        return r || fetch(ROOT + (f === './' ? '' : f), { cache: 'no-cache' }).then(function (n) { if (!n.ok) throw new Error(f); return c[0].put(name(f), n); });
      });
    }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  var keep = {}; Object.keys(FILES).concat(Object.keys(LAZY)).forEach(function (f) { keep[name(f)] = 1; });
  e.waitUntil(caches.keys().then(function (ks) {
    // 같은 주소(github.io)의 다른 앱이 담아 둔 것은 건드리지 않는다
    return Promise.all(ks.map(function (k) { if (/^(pieces66-|shell-|krv-)/.test(k) && k !== SHELL && k !== BOOKS) return caches.delete(k); }));
  }).then(function () { return caches.open(SHELL); }).then(function (c) {
    return c.keys().then(function (rs) { return Promise.all(rs.map(function (r) { if (!keep[r.url]) return c.delete(r); })); });
  }).then(function () { return self.clients.claim(); }));
});
function kept(cache, key, url) {
  return caches.open(cache).then(function (c) {
    return c.match(key).then(function (r) {
      return r || fetch(url, { cache: 'no-store' }).then(function (n) { if (n.ok) c.put(key, n.clone()); return n; });
    });
  });
}
self.addEventListener('fetch', function (e) {
  var q = e.request, u = q.url.split('#')[0].split('?')[0], f = u.slice(ROOT.length) || './';
  if (q.method !== 'GET' || u.indexOf(ROOT) !== 0) return;
  if (f === 'index.html') f = './';
  if (f.indexOf('data/') === 0) e.respondWith(kept(BOOKS, u, u));
  else if (FILES[f] || LAZY[f]) e.respondWith(kept(SHELL, name(f), u));
});
