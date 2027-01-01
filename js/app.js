// 화면 오가기와 단추
'use strict';

// m 화면, b·c 책과 장, v 고른 절, plan 오늘 읽을 곳으로 들어왔는가, in0 이 장을 연 때, d 처음 들어온 곳에서 몇 걸음 왔는가
var V = { m: '', b: 1, c: 1, v: 0, plan: false, in0: 0, kept: false, d: 0 };
var seenFind = 0;

// 주소: #home  #read/19.23.4  #read/19.23/today  #listen/19.23.4  #verse/19.23.4  #find  #find/19  #search  #kept  #settings  #about
function route() {
  var a = location.hash.replace('#', '').split('/'), m = a[0] || 'home', q = (a[1] || '').split('.').map(Number), was = V.m, y = window.pageYOffset, wb = V.b, wc = V.c;
  if (['home', 'read', 'listen', 'verse', 'find', 'search', 'kept', 'settings', 'about'].indexOf(m) < 0) m = 'home';
  if ((m === 'read' || m === 'listen' || m === 'verse') && !inBible(q[0], q[1])) { go('#home', true); return; }
  leave(); closeNote(); hideToast();
  if (m !== 'listen' && L.on) stopListen();
  if (m !== 'search') searchId++;
  if (m !== 'listen') V.ear = false;
  var rd = m === 'read' || m === 'listen' || m === 'verse';
  if (m !== was) V.t = Date.now();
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
function daily() { return V.plan ? '/today' : ''; }
// 화면을 옮긴다. rep이면 지나온 길에 쌓지 않는다. 지나온 길의 첫 자리가 홈인지(h)와 걸음 수(d)를 함께 적는다.
function go(h, rep) {
  var s = history.state || {}, d = rep ? V.d : V.d + 1;
  if (h === location.hash && !rep) rep = true, d = V.d;
  history[rep ? 'replaceState' : 'pushState']({ d: d, h: d ? !!s.h : h === '#home' }, '', h);
  V.d = d; route();
}
var later = null;
window.addEventListener('popstate', function (e) {
  V.d = (e.state && e.state.d) || 0;
  // 몇 장을 이어 듣다가 '뒤로'를 누르면 처음 듣던 장이 아니라 지금 듣던 절로 돌아간다
  if ((e.state || V.stop) && V.m === 'listen' && L.on && !later && location.hash.indexOf('#read/') === 0) history.replaceState(history.state, '', '#read/' + V.b + '.' + V.c + '.' + L.say + daily());
  V.stop = false;
  if (later) { var f = later; later = null; f(); } else route();
});
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
function show(e) { if (!e) return; var r = e.getBoundingClientRect(); if (r.bottom > G.H - G.bot - 10 || r.top < G.top) window.scrollTo(0, r.top + window.pageYOffset - G.H * .4); }
function toast(t) { var e = $('toast'); e.textContent = t; e.style.bottom = ((V.m === 'home' ? 0 : G.bot) + 14) + 'px'; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(hideToast, 3600); }
function hideToast() { $('toast').hidden = true; }

/* ===== 읽은 자리 ===== */
// 지금 화면 맨 위에 보이는 절
function firstSeen() { var l = document.querySelectorAll('#text .v'); for (var i = 0; i < l.length; i++) if (l[i].getBoundingClientRect().bottom > G.top + 26) return +l[i].getAttribute('data-val'); return l.length ? +l[l.length - 1].getAttribute('data-val') : 1; }
// 주소에도 보던 절을 적어 둔다. 전화기가 쉬는 창을 닫았다가 다시 열어도 그 절이 나온다.
function mark(v) {
  var h = '#' + V.m + '/' + V.b + '.' + V.c + '.' + v + daily();
  if (location.hash !== h && (location.hash + '.').indexOf('#' + V.m + '/' + V.b + '.' + V.c + '.') === 0 || location.hash === '#' + V.m + '/' + V.b + '.' + V.c + '/today') history.replaceState(history.state, '', h);
}
// 잠깐 들른 곳은 기억하지 않는다. 8초 넘게 머물거나 몇 절을 내려간 뒤부터 읽던 곳이 된다.
function keep() {
  if (V.m !== 'read' && V.m !== 'listen') return;
  if (!TEXT[V.b] || !document.querySelector('#text .v')) return;       // 본문이 아직 안 나왔다
  if (V.m === 'listen' && !(L.on && L.b === V.b && L.c === V.c)) return;
  var v = V.m === 'listen' ? L.say : firstSeen(), long = Date.now() - V.in0 > 8000, t;
  if (!V.kept && !long && v < V.at + 3) return;
  V.kept = true; mark(v);
  if (V.plan && (t = inToday(V.b, V.c))) { if (t[2] !== v) { t[2] = v; save(); } return; }
  var p = S.pos;
  if (!p || p.b !== V.b || p.c !== V.c || p.v !== v) { S.pos = { b: V.b, c: V.c, v: v, done: !!(p && p.b === V.b && p.c === V.c && p.done) }; save(); }
}
// 이 장을 끝까지 읽었다
function finishChapter(b, c) {
  if (!isRead(b, c)) setRead(b, c, true);
  if (!V.plan) { S.pos = { b: b, c: c, v: 1, done: true }; V.kept = true; }
  save(); redrawEnd();
}
// 손가락이 닿아 있는 동안 단추를 새로 그리면 누른 것이 사라지므로, 뗀 뒤에 그린다
var finger = false;
['touchstart', 'touchend', 'touchcancel'].forEach(function (k) { window.addEventListener(k, function (e) { finger = k === 'touchstart' || (e.touches && e.touches.length > 0); }, { passive: true }); });
function redrawEnd() { if (finger) setTimeout(redrawEnd, 400); else endBox(); }
// 읽던 곳. 다 읽은 장이면 다음 장을 가리킨다.
function place() {
  var p = S.pos, s;
  if (!p) return { b: 1, c: 1, v: 1, fresh: true };
  if (p.done && (s = step(p.b, p.c, 1))) return { b: s[0], c: s[1], v: 1, next: true };
  return p;
}
var endT = 0, scT = 0;
function atEnd() { var l = document.querySelectorAll('#text .v'), e = l[l.length - 1]; return V.m === 'read' && e && e.getBoundingClientRect().bottom < G.H - G.bot + 8; }
function need() { return Math.min(25, 4 + nvs(V.b, V.c)) * 1000 - (Date.now() - V.in0); }
// 장 끝이 보이고 읽을 만큼 머물렀으면 읽은 것으로 친다. 휙 내려 본 것은 세지 않는다.
function seen() {
  clearTimeout(endT); keep();
  if (V.m !== 'read' || !atEnd() || V.ended) return;
  var left = need();
  if (left > 0) { endT = setTimeout(seen, left + 50); return; }
  V.ended = true; finishChapter(V.b, V.c);
}
function leave() {
  clearTimeout(endT);
  if (V.m === 'read' || V.m === 'listen') keep();
  if (!V.ended && atEnd() && need() <= 0) finishChapter(V.b, V.c);
  V.ended = false;
}
window.addEventListener('scroll', function () { if (scT) return; scT = setTimeout(function () { scT = 0; if (V.m === 'read') { seen(); awake(); } }, 250); }, { passive: true });
setInterval(function () { if (!document.hidden || L.playing) keep(); }, 5000);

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
  if (e && heard.at !== V.b + '.' + V.c + '.' + L.say) { heard.at = V.b + '.' + V.c + '.' + L.say; var r = e.getBoundingClientRect(); if (r.top < G.top + 6 || r.bottom > G.H - G.bot - 6) { rode = Date.now(); toVerse(L.say, true); } keep(); }
}
// 한 화면보다 긴 절은 읽는 데에 맞춰 조금씩 올린다. 손으로 움직인 뒤 6초 동안은 그대로 둔다.
var hand = 0, rode = 0;
['touchstart', 'touchmove', 'wheel'].forEach(function (k) { window.addEventListener(k, function () { hand = Date.now(); }, { passive: true }); });
function ride() {
  if (V.m !== 'listen' || !L.playing || !L.t || L.phone || Date.now() - hand < 6000 || Date.now() - rode < 1200) return;
  var e = document.querySelector('#text .say'), r = e && e.getBoundingClientRect(), lo = G.H - G.bot, i, next = L.len;
  if (!r || r.bottom <= lo + 2) return;
  for (i = 0; i < L.list.length; i++) if (L.list[i].v === L.say && L.list[i + 1]) next = L.t[L.list[i + 1].v];
  var at = r.top + r.height * Math.min(1, (clock() - L.t[L.say]) / Math.max(1, next - L.t[L.say])), ln = G.fs * 1.68;
  if (at < lo - ln * 1.6 && at > G.top) return;
  rode = Date.now();
  window.scrollBy({ top: Math.min(at - G.top - ln * 1.5, r.bottom - lo + 12), behavior: 'smooth' });
}
au.addEventListener('timeupdate', ride);
function chainTo(b, c) { var on = daily(); book(b).then(function () { if (!L.on) return; heard.at = ''; go('#listen/' + b + '.' + c + '.1' + on, true); }, function () { toast('다음 장을 불러오지 못했습니다'); }); }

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
// 어떻게 닫아도 적은 글은 남긴다
var memoKey = '';
function closeNote() {
  if (!$('note').hidden && $('memo').value.trim()) putMemo();
  $('note').hidden = true; memoKey = '';
}
function putMemo() {
  var t = $('memo').value.trim();
  if (!memoKey || t === (S.memos[memoKey] || '')) return false;
  if (t) S.memos[memoKey] = t; else delete S.memos[memoKey];
  saveNow(); return true;
}

