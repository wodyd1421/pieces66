// 화면: 홈, 읽기, 책 찾기, 낱말 찾기, 표시한 절, 설정
'use strict';

var INK = [['Y', '노랑', '#F6DF98'], ['R', '분홍', '#F3CBC8'], ['G', '초록', '#D3DEB4'], ['B', '파랑', '#C4D8E0']];
function ink(k) { for (var i = 0; i < 4; i++) if (INK[i][0] === k) return INK[i]; return INK[0]; }

/* ===== 홈 ===== */
function home() {
  var W = G.W, H = G.H, p = place(), b = p.b, c = p.c, v = p.v, f = fam(b), n = nRead(b), t = nch(b), side = G.side,
    l = today(), rest = l.filter(function (x) { return x[0] !== b || x[1] !== c; }), did = l.filter(function (x) { return isRead(x[0], x[1]); }).length, mine = l.length > rest.length,
    rw = side ? Math.round(Math.min(440, Math.max(264, W * .4))) : W, lw = side ? W - rw : W, all = sum(1, 66, nRead), gap = G.slim ? 14 : 22,
    hd = G.big ? 64 : 52, tools = G.big ? 112 : 86, row = H > 700 ? 54 : 46, day = l.length ? 44 + Math.max(1, rest.length) * row + 14 : 0, name = ref(b, c),
    min = 232, h, now, lh = G.big ? 42 : 36, pf = G.big ? 26 : 22, line, go1 = '#read/' + b + '.' + c + (v > 1 ? '.' + v : '');
  h = side ? Math.max(H, hd + tools + day, min) : Math.max(H, hd + tools + day + min);
  now = side ? Math.max(H, min) : h - hd - tools - day;
  var qh = G.big ? quiltRows(lw) * 48 : 0;
  // 큰 화면에서는 빈자리에 66권을 꿰맨 조각보를 펼쳐 보인다
  if (qh && now - qh < min + lh * 2 + 40) qh = 0;
  if (qh) { qh = Math.round(Math.min(qh * 1.35, now - Math.min(now - qh, min + lh * 5 + 50))); now -= qh; }
  line = Math.max(0, Math.min(side || G.big ? 9 : 4, Math.floor((now - min - (G.big ? 58 : 4)) / lh)));
  var head = p.fresh ? '여기서 시작해요' : p.next ? '이어서 읽을 곳' : v > 1 ? '읽던 곳, ' + v + '절' : '읽던 곳';
  if (mine && !p.fresh && !G.slim) head += '<span class="tag">오늘 읽을 곳</span>';
  var top = { d: 'r', t: [-4], k: [{ w: rw - 104, pad: [0, 8, 0, gap - 2], icls: 'nmw', html: '<span class="name" style="font-size:' + fit('예순여섯 조각', rw - 104 - gap - 12, G.big ? 23 : 20) + 'px">예순여섯 조각</span>', bg: MOSI[2] },
    cell({ w: 104, href: '#settings', bg: MOSI[1] }, 'set', '설정', 104, hd)] };
  var main = { pad: [now > 330 ? 20 : 12, gap, (now > 330 ? 20 : 14) + (side ? h - Math.max(H, min) : 0), gap], icls: 'now', bg: f.p, html:
    '<a class="go" href="' + go1 + '"><span class="h-sec">' + head + '</span><h1 style="font-size:' + fit(name, lw - gap * 2 - 4, now > 420 && lw > 420 ? 64 : 46) + 'px">' + name + '</h1>' +
    '<span class="cnt">' + (G.slim ? '' : nm(b) + ' ') + t + un(b) + ' 가운데 ' + n + un(b) + ' 읽음</span>' +
    '<svg class="thr" width="' + (lw - gap * 2) + '" height="26" aria-hidden="true">' + stitches(0, lw - gap * 2 - 24, 13, n, t, f.d) + '</svg>' +
    (line > 0 ? '<p class="pre" id="pre" style="-webkit-line-clamp:' + line + ';max-height:' + line * lh + 'px;font-size:' + pf + 'px;line-height:' + lh + 'px"></p>' : '') + '</a>' +
    '<span class="btns"><a class="btn b1" href="' + go1 + '">' + (p.fresh || p.next ? '읽기' : '이어 읽기') + '</a><a class="btn b2" href="#listen/' + b + '.' + c + '.' + v + '">' + ic('ear') + '듣기</a></span>' };
  var list = { pad: [12, 10, 2, gap], icls: 'today', bg: MOSI[0], html:
    '<span class="h-sec">' + (did === l.length ? '오늘 읽을 곳을 다 읽었습니다' : '오늘 읽을 곳 <span class="sm">' + (G.slim ? did + ' / ' + l.length + '장' : l.length + '장 가운데 ' + did + '장 읽음') + '</span>') + '</span><span class="ls">' +
    rest.map(function (x) { var on = isRead(x[0], x[1]), nn = ref(x[0], x[1]); return '<a style="height:' + row + 'px;font-size:' + fit(nn, rw - gap - 46 - (on || x[2] > 1 ? 80 : 10), 20) + 'px" href="#read/' + x[0] + '.' + x[1] + (x[2] > 1 && !on ? '.' + x[2] : '') + '/today">' + swatch(fam(x[0]), on) + nn + '<span class="sm">' + (on ? '읽음' : x[2] > 1 ? x[2] + '절까지' : '') + '</span></a>'; }).join('') + '</span>' };
  function three(w, hh) {
    return [cell({ w: 1, href: '#find', bg: MOSI[3], aria: '책 찾기. 1,189장 가운데 ' + comma(all) + '장 읽음' }, 'cloth', '책 찾기', w, hh, 17),
      cell({ w: 1, href: '#search', bg: MOSI[2] }, 'find', '낱말 찾기', w, hh, 17), cell({ w: 1, href: '#kept', bg: MOSI[1] }, 'mark', '표시한 절', w, hh, 17)];
  }
  var tree, k;
  if (side) {
    // 가로 화면: 왼쪽에 읽던 곳, 오른쪽에 오늘 읽을 곳과 단추
    top.w = hd; k = [top];
    if (day) { list.w = h - hd - tools; k.push(list); var tl = R([5, -5], three(rw / 3, tools)); tl.w = tools; k.push(tl); }
    else { var st = C([4, -4], three(rw, (h - hd) / 3)); st.w = h - hd; k.push(st); }
    var col = C([-3, 3], k); col.w = rw;
    if (qh) { main.w = now; main = C([5], [main, quilt(lw, qh)]); }
    main.w = lw; tree = R([8], [main, col]);
  } else {
    top.w = hd; main.w = now; k = [top, main];
    if (day) { list.w = day; k.push(list); }
    if (qh) k.push(quilt(W, qh));
    var tr = R([5, -5], three(W / 3, tools)); tr.w = tools; k.push(tr);
    tree = C([4, -5, 4, -4], k);
  }
  lay($('home'), tree, W, h);
  dk($('home'), b);
  if (line > 0) book(b).then(function () {
    var e = $('pre'), s = '', i, x; if (!e) return;
    // 자리가 남으면 다음 절도 이어서 보여 준다
    for (i = v; i <= nvs(b, c) && s.length < line * Math.min(lw / pf, 34); i++) { x = verse(b, c, i); if (x && x.v >= Math.min(v, x.v) && (i === v || x.v === i)) s += (s ? ' ' : '') + x.t; }
    e.textContent = s;
  }, function () { });
}

