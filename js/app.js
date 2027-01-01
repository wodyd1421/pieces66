// 화면 오가기와 단추
'use strict';

var V = { m: '', b: 1, c: 1, v: 0, plan: false, in0: 0, kept: false };
var seenFind = 0;

// 주소: #home  #read/19.23.4  #read/19.23/today  #listen/19.23.4  #verse/19.23.4  #find  #find/19  #search  #kept  #settings  #about
function route() {
  var a = location.hash.replace('#', '').split('/'), m = a[0] || 'home', q = (a[1] || '').split('.').map(Number), was = V.m, y = window.pageYOffset, wb = V.b, wc = V.c;
  if (['home', 'read', 'listen', 'verse', 'find', 'search', 'kept', 'settings', 'about'].indexOf(m) < 0) m = 'home';
  if ((m === 'read' || m === 'listen' || m === 'verse') && !inBible(q[0], q[1])) { location.replace('#home'); return; }
  leave(); closeNote(); hideToast();
  if (m !== 'listen' && L.on) stopListen();
  if (m !== 'search') searchId++;
  var rd = m === 'read' || m === 'listen' || m === 'verse';
  V.m = m;
  $('home').hidden = m !== 'home'; $('read').hidden = !rd; $('find').hidden = m !== 'find'; $('page').hidden = !(m === 'search' || m === 'kept' || m === 'settings' || m === 'about');
  document.title = rd ? ref(q[0], q[1]) + ' - 예순여섯 조각' : '예순여섯 조각';
  if (m === 'home') { home(); window.scrollTo(0, 0); }
  else if (m === 'find') {
    if (was === 'find' && q[0]) seenFind = y;
    find(q[0] >= 1 && q[0] <= 66 ? q[0] : 0);
    if (q[0]) { window.scrollTo(0, 0); show($('cur')); }
    else { window.scrollTo(0, was === 'find' ? seenFind : 0); if (was !== 'find') show(document.querySelector('[data-b="' + place().b + '"]')); }
  }
  else if (rd) {
    var same = (was === 'read' || was === 'verse' || was === 'listen') && q[0] === wb && q[1] === wc;
    V.b = q[0]; V.c = q[1]; V.v = m === 'verse' ? q[2] || 1 : 0;
    if (!same) { V.plan = a[2] === 'today' && !!inToday(V.b, V.c); V.in0 = Date.now(); V.kept = false; V.at = q[2] || 1; }
    q[2] = Math.min(Math.max(q[2] || 0, 0), nvs(V.b, V.c));
    if (TEXT[V.b]) enter(same, y, q[2]);
    else {
      dk($('read'), V.b); $('text').className = 'text'; $('text').innerHTML = '<p class="wait">본문을 불러오고 있습니다</p>'; botbar(); window.scrollTo(0, 0);
      var key = location.hash;
      book(V.b).then(function () { if (location.hash === key) enter(false, 0, q[2]); }, function () {
        if (location.hash === key) { $('text').innerHTML = '<div class="none"><h2>본문을 불러오지 못했습니다</h2><p>와이파이가 켜져 있는지 봐 주세요. 한 번 읽은 책은 인터넷 없이도 열립니다.</p><button class="btn b1" data-act="again">다시 불러오기</button></div>'; botbar(); }
      });
    }
  }
  else if (m === 'search') pSearch();
  else if (m === 'kept') pKept();
  else if (m === 'settings') pSettings();
  else pAbout();
  see.w = 0; look();
}
function enter(same, y, v) {
  if (V.m === 'verse') V.v = verse(V.b, V.c, V.v = Math.min(V.v, nvs(V.b, V.c))).v;     // 앞 절에 합쳐진 절이면 그 절로
  reading();
  if (V.m === 'listen') {
    if (!v && V.plan) v = (inToday(V.b, V.c) || [0, 0, 1])[2];
    v = verse(V.b, V.c, v || 1) ? verse(V.b, V.c, v || 1).v : 1;
    if (same) window.scrollTo(0, y);
    listen(V.b, V.c, v);
  } else if (V.m === 'verse') {
    if (same) { window.scrollTo(0, y); var r = document.querySelector('.sel'); if (r) { r = r.getBoundingClientRect(); if (r.bottom > G.H - G.bot || r.top < G.top + 6) toVerse(V.v, true); } }
    else toVerse(V.v);
  } else if (same) window.scrollTo(0, y);
  else if (v > 1) toVerse(v);
  else window.scrollTo(0, 0);
  awake(); seen(); see.w = 0; look();
}
function go(h, rep) { if (rep) location.replace(h); else location.hash = h; }
function show(e) { if (!e) return; var r = e.getBoundingClientRect(); if (r.bottom > G.H - G.bot - 10 || r.top < G.top) window.scrollTo(0, r.top + window.pageYOffset - G.H * .4); }
function toast(t) { var e = $('toast'); e.textContent = t; e.style.bottom = ((V.m === 'home' ? 0 : G.bot) + 14) + 'px'; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(hideToast, 3600); }
function hideToast() { $('toast').hidden = true; }