Object.assign(ACT, {
  again: function () { route(); },
  home: function () { if (V.d && history.state && history.state.h) history.go(-V.d); else go('#home', true); },
  fs: function (v) {
    var n = S.fs + (+v);
    if (n < 0 || n >= SIZES.length) { toast(n < 0 ? '가장 작은 글자입니다' : '가장 큰 글자입니다'); return; }
    var i = firstSeen(), e = document.querySelector('#text .v[data-val="' + i + '"]'), o = e ? e.getBoundingClientRect().top : 0, top = window.pageYOffset < 5;
    S.fs = n; save(); sizeText(); if (V.m !== 'settings') endBox();
    if (e && !top) window.scrollBy(0, e.getBoundingClientRect().top - o);
    if (V.m === 'settings') pSettings();
    if (V.m === 'listen') { heard.at = ''; heard(); }
  },
  go: function (v) { var s = step(V.b, V.c, +v); if (!s) { toast(v < 0 ? '성경의 첫 장입니다' : '성경의 마지막 장입니다'); return; } go('#read/' + s[0] + '.' + s[1], true); },
  pick: function (v) {
    if (!$('note').hidden) return;
    v = +v;
    if (V.m === 'listen') seekVerse(v, true);
    else if (V.m === 'verse') { if (v === V.v) ACT.close(); else { V.v = v; history.replaceState(history.state, '', '#verse/' + vkey()); redraw(); var r = document.querySelector('.sel').getBoundingClientRect(); if (r.bottom > G.H - G.bot) toVerse(v, true); } }
    else go('#verse/' + vkey(v));
  },
  dye: function (v) { if (v) S.marks[vkey()] = v; else delete S.marks[vkey()]; save(); redraw(); },
  bm: function () { var k = vkey(); if (S.bms[k]) delete S.bms[k]; else S.bms[k] = Date.now(); save(); redraw(); },
  memo: function () { $('notel').textContent = ref(V.b, V.c) + ' ' + V.v + '절 노트'; memoKey = vkey(); $('memo').value = S.memos[memoKey] || ''; dk($('note'), V.b); $('note').hidden = false; $('memo').focus(); },
  'memo-save': function () { var ch = putMemo(), t = $('memo').value.trim(); closeNote(); redraw(); if (!saveFail && ch) toast(t ? '노트를 저장했습니다' : '노트를 지웠습니다'); },
  'memo-close': function () { if ($('memo').value.trim()) ACT['memo-save'](); else closeNote(); },
  copy: function () { copy(vtext()); },
  send: function () { if (navigator.share) navigator.share({ text: vtext() }).catch(function () { }); else copy(vtext()); },
  close: function () {
    if (V.m === 'listen' && V.ear && V.d) { V.stop = true; history.back(); }
    else if (V.m === 'listen') go('#read/' + V.b + '.' + V.c + '.' + L.say + daily(), true);
    else if (V.d) history.back(); else go('#read/' + V.b + '.' + V.c, true);
  },
  // 듣기는 읽던 글 위에 얹는다. '뒤로'를 누르면 글로 돌아온다.
  from: function () { var h = '#listen/' + vkey() + daily(); function f() { V.ear = true; go(h); } if (V.d) { later = f; history.back(); } else f(); },
  ear: function () { var v = firstSeen(), e = document.querySelector('#text .v[data-val="' + v + '"]'); if (e && e.getBoundingClientRect().bottom < G.top + 26) v = 1; V.ear = true; go('#listen/' + V.b + '.' + V.c + '.' + v + daily()); },
  play: playPause,
  say: function (v) { seekBy(+v); },
  rate: function () { setRate((S.rate + 1) % RATES.length); botbar(); },
  toggle: function () { var on = !isRead(V.b, V.c); setRead(V.b, V.c, on); if (S.pos && S.pos.b === V.b && S.pos.c === V.c) S.pos.done = on; else if (on && !V.plan) S.pos = { b: V.b, c: V.c, v: 1, done: true }; V.ended = true; endBox(); },
  jump: function (v) { var e = $(v); window.scrollTo({ top: e ? e.getBoundingClientRect().top + window.pageYOffset - G.top + 2 : 0, behavior: 'smooth' }); },
  row: function (v) { window.scrollTo({ top: v === '1' ? 0 : 110 + Math.floor((+v - 1) / perRow()) * 56 - 6, behavior: 'smooth' }); }
});
// 빠르게 두 번 누른 둘째 손길이 방금 바뀐 화면의 다른 단추를 누르지 않게 한다
document.addEventListener('click', function (e) { if (e.isTrusted && e.detail && Date.now() - V.t < 350) { e.preventDefault(); e.stopPropagation(); } }, true);
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-act]');
  if (t && t.classList.contains('v') && String(window.getSelection())) return;      // 글을 끌어서 고르는 중
  if (t) { e.preventDefault(); var f = ACT[t.getAttribute('data-act')]; if (f) f(t.getAttribute('data-val'), t); }
});
document.addEventListener('keydown', function (e) {
  document.body.classList.add('kbd');
  if (e.key === 'Escape') { if (!$('note').hidden) ACT['memo-close'](); else if (V.m === 'verse') ACT.close(); return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('v')) { e.preventDefault(); ACT.pick(e.target.getAttribute('data-val')); }
});
document.addEventListener('touchstart', function () { document.body.classList.remove('kbd'); }, { passive: true });