// 66권을 줄임말로 늘어놓은 조각보. 큰 화면의 홈에만 나온다.
function quiltRows(w) { return Math.ceil(66 / Math.min(11, Math.floor(w / 62))); }
function quilt(w, h) {
  var rows = quiltRows(w), cs = Math.ceil(66 / rows), T = [3, -3, 2, -2, 3, -2], out = [], r, i, k, b, f, n, t;
  for (r = 0; r < rows; r++) {
    for (k = [], i = 0; i < cs; i++) {
      b = r * cs + i + 1;
      if (b > 66) { k.push({ w: 1, bg: MOSI[2] }); continue; }
      f = fam(b); n = nRead(b); t = nch(b);
      k.push({ w: 1, href: '#find/' + b, icls: 'ctr', pad: [2, 2, 2, 2], bg: n === t ? f.m : n ? f.p : MOSI[(b * 7 + b % 3) % 5], aria: nm(b) + ', ' + t + un(b) + (n === t ? ' 다 읽음' : ' 가운데 ' + n + un(b) + ' 읽음'), attr: ' title="' + nm(b) + '"', html: '<span class="lb" style="font-size:18px">' + BOOKS[b - 1][1] + '</span>' });
    }
    out.push({ w: 1, d: 'r', t: k.map(function (_, i) { return T[(r + i * 2 + (i >> 1)) % 6]; }), k: k });
  }
  var q = C(out.map(function (_, i) { return [2, -2, 1, -1][i % 4]; }), out); q.w = h; return q;
}