/* ===== 읽은 자리 ===== */
// 지금 화면 맨 위에 보이는 절
function firstSeen() { var l = document.querySelectorAll('#text .v'); for (var i = 0; i < l.length; i++) if (l[i].getBoundingClientRect().bottom > G.top + 26) return +l[i].getAttribute('data-val'); return 1; }
// 잠깐 들른 곳은 기억하지 않는다. 8초 넘게 머물거나 몇 절을 내려간 뒤부터 읽던 곳이 된다.
function keep() {
  if (V.m !== 'read' && V.m !== 'listen') return;
  var v = V.m === 'listen' ? L.say : firstSeen(), long = Date.now() - V.in0 > 8000, t;
  if (!V.kept && !long && v < V.at + 3) return;
  V.kept = true;
  if (V.plan && (t = inToday(V.b, V.c))) { if (t[2] !== v) { t[2] = v; save(); } return; }
  var p = S.pos;
  if (!p || p.b !== V.b || p.c !== V.c || p.v !== v) { S.pos = { b: V.b, c: V.c, v: v, done: !!(p && p.b === V.b && p.c === V.c && p.done) }; save(); }
}
// 이 장을 끝까지 읽었다
function finishChapter(b, c) {
  if (!isRead(b, c)) setRead(b, c, true);
  if (!V.plan) { S.pos = { b: b, c: c, v: 1, done: true }; V.kept = true; }
  save(); endBox();
}
// 읽던 곳. 다 읽은 장이면 다음 장을 가리킨다.
function place() {
  var p = S.pos, s;
  if (!p) return { b: 1, c: 1, v: 1, fresh: true };
  if (p.done && (s = step(p.b, p.c, 1))) return { b: s[0], c: s[1], v: 1, next: true };
  return p;
}
var endT = 0, scT = 0;
function atEnd() { var e = $('near'); return V.m === 'read' && e && e.getBoundingClientRect().top < G.H - G.bot - 10; }
// 장 끝이 보이고 읽을 만큼 머물렀으면 읽은 것으로 친다. 휙 내려 본 것은 세지 않는다.
function seen() {
  clearTimeout(endT); keep();
  if (V.m !== 'read' || !atEnd() || V.ended) return;
  var need = Math.min(25, 4 + nvs(V.b, V.c)) * 1000, left = need - (Date.now() - V.in0);
  if (left > 0) { endT = setTimeout(seen, left + 50); return; }
  V.ended = true; finishChapter(V.b, V.c);
}
function leave() { clearTimeout(endT); if (V.m === 'read' || V.m === 'listen') keep(); V.ended = false; }
window.addEventListener('scroll', function () { if (scT) return; scT = setTimeout(function () { scT = 0; if (V.m === 'read') { seen(); awake(); } }, 250); }, { passive: true });
setInterval(function () { if (!document.hidden) keep(); }, 5000);

/* ===== 읽는 동안 화면이 꺼지지 않게 (10분 동안 손대지 않으면 놓아준다) ===== */
var lock = null, lockT = 0;
function awake() {
  clearTimeout(lockT); lockT = setTimeout(asleep, 600000);
  if (lock || !navigator.wakeLock || document.hidden) return;
  lock = true;
  navigator.wakeLock.request('screen').then(function (l) { lock = l; l.addEventListener('release', function () { lock = null; }); }, function () { lock = null; });
}
function asleep() { if (lock && lock.release) lock.release(); lock = null; }

/* ===== 듣기 화면 맞추기 ===== */
function heard() {
  if (V.m !== 'listen') return;
  var l = document.querySelectorAll('#text .v'), i, v, e;
  for (i = 0; i < l.length; i++) { v = +l[i].getAttribute('data-val'); l[i].classList.toggle('say', v === L.say); if (v === L.say) e = l[i]; }
  botbar();
  if (e && heard.at !== V.b + '.' + V.c + '.' + L.say) { heard.at = V.b + '.' + V.c + '.' + L.say; var r = e.getBoundingClientRect(); if (r.top < G.top + 12 || r.bottom > G.H - G.bot - 30) toVerse(L.say, true); keep(); }
}
function chainTo(b, c) { book(b).then(function () { heard.at = ''; go('#listen/' + b + '.' + c + '.1', true); }, function () { toast('다음 장을 불러오지 못했습니다'); }); }