/* ===== 창 크기가 바뀔 때 (눕히기, 화면 나누기, 확대, 접었다 펴기) ===== */
// 크기가 바뀌면 절의 자리가 모두 달라지므로, 바뀌기 전에 보던 절과 그 높이를 늘 적어 둔다
var see = { w: 0, v: 1, off: 0, h: 1, y: 0, rat: 0, hit: -1 }, rz = 0, again = 0;
function look() {
  if (document.documentElement.clientWidth !== see.w && see.w) return;
  see.w = document.documentElement.clientWidth; see.y = window.pageYOffset;
  see.rat = see.y / Math.max(1, document.documentElement.scrollHeight);
  if (!$('read').hidden && TEXT[V.b]) { see.v = firstSeen(); var e = document.querySelector('#text .v[data-val="' + see.v + '"]'), r = e && e.getBoundingClientRect(); see.off = e ? r.top - G.top : 0; see.h = e ? r.height : 1; }
  if (!$('page').hidden) see.hit = topHit();
}
// 목록에서 맨 위에 보이는 줄
function topHit() { var l = document.querySelectorAll('#pbody .hit'), i; if (window.pageYOffset > 5) for (i = 0; i < l.length; i++) if (l[i].getBoundingClientRect().bottom > G.top + 40) return i; return -1; }
function toHit(i) { var e = i >= 0 && document.querySelectorAll('#pbody .hit')[i]; if (e) window.scrollTo(0, e.getBoundingClientRect().top + window.pageYOffset - G.top - 4); return !!e; }
function typing() { var a = document.activeElement; return a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && a.type !== 'file')); }
function touchy() { return window.matchMedia('(pointer:coarse)').matches; }
function resized() {
  rz = 0;
  var W = document.documentElement.clientWidth, H = window.innerHeight, o = { W: G.W, H: G.H, H0: G.H0, side: G.side, short: G.short, big: G.big };
  // 글자판이 올라와 창이 낮아진 것이면 배치를 바꾸지 않는다
  if (W === o.W && H < o.H && typing() && touchy()) return;
  if (W === o.W && H === o.H) return;
  // 주소 줄이 접히고 펴지는 것만으로는 글을 다시 그리지 않는다
  if (W === o.W && !o.side && V.m !== 'home' && Math.abs(H - o.H0) < 90 && shape(W, H) === shape(o.W, o.H0)) { G.H = H; if (V.m === 'read') seen(); return; }
  geo();
  var same = W === o.W && G.big === o.big && G.side === o.side, r = !$('read').hidden, e, q;
  if (V.m === 'home') home();
  else if (V.m === 'find') { find(+(location.hash.split('/')[1] || 0)); window.scrollTo(0, same ? see.y : see.rat * document.documentElement.scrollHeight); }
  else if (r && TEXT[V.b]) {
    if (same) botbar();
    else {
      reading();
      e = document.querySelector('#text .v[data-val="' + see.v + '"]');
      if (see.y < 6) window.scrollTo(0, 0);
      else if (e) { q = e.getBoundingClientRect(); window.scrollTo(0, Math.max(0, window.pageYOffset + q.top - G.top - (see.off < 0 ? Math.ceil(see.off * q.height / see.h) : Math.min(see.off, G.H * .3)))); }
    }
    // 읽어 주는 절과 고른 절은 창이 바뀐 뒤에도 보이게 한다
    if (V.m === 'listen') { heard.at = ''; heard(); }
    if (V.m === 'verse' && (q = document.querySelector('.sel'))) { q = q.getBoundingClientRect(); if (q.bottom > G.H - G.bot || q.top < G.top) toVerse(V.v); }
    if (V.m === 'read') seen();
  } else if (r) botbar();
  else if (!$('page').hidden) { pTop(); if (!same && !toHit(see.hit)) window.scrollTo(0, see.rat * document.documentElement.scrollHeight); }
  see.w = 0; look();
  // 새로 그린 뒤에야 창 높이가 제 값이 되는 때가 있어 한 번 더 본다
  clearTimeout(again); again = setTimeout(resized, 150);
}
window.addEventListener('resize', function () { if (!rz) rz = requestAnimationFrame(resized); });
document.addEventListener('focusout', function () { setTimeout(function () { if (!typing()) resized(); }, 250); });
window.addEventListener('scroll', function () { if (!rz) look(); }, { passive: true });
// 다른 창에서 적은 것을 가져온다
function other() {
  if (!refresh()) return;
  if (V.m === 'read') { V.in0 = Date.now(); V.kept = false; V.at = firstSeen(); }
  geo(); if (V.m === 'kept') pKept(); else if (V.m === 'find') find(+(location.hash.split('/')[1] || 0)); else if (V.m !== 'home' && !$('read').hidden && TEXT[V.b] && $('note').hidden) redraw();
}
window.addEventListener('storage', function (e) { if (e.key === KEY) { other(); if (V.m === 'home') home(); } });
document.addEventListener('visibilitychange', function () {
  if (document.hidden) { if (!$('note').hidden && $('memo').value.trim()) putMemo(); return; }
  other();
  if (V.m === 'home') home();        // 날이 바뀌었으면 오늘 읽을 곳도 바뀐다
  else if (V.m === 'read') awake();
});