/* ===== 읽기 ===== */
function reading() { dk($('read'), V.b); verses(); botbar(); }
function stepTxt(d, w) { var s = step(V.b, V.c, d); return s && !G.slim ? w + ' ' + (s[0] === V.b ? s[1] + un(s[0]) : '책') : w; }
// 제목 조각. 이름이 긴 책은 장 수를 아랫줄로 내려 글씨가 작아지지 않게 한다.
function titleLeaf(w, h) {
  var name = ref(V.b, V.c), room = w - 42, fs = fit(name, room, 22), sub = V.m === 'listen' ? '컴퓨터가 만든 음성' : '개역한글', two = fs < 19, t = two ? nm(V.b) : name;
  if (two) { fs = fit(t, room, 22); sub = '<b class="lb">' + V.c + un(V.b) + '</b>'; }
  if (h < 48) { t = name; fs = fit(t, room, 20); sub = ''; }
  return { href: '#find/' + V.b, icls: 'ctr', pad: [3, 4, 4, 4], aria: name + ', 다른 책과 장 찾기', bg: MOSI[2], html: '<span class="ttl" style="font-size:' + fs + 'px">' + t + '<svg width="15" height="10" viewBox="0 0 15 10" aria-hidden="true"><path d="M1.5 1.5h12L7.5 9z" fill="currentColor"/></svg></span>' + (sub ? '<span class="sm" style="font-size:' + (two ? 15 : fit(sub, w - 16, 15)) + 'px">' + sub + '</span>' : '') };
}
function row(t, k) { return { d: 'r', t: t, k: k }; }
function homeLeaf(w, h) { return cell({ w: w, act: 'home', bg: MOSI[1] }, 'home', '처음', w, h); }
function sizeLeaf(d, w, h) {
  var t = d < 0 ? '작게' : '크게', o = { w: w, act: 'fs', val: d, icls: 'ctr', pad: [3, 2, 3, 2], aria: '글자 ' + t, bg: MOSI[d < 0 ? 0 : 1] }, g = '<span class="ga" style="font-size:' + (d < 0 ? 18 : 26) + 'px">가</span>';
  if (h >= 56) o.html = g + '<span class="lb">' + t + '</span>'; else if (w >= 84) { o.icls += ' row'; o.html = g + '<span class="lb" style="margin-left:7px">' + t + '</span>'; } else o.html = '<span class="lb">' + t + '</span>';
  return o;
}
function gaeLeaf(w, h, v) {
  var o = { w: w, href: gaeUrl(V.b, V.c, v), ext: 1, icls: 'ctr', pad: [3, 2, 3, 2], bg: MOSI[2], aria: (v ? '이 절을' : ref(V.b, V.c)) + ' 개역개정으로 보기. 대한성서공회 사이트가 열립니다' };
  if (w < 90 && h < 62) o.html = '<span class="lb" style="font-size:' + fit('개역개정', w - 8, 16) + 'px">개역개정</span>';
  else if (h >= 62 && !v) o.html = '<span class="lb" style="height:26px;line-height:26px;font-size:' + fit('개역개정', w - 12, 16) + 'px">개역개정</span><span class="lb" style="margin-top:4px">보기' + OUT + '</span>';
  else { var t = w >= 132 ? '개역개정 보기' : '개역개정', z = fit(t, w - 32, 16); o.html = '<span class="lb" style="font-size:' + z + 'px">' + t + OUT + '</span>'; }
  return o;
}
function topRow(h) {
  var w = G.W, a = G.slim ? 54 : 62, z = G.slim ? 0 : G.short ? 52 : 56;
  var t = titleLeaf(w - a - z * 2, h); t.w = w - a - z * 2;
  return row([4, -4, 3], [homeLeaf(a, h), t].concat(z ? [sizeLeaf(-1, z, h), sizeLeaf(1, z, h)] : []));
}
function botbar() {
  var f = fam(V.b), m = V.m, ready = !!TEXT[V.b], k, cur;
  function readRow(h) {
    var w = G.W / 4;
    return row([5, -5, 5], [cell({ w: w, act: 'go', val: -1, bg: MOSI[1] }, 'left', stepTxt(-1, '이전'), w, h), cell({ w: w * .88, act: 'ear', bg: f.m }, 'ear', '듣기', w * .88, h), gaeLeaf(w * 1.12, h), cell({ w: w, act: 'go', val: 1, bg: MOSI[0] }, 'right', stepTxt(1, '다음'), w, h)]);
  }
  if (m === 'verse' && V.v && ready) {
    k = vkey(); cur = S.marks[k];
    var nameV = ref(V.b, V.c) + ' ' + vLabel(verse(V.b, V.c, V.v)) + '절',
      head = function (w) { return function (h) { var z = w < 260 ? 62 : 92; return row([4], [{ w: w - z, pad: [0, 6, 0, 14], icls: 'nmw', bg: MOSI[2], html: fit(nameV, w - z - 26, 20) >= 15 ? '<span class="h-sec" style="font-size:' + fit(nameV, w - z - 26, 20) + 'px;white-space:nowrap">' + nameV + '</span>' :
        '<span class="h-sec" style="font-size:' + fit(nm(V.b), w - z - 24, 16) + 'px;line-height:1.25;white-space:nowrap">' + nm(V.b) + '<br>' + nameV.slice(nm(V.b).length + 1) + '</span>' }, cell({ w: z, act: 'close', bg: MOSI[1] }, 'stop', '닫기', z, h)]); }; },
      // 칠해 둔 색을 다시 누르면 지워진다
      inks = function (w) { return function () {
        var lead = w >= 300, u = w / (lead ? 4.76 : 4);
        return row([3, -4, 4, -3], (lead ? [word({ w: u * .76, bg: MOSI[4] }, '색칠', u * .76 + 4)] : []).concat(INK.map(function (y) {
          var on = cur === y[0];
          return word({ w: u, act: 'dye', val: on ? '' : y[0], cls: on ? 'inked' : '', bg: y[2], aria: on ? y[1] + ' 지우기' : y[1] + '으로 칠하기' }, on ? '지우기' : y[1], u + 8);
        }))); }; },
      A = function (w, h) { return [cell({ w: w, act: 'bm', bg: S.bms[k] ? f.m : MOSI[0] }, 'mark', S.bms[k] ? '꽂아 둠' : '책갈피', w, h), cell({ w: w, act: 'memo', bg: S.memos[k] ? f.m : MOSI[4] }, 'note', '노트', w, h)]; },
      Z = function (w, h) { return [cell({ w: w, act: 'copy', bg: MOSI[1] }, 'copy', '복사', w, h), cell({ w: w, act: 'send', bg: MOSI[0] }, 'send', '보내기', w, h)]; },
      from = function (w, h) { return cell({ w: w, act: 'from', icls: 'on-d', bg: f.d }, 'ear', w < 190 ? '듣기' : '여기부터 듣기', w, h, w < 190 ? 17 : 18); };
    bars('rtop', 'rbot', G.H < 420 ? null : [[64, 50, topRow]], [[50, 42, head(G.W)], [54, 44, inks(G.W)], [78, 54, function (h) { var w = G.W / 4; return row([-4, 4, -3], A(w, h).concat(Z(w, h))); }], [58, 46, function (h) { return row([5], [from(G.W * .55, h), gaeLeaf(G.W * .45, h, V.v)]); }]],
      [[46, head(G.rw)], [44, inks(G.rw)], [50, function (h) { return row([4], A(G.rw / 2, h)); }], [50, function (h) { return row([-4], Z(G.rw / 2, h)); }], [46, function (h) { return from(G.rw, h); }], [44, function (h) { return gaeLeaf(G.rw, h, V.v); }]]);
    return;
  }
  if (m === 'listen' && ready) {
    var prog = function (w) { return function (h) {
        var nar = G.slim || w < 300, x0 = (nar ? 88 : 118) + (L.n > 99 ? 24 : 0);
        return { pad: [0, 0, 0, 0], bg: MOSI[2], html: '<span class="lb cntv" style="line-height:' + h + 'px;font-size:' + (nar ? 16 : 18) + 'px">' + (L.wait ? '준비 중' : L.say + '절 <span class="of">/ ' + L.n + '</span>') + '</span><svg width="' + w + '" height="' + f1(h) + '" aria-hidden="true" style="position:absolute;left:0;top:0">' + stitches(x0, w - 30, f1(h / 2), L.say, L.n || 1, f.d) + '</svg>' };
      }; },
      play = function (w, h) { var t = L.playing ? '멈춤' : !L.done ? '듣기' : L.next ? '다음 ' + un(L.next[0]) + ' 듣기' : '다시 듣기'; return cell({ w: w, act: 'play', icls: 'on-d', bg: f.d }, L.playing ? 'pause' : 'play', t, w, Math.min(h, 60), L.done ? 18 : 21); },
      prev = function (w, h) { return cell({ w: w, act: 'say', val: -1, bg: MOSI[1] }, 'up', '앞 절', w, h); }, next = function (w, h) { return cell({ w: w, act: 'say', val: 1, bg: MOSI[0] }, 'down', '다음 절', w, h); },
      last = function (w) { return function (h) { var r = RATES[S.rate][1]; return row([-5], [cell({ w: w * .53, act: 'rate', bg: MOSI[0], aria: '빠르기 ' + r + ', 눌러서 바꾸기' }, 'speed', w < 330 ? r : '빠르기 ' + r, w * .53, h), cell({ w: w * .47, act: 'close', bg: MOSI[3] }, 'stop', '그만 듣기', w * .47, h)]); }; };
    bars('rtop', 'rbot', [[64, 50, topRow]], [[50, 38, prog(G.W)], [80, 54, function (h) { return row([6, -6], [prev(G.W * .29, h), play(G.W * .42, h), next(G.W * .29, h)]); }], [56, 46, last(G.W)]],
      [[58, function (h) { return titleLeaf(G.rw, h); }], [42, prog(G.rw)], [62, function (h) { return play(G.rw, h); }], [54, function (h) { return row([4], [prev(G.rw / 2, h), next(G.rw / 2, h)]); }], [48, last(G.rw)]]);
    return;
  }
  bars('rtop', 'rbot', [[64, 50, topRow]], [[80, 50, readRow]], [
    [60, function (h) { return titleLeaf(G.rw, h); }],
    [54, function (h) { return row([4], [homeLeaf(G.rw / 2, h), gaeLeaf(G.rw / 2, h)]); }],
    [50, function (h) { return row([-3], [sizeLeaf(-1, G.rw / 2, h), sizeLeaf(1, G.rw / 2, h)]); }],
    [58, function (h) { return row([4], [cell({ w: 1, act: 'go', val: -1, bg: MOSI[1] }, 'left', stepTxt(-1, '이전'), G.rw / 2, h), cell({ w: 1, act: 'go', val: 1, bg: MOSI[0] }, 'right', stepTxt(1, '다음'), G.rw / 2, h)]); }],
    [54, function (h) { return cell({ act: 'ear', bg: f.m }, 'ear', '듣기', G.rw, h, 18); }]]);
}
function verses() {
  var el = $('text'), m = V.m, s = V.b === 19 && TITLES[V.c - 1] ? '<p class="ptitle">' + esc(TITLES[V.c - 1]) + '</p>' : '';
  el.className = 'text';
  chapter(V.b, V.c).forEach(function (x) {
    var k = vkey(x.v), c = S.marks[k], t = esc(x.t);
    s += '<div class="v' + (m === 'listen' && x.v === L.say ? ' say' : '') + (m === 'verse' && x.v === V.v ? ' sel' : '') + '" role="button" tabindex="0" data-act="pick" data-val="' + x.v + '">' +
      (S.bms[k] ? '<span class="bm"></span>' : '') + '<span class="n">' + vLabel(x) + '</span><span class="t">' + (c ? '<mark style="background:' + ink(c)[2] + '">' + t + '</mark>' : t) + (S.memos[k] ? '<span class="memo">' + esc(S.memos[k]).replace(/\n/g, '<br>') + '</span>' : '') + '</span></div>';
  });
  fill(el, s + '<div class="end" id="end"></div>'); endBox();
}
// 장 끝: 읽음 표시, 다음에 읽을 곳, 개역개정, 가까운 장
function endBox() {
  var el = $('end'); if (!el) return;
  var tw = $('text').clientWidth || G.w, b = V.b, c = V.c, on = isRead(b, c), t = nch(b), n = Math.min(Math.max(3, Math.min(9, Math.floor(tw / 72))), t), a = Math.max(1, Math.min(c - (n >> 1), t - n + 1)), k = [], f = fam(b), x = step(b, c, 1), i, nx = null, l;
  if (V.plan) { l = today().filter(function (y) { return !isRead(y[0], y[1]) && (y[0] !== b || y[1] !== c); }); i = today().map(function (y) { return y[0] + '.' + y[1]; }); l = l.filter(function (y) { return i.indexOf(y[0] + '.' + y[1]) > i.indexOf(b + '.' + c); }).concat(l); nx = l[0] ? { h: '#read/' + l[0][0] + '.' + l[0][1] + '/today', s: '오늘 읽을 곳', t: ref(l[0][0], l[0][1]) } : { h: '#home', s: '오늘 읽을 곳을 다 읽었습니다', t: '처음으로' }; }
  else if (x) nx = { h: '#read/' + x[0] + '.' + x[1], s: '이어서 읽기', t: ref(x[0], x[1]) };
  fill(el, '<button class="done' + (on ? ' on' : '') + '" data-act="toggle" aria-pressed="' + on + '">' + swatch(f, on) + '<span>' + (on ? '다 읽은 ' + un(b) + '입니다' : '다 읽었으면 눌러 주세요') + '</span></button>' +
    (nx ? '<a class="next" data-rep href="' + nx.h + '"><span><span class="sm">' + nx.s + '</span><b style="font-size:' + fit(nx.t, tw - 110, 24) + 'px">' + nx.t + '</b></span>' + ic('right') + '</a>' : '') +
    '<a class="gae" href="' + gaeUrl(b, c) + '" target="_blank" rel="noopener noreferrer"><span><b>개역개정으로 보기' + OUT + '</b><span class="sm">대한성서공회 사이트의 ' + ref(b, c) + '이 열립니다</span></span></a>' +
    '<h2>' + nm(b) + ' ' + t + un(b) + ' 가운데 ' + nRead(b) + un(b) + ' 읽음</h2><div id="near"></div><p class="src">성경전서 개역한글판, 대한성서공회 1961</p>');
  for (i = a; i < a + n; i++) k.push({ w: i === c ? 1.3 : 1, href: '#read/' + b + '.' + i, icls: 'ctr', pad: [2, 2, 2, 2], bg: isRead(b, i) ? f.m : MOSI[i % 5], attr: ' data-rep', aria: i + un(b) + (isRead(b, i) ? ', 읽음' : ''), html: '<span class="lb" style="font-size:' + fit(i + un(b), tw / (n + .3) - 12, i === c ? 21 : 18) + 'px">' + i + un(b) + '</span>' });
  lay($('near'), R([5, -5, 4, -5, 5, -4, 5, -5], k), tw, 64);
}
function toVerse(v, smooth) {
  var x = verse(V.b, V.c, v), e = x && document.querySelector('#text .v[data-val="' + x.v + '"]'); if (!e) return;
  var y = Math.max(0, e.getBoundingClientRect().top + window.pageYOffset - G.top - (V.m === 'listen' ? Math.min(70, G.H * .12) : 14));
  if (x.v === 1) y = 0;
  if (smooth) window.scrollTo({ top: y, behavior: 'smooth' }); else window.scrollTo(0, y);
}
// 장을 넘기는 이음은 지나온 길에 쌓지 않아, '뒤로'를 누르면 들어온 곳으로 돌아간다
document.addEventListener('click', function (e) {
  var a = e.target.closest('a[href^="#"]');
  if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); go(a.getAttribute('href'), a.hasAttribute('data-rep')); }
});

