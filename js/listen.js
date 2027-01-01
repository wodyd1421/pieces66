// 듣기: 미리 만들어 둔 낭독 파일을 튼다. 파일이 아직 없는 장은 전화기 목소리로 읽는다.
// 데이터와 폰 용량을 아끼려고, 누른 장만 1분쯤 되는 토막으로 나누어 듣는 만큼만 받고, 듣기를 마치면 버린다. 어디에도 저장하지 않는다.
'use strict';

var RATES = [[.85, '느리게'], [1, '보통'], [1.2, '빠르게'], [1.4, '더 빠르게']];
var Have = null, haveP = null;       // audio/index.json: {voice, ch: {책: '1101…'}}
// say 읽는 절, t 절마다 시작하는 때, len 길이, p 토막 [[바이트 자리, 시작하는 때]], cur 지금 토막, url 받은 토막, wait 기다리는 중, done 다 읽었는가, next 이어서 들을 장
var L = { on: false, playing: false, b: 0, c: 0, say: 1, n: 0, t: null, phone: false, wait: false, url: {} };
var au = new Audio(), turn = 0, swap = 0, timer = 0;
au.preload = 'auto';

function have() {
  if (Have) return Promise.resolve(Have);
  return haveP || (haveP = fetch('audio/index.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { haveP = null; return Have = j; }, function () { haveP = null; return { ch: {}, off: true }; }));
}
function hasVoice(j, b, c) { return ((j.ch || {})[b] || '').charAt(c - 1) === '1'; }
function pad(n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; }
// 와이파이면 true, 아니면 false, 브라우저가 알려 주지 않으면 null
function wifi() { var c = navigator.connection; return c && c.type ? (c.type === 'wifi' || c.type === 'ethernet') && !c.saveData : null; }
function mb(n) { return (Math.max(.1, n / 1048576)).toFixed(1) + 'MB'; }
function koVoice() { return window.speechSynthesis ? speechSynthesis.getVoices().filter(function (v) { return /^ko/i.test(v.lang); })[0] : null; }

// 전화기 목소리 목록은 앱이 열린 뒤 조금 늦게 온다
function voices() {
  if (koVoice() || !window.speechSynthesis) return Promise.resolve(koVoice());
  return new Promise(function (ok) { var n = 0, t = setInterval(function () { if (koVoice() || ++n > 10) { clearInterval(t); ok(koVoice()); } }, 150); });
}
if (window.speechSynthesis) speechSynthesis.getVoices();

function hush() {
  turn++; swap++; clearTimeout(timer); L.playing = false; L.wait = false;
  if (!au.paused) au.pause();
  if (window.speechSynthesis) speechSynthesis.cancel();
}
// 받은 소리를 버린다
function drop() {
  Object.keys(L.url).forEach(function (i) { Promise.resolve(L.url[i]).then(function (u) { URL.revokeObjectURL(u); }, function () { }); });
  L.url = {}; L.t = null; L.src = '';
  if (au.getAttribute('src')) { au.removeAttribute('src'); au.load(); }
}
// b책 c장을 v절부터 튼다. v가 1이면 제목부터 읽는다.
function listen(b, c, v) {
  hush(); drop();
  var my = turn;
  L.on = true; L.b = b; L.c = c; L.say = v; L.n = nvs(b, c); L.playing = true; L.wait = true; L.phone = false; L.done = false; L.next = null; L.ready = false;
  L.list = chapter(b, c);
  heard();
  have().then(function (j) {
    if (my !== turn) return;
    if (!hasVoice(j, b, c)) { Have = null; return voices().then(function (ko) {
      if (my !== turn) return;
      L.phone = true; L.wait = false;
      var why = j.off ? '인터넷에 이어지지 않아' : '이 장의 낭독은 아직 준비되지 않아';
      if (ko) { toast(why + ' 전화기 목소리로 읽습니다'); phone(); } else { L.playing = false; toast(j.off ? '소리를 불러오지 못했습니다. 인터넷을 확인해 주세요.' : '이 장의 낭독은 아직 준비되지 않았습니다'); }
      heard();
    }); }
    L.base = 'audio/' + pad(b, 2) + '/' + pad(c, 3);
    return fetch(L.base + '.json', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (m) {
      if (my !== turn) return;
      L.t = m.t; L.len = m.len; L.size = m.size; L.p = m.p;
      if (wifi() === false) toast('와이파이가 아니어서 데이터를 씁니다. 이 장을 다 들으면 ' + mb(m.size) + '입니다.');
      start(v > 1 ? m.t[v] || 0 : 0);
    });
  }).catch(function () { if (my === turn) failed(); });
}
function failed(e) {
  L.playing = false; L.wait = false; heard();
  toast(e && e.name === 'NotAllowedError' ? '가운데 듣기 단추를 눌러 주세요' : '소리를 불러오지 못했습니다. 인터넷을 확인해 주세요.');
}
// i번째 토막을 받는다. 브라우저의 임시 저장소에도 남기지 않는다.
function piece(i) {
  if (L.url[i]) return L.url[i];
  var a = L.p[i][0], z = L.p[i + 1] ? L.p[i + 1][0] : L.size, box = L.url;
  return box[i] = fetch(L.base + '.ogg', { cache: 'no-store', headers: { Range: 'bytes=' + a + '-' + (z - 1) } }).then(function (r) {
    if (!r.ok) throw 0;
    return r.arrayBuffer().then(function (d) { return URL.createObjectURL(new Blob([r.status === 206 ? d : d.slice(a, z)], { type: 'audio/ogg' })); });
  }).catch(function (e) { delete box[i]; throw e; });
}
function pieceAt(t) { var i = L.p.length - 1; while (i > 0 && L.p[i][1] > t + .01) i--; return i; }
function clock() { return L.t && L.cur >= 0 ? L.p[L.cur][1] + au.currentTime : 0; }
// 장의 t초부터 튼다
function start(t) {
  var i = pieceAt(t), my = ++swap;
  L.at = t; L.done = false;
  // 지금 트는 토막 안에서 옮기는 것이면 바로 옮긴다
  if (L.ready && L.cur === i && L.src && !au.error) {
    L.wait = false; au.currentTime = Math.max(0, t - L.p[i][1]);
    if (L.playing && au.paused) au.play().catch(function (e) { if (my === swap) failed(e); });
    return;
  }
  L.wait = true;
  piece(i).then(function (u) {
    if (my !== swap) return;
    L.cur = i; au.src = L.src = u;
    au.playbackRate = au.defaultPlaybackRate = RATES[S.rate][0];
    au.currentTime = Math.max(0, t - L.p[i][1]);
    if (!L.playing) { L.wait = false; L.ready = true; heard(); return; }
    return au.play().then(function () { if (my === swap) { L.wait = false; L.ready = true; media(); heard(); } });
  }).catch(function (e) { if (my === swap) { L.ready = false; failed(e); } });
}
function atVerse() {
  var t = clock() + .12, v = 1;
  L.list.forEach(function (x) { if (L.t[x.v] <= t) v = x.v; });
  return v;
}
au.addEventListener('timeupdate', function () {
  if (!L.on || !L.t || L.wait || au.seeking || L.phone) return;
  var v = atVerse(); L.at = clock();
  if (v !== L.say) { L.say = v; heard(); }
  // 지금 토막이 끝나 갈 때에야 다음 토막을 받는다
  if (L.playing && L.p[L.cur + 1] && au.duration - au.currentTime < 20) piece(L.cur + 1).catch(function () { });
});
au.addEventListener('ended', function () {
  if (!L.on || L.phone || !L.t) return;
  if (L.p[L.cur + 1]) start(L.p[L.cur + 1][1]); else finished();
});
// 전화 등으로 밖에서 멈추거나 다시 틀었을 때도 단추 모양을 맞춘다
au.addEventListener('pause', function () { if (L.on && !L.phone && L.playing && !L.wait && !au.ended) { L.playing = false; heard(); } });
au.addEventListener('play', function () { if (L.on && !L.phone && !L.playing) { L.playing = true; heard(); } });
au.addEventListener('error', function () { if (L.on && !L.phone && L.t && au.getAttribute('src')) { L.ready = false; failed(); } });

function phone() {
  var my = ++turn;
  clearTimeout(timer); speechSynthesis.cancel();
  if (!L.playing) return;
  var x = L.list.filter(function (y) { return y.v <= L.say && L.say <= y.to; })[0], u = new SpeechSynthesisUtterance(x.t);
  u.lang = 'ko-KR'; u.voice = koVoice(); u.rate = RATES[S.rate][0] * .95;
  u.onend = function () { if (my !== turn) return; var i = L.list.indexOf(x) + 1; if (i >= L.list.length) { finished(); return; } L.say = L.list[i].v; heard(); phone(); };
  u.onerror = function (e) { if (my !== turn || e.error === 'interrupted' || e.error === 'canceled') return; L.playing = false; heard(); toast('가운데 듣기 단추를 눌러 주세요'); };
  speechSynthesis.speak(u);
}
// 한 장을 다 읽으면 멈춘다. 설정에서 '다음 장도 읽기'를 골랐고 모바일 데이터가 아닐 때만 스스로 이어 간다.
function finished() {
  L.playing = false; L.done = true; finishChapter(L.b, L.c);
  // 오늘 읽을 곳을 듣는 중이면 오늘 읽을 다음 장을 가리킨다
  L.next = V.plan ? today().filter(function (x) { return !isRead(x[0], x[1]); })[0] : step(L.b, L.c, 1);
  heard();
  if (S.auto && L.next && (L.phone || wifi() !== false)) timer = setTimeout(nextChapter, 900);
}
function nextChapter() { if (L.on && L.next) { var n = L.next; L.next = null; L.say = 1; chainTo(n[0], n[1]); } }
function playPause() {
  if (L.wait) return;
  clearTimeout(timer);
  if (L.playing) { L.playing = false; if (L.phone) { turn++; speechSynthesis.cancel(); } else au.pause(); heard(); return; }
  if (L.done && L.next) { nextChapter(); return; }
  if (L.done || (!L.t && !L.phone)) { listen(L.b, L.c, L.done ? 1 : L.say); return; }
  L.playing = true;
  if (L.phone) { if (koVoice()) phone(); else listen(L.b, L.c, L.say); heard(); return; }
  if (!L.ready) { start(L.at); heard(); return; }
  heard(); au.play().catch(function () { L.playing = false; heard(); });
}
function seekVerse(v, play) {
  L.say = v; L.done = false; clearTimeout(timer);
  if (L.phone) { heard(); if (play) L.playing = true; if (L.playing) phone(); return; }
  if (!L.t) { heard(); return; }
  if (play) L.playing = true;
  start(L.t[v]); heard();
}
function seekBy(d) {
  var i = 0; L.list.forEach(function (x, k) { if (x.v <= L.say) i = k; });
  var x = L.list[i + d]; if (x) seekVerse(x.v);
}
function setRate(i) { S.rate = i; save(); au.playbackRate = au.defaultPlaybackRate = RATES[i][0]; if (L.on && L.phone && L.playing) phone(); }
function stopListen() { hush(); L.on = false; L.cur = -1; drop(); if (navigator.mediaSession) navigator.mediaSession.metadata = null; }

// 화면을 꺼도 알림창과 이어폰 단추로 멈추고 틀 수 있게 한다
function media() {
  if (!navigator.mediaSession || !window.MediaMetadata) return;
  navigator.mediaSession.metadata = new MediaMetadata({ title: ref(L.b, L.c), artist: '개역한글', album: '예순여섯 조각', artwork: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }] });
  [['play', function () { if (!L.playing) playPause(); }], ['pause', function () { if (L.playing) playPause(); }], ['previoustrack', function () { seekBy(-1); }], ['nexttrack', function () { seekBy(1); }]].forEach(function (x) { try { navigator.mediaSession.setActionHandler(x[0], x[1]); } catch (e) { } });
}