/* ===== 절 ===== */
function vkey(v) { return V.b + '.' + V.c + '.' + (v || V.v); }
function vtext() { var x = verse(V.b, V.c, V.v); return x.t + '\n' + ref(V.b, V.c) + ' ' + vLabel(x) + '절, 개역한글'; }
function copy(t) {
  function old() {
    var a = document.createElement('textarea'), ok = false; a.value = t; a.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.body.appendChild(a); a.select();
    try { ok = document.execCommand('copy'); } catch (e) { } document.body.removeChild(a); toast(ok ? '복사했습니다' : '복사하지 못했습니다');
  }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast('복사했습니다'); }, old); else old();
}
function redraw() { var y = window.pageYOffset; verses(); botbar(); window.scrollTo(0, y); }
function closeNote() { $('note').hidden = true; }

Object.assign(ACT, {
  again: function () { route(); },
  back: function () { if (history.length > 1 && V.deep) history.back(); else go('#home', true); },
  home: function () { go('#home', true); },
  fs: function (v) {
    var n = S.fs + (+v);
    if (n < 0 || n >= SIZES.length) { toast(n < 0 ? '가장 작은 글자입니다' : '가장 큰 글자입니다'); return; }
    var i = firstSeen(), e = document.querySelector('#text .v[data-val="' + i + '"]'), o = e ? e.getBoundingClientRect().top : 0, top = window.pageYOffset < 5;
    S.fs = n; save(); sizeText(); if (V.m !== 'settings') endBox();
    if (e && !top) window.scrollBy(0, e.getBoundingClientRect().top - o);
    if (V.m === 'settings') pSettings();
  },
  go: function (v) { var s = step(V.b, V.c, +v); if (!s) { toast(v < 0 ? '성경의 첫 장입니다' : '성경의 마지막 장입니다'); return; } go('#read/' + s[0] + '.' + s[1], true); },
  pick: function (v) {
    v = +v;
    if (V.m === 'listen') seekVerse(v, true);
    else if (V.m === 'verse') { if (v === V.v) ACT.close(); else { V.v = v; history.replaceState(null, '', '#verse/' + vkey()); redraw(); var r = document.querySelector('.sel').getBoundingClientRect(); if (r.bottom > G.H - G.bot) toVerse(v, true); } }
    else go('#verse/' + vkey(v));
  },
  dye: function (v) { if (v) S.marks[vkey()] = v; else delete S.marks[vkey()]; save(); redraw(); },
  bm: function () { var k = vkey(); if (S.bms[k]) delete S.bms[k]; else S.bms[k] = Date.now(); save(); redraw(); },
  memo: function () { $('notel').textContent = ref(V.b, V.c) + ' ' + V.v + '절 노트'; $('memo').value = S.memos[vkey()] || ''; dk($('note'), V.b); $('note').hidden = false; $('memo').focus(); },
  'memo-save': function () { var t = $('memo').value.trim(); if (t) S.memos[vkey()] = t; else delete S.memos[vkey()]; saveNow(); closeNote(); redraw(); if (!saveFail) toast(t ? '노트를 저장했습니다' : '노트를 지웠습니다'); },
  'memo-close': closeNote,
  copy: function () { copy(vtext()); },
  send: function () { if (navigator.share) navigator.share({ text: vtext() }).catch(function () { }); else copy(vtext()); },
  close: function () { if (V.m === 'listen') go('#read/' + V.b + '.' + V.c + '.' + L.say, true); else if (V.deep) history.back(); else go('#read/' + V.b + '.' + V.c, true); },
  from: function () { go('#listen/' + vkey(), true); },
  ear: function () { go('#listen/' + V.b + '.' + V.c + '.' + firstSeen()); },
  play: playPause,
  say: function (v) { seekBy(+v); },
  rate: function () { setRate((S.rate + 1) % RATES.length); botbar(); },
  toggle: function () { var on = !isRead(V.b, V.c); setRead(V.b, V.c, on); if (S.pos && S.pos.b === V.b && S.pos.c === V.c) S.pos.done = on; else if (on && !V.plan) S.pos = { b: V.b, c: V.c, v: 1, done: true }; V.ended = true; endBox(); },
  jump: function (v) { var e = $(v); window.scrollTo({ top: e ? e.getBoundingClientRect().top + window.pageYOffset - G.top + 2 : 0, behavior: 'smooth' }); },
  row: function (v) { window.scrollTo({ top: v === '1' ? 0 : 110 + Math.floor((+v - 1) / perRow()) * 56 - 6, behavior: 'smooth' }); }
});
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-act]');
  if (t) { e.preventDefault(); var f = ACT[t.getAttribute('data-act')]; if (f) f(t.getAttribute('data-val'), t); }
});
document.addEventListener('keydown', function (e) {
  document.body.classList.add('kbd');
  if (e.key === 'Escape' && !$('note').hidden) { closeNote(); return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('v')) { e.preventDefault(); ACT.pick(e.target.getAttribute('data-val')); }
});
document.addEventListener('touchstart', function () { document.body.classList.remove('kbd'); }, { passive: true });
// 앱 안에서 한 걸음이라도 옮겼으면 '뒤로'가 앱 안에 머문다
window.addEventListener('hashchange', function () { V.deep = true; route(); });

