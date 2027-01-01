// 조각보: 네모를 비스듬히 갈라 천 조각으로 나누고, 그 위에 글과 단추를 놓는다
'use strict';

/* ===== 물감: 쪽, 치자, 홍화, 쑥. p 옅게(읽는 중), m 짙게(물든 데), d 글자와 단추 ===== */
var DYE = {
  B: { p: '#D5E0E3', q: '#B4C9D3', m: '#9DB8C7', d: '#2C4E66' },
  Y: { p: '#F3E6BA', q: '#EFD998', m: '#EACA74', d: '#6E4A0C' },
  R: { p: '#F0D6D2', q: '#E8BCB9', m: '#E2A7A7', d: '#96324A' },
  G: { p: '#DBE2C9', q: '#C1CCA4', m: '#AFBC8C', d: '#48602F' }
};
// 이웃한 조각이 같은 색이 되지 않게 책마다 물감을 정해 둔다
var FAM = 'BYRGYBGRYGBRYGBYRBGYRGYRBGBYGRYBRGBYGRB' + 'RGYBYGRBYGRBYRGBGRYBRGYBGYB';
var MOSI = ['#EDF1EA', '#E3E9E1', '#F2F4EF', '#DAE2DA', '#E8EDE6'];
function fam(b) { return DYE[FAM.charAt(b - 1)]; }

