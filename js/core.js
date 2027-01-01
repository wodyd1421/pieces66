// 저장, 책 정보, 본문, 오늘 읽을 곳, 낱말 찾기.
// 갤럭시 A10e의 옛 크롬(74)에서도 돌아야 하므로 ?. 과 ?? 를 쓰지 않는다.
'use strict';
var ACT = {};        // 단추 이름 → 하는 일 (pages.js와 app.js에서 채운다)

/* ===== 책 ===== */
// 대한성서공회 읽기 사이트 주소에 쓰는 책 부호
var USFM = ('GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL ' +
  'MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV').split(' ');
function nm(b) { return BOOKS[b - 1][0]; }
function nch(b) { return BOOKS[b - 1][2].length; }
function nvs(b, c) { return BOOKS[b - 1][2][c - 1]; }
function un(b) { return b === 19 ? '편' : '장'; }
function ref(b, c) { return nm(b) + ' ' + c + un(b); }
function comma(n) { return String(n).replace(/(\d)(?=\d{3}$)/, '$1,'); }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function step(b, c, d) {
  c += d;
  if (c < 1) { b--; if (b < 1) return null; c = nch(b); }
  if (c > nch(b)) { b++; if (b > 66) return null; c = 1; }
  return [b, c];
}
function inBible(b, c) { return b >= 1 && b <= 66 && c >= 1 && c <= nch(b); }
function gaeUrl(b, c, v) { return 'https://bible.bskorea.or.kr/bible/NKRV/' + USFM[b - 1] + '.' + c + (v ? '.' + v : ''); }

/* ===== 저장 ===== */
var KEY = 'pieces66';
function blank() {
  return {
    ver: 1,
    pos: null,             // 읽던 곳 {b, c, v, done}
    today: null,           // 오늘 읽을 곳 {d, list: [[b, c, v]]}
    read: {},              // 읽은 장 {책: '0110…'}
    marks: {}, bms: {}, memos: {},   // '책.장.절' → 색, 적은 때, 글
    fs: 2, rate: 1, auto: false, perDay: 3, order: 'both', words: []
  };
}
function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
function parsed(raw) { try { return JSON.parse(raw); } catch (e) { return null; } }
var raw0 = stored(), S = merge(blank(), parsed(raw0));
function merge(d, o) {
  if (!o || typeof o !== 'object') return d;
  Object.keys(d).forEach(function (k) {
    var v = o[k];
    if (v === undefined || v === null) return;
    if (d[k] !== null && (typeof v !== typeof d[k] || Array.isArray(v) !== Array.isArray(d[k]))) return;
    d[k] = v;
  });
  if (d.pos && !inBible(d.pos.b, d.pos.c)) d.pos = null;
  if (d.today && !Array.isArray(d.today.list)) d.today = null;
  if (!(d.fs >= 0 && d.fs < 6)) d.fs = 2;
  if (!(d.rate >= 0 && d.rate < 4)) d.rate = 1;
  if (!(d.perDay >= 0 && d.perDay <= 5)) d.perDay = 3;
  if (['both', 'ot', 'nt'].indexOf(d.order) < 0) d.order = 'both';
  return d;
}
var saveT = 0, saveFail = false;
function saveNow() {
  clearTimeout(saveT); saveT = 0;
  try {
    var now = stored();
    if (now !== raw0 && now) S = blend(merge(blank(), parsed(raw0)), merge(blank(), parsed(now)));
    now = JSON.stringify(S); localStorage.setItem(KEY, now); raw0 = now; saveFail = false;
  } catch (e) { if (!saveFail) { saveFail = true; if (window.toast) toast('기록을 저장하지 못했습니다. 인터넷 앱의 시크릿 창이 아닌지 봐 주세요.'); } }
}
// 창을 두 개 열어 두었을 때: 다른 창이 그새 저장한 기록에, 이 창에서 바꾼 것만 얹는다
function blend(was, now) {
  var out = now, k, b, i, s;
  Object.keys(S).forEach(function (f) {
    if (f === 'marks' || f === 'bms' || f === 'memos') {
      for (k in S[f]) if (S[f][k] !== was[f][k]) out[f][k] = S[f][k];
      for (k in was[f]) if (!(k in S[f])) delete out[f][k];
    } else if (f === 'read') {
      for (b in S.read) if (S.read[b] !== was.read[b]) {
        for (s = '', i = 0; i < nch(b); i++) { k = S.read[b].charAt(i) || '0'; s += k !== ((was.read[b] || '').charAt(i) || '0') ? k : (out.read[b] || '').charAt(i) || '0'; }
        out.read[b] = s;
      }
    } else if (JSON.stringify(S[f]) !== JSON.stringify(was[f])) out[f] = S[f];
  });
  return out;
}
// 다른 창에서 바뀐 기록을 읽어 온다. 바뀐 것이 있으면 true
function refresh() {
  if (saveT) { saveNow(); return true; }
  var now = stored();
  if (!now || now === raw0) return false;
  S = merge(blank(), parsed(now)); raw0 = now; return true;
}
function save() { if (!saveT) saveT = setTimeout(saveNow, 400); }
window.addEventListener('pagehide', function () { if (saveT) saveNow(); });
document.addEventListener('visibilitychange', function () { if (document.hidden && saveT) saveNow(); });