/* ===== 홈 화면에 두기, 인터넷 없이 열기 ===== */
var canInstall = null;
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); canInstall = e; if (V.m === 'settings') pSettings(); });
window.addEventListener('appinstalled', function () { canInstall = null; if (V.m === 'settings') pSettings(); });
if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) window.addEventListener('load', function () {
  // 처음 연 날 이미 받은 책은 다시 받지 않고 그대로 담아 두어 인터넷 없이도 열리게 한다
  if (!navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', function once() {
    navigator.serviceWorker.removeEventListener('controllerchange', once);
    Promise.all(Object.keys(loading).map(function (b) { return loading[b].catch(function () { }); })).then(function () { return caches.keys(); }).then(function (ks) {
      var n = ks.filter(function (k) { return /^pieces66-krv-/.test(k); })[0];
      if (n) return caches.open(n).then(function (c) {
        function put(f, j) { c.put('data/krv/' + f + '.json', new Response(JSON.stringify(j), { headers: { 'Content-Type': 'application/json' } })); }
        Object.keys(TEXT).forEach(function (b) { put(pad(b, 2), TEXT[b]); if (b === '19') put('psalm-titles', TITLES); });
      });
    }).catch(function () { });
  });
  navigator.serviceWorker.register('sw.js').catch(function () { });
});
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () { });

geo();
if (history.state && history.state.d) V.d = history.state.d; else history.replaceState({ d: 0, h: !location.hash || location.hash === '#home' }, '');
route(); look();