/* ===== 바느질 ===== */
function R(t, k) { return { d: 'r', t: t, k: k }; }
function C(t, k) { return { d: 'c', t: t, k: k }; }
function W(n) { if (n.w !== undefined) return n.w; var s = 0; for (var i = 0; i < n.k.length; i++) s += W(n.k[i]); return n.w = s; }
function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
function dist(a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); }
function cut(n, q, out, dep) {
  if (!n.k) { out.leaf.push({ n: n, q: q, mid: out.mid }); return; }
  var r = n.d === 'r', tot = n.k.reduce(function (s, x) { return s + W(x); }, 0), acc = 0, A = q[0], B = r ? q[3] : q[1], a1 = r ? q[1] : q[3], b1 = q[2], s1 = A, s2 = B;
  for (var i = 0; i < n.k.length; i++) {
    acc += W(n.k[i]); var e1, e2;
    if (i === n.k.length - 1) { e1 = a1; e2 = b1; }
    else { var f = acc / tot, t = n.t[i] || 0; e1 = mix(A, a1, f + t / dist(A, a1)); e2 = mix(B, b1, f - t / dist(B, b1)); out.seam.push([e1, e2, dep, r]); }
    out.mid = r ? (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4 : null;
    cut(n.k[i], r ? [s1, e1, e2, s2] : [s1, s2, e2, e1], out, dep + 1);
    s1 = e1; s2 = e2;
  }
}
function f1(n) { return Math.round(n * 10) / 10; }
function seams(list, w, h) {
  var a = '', b = '';
  list.forEach(function (s) {
    var p = s[0], q = s[1], L = dist(p, q) || 1, nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L, o = s[3] ? -4.5 : 4.5;
    a += 'M' + f1(p[0]) + ' ' + f1(p[1]) + 'L' + f1(q[0]) + ' ' + f1(q[1]);
    b += 'M' + f1(p[0] + nx * o) + ' ' + f1(p[1] + ny * o) + 'L' + f1(q[0] + nx * o) + ' ' + f1(q[1] + ny * o);
  });
  return '<svg class="seam" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true" fill="none">' +
    '<path d="' + a + '" stroke="#1B2F33" stroke-opacity=".15" stroke-width="5"/>' +
    '<path d="' + a + '" stroke="#1B2F33" stroke-opacity=".34" stroke-width="1"/>' +
    '<path d="' + b + '" stroke="#fff" stroke-opacity=".9" stroke-width="1.5" stroke-dasharray="5 4"/></svg>';
}
// 모시의 성근 올. 글씨를 가리지 않게 아주 옅게 둔다
var WEAVE = (function () {
  var n = 90, s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + n + '" height="' + n + '">', i, r = 7;
  function rnd() { r = (r * 73 + 41) % 997; return r / 997; }
  for (i = 0; i < n / 2.5; i++) s += '<path d="M' + (i * 2.5 + 1) + ' 0V' + n + '" stroke="#fff" stroke-opacity="' + (.02 + rnd() * .07).toFixed(2) + '"/>';
  for (i = 0; i < n / 2.5; i++) s += '<path d="M0 ' + (i * 2.5 + 1) + 'H' + n + '" stroke="#14302F" stroke-opacity="' + (.004 + rnd() * .018).toFixed(3) + '"/>';
  return 'url("data:image/svg+xml,' + encodeURIComponent(s + '</svg>') + '")';
})();
// 나무 모양 차림표를 천 조각으로 그린다. 조각: {w 크기, html, href|act, bg, pad, icls, fill 물든 만큼, aria}
function lay(el, tree, w, h) {
  var o = { leaf: [], seam: [] }, s = '';
  cut(tree, [[0, 0], [w, 0], [w, h], [0, h]], o, 0);
  o.leaf.forEach(function (L) {
    var n = L.n, q = L.q, xs = q.map(function (p) { return p[0]; }), ys = q.map(function (p) { return p[1]; }),
      x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys),
      l = Math.max(q[0][0], q[3][0]) - x0, r = x1 - Math.min(q[1][0], q[2][0]), t = Math.max(q[0][1], q[1][1]) - y0, b = y1 - Math.min(q[2][1], q[3][1]),
      tag = n.href ? 'a' : n.act ? 'button' : 'div', p = n.pad || [6, 8, 6, 8], hf;
    if (L.mid && /ctr|nmw/.test(n.icls || '')) { hf = Math.min(L.mid - y0 - t, y1 - b - L.mid); t = L.mid - hf - y0; b = y1 - L.mid - hf; }
    if (n.base !== undefined) { t = n.base - y0; b = 0; }     // 한 줄의 글씨를 같은 높이에 맞춘다
    s += '<' + tag + ' class="pc ' + (n.cls || '') + '"' + (n.href ? ' href="' + esc(n.href) + '"' : '') + (n.ext ? ' target="_blank" rel="noopener noreferrer"' : '') +
      (n.act ? ' data-act="' + n.act + '"' : '') + (n.val !== undefined ? ' data-val="' + esc(n.val) + '"' : '') + (n.aria ? ' aria-label="' + esc(n.aria) + '"' : '') + (n.attr || '') +
      ' style="left:' + f1(x0) + 'px;top:' + f1(y0) + 'px;width:' + f1(x1 - x0) + 'px;height:' + f1(y1 - y0) + 'px;' +
      'clip-path:polygon(' + q.map(function (c) { return f1(c[0] - x0) + 'px ' + f1(c[1] - y0) + 'px'; }).join(',') + ');' +
      'background:' + (n.fill ? level(n.fillc, n.fill) + ',' : '') + WEAVE.replace(/"/g, '&quot;') + ' ' + (n.bg || MOSI[0]) + '">' +
      '<span class="in ' + (n.icls || '') + '" style="left:' + f1(l + p[3]) + 'px;right:' + f1(r + p[1]) + 'px;top:' + f1(t + p[0]) + 'px;bottom:' + f1(b + p[2]) + 'px">' + (n.html || '') + '</span></' + tag + '>';
  });
  el.className = (el.className.replace(/\bcloth\b/g, '').replace(/\s+/g, ' ') + ' cloth').trim();
  el.style.height = h + 'px';
  fill(el, s + seams(o.seam, w, h));
}
// 안을 다시 그려도 누르던 단추의 초점을 지킨다 (글자판으로 쓰는 사람을 위해)
function fill(el, html) {
  var had = document.activeElement, id = had && had !== el && el.contains(had) ? ['data-act', 'data-val', 'href'].map(function (a) { return had.getAttribute(a) ? '[' + a + '="' + had.getAttribute(a) + '"]' : ''; }).join('') : '';
  el.innerHTML = html;
  if (id && (had = el.querySelector(id))) had.focus({ preventScroll: true });
}
// 조각 아래쪽 띠가 읽은 만큼 물든다. 글씨 뒤로는 색의 경계가 지나가지 않는다
function level(col, f) { var p = f1(Math.max(.05, f) * 100); return 'linear-gradient(to right,' + col + ' 0,' + col + ' ' + p + '%,rgba(255,255,255,0) ' + p + '%) left bottom/100% 11px no-repeat'; }

/* ===== 그림 (모두 직접 그림) ===== */
var I = {
  home: '<path d="M4 12.5 13 5l9 7.5M6.5 11v11h13V11"/>',
  left: '<path d="M22 13H5m7-7.5L4.5 13l7.5 7.5"/>',
  right: '<path d="M4 13h17m-7-7.5 7.5 7.5-7.5 7.5"/>',
  ear: '<path d="M4.5 10v6h4l6 5V5l-6 5zM18.5 9.5c1.6 2 1.6 5 0 7M21.7 6.5c3 3.8 3 9.2 0 13"/>',
  pause: '<path d="M9 5.5v15M17 5.5v15" stroke-width="4.4" stroke-linecap="butt"/>',
  play: '<path d="M8 5.2 20.5 13 8 20.8z" fill="currentColor"/>',
  up: '<path d="M5.5 16 13 8.5l7.5 7.5M6 5h14"/>',
  down: '<path d="M5.5 10 13 17.5 20.5 10M6 21h14"/>',
  find: '<path d="M11.5 4.5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM17 17l5 5"/>',
  mark: '<path d="M7.5 4.5h11v17L13 16.8l-5.5 4.7z"/>',
  note: '<path d="M5 5h16v11l-5 5H5zM9 10.5h8M9 14.5h4M21 16h-5v5"/>',
  copy: '<path d="M9.5 9.5H21V21H9.5zM16 5.5V5H5v11h.8"/>',
  send: '<path d="M13 16V4.5m-5 4.7L13 4.3l5 4.9M5 13.5V21h16v-7.5"/>',
  set: '<path d="M4 8h9m5 0h4M4 18h4m5 0h9"/><path d="M15.5 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM10.5 15.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z"/>',
  stop: '<path d="M7 7l12 12M19 7 7 19"/>',
  cloth: '<path d="M4 5h18v16H4zM12 5l-1.5 16M4 14l7-1M11.5 10.5 22 9.5M15.5 10l1 11"/>',
  check: '<path d="M5 14l5.5 5.5L21 7"/>',
  speed: '<path d="M4.5 19a9.5 9.5 0 1 1 17 0M13 15l4.5-5.5"/>'
};
function ic(k) { return '<svg class="ic" viewBox="0 0 26 26" aria-hidden="true">' + I[k] + '</svg>'; }
var OUT = '<svg class="out" width="13" height="13" viewBox="0 0 13 13" aria-hidden="true"><path d="M3 10 10 3M4.5 2.5h6v6" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';
// 지금 있는 자리를 가리키는 바늘
function needle(x, y, deg, s) { return '<g transform="translate(' + f1(x) + ' ' + f1(y) + ') rotate(' + deg + ') scale(' + s + ')"><path d="M0 0C-2.2-7-2.6-20-2.2-27c.2-3 4.2-3 4.4 0 .4 7 0 20-2.2 27z" fill="#1B2527" stroke="#F7F8F5" stroke-width="1.1" stroke-opacity=".9"/><path d="M0-27.5v4.5" stroke="#F7F8F5" stroke-width="1.3" stroke-linecap="round"/></g>'; }
// 바늘땀: n/tot만큼 꿰매 나간다. 시작 x0, 끝 x1, 높이 y
function stitches(x0, x1, y, n, tot, col) {
  var x = x0 + (x1 - x0) * n / tot, s = '', i, a, b, g;
  if (tot <= 40) {
    g = (x1 - x0) / tot;
    for (i = 0; i < tot; i++) { a = x0 + g * i + 1.5; b = x0 + g * (i + 1) - 1.5; if (b - a < 2) b = a + 2; s += '<path d="M' + f1(a) + ' ' + y + 'H' + f1(b) + '" stroke="' + (i < n ? col : '#8D9A92') + '" stroke-width="' + (i < n ? 4 : 2) + '"/>'; }
  } else s = '<path d="M' + x0 + ' ' + y + 'H' + x1 + '" stroke="#8D9A92" stroke-width="2"/><path d="M' + x0 + ' ' + y + 'H' + f1(x) + '" stroke="' + col + '" stroke-width="4" stroke-dasharray="9 5"/>';
  return s + needle(Math.max(x0 + 2, x) + 25, y, -91, .98);
}
function dk(el, b) { var f = fam(b); el.style.setProperty('--p', f.p); el.style.setProperty('--m', f.m); el.style.setProperty('--d', f.d); }
function swatch(f, on) {
  return '<svg class="sw" viewBox="0 0 24 26" aria-hidden="true"><path d="M2 3 22 1.5 21 24 3.5 25z" fill="' + (on ? f.m : '#FBFCFA') + '" stroke="' + f.d + '" stroke-width="2"' + (on ? '' : ' stroke-dasharray="4 2.6"') + '/>' + (on ? '<path d="M7 13.5l4 4 6.5-9" fill="none" stroke="#1B2527" stroke-width="2.6"/>' : '') + '</svg>';
}