/* ===== 읽은 장 ===== */
function isRead(b, c) { return (S.read[b] || '').charAt(c - 1) === '1'; }
function setRead(b, c, on) {
  var a = (S.read[b] || '').split(''), i;
  for (i = 0; i < nch(b); i++) if (a[i] !== '1') a[i] = '0';
  a[c - 1] = on ? '1' : '0';
  S.read[b] = a.slice(0, nch(b)).join(''); save();
}
function nRead(b) { var s = S.read[b] || '', n = 0; for (var i = 0; i < nch(b); i++) if (s.charAt(i) === '1') n++; return n; }
function sum(a, z, f) { var n = 0; for (var i = a; i <= z; i++) n += f(i); return n; }

/* ===== 오늘 읽을 곳 ===== */
function dayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function pickDay() {
  var n = S.perDay, out = [], nt, ot;
  function take(from, to, k) {
    for (var b = from; b <= to && k > 0; b++) for (var c = 1; c <= nch(b) && k > 0; c++) if (!isRead(b, c)) { out.push([b, c, 1]); k--; }
    return k;
  }
  if (!n) return out;
  if (S.order === 'ot') take(1, 66, n);
  else if (S.order === 'nt') { var left = take(40, 66, n); if (left) take(1, 39, left); }
  else {
    // 구약과 신약 함께: 셋 가운데 하나는 신약. 하루 한 장이면 하루씩 번갈아 읽는다.
    nt = n === 1 ? new Date().getDate() % 2 : Math.max(1, Math.round(n / 3)); ot = n - nt;
    var l1 = take(1, 39, ot), at = out.length, l2 = take(40, 66, nt + l1);
    if (l2) { var more = [], was = out; out = []; take(1, 39, ot + l2); more = out; out = more.concat(was.slice(at)); }
  }
  return out;
}
function today() {
  if (!S.perDay) return [];
  if (!S.today || S.today.d !== dayKey()) { S.today = { d: dayKey(), list: pickDay() }; save(); }
  return S.today.list;
}
function inToday(b, c) { var l = today(); for (var i = 0; i < l.length; i++) if (l[i][0] === b && l[i][1] === c) return l[i]; return null; }