/* ===== 책 찾기 ===== */
// 이름 길이에 맞춰 한 줄에 둘에서 일곱씩, 왼쪽에서 오른쪽으로 성경 차례대로 놓는다
function bookRows(from, to, w) {
  var rows = [], row = [], use = 0, b, most = Math.max(2, Math.min(7, Math.floor(w / 104)));
  function need(b) { return Math.max(96, nm(b).length * 19 * .95 + 24); }
  for (b = from; b <= to; b++) {
    if (row.length && (row.length === most || use + need(b) > w)) { rows.push(row); row = []; use = 0; }
    row.push({ b: b, w: need(b) }); use += need(b);
  }
  // 마지막 줄이 반도 차지 않으면 앞줄에서 몇 권을 데려온다
  var l = rows[rows.length - 1];
  while (l && row.length < l.length - 1) row.unshift(l.pop());
  rows.push(row);
  return rows;
}
function plainTop(t, w) { return { w: w, icls: 'nmw', pad: [0, 10, 0, 16], bg: MOSI[2], html: '<span class="name" style="font-size:' + fit(t, w - 30, 22) + 'px">' + t + '</span>' }; }
function pageTop(t) { return [[62, 50, function (h) { return row([4], [homeLeaf(64, h), plainTop(t, G.W - 64)]); }]]; }
function link(href, k, t, w, h, bg) { return cell({ w: w, href: href, bg: bg }, k, t, w, h); }
function jumpLeaf(act, val, t, w) { return word({ w: w, act: act, val: val, bg: MOSI[val === 'nt' || val === 51 ? 2 : 0] }, t, w, 18); }
function find(bk) {
  var w = Math.min(G.w, 1320), body = $('fbody'), all = sum(1, 66, nRead), rh = 64, lh = 54, ph = 46, y = 0, n = bk ? nch(bk) : 0, k, c, j, i, hr = G.rw / 2;
  // 한눈에 다 보이는 큰 화면에는 건너뛰는 단추를 두지 않는다
  var OT = bk ? [] : bookRows(1, 39, w), NT = bk ? [] : bookRows(40, 66, w), fits = G.side && (bk ? 110 + Math.ceil(n / perRow()) * 56 : lh + ph * 2 + (OT.length + NT.length) * rh) <= G.H;
  var title = bk ? '몇 ' + un(bk) + '을 읽을까요' : '책 찾기', jumps = n >= 100 && !fits ? [1, 51, 101] : [];
  if (!bk) bars('ftop', 'fbot', pageTop(title), [[58, 48, function (h) { var u = G.W / 3.6; return row([4, -4], [jumpLeaf('jump', 'ot', '구약', u), jumpLeaf('jump', 'nt', '신약', u), cell({ w: u * 1.6, href: '#search', bg: MOSI[3] }, 'find', '낱말 찾기', u * 1.6, h, 18)]); }]],
    [[62, function () { return plainTop(title, G.rw); }], [56, function (h) { return row([4], [homeLeaf(hr, h), link('#search', 'find', '낱말 찾기', hr, h, MOSI[3])]); }]].concat(fits ? [] : [[54, function () { return row([-4], [jumpLeaf('jump', 'ot', '구약', hr), jumpLeaf('jump', 'nt', '신약', hr)]); }]]));
  else bars('ftop', 'fbot', pageTop(title), [[58, 48, function (h) { var u = G.W / (jumps.length ? 1 + jumps.length * .62 : 1); return row([4, -4, 4], [cell({ w: u, href: '#find', bg: MOSI[1] }, 'cloth', '다른 책', u, h, 18)].concat(jumps.map(function (z) { return jumpLeaf('row', z, z + '편', u * .62); }))); }]],
    [[62, function () { return plainTop(title, G.rw); }], [56, function (h) { return row([4], [homeLeaf(hr, h), link('#find', 'cloth', '다른 책', hr, h, MOSI[3])]); }]].concat(jumps.length ? [[54, function () { return row([-4, 4], jumps.map(function (z) { return jumpLeaf('row', z, z + '편', G.rw / 3); })); }]] : []));
  body.innerHTML = '<div id="sheet"></div>';
  var sh = $('sheet'), here = place();
  sh.style.width = w + 'px';
  if (!bk) {
    var tree = [], T = [3, -3, 2, -2, 3, -2], tilt = [];
    tree.push({ w: lh, pad: [0, 14, 0, 16], icls: 'nmw legend', bg: MOSI[2], html: '<span><i class="key" style="background:#DBE2C9"></i><i class="key" style="background:#AFBC8C"></i>읽은 책은 물듭니다' + (w < 375 ? '' : '<span class="sm">모두 ' + comma(all) + ' / 1,189장</span>') + '</span>' });
    y = lh;
    [[1, 39, '구약 39권', 'ot'], [40, 66, '신약 27권', 'nt']].forEach(function (z) {
      var tot = sum(z[0], z[1], nch), rd = sum(z[0], z[1], nRead);
      tree.push({ w: ph, pad: [0, 16, 0, 16], icls: 'part', attr: ' id="' + z[3] + '"', bg: MOSI[3], html: '<b>' + z[2] + '</b><span>' + (w < 320 ? rd + ' / ' + tot + '장' : tot + '장 가운데 ' + rd + '장 읽음') + '</span>' }); y += ph;
      (z[0] === 1 ? OT : NT).forEach(function (r, ri) {
        tree.push({ w: rh, d: 'r', t: [T[ri % 6], T[(ri + 3) % 6], T[(ri + 1) % 6], T[(ri + 4) % 6], T[(ri + 2) % 6], T[(ri + 5) % 6]], k: r.map(function (x) {
          var b = x.b, n = nRead(b), t = nch(b), f = fam(b), st = n === t ? '다 읽음' : n ? n + ' / ' + t + un(b) : t + un(b);
          return { w: x.w, href: '#find/' + b, base: y + 9, pad: [0, 2, 0, 11], bg: n === t ? f.m : n ? f.p : MOSI[(b * 7 + b % 3) % 5], fill: n && n < t ? n / t : 0, fillc: f.d, attr: ' data-b="' + b + '"', aria: nm(b) + ', ' + t + un(b) + (n === t ? ' 다 읽음' : ' 가운데 ' + n + un(b) + ' 읽음'),
            html: '<span class="nm">' + nm(b) + '</span><span class="st">' + st + '</span>' };
        }) });
        y += rh;
      });
    });
    for (i = 1; i < tree.length; i++) tilt.push(tree[i].k && tree[i - 1].k ? [2, -2, 1, -1][i % 4] : 0);
    lay(sh, C(tilt, tree), w, y);
    var p = sh.querySelector('[data-b="' + here.b + '"]');
    if (!here.fresh) sh.insertAdjacentHTML('beforeend', '<svg class="seam" width="' + w + '" height="' + y + '" aria-hidden="true">' + needle(p.offsetLeft + p.offsetWidth - 24, p.offsetTop + p.offsetHeight - 10, 32, .8) + '</svg>');
    return;
  }
  var f = fam(bk), rn = nRead(bk), hh = 110, rows = [], TT = [3, -3, 4, -4, 2, -2, 3], cs = perRow(), ch = 56;
  for (c = 1; c <= n; c += cs) {
    k = [];
    for (j = c; j < c + cs; j++) {
      if (j > n) { k.push({ w: 1, bg: MOSI[2] }); continue; }
      var rd = isRead(bk, j), cu = !here.fresh && here.b === bk && j === here.c;
      k.push({ w: 1, href: '#read/' + bk + '.' + j, icls: 'ctr', pad: [2, 2, 2, 2], bg: rd ? f.m : MOSI[(j * 3 + j % 7) % 5], aria: j + un(bk) + (rd ? ', 읽음' : '') + (cu ? ', 읽던 곳' : ''), attr: cu ? ' id="cur"' : '', html: '<span class="no"' + (cu ? ' style="margin-right:' + (w / cs < 60 ? 12 : 20) + 'px"' : '') + '>' + j + '</span>' });
    }
    rows.push({ w: ch, d: 'r', t: k.map(function (_, i) { return TT[(c + i * 2 + (i >> 1)) % 7]; }), k: k });
  }
  var HH = hh + rows.length * ch;
  lay(sh, C([-4].concat(rows.map(function (_, i) { return [3, -3, 2, -4][i % 4]; })), [
    { w: hh, pad: [14, 16, 10, 20], icls: 'bk', bg: f.p, html: '<h1 style="font-size:' + fit(nm(bk), w - 44, 36) + 'px">' + nm(bk) + '</h1><p>' + n + un(bk) + ' 가운데 ' + rn + un(bk) + ' 읽음</p>' }].concat(rows)), w, HH);
  var e = $('cur');
  if (e) sh.insertAdjacentHTML('beforeend', '<svg class="seam" width="' + w + '" height="' + HH + '" aria-hidden="true">' + needle(e.offsetLeft + e.offsetWidth / 2 + (w / cs < 60 ? 9 : 11), e.offsetTop + e.offsetHeight / 2 + 12, 32, .9) + '</svg>');
}
function perRow() { var w = Math.min(G.w, 1320); return w < 560 ? 5 : 10; }

