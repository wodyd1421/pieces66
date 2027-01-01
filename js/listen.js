// 듣기: 미리 만들어 둔 낭독 파일을 튼다. 파일이 아직 없는 장은 전화기 목소리로 읽는다.
'use strict';

var RATES = [[.85, '느리게'], [1, '보통'], [1.2, '빠르게'], [1.4, '더 빠르게']];
var Have = null, haveP = null;       // audio/index.json: {voice, ch: {책: '1101…'}}
var L = { on: false, playing: false, b: 0, c: 0, say: 1, n: 0, t: null, phone: false, wait: false };
var au = new Audio(), turn = 0, timer = 0;
au.preload = 'auto';

function have() {
  if (Have) return Promise.resolve(Have);
  return haveP || (haveP = fetch('audio/index.json').then(function (r) { return r.ok ? r.json() : { ch: {} }; }).catch(function () { haveP = null; return { ch: {} }; }).then(function (j) { if (haveP) Have = j; return j; }));
}
function hasVoice(j, b, c) { return ((j.ch || {})[b] || '').charAt(c - 1) === '1'; }
function pad(n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; }
function koVoice() { return window.speechSynthesis ? speechSynthesis.getVoices().filter(function (v) { return /^ko/i.test(v.lang); })[0] : null; }

function hush() {
  turn++; clearTimeout(timer); L.playing = false; L.wait = false;
  if (!au.paused) au.pause();
  if (window.speechSynthesis) speechSynthesis.cancel();
}
// b책 c장을 v절부터 튼다. v가 1이면 제목부터 읽는다.
function listen(b, c, v) {
  hush();
  var my = turn;
  L.on = true; L.b = b; L.c = c; L.say = v; L.n = nvs(b, c); L.t = null; L.playing = true; L.wait = true; L.phone = false;
  L.list = chapter(b, c);
  heard();
  have().then(function (j) {
    if (my !== turn) return;
    if (!hasVoice(j, b, c)) { L.phone = true; L.wait = false; if (koVoice()) { toast('이 장의 낭독은 아직 준비되지 않아 전화기 목소리로 읽습니다'); phone(); } else { L.playing = false; toast('이 장의 낭독은 아직 준비되지 않았습니다'); } heard(); return; }
    var base = 'audio/' + pad(b, 2) + '/' + pad(c, 3);
    return fetch(base + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (m) {
      if (my !== turn) return;
      L.t = m.t; L.len = m.len;
      au.src = base + '.' + (j.ext || 'ogg');
      au.playbackRate = au.defaultPlaybackRate = RATES[S.rate][0];
      if (v > 1) au.currentTime = m.t[v] || 0;
      return au.play();
    }).then(function () { if (my === turn) { L.wait = false; media(); heard(); } });
  }).catch(function (e) {
    if (my !== turn) return;
    L.playing = false; L.wait = false; heard();
    toast(e && e.name === 'NotAllowedError' ? '가운데 듣기 단추를 눌러 주세요' : '소리를 불러오지 못했습니다. 와이파이를 확인해 주세요.');
  });
}
function atVerse() {
  var t = au.currentTime + .12, v = 1;
  L.list.forEach(function (x) { if (L.t[x.v] <= t) v = x.v; });
  return v;
}
au.addEventListener('timeupdate', function () {
  if (!L.on || !L.t || au.seeking || L.phone) return;
  var v = atVerse();
  if (v !== L.say) { L.say = v; heard(); }
});
au.addEventListener('ended', function () { if (L.on && !L.phone) finished(); });
// 전화 등으로 밖에서 멈추거나 다시 틀었을 때도 단추 모양을 맞춘다
au.addEventListener('pause', function () { if (L.on && !L.phone && L.playing && !L.wait && !au.ended) { L.playing = false; heard(); } });
au.addEventListener('play', function () { if (L.on && !L.phone && !L.playing) { L.playing = true; heard(); } });
au.addEventListener('error', function () { if (L.on && !L.phone && L.t) { L.playing = false; L.wait = false; heard(); toast('소리를 불러오지 못했습니다. 와이파이를 확인해 주세요.'); } });

function phone() {
  clearTimeout(timer); speechSynthesis.cancel();
  if (!L.playing) return;
  var my = ++turn, x = L.list.filter(function (y) { return y.v <= L.say && L.say <= y.to; })[0], u = new SpeechSynthesisUtterance(x.t);
  u.lang = 'ko-KR'; u.voice = koVoice(); u.rate = RATES[S.rate][0] * .95;
  u.onend = function () { if (my !== turn) return; var i = L.list.indexOf(x) + 1; if (i >= L.list.length) { finished(); return; } L.say = L.list[i].v; heard(); phone(); };
  speechSynthesis.speak(u);
}
function finished() {
  L.playing = false; finishChapter(L.b, L.c);
  var s = S.chain ? step(L.b, L.c, 1) : null;
  if (!s) { heard(); return; }
  L.say = 1; heard();
  timer = setTimeout(function () { if (L.on) chainTo(s[0], s[1]); }, 900);
}
function playPause() {
  if (L.wait) return;
  clearTimeout(timer);
  if (L.playing) { L.playing = false; if (L.phone) { turn++; speechSynthesis.cancel(); } else au.pause(); heard(); return; }
  if (L.phone && koVoice()) { L.playing = true; heard(); phone(); return; }
  if (!L.t || au.ended) { listen(L.b, L.c, au.ended ? 1 : L.say); return; }
  L.playing = true; heard(); au.play().catch(function () { L.playing = false; heard(); });
}
function seekVerse(v, play) {
  L.say = v; heard();
  if (L.phone) { if (play) L.playing = true; if (L.playing) phone(); return; }
  if (!L.t) return;
  au.currentTime = L.t[v];
  if (play && au.paused) { L.playing = true; au.play().catch(function () { L.playing = false; heard(); }); }
}
function seekBy(d) {
  var i = 0; L.list.forEach(function (x, k) { if (x.v <= L.say) i = k; });
  var x = L.list[i + d]; if (x) seekVerse(x.v);
}
function setRate(i) { S.rate = i; save(); au.playbackRate = au.defaultPlaybackRate = RATES[i][0]; if (L.on && L.phone && L.playing) phone(); }
function stopListen() { hush(); L.on = false; L.t = null; if (navigator.mediaSession) navigator.mediaSession.metadata = null; }

// 화면을 꺼도 알림창과 이어폰 단추로 멈추고 틀 수 있게 한다
function media() {
  if (!navigator.mediaSession || !window.MediaMetadata) return;
  navigator.mediaSession.metadata = new MediaMetadata({ title: ref(L.b, L.c), artist: '개역한글', album: '예순여섯 조각', artwork: [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }] });
  [['play', function () { if (!L.playing) playPause(); }], ['pause', function () { if (L.playing) playPause(); }], ['previoustrack', function () { seekBy(-1); }], ['nexttrack', function () { seekBy(1); }]].forEach(function (x) { try { navigator.mediaSession.setActionHandler(x[0], x[1]); } catch (e) { } });
}