/* ===== 본문 ===== */
var TEXT = {}, loading = {}, TITLES = [];      // TITLES: 시편의 표제 (예: 다윗의 시)
function book(b) {
  if (TEXT[b]) return Promise.resolve(TEXT[b]);
  if (loading[b]) return loading[b];
  function get(n) { return fetch('data/krv/' + n + '.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  return loading[b] = Promise.all([get((b < 10 ? '0' : '') + b), b === 19 ? get('psalm-titles') : null]).then(function (j) { delete loading[b]; if (j[1]) TITLES = j[1]; return TEXT[b] = j[0]; }, function (e) { delete loading[b]; throw e; });
}
// 한 장의 절. 앞 절에 합쳐진 절('=')은 {v, to}로 묶는다.
function chapter(b, c) {
  var out = [];
  TEXT[b][c - 1].forEach(function (t, i) {
    if (t === '=' && out.length) out[out.length - 1].to = i + 1;
    else out.push({ v: i + 1, to: i + 1, t: t });
  });
  return out;
}
function vLabel(x) { return x.to > x.v ? x.v + '-' + x.to : String(x.v); }
function verse(b, c, v) { return chapter(b, c).filter(function (x) { return x.v <= v && v <= x.to; })[0]; }

/* ===== "요 3:16", "시편 23편" 읽기 ===== */
var alias = {};
BOOKS.forEach(function (bk, i) { alias[bk[0]] = alias[bk[1]] = i + 1; });
[['요한1서', 62], ['요한2서', 63], ['요한3서', 64], ['계시록', 66], ['행전', 44], ['애가', 25], ['마태', 40], ['마가', 41], ['누가', 42],
  ['요한', 43], ['로마', 45], ['갈라디아', 48], ['에베소', 49], ['빌립보', 50], ['골로새', 51], ['히브리', 58], ['야고보', 59], ['고린도전', 46], ['고린도후', 47], ['요1서', 62], ['요2서', 63], ['요3서', 64]
].forEach(function (x) { alias[x[0]] = x[1]; });
var TAIL = '\\s*(\\d{1,3})?\\s*(?:[장편:.\\s]\\s*(\\d{1,3})?\\s*절?)?\\s*$';
var REFS = [new RegExp('^\\s*([가-힣]+)' + TAIL), new RegExp('^\\s*([가-힣]+[1-3][가-힣]+)' + TAIL)];
function parseRef(q) {
  var m = REFS[0].exec(q) || REFS[1].exec(q), b = m && alias[m[1]], c, v;
  if (!b) return null;
  if (!m[2]) return m[1].length > 1 || BOOKS[b - 1][1] !== m[1] ? { b: b } : null;
  c = +m[2]; v = m[3] ? +m[3] : 0;
  if (nch(b) === 1 && c > 1 && !v) { v = c; c = 1; }
  if (!inBible(b, c) || v > nvs(b, c)) return null;
  return { b: b, c: c, v: v };
}

/* ===== 낱말 찾기 ===== */
// 개역한글의 옛 맞춤법을 몰라도 찾도록 글자를 하나씩 맞춘다 (글자 수는 그대로라 자리도 그대로다)
var FOLD = { '찌': '지', '찐': '진', '꾼': '군', '읍': '습' };
function fold(s) { return s.replace(/[찌찐꾼읍]/g, function (c) { return FOLD[c]; }).toLowerCase(); }
var searchId = 0;
function search(q, from, to, onProgress) {
  var id = ++searchId, words = fold(q).split(/\s+/).filter(Boolean), hits = [], b = from, done = 0, n = to - from + 1;
  function scan(b) {
    for (var c = 1; c <= nch(b); c++) chapter(b, c).forEach(function (x) {
      var f = fold(x.t);
      for (var i = 0; i < words.length; i++) if (f.indexOf(words[i]) < 0) return;
      hits.push([b, c, x.v, x.t, vLabel(x)]);
    });
  }
  // 책을 여섯 권씩 미리 받으면서 차례로 훑는다
  function next() {
    if (id !== searchId) return Promise.resolve(null);
    if (b > to) return Promise.resolve({ words: words, hits: hits });
    for (var k = b + 1; k <= Math.min(to, b + 5); k++) book(k).catch(function () { });
    return book(b).then(function () {
      if (id !== searchId) return null;
      scan(b); b++; done++;
      if (onProgress) onProgress(done / n);
      return done % 8 ? next() : new Promise(function (r) { setTimeout(r, 0); }).then(next);
    });
  }
  return next();
}
function marked(t, words) {
  var f = fold(t), i = 0, s = '';
  while (i < t.length) {
    var at = -1, len = 0;
    words.forEach(function (w) { var p = f.indexOf(w, i); if (p >= 0 && (at < 0 || p < at || (p === at && w.length > len))) { at = p; len = w.length; } });
    if (at < 0) break;
    s += esc(t.slice(i, at)) + '<b>' + esc(t.slice(at, at + len)) + '</b>'; i = at + len;
  }
  return s + esc(t.slice(i));
}
