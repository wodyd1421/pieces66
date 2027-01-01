// 화면 크기에 맞춘 틀. 세로로 길면 위아래 막대, 가로로 넓으면 왼쪽 기둥에 단추를 모은다.
'use strict';

// W, H 창 크기. side 왼쪽 기둥을 쓰는가. rw 기둥 너비, w 본문 너비. short 높이가 낮은가. slim 아주 좁은가(크게 확대한 폰). big 태블릿보다 큰가.
var G = { W: 0, H: 0, top: 0, bot: 0 };
var SIZES = [20, 22, 24, 27, 31, 36];
function $(id) { return document.getElementById(id); }
function setVar(k, v) { document.documentElement.style.setProperty(k, v); }
function geo() {
  var W = Math.max(200, document.documentElement.clientWidth), H = Math.max(160, window.innerHeight);
  G.W = W; G.H = G.H0 = H;
  G.side = W >= 520 && W > H * 1.2;
  G.rw = G.side ? Math.round(Math.min(264, Math.max(196, W * .29))) : 0;
  G.w = W - G.rw;
  G.short = !G.side && H < 520;
  G.slim = W < 300;
  G.big = Math.min(W, H) >= 600;
  setVar('--W', W + 'px'); setVar('--rw', G.rw + 'px');
  document.body.classList.toggle('side', G.side);
  document.body.classList.toggle('slim', G.slim);
  document.body.classList.toggle('big', G.big);
  sizeText();
}
// 높이만 바뀌어도 배치가 달라지는 경계. 이 값이 같으면 다시 그리지 않아도 된다.
function shape(W, H) { var side = W >= 520 && W > H * 1.2; return [side, !side && H < 520, Math.min(W, H) >= 600, H < 420].join(); }
function sizeText() { G.fs = SIZES[S.fs] + (G.big ? 3 : 0); setVar('--fs', G.fs + 'px'); setVar('--fs2', Math.max(18, Math.round(G.fs * .84)) + 'px'); }

// 긴 글이 차지할 너비(글자 크기의 배수)와, 너비에 맞는 글자 크기
function em(t) { var e = 0; for (var i = 0; i < t.length; i++) e += /[0-9]/.test(t[i]) ? .61 : t[i] === ' ' ? .28 : .935; return e; }
function fit(t, w, max) { return Math.max(12, Math.min(max, Math.floor(w / em(t) * 2) / 2)); }

// 그림과 이름이 있는 단추. 칸이 높으면 위아래로, 넓으면 나란히, 좁으면 이름만 둔다.
function cell(o, k, t, w, h, z) {
  z = z || 16; var room = w - 14, tw = em(t) * z, H = h - 8;
  o.pad = [3, 4, 3, 4];
  if (H >= 26 + 4 + z * 1.25) { o.icls = (o.icls || '') + ' ctr'; z = fit(t, room + 5, z); o.html = ic(k) + '<span class="lb" style="margin-top:4px;font-size:' + z + 'px">' + t + '</span>'; }
  else if (tw + 34 <= room) { o.icls = (o.icls || '') + ' ctr row'; o.html = ic(k) + '<span class="lb" style="font-size:' + z + 'px">' + t + '</span>'; }
  else { o.icls = (o.icls || '') + ' ctr'; z = fit(t, room, z); o.html = '<span class="lb" style="font-size:' + z + 'px">' + t + '</span>'; }
  return o;
}
function word(o, t, w, z) { o.pad = [3, 4, 3, 4]; o.icls = (o.icls || '') + ' ctr'; o.html = '<span class="lb" style="font-size:' + fit(t, w - 14, z || 16) + 'px">' + t + '</span>'; return o; }

/* 위아래 막대. 가로 화면이면 기둥 하나로 그린다.
   top, bot: [[높이, 낮은 화면에서의 높이, 높이를 받아 조각을 만드는 함수], …]   side: [[높이, 함수], …] */
function bars(a, b, top, bot, side) {
  var T = $(a), B = b && $(b);
  if (G.side) {
    if (B) { B.innerHTML = ''; B.hidden = true; }
    T.hidden = false;
    G.top = G.bot = 0; rail(T, side);
  } else {
    if (B) B.hidden = !bot;
    T.hidden = !top;
    G.top = top ? stack(T, top) : 0; G.bot = B && bot ? stack(B, bot) : 0;
  }
  setVar('--top', G.top + 'px'); setVar('--bot', G.bot + 'px');
}
function stack(el, rows) {
  var h = 0, k = rows.map(function (r) { var x = G.short ? r[1] : r[0], n = r[2](x); n.w = x; h += x; return n; });
  lay(el, k.length > 1 ? C([-2, 3, -3, 2].slice(0, k.length - 1), k) : k[0], G.W, h);
  return h;
}
function rail(el, rows) {
  var need = rows.reduce(function (s, r) { return s + r[0]; }, 0), z = Math.max(.72, Math.min(G.H / need, 1.35)), left = G.H - need * z,
    k = rows.map(function (r) { var h = r[0] * z, n = r[1](h); n.w = h; return n; }), T = [-3, 3, -2, 3, -3, 2], D = ['B', 'Y', 'R', 'G'], n, i;
  // 남는 자리는 옅은 천 조각으로 채운다
  if (left > 40) {
    n = Math.max(1, Math.round(left / 130));
    for (i = 0; i < n; i++) k.push(R([i % 2 ? -8 : 8], [{ w: i % 2 ? 3 : 2, bg: DYE[D[i * 2 % 4]].p }, { w: i % 2 ? 2 : 3, bg: DYE[D[(i * 2 + 1 + (i >> 1)) % 4]].p }])), k[k.length - 1].w = left / n;
  } else if (left > 0) k[k.length - 1].w += left;
  lay(el, C(k.slice(1).map(function (_, i) { return T[i % 6]; }), k), G.rw, G.H);
}