/* ===== 낱말 찾기, 표시한 절, 설정이 함께 쓰는 틀 ===== */
function pTop(t) {
  if (t) pTop.t = t;
  var w = G.rw / 2;
  bars('ptop', null, pageTop(pTop.t), null, [[62, function () { return plainTop(pTop.t, G.rw); }], [56, function (h) { return row([4], [homeLeaf(w, h), link('#find', 'cloth', '책 찾기', w, h, MOSI[3])]); }], [54, function (h) { return row([-4], [link('#search', 'find', '낱말 찾기', w, h, MOSI[0]), link('#kept', 'mark', '표시한 절', w, h, MOSI[4])]); }]]);
}
function page(t, cls, html) { pTop(t); var e = $('pbody'); e.className = cls; fill(e, html); window.scrollTo(0, 0); return e; }
function opts(act, list, cur) { return '<div class="opts">' + list.map(function (x) { return '<button class="opt" data-act="' + act + '" data-val="' + x[0] + '" aria-pressed="' + (String(x[0]) === String(cur)) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
function verseRow(b, c, v, label, html) { return '<a class="hit" href="#read/' + b + '.' + c + '.' + v + '"><b>' + nm(b) + ' ' + c + un(b) + ' ' + label + '절</b><span>' + html + '</span></a>'; }

var Q = { q: '', scope: 'all', res: null, shown: 0, hit: -1 };
function pSearch() {
  var back = Q.res, hit = Q.hit;
  page('낱말 찾기', 'pg', '<form id="sf" action="#search"><input id="sq" type="search" enterkeyhint="search" autocomplete="off" placeholder="예) 여호와는 나의 목자" aria-label="찾을 낱말" value="' + esc(Q.q) + '"><button class="btn b1">찾기</button></form><div id="sc"></div><div id="so" aria-live="polite"></div>');
  $('sf').addEventListener('submit', function (e) { e.preventDefault(); $('sq').blur(); runSearch($('sq').value); });
  scopes();
  if (back) { showHits(back, Q.shown); toHit(hit); } else tips();
}
function scopes() { $('sc').innerHTML = opts('scope', [['all', '성경 전체'], ['ot', '구약'], ['nt', '신약']], Q.scope); }
function tips() {
  $('so').innerHTML = (S.words.length ? '<h2>최근에 찾은 말</h2>' + S.words.map(function (w) { return '<button class="line" data-act="word" data-val="' + esc(w) + '">' + ic('find') + '<span>' + esc(w) + '</span></button>'; }).join('') + '<button class="link" data-act="words-clear">최근에 찾은 말 지우기</button>' : '') +
    '<p class="help">낱말을 띄어 쓰면 그 낱말이 모두 들어 있는 절을 찾습니다. “시 23”이나 “요 3:16”처럼 적으면 그 자리로 바로 갑니다.</p><p class="help">성경 전체에서 처음 찾을 때 본문을 한 번 받습니다. 데이터 1.3MB입니다.</p>';
}
ACT.scope = function (v) { Q.scope = v; scopes(); if (Q.q) runSearch(Q.q); };
ACT.word = function (v) { $('sq').value = v; runSearch(v); };
ACT['words-clear'] = function () { S.words = []; save(); tips(); };
ACT.more = function () { showHits(Q.res, Q.shown + 50); };
function runSearch(q) {
  q = q.replace(/\s+/g, ' ').trim(); Q.q = q; Q.res = null; Q.hit = -1;
  if (!q) { searchId++; tips(); return; }
  var r = parseRef(q), so = $('so'), top = r ? '<a class="line jump" href="' + (r.c ? '#read/' + r.b + '.' + r.c + (r.v ? '.' + r.v : '') : '#find/' + r.b) + '">' + ic('cloth') + '<span>' + (r.c ? ref(r.b, r.c) + (r.v ? ' ' + r.v + '절' : '') : nm(r.b)) + ' 열기</span></a>' : '';
  function remember() { S.words = [q].concat(S.words.filter(function (x) { return x !== q; })).slice(0, 8); save(); }
  if (r && r.c) { searchId++; remember(); so.innerHTML = top; return; }
  so.innerHTML = top + '<p class="help" id="pr">찾고 있습니다</p>';
  var A = Q.scope === 'nt' ? 40 : 1, Z = Q.scope === 'ot' ? 39 : 66;
  search(q, A, Z, function (f) { var e = $('pr'); if (e) e.textContent = '찾고 있습니다 ' + Math.round(f * 100) + '%'; }).then(function (x) {
    if (!x || V.m !== 'search') return;
    remember(); x.top = top; Q.res = x; showHits(x, 50);
  }, function () { if (V.m === 'search') so.innerHTML = top + '<p class="help">성경을 다 불러오지 못했습니다. 와이파이를 확인하고 다시 찾아 주세요.</p>'; });
}
function showHits(x, n) {
  Q.shown = n;
  $('so').innerHTML = x.top + (x.hits.length ? '<h2>' + comma(x.hits.length) + '절에 나옵니다</h2>' + x.hits.slice(0, n).map(function (h) { return verseRow(h[0], h[1], h[2], h[4], marked(h[3], x.words)); }).join('') + (x.hits.length > n ? '<button class="btn b2 wide" data-act="more">50절 더 보기</button>' : '') :
    '<h2>나오는 절이 없습니다</h2><p class="help">낱말을 짧게 줄여서 찾아 보세요. 개역한글은 “하나님이 가라사대”처럼 옛말로 되어 있습니다.</p>');
  see.w = 0; look();
}
// 절을 열어 보고 돌아와도 보던 줄이 나오게 한다
window.addEventListener('scroll', function () { if (rz) return; if (V.m === 'search') Q.hit = topHit(); else if (V.m === 'kept') Khit[Kt] = topHit(); }, { passive: true });

var Kt = 'marks', Khit = {};
function keyOf(k) { return k.split('.').map(Number); }
function pKept() {
  function list(o) { return Object.keys(o).map(keyOf).filter(function (a) { return inBible(a[0], a[1]); }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1] || a[2] - b[2]; }); }
  var hit = Khit[Kt], all = { marks: list(S.marks), bms: list(S.bms), memos: list(S.memos) }, l = all[Kt],
    e = page('표시한 절', 'pg', opts('kept', [['marks', '색칠 ' + all.marks.length], ['bms', '책갈피 ' + all.bms.length], ['memos', '노트 ' + all.memos.length]], Kt) + '<div id="kl"><p class="help">' + (l.length ? '불러오고 있습니다' : { marks: '아직 색칠한 절이 없습니다.', bms: '아직 책갈피가 없습니다.', memos: '아직 노트가 없습니다.' }[Kt] + ' 읽다가 마음에 드는 절을 누르면 색칠하거나 책갈피를 꽂고 노트를 적을 수 있습니다.') + '</p></div>');
  if (!l.length) return e;
  var need = {}, tab = Kt; l.forEach(function (a) { need[a[0]] = 1; });
  Promise.all(Object.keys(need).map(function (b) { return book(+b); })).then(function () {
    if (V.m !== 'kept' || Kt !== tab) return;
    $('kl').innerHTML = l.map(function (a) { var x = verse(a[0], a[1], a[2]), k = a.join('.'); if (!x) return ''; var t = esc(x.t); return verseRow(a[0], a[1], a[2], vLabel(x), tab === 'marks' ? '<mark style="background:' + ink(S.marks[k])[2] + '">' + t + '</mark>' : tab === 'memos' ? t + '<em>' + esc(S.memos[k]).replace(/\n/g, '<br>') + '</em>' : t); }).join('');
    toHit(hit); see.w = 0; look();
  }, function () { if (V.m === 'kept') $('kl').innerHTML = '<p class="help">본문을 불러오지 못했습니다. 와이파이를 확인해 주세요.</p>'; });
}
ACT.kept = function (v) { Kt = v; pKept(); };

/* ===== 설정 ===== */
function standalone() { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone; }
function pSettings() {
  var y = V.m === 'settings' ? window.pageYOffset : 0;
  page('설정', 'pg set',
    (standalone() ? '' : '<section><h2>홈 화면에 두기</h2>' + (canInstall ? '<button class="btn b1 wide" data-act="install">홈 화면에 아이콘 만들기</button>' : '<p class="help">크롬 오른쪽 위의 점 세 개를 누르고 “홈 화면에 추가”를 누르면 앱처럼 아이콘이 생깁니다.</p>') + '</section>') +
    '<section><h2>글자 크기</h2><p class="try">여호와는 나의 목자시니 내가 부족함이 없으리로다</p><div class="opts"><button class="opt" data-act="fs" data-val="-1">작게</button><button class="opt" data-act="fs" data-val="1">크게</button></div></section>' +
    '<section><h2>오늘 읽을 곳</h2><h3>하루에 몇 장</h3>' + opts('per', [[0, '안 봄'], [1, '1장'], [2, '2장'], [3, '3장'], [4, '4장'], [5, '5장']], S.perDay) +
    (S.perDay ? '<h3>읽는 차례</h3>' + opts('order', [['both', '구약과 신약 함께'], ['ot', '창세기부터'], ['nt', '신약부터']], S.order) + '<p class="help">' + plan() + '</p>' : '') + '</section>' +
    '<section><h2>듣기</h2><h3>빠르기</h3>' + opts('speed', RATES.map(function (r, i) { return [i, r[1]]; }), S.rate) + '<h3>한 장이 끝나면</h3>' + opts('auto', [[0, '멈추기'], [1, '다음 장도 읽기']], S.auto ? 1 : 0) + '<p class="help">낭독은 컴퓨터가 만든 음성입니다. 누른 장만 듣는 만큼 받고, 전화기에 저장하지 않습니다. 한 시간을 들으면 데이터를 7MB쯤 씁니다. 모바일 데이터를 쓸 때는 한 장이 끝나면 늘 멈춥니다.</p></section>' +
    '<section><h2>기록 보관</h2><p class="help">읽은 곳, 색칠, 책갈피, 노트는 이 전화기에만 저장됩니다. 전화기를 바꾸기 전에 파일로 저장해 두면 새 전화기에서 불러올 수 있습니다.</p><div class="opts"><button class="opt" data-act="export">파일로 저장</button><button class="opt" data-act="import">파일 불러오기</button></div><input id="imp" type="file" accept=".json,application/json" hidden></section>' +
    '<section><a class="line" href="#about">' + ic('note') + '<span>본문, 목소리, 글꼴의 출처</span></a></section>');
  $('imp').addEventListener('change', function () { if (this.files[0]) restore(this.files[0]); });
  window.scrollTo(0, y);
}
function plan() {
  var left = 1189 - sum(1, 66, nRead), d = Math.ceil(left / S.perDay), e = new Date();
  if (!left) return '성경을 모두 읽으셨습니다.';
  e.setDate(e.getDate() + d - 1);
  return '날마다 ' + S.perDay + '장이면 남은 ' + comma(left) + '장을 ' + e.getFullYear() + '년 ' + (e.getMonth() + 1) + '월에 다 읽습니다.';
}
ACT.per = function (v) { S.perDay = +v; S.today = null; save(); pSettings(); };
ACT.order = function (v) { S.order = v; S.today = null; save(); pSettings(); };
ACT.speed = function (v) { setRate(+v); pSettings(); };
ACT.auto = function (v) { S.auto = v === '1'; save(); pSettings(); };
ACT.install = function () { if (canInstall) { canInstall.prompt(); canInstall = null; } };
ACT['export'] = function () {
  var a = document.createElement('a'), d = new Date();
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: KEY, state: S })], { type: 'application/json' }));
  a.download = '성경기록-' + d.getFullYear() + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2) + '.json';
  document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  toast('내려받은 파일에 기록을 저장했습니다');
};
ACT['import'] = function () { $('imp').click(); };
// 불러온 기록을 지금 기록에 보탠다. 지금 있는 것은 지우지 않는다.
function restore(file) {
  var r = new FileReader();
  r.onload = function () {
    var o = null;
    try { o = JSON.parse(r.result); } catch (e) { }
    if (!o || o.app !== KEY || !o.state) { toast('이 앱에서 저장한 기록 파일이 아닙니다'); return; }
    var n = o.state;
    for (var b = 1; b <= 66; b++) { var s = typeof (n.read || {})[b] === 'string' ? n.read[b] : ''; for (var c = 1; c <= nch(b); c++) if (s.charAt(c - 1) === '1' && !isRead(b, c)) setRead(b, c, true); }
    ['marks', 'bms', 'memos'].forEach(function (k) { Object.keys(n[k] || {}).forEach(function (x) { if (/^\d+\.\d+\.\d+$/.test(x) && !S[k][x]) S[k][x] = k === 'memos' ? String(n[k][x]) : k === 'bms' ? +n[k][x] || 1 : ink(n[k][x])[0]; }); });
    if (!S.pos && n.pos && inBible(+n.pos.b, +n.pos.c)) S.pos = { b: +n.pos.b, c: +n.pos.c, v: +n.pos.v || 1, done: !!n.pos.done };
    saveNow(); pSettings(); if (!saveFail) toast('기록을 불러왔습니다');
  };
  r.readAsText(file);
}
function pAbout() {
  page('출처', 'pg set about',
    '<section><h2>본문</h2><p>성경전서 개역한글판, 대한성서공회 1961. 저작재산권 보호 기간이 끝난 번역본이며, 본문을 고치지 않고 실었습니다.</p></section>' +
    '<section><h2>개역개정</h2><p>개역개정판은 대한성서공회가 권리를 가지고 있어 이 앱에 싣지 않았습니다. “개역개정” 단추는 대한성서공회의 성경 읽기 사이트를 엽니다. 이 앱은 대한성서공회와 관계가 없습니다.</p></section>' +
    '<section><h2>목소리</h2><p>낭독은 사람이 읽은 것이 아니라 컴퓨터가 만든 음성입니다. 음성 합성 모델 Supertonic 3(Supertone)으로 만들었습니다.</p><p>해설과 인물은 서로 다른 목소리로 읽습니다. 누가 하는 말인지는 MACULA Quotation and Speaker Data(©&nbsp;2023 Clear Bible, Inc, <a class="in" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>)를 바탕으로 개역한글 본문에 맞추어 가렸습니다. <a class="in" href="https://github.com/Clear-Bible/speaker-quotations/" target="_blank" rel="noopener">자료 보기</a></p></section>' +
    '<section><h2>글꼴과 그림</h2><p>글꼴은 함렛(Hahmlet)이며 SIL 오픈 폰트 라이선스 1.1을 따릅니다. <a class="in" href="fonts/OFL.txt">라이선스 보기</a></p><p>조각보 무늬와 아이콘은 이 앱을 위해 새로 그렸습니다.</p></section>' +
    '<section><h2>기록</h2><p>읽은 곳과 노트는 이 전화기에만 저장되고 어디로도 보내지 않습니다.</p></section>');
}