/* ===== 창 크기가 바뀔 때 (눕히기, 화면 나누기, 확대, 접었다 펴기) ===== */
// 크기가 바뀌면 절의 자리가 모두 달라지므로, 바뀌기 전에 보던 절과 그 높이를 늘 적어 둔다
var see = { w: 0, v: 1, off: 0, y: 0, rat: 0 }, rz = 0;
function look() {
  if (document.documentElement.clientWidth !== see.w && see.w) return;
  see.w = document.documentElement.clientWidth; see.y = window.pageYOffset;
  see.rat = see.y / Math.max(1, document.documentElement.scrollHeight);
  if (!$('read').hidden && TEXT[V.b]) { see.v = firstSeen(); var e = document.querySelector('#text .v[data-val="' + see.v + '"]'); see.off = e ? e.getBoundingClientRect().top - G.top : 0; }
}
function typing() { var a = document.activeElement; return a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && a.type !== 'file')); }
function resized() {
  rz = 0;
  var W = document.documentElement.clientWidth, H = window.innerHeight, o = { W: G.W, H: G.H, side: G.side, short: G.short, big: G.big };
  // 글자판이 올라와 창이 낮아진 것이면 배치를 바꾸지 않는다
  if (W === o.W && typing()) return;
  if (W === o.W && Math.abs(H - o.H) < 4) return;
  // 주소 줄이 접히고 펴지는 것만으로는 글을 다시 그리지 않는다
  if (W === o.W && !o.side && V.m !== 'home' && Math.abs(H - o.H) < 90) { G.H = H; return; }
  geo();
  var same = W === o.W && G.big === o.big, r = !$('read').hidden;
  if (V.m === 'home') home();
  else if (V.m === 'find') { find(+(location.hash.split('/')[1] || 0)); window.scrollTo(0, same ? see.y : see.rat * document.documentElement.scrollHeight); }
  else if (r && TEXT[V.b]) {
    if (same && G.side === o.side) botbar();
    else {
      reading(); heard.at = '';
      var e = document.querySelector('#text .v[data-val="' + see.v + '"]');
      if (see.y < 6) window.scrollTo(0, 0);
      else if (e) window.scrollTo(0, Math.max(0, window.pageYOffset + e.getBoundingClientRect().top - G.top - Math.min(see.off, G.H * .3)));
      if (V.m === 'listen') heard();
      if (V.m === 'verse') { var q = document.querySelector('.sel'); if (q) { q = q.getBoundingClientRect(); if (q.top > G.H - G.bot - 40 || q.bottom < G.top + 40) toVerse(V.v); } }
    }
  } else if (r) botbar();
  else if (!$('page').hidden) { pTop(); if (!same) window.scrollTo(0, see.rat * document.documentElement.scrollHeight); }
  see.w = 0; look();
}
window.addEventListener('resize', function () { if (!rz) rz = requestAnimationFrame(resized); });
document.addEventListener('focusout', function () { setTimeout(function () { if (!typing()) resized(); }, 250); });
window.addEventListener('scroll', function () { if (!rz) look(); }, { passive: true });
document.addEventListener('visibilitychange', function () {
  if (document.hidden) return;
  if (V.m === 'home') home();        // 날이 바뀌었으면 오늘 읽을 곳도 바뀐다
  else if (V.m === 'read') awake();
});

/* ===== 홈 화면에 두기, 인터넷 없이 열기 ===== */
var canInstall = null;
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); canInstall = e; if (V.m === 'settings') pSettings(); });
window.addEventListener('appinstalled', function () { canInstall = null; if (V.m === 'settings') pSettings(); });
if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () { });

geo(); route(); look();
