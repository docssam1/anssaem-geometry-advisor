/* 실시간 판서 — 새 창 없이 문제 카드의 원본 그림 위에 펜으로 표시하고, 그 아래에 식과 새 그림을 그려 내려간다.
   판서 방식은 지필드 LEVEL UP 학습 도우미(hs-report/levelup/board.js)를 옮겨 온 것이다.
   - 손판서: window.GEO_BOARDS[문제 id] = { w, h(원본 그림 좌표 크기), pad:[위,오른,아래,왼], steps:[{ say, draw:[...], write:[...] }] }
   - 손판서가 없는 문제: 교재 풀이 글을 문장별로 나눠 식을 받아쓰고, 지문에 나온 변·삼각형만 그림에 표시한다.
     (확인하지 않은 동그라미나 화살표는 그리지 않는다.) */
(function (root) {
  'use strict';
  var BLUE = '#1f5fd0', RED = '#d93a2b', GREEN = '#127048', INK = '#1d2a44', PINK = '#d63763', ORANGE = '#d97a12';
  var PAPER = 720, LINE = 58, FONT = 'Gaegu, "Apple SD Gothic Neo", sans-serif';

  function r1(v) { return Math.round(v * 10) / 10; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- 펜 도구. 좌표는 그림(또는 밑그림)의 좌표, 굵기·글자 크기는 화면 기준 ---------- */
  var tools = {
    BLUE: BLUE, RED: RED, GREEN: GREEN, INK: INK, PINK: PINK, ORANGE: ORANGE,
    line: function (pts, color, o) { return Object.assign({ k: 'path', d: 'M' + pts.map(function (p) { return r1(p[0]) + ' ' + r1(p[1]); }).join('L'), color: color || BLUE }, o); },
    circle: function (c, r, color, o) { return Object.assign({ k: 'path', d: 'M' + (c[0] - r) + ' ' + c[1] + 'a' + r + ' ' + r + ' 0 1 1 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 1 ' + -2 * r + ' 0', color: color || INK }, o); },
    /* 12시에서 시계 방향으로 잰 각 */
    arc: function (c, r, from, to, color, o) {
      var span = ((to - from) % 360 + 360) % 360 || 360;
      var at = function (deg) { var t = deg * Math.PI / 180; return [c[0] + r * Math.sin(t), c[1] - r * Math.cos(t)]; };
      var a = at(from), b = at(from + span);
      return Object.assign({ k: 'path', d: 'M' + r1(a[0]) + ' ' + r1(a[1]) + 'A' + r + ' ' + r + ' 0 ' + (span > 180 ? 1 : 0) + ' 1 ' + r1(b[0]) + ' ' + r1(b[1]), color: color || BLUE }, o);
    },
    /* 꼭짓점 v 에서 p 쪽과 q 쪽 사이의 각(작은 쪽). label 을 주면 각의 가운데에 쓴다 */
    angle: function (v, p, q, r, color, label, o) {
      var deg = function (t) { return (Math.atan2(t[0] - v[0], v[1] - t[1]) * 180 / Math.PI + 360) % 360; };
      var a = deg(p), b = deg(q), span;
      if ((b - a + 360) % 360 > 180) { var swap = a; a = b; b = swap; }
      span = (b - a + 360) % 360;
      var out = [tools.arc(v, r, a, b, color)];
      if (label) {
        var mid = (a + span / 2) * Math.PI / 180, far = r + ((o && o.gap) || 34);
        out.push(tools.text(v[0] + far * Math.sin(mid), v[1] - far * Math.cos(mid), label, color, Object.assign({ vmid: true }, o)));
      }
      return out;
    },
    fill: function (pts, color, o) { return Object.assign({ k: 'fill', d: 'M' + pts.map(function (p) { return r1(p[0]) + ' ' + r1(p[1]); }).join('L') + 'Z', color: color || BLUE }, o); },
    dot: function (p, color) { return { k: 'dot', p: p, color: color || RED }; },
    text: function (x, y, s, color, o) { return Object.assign({ k: 'label', x: x, y: y, s: s, color: color || BLUE }, o); },
    /* 도형 조각을 떼어 옮기거나 돌린다. o = { dx, dy, rotate, about:[x,y], op } */
    move: function (pts, color, o) { return Object.assign({ k: 'move', from: pts, color: color || BLUE }, o); },
    /* 꼭짓점이 움직여 모양이 바뀐다(등적변형 등). from 과 to 는 꼭짓점 수가 같다 */
    morph: function (from, to, color, o) { return Object.assign({ k: 'move', from: from, to: to, color: color || BLUE }, o); },
    /* 원본의 일부를 흰색으로 덮어 지운다 */
    hide: function (pts) { return { k: 'fill', d: 'M' + pts.map(function (p) { return r1(p[0]) + ' ' + r1(p[1]); }).join('L') + 'Z', color: '#fff', op: 1 }; }
  };

  /* ---------- 손판서 파일이 함께 쓰는 도우미. 좌표를 받는 것은 모두 획 목록(배열)이다 ---------- */
  var kit = {
    S: function (say, draw, write) { return { say: say, draw: draw || [], write: write || [] }; },
    board: function (id, w, h, steps, pad) { (root.GEO_BOARDS = root.GEO_BOARDS || {})[id] = { w: w, h: h, pad: pad, steps: steps }; },
    ans: function (t) { return { t: '답  ' + t, c: GREEN, ring: t, size: 50 }; },
    red: function (t) { return { t: t, c: RED }; }, blue: function (t) { return { t: t, c: BLUE }; },
    green: function (t) { return { t: t, c: GREEN }; }, orange: function (t) { return { t: t, c: ORANGE }; },
    seg: function (a, b, c, o) { return tools.line([a, b], c, o); },
    poly: function (pts, c, o) { return tools.line(pts.concat([pts[0]]), c, o); },
    dots: function (list, c) { return list.map(function (p) { return tools.dot(p, c); }); },
    cross: function (p, r, c) { return [tools.line([[p[0] - r, p[1] - r], [p[0] + r, p[1] + r]], c || RED), tools.line([[p[0] + r, p[1] - r], [p[0] - r, p[1] + r]], c || RED)]; },
    ring: function (p, r, c) { return tools.circle(p, r, c || RED); },
    rect: function (x, y, w, h, c, o) { return tools.line([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], c || INK, o); },
    arrow: function (a, b, c, o) {
      var t = Math.atan2(b[1] - a[1], b[0] - a[0]), n = (o && o.head) || 14;
      return [tools.line([a, b], c, o), tools.line([[b[0] - n * Math.cos(t - .45), b[1] - n * Math.sin(t - .45)], b, [b[0] - n * Math.cos(t + .45), b[1] - n * Math.sin(t + .45)]], c, { w: (o && o.w) || 4.5 })];
    },
    /* 두 점 사이 길이를 점선 호로 묶고 이름을 쓴다. bend>0 이면 진행 방향의 왼쪽(가로선이면 위)으로 부푼다 */
    span: function (a, b, label, c, o) {
      var bend = o && o.bend !== undefined ? o.bend : 26, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      var nx = dy / L, ny = -dx / L, pts = [], i, t, k;
      for (i = 0; i <= 16; i += 1) { t = i / 16; k = 4 * t * (1 - t) * bend; pts.push([a[0] + dx * t + nx * k, a[1] + dy * t + ny * k]); }
      var far = bend + (bend < 0 ? -20 : 20);
      return [tools.line(pts, c || BLUE, { dash: true, w: 2.6 }), label ? tools.text(a[0] + dx / 2 + nx * far, a[1] + dy / 2 + ny * far, label, c || BLUE, Object.assign({ vmid: true }, o)) : []];
    },
    /* 가운데 정렬 표. cols = 칸 너비 목록, rows = [[글자...]...]. o = { rowH, size, color, head(첫 줄 칠), headCol(첫 칸 칠) } */
    table: function (x, y, cols, rows, o) {
      o = o || {};
      var h = o.rowH || 50, W = cols.reduce(function (a, b) { return a + b; }, 0), out = [], i, j, cx;
      if (o.head) out.push(tools.fill([[x, y], [x + W, y], [x + W, y + h], [x, y + h]], '#9aa7bd', { op: .18 }));
      if (o.headCol) out.push(tools.fill([[x, y], [x + cols[0], y], [x + cols[0], y + h * rows.length], [x, y + h * rows.length]], '#9aa7bd', { op: .18 }));
      for (i = 0; i <= rows.length; i += 1) out.push(tools.line([[x, y + h * i], [x + W, y + h * i]], INK, { w: 2 }));
      for (j = 0, cx = x; j <= cols.length; j += 1) { out.push(tools.line([[cx, y], [cx, y + h * rows.length]], INK, { w: 2 })); cx += cols[j] || 0; }
      rows.forEach(function (row, r) {
        var left = x;
        row.forEach(function (cell, c) {
          if (cell !== '' && cell != null) out.push(tools.text(left + cols[c] / 2, y + h * r + h / 2, String(cell), o.color || INK, { size: o.size || 28, vmid: true }));
          left += cols[c];
        });
      });
      return out;
    },
    /* 표의 r 행 c 칸 가운데 */
    cell: function (x, y, cols, rowH, r, c) { return [x + cols.slice(0, c).reduce(function (a, b) { return a + b; }, 0) + cols[c] / 2, y + rowH * r + rowH / 2]; },
    /* 선분도: parts = [{ v:길이 비, t:'안쪽 글자', c:색, fill:true }...] 를 폭 w 에 이어 그린다 */
    bar: function (x, y, w, parts, o) {
      o = o || {};
      var h = o.h || 40, total = parts.reduce(function (a, p) { return a + p.v; }, 0), at = x, out = [];
      parts.forEach(function (p) {
        var pw = w * p.v / total, box = [[at, y], [at + pw, y], [at + pw, y + h], [at, y + h]];
        if (p.fill) out.push(tools.fill(box, p.c || BLUE));
        out.push(tools.line(box.concat([box[0]]), p.c || BLUE, { w: 3 }));
        if (p.t) out.push(tools.text(at + pw / 2, y + h / 2, p.t, p.c || BLUE, { size: o.size || 28, vmid: true }));
        at += pw;
      });
      return out;
    }
  };

  /* ---------- 글자 폭과 분수 ---------- */
  var meter = document.createElement('canvas').getContext('2d');
  /* 손글씨 글꼴은 점 이름 ㄱㄴㄷ을 아주 작게 그려서 낱자만 키운다 */
  var JAMO = /[\u3131-\u314E]/, BIG = 1.35, TIGHT = .17;
  function width(s, size) {
    meter.font = size + 'px ' + FONT;
    var w = meter.measureText(s).width;
    var prev = false;
    Array.from(s).forEach(function (ch) {
      var jamo = JAMO.test(ch);
      if (jamo) w += meter.measureText(ch).width * (BIG - 1) - (prev ? size * TIGHT : 0);
      prev = jamo;
    });
    return w;
  }
  function pieces(s) {
    var out = [], last = 0, re = /(\d+|□)\s?\/\s?(\d+|□|\(\d+[+＋]\d+\))/g, m;
    while ((m = re.exec(s))) { if (m.index > last) out.push({ t: s.slice(last, m.index) }); out.push({ n: m[1], d: m[2].replace(/[()]/g, '') }); last = re.lastIndex; }
    if (last < s.length) out.push({ t: s.slice(last) });
    return out;
  }
  /* k 는 분수 글자의 크기 비율. 종이는 .8, 그림 위 글자는 표와 칸을 넘지 않게 LABEL */
  var LABEL = .72;
  function pieceWidth(p, size, k) { k = k || .8; return p.t !== undefined ? width(p.t, size) : Math.max(width(p.n, size * k), width(p.d, size * k)) + size * .28; }
  function lineWidth(s, size, k) { return pieces(s).reduce(function (a, p) { return a + pieceWidth(p, size, k); }, 0); }
  /* 긴 식은 = 나 쉼표 뒤에서 줄을 바꾼다 */
  function wrap(s, size, max) {
    var out = [];
    while (lineWidth(s, size) > max) {
      var cut = -1, re = /[=,→+]|\s/g, m;
      while ((m = re.exec(s))) { if (lineWidth(s.slice(0, m.index + 1), size) <= max && m.index > 3) cut = m.index; }
      if (cut < 0) break;
      var head = s[cut] === '=' || s[cut] === '+' || s[cut] === '→' ? cut : cut + 1;
      out.push(s.slice(0, head).trim()); s = s.slice(head).trim();
    }
    out.push(s);
    return out;
  }
  function chars(s, x, y, size, color) {
    var h = '<text font-family=\'' + FONT + '\' font-size="' + size + '" fill="' + color + '" x="' + r1(x) + '" y="' + r1(y) + '" xml:space="preserve">';
    var prev = false;
    Array.from(s).forEach(function (ch) {
      var jamo = JAMO.test(ch);
      h += '<tspan class="lb-ch"' + (jamo ? ' font-size="' + r1(size * BIG) + '"' + (prev ? ' dx="' + r1(-size * TIGHT) + '"' : '') : '') + '>' + esc(ch) + '</tspan>';
      prev = jamo;
    });
    return h + '</text>';
  }
  /* 한 줄을 종이나 그림 위에 쓴다. 분수는 위아래로 쌓는다 */
  function written(s, x, y, size, color, k) {
    var h = '';
    pieces(s).forEach(function (p) {
      var w = pieceWidth(p, size, k);
      if (p.t !== undefined) h += chars(p.t, x, y, size, color);
      else {
        var small = size * (k || .8), mid = y - size * .26, inset = size * .07;
        h += chars(p.n, x + (w - width(p.n, small)) / 2, mid - size * .1, small, color);
        h += '<path class="lb-pen" pathLength="1" d="M' + r1(x + inset) + ' ' + r1(mid) + 'H' + r1(x + w - inset) + '" stroke="' + color + '" stroke-width="' + r1(size * .06) + '"/>';
        h += chars(p.d, x + (w - width(p.d, small)) / 2, mid + (k ? small * .76 + size * .08 : size * .7), small, color);
      }
      x += w;
    });
    return h;
  }
  function ringPath(x, y, w, size, tall) {
    /* 분수는 위아래로 쌓이므로 동그라미를 더 크게 두른다 */
    var h = size * (tall ? 1.8 : 1.18), r = h / 2, X = x - (tall ? 26 : 14), Y = y - size * (tall ? 1.16 : .88), W = Math.max(w + (tall ? 52 : 28), h);
    return '<path class="lb-pen" pathLength="1" fill="none" stroke="' + RED + '" stroke-width="3.6" d="M' + r1(X + W * .45) + ' ' + r1(Y) + 'H' + r1(X + W - r) + 'a' + r1(r) + ' ' + r1(r) + ' 0 0 1 0 ' + r1(h) + 'H' + r1(X + r) + 'a' + r1(r) + ' ' + r1(r) + ' 0 0 1 0 ' + r1(-h) + 'H' + r1(X + W * .55) + '"/>';
  }

  function points(list) { return list.map(function (p) { return r1(p[0]) + ',' + r1(p[1]); }).join(' '); }
  /* 옮기기·모양 바꾸기의 v(0~1) 시점 */
  function pose(node, v) {
    var o = node._op || (node._op = JSON.parse(node.getAttribute('data-op'))), e = v < .5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2;
    if (o.to) node.setAttribute('points', points(o.from.map(function (p, i) { return [p[0] + (o.to[i][0] - p[0]) * e, p[1] + (o.to[i][1] - p[1]) * e]; })));
    var a = o.about || o.from[0];
    node.setAttribute('transform', 'translate(' + r1((o.dx || 0) * e) + ' ' + r1((o.dy || 0) * e) + ') rotate(' + r1((o.rotate || 0) * e) + ' ' + a[0] + ' ' + a[1] + ')');
  }

  /* 그림·밑그림 위의 획. s 는 좌표를 화면 크기로 바꾸는 배율 */
  function stroke(o, s) {
    if (o.k === 'move') return '<polygon class="lb-move" data-op="' + esc(JSON.stringify(o)) + '" points="' + points(o.from) + '" fill="' + o.color + '" fill-opacity="' + (o.op || .3) + '" stroke="' + o.color + '" stroke-width="' + r1(3.5 / s) + '" stroke-linejoin="round"/>';
    if (o.k === 'path') return '<path class="' + (o.quick ? 'lb-fade lb-quick' : o.dash ? 'lb-fade' : 'lb-pen') + '"' + (o.dash ? ' stroke-dasharray="' + r1(9 / s) + ' ' + r1(8 / s) + '"' : o.quick ? '' : ' pathLength="1"') + ' d="' + o.d + '" fill="none" stroke="' + o.color + '" stroke-width="' + r1((o.w || 4.5) / s) + '"' + (o.soft ? ' stroke-opacity=".5"' : '') + '/>';
    if (o.k === 'fill') return '<path class="lb-fade' + (o.quick ? ' lb-quick' : '') + '" d="' + o.d + '" fill="' + o.color + '" fill-opacity="' + (o.op || .22) + '"/>';
    if (o.k === 'dot') return '<circle class="lb-fade" cx="' + o.p[0] + '" cy="' + o.p[1] + '" r="' + r1(6.5 / s) + '" fill="' + o.color + '"/>';
    var size = (o.size || 30) / s, y = o.y + (o.vmid ? size * .34 : 0);
    return '<g stroke="#fff" stroke-width="' + r1(5 / s) + '" paint-order="stroke">' + written(String(o.s), o.x - (o.mid === false ? 0 : lineWidth(String(o.s), size, LABEL) / 2), y, size, o.color, LABEL) + '</g>';
  }

  /* ---------- 획순 ----------
     글꼴 글자를 획 모양의 마스크로 열어, 펜이 지나간 자리만 나타나게 한다. 좌표는 글자가 차지한 칸의 0~100 */
  function loop(cx, cy, rx, ry) { var out = [], i, t; for (i = 0; i <= 14; i += 1) { t = -Math.PI / 2 - i / 14 * Math.PI * 2; out.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]); } return out; }
  var GLYPH = {
    '0': [loop(50, 50, 46, 48)], '1': [[[18, 22], [55, 2], [55, 100]]],
    '2': [[[5, 25], [28, 3], [72, 3], [90, 28], [60, 60], [3, 97], [100, 97]]],
    '3': [[[5, 8], [50, 2], [90, 22], [75, 42], [40, 48], [80, 54], [96, 74], [60, 98], [2, 92]]],
    '4': [[[55, 2], [3, 66], [98, 66]], [[70, 32], [70, 100]]],
    '5': [[[20, 4], [12, 46], [60, 40], [96, 66], [62, 97], [2, 92]], [[20, 4], [96, 4]]],
    '6': [[[80, 2], [28, 34], [4, 70], [35, 97], [88, 86], [84, 58], [45, 50], [10, 68]]],
    '7': [[[4, 28], [6, 5], [96, 5], [42, 100]]],
    '8': [[[86, 16], [48, 2], [12, 20], [30, 42], [84, 68], [70, 95], [28, 96], [8, 74], [70, 42], [88, 18]]],
    '9': [[[90, 20], [45, 2], [6, 26], [40, 50], [88, 26], [80, 100]]],
    '+': [[[50, 0], [50, 100]], [[0, 50], [100, 50]]], '−': [[[0, 50], [100, 50]]], '-': [[[0, 50], [100, 50]]],
    '=': [[[0, 8], [100, 8]], [[0, 92], [100, 92]]], '×': [[[0, 0], [100, 100]], [[100, 0], [0, 100]]],
    '÷': [[[0, 50], [100, 50]], [[50, 3], [50, 8]], [[50, 92], [50, 97]]], '/': [[[95, 0], [5, 100]]],
    '(': [[[90, 0], [15, 35], [15, 65], [90, 100]]], ')': [[[10, 0], [85, 35], [85, 65], [10, 100]]],
    '<': [[[95, 3], [5, 50], [95, 97]]], '>': [[[5, 3], [95, 50], [5, 97]]], ':': [[[50, 5], [50, 12]], [[50, 88], [50, 95]]],
    '□': [[[5, 4], [5, 96], [95, 96]], [[5, 4], [95, 4], [95, 96]]], '°': [loop(50, 50, 40, 40)], '○': [loop(50, 50, 46, 46)],
    '→': [[[0, 50], [97, 50]], [[70, 5], [98, 50], [70, 95]]]
  };
  var CON = {
    'ㄱ': [[[0, 5], [94, 5], [80, 100]]], 'ㄴ': [[[5, 0], [5, 95], [100, 95]]], 'ㄷ': [[[0, 5], [96, 5]], [[5, 5], [5, 95], [100, 95]]],
    'ㄹ': [[[0, 4], [94, 4], [94, 48]], [[94, 48], [5, 48]], [[5, 48], [5, 96], [100, 96]]],
    'ㅁ': [[[5, 0], [5, 98]], [[5, 4], [95, 4], [95, 98]], [[5, 96], [95, 96]]],
    'ㅂ': [[[5, 0], [5, 97]], [[95, 0], [95, 97]], [[5, 50], [95, 50]], [[5, 96], [95, 96]]],
    'ㅅ': [[[54, 0], [44, 48], [2, 100]], [[48, 42], [98, 100]]], 'ㅇ': [loop(50, 50, 46, 46)],
    'ㅈ': [[[4, 5], [94, 5], [52, 52], [3, 100]], [[52, 50], [98, 100]]], 'ㅊ': [[[50, 0], [50, 14]], [[4, 26], [94, 26], [52, 60], [3, 100]], [[52, 58], [98, 100]]],
    'ㅋ': [[[0, 5], [94, 5], [80, 100]], [[0, 50], [88, 46]]], 'ㅌ': [[[0, 4], [96, 4]], [[0, 50], [92, 50]], [[5, 4], [5, 96], [100, 96]]],
    'ㅍ': [[[0, 5], [100, 5]], [[32, 5], [34, 94]], [[68, 5], [66, 94]], [[0, 95], [100, 95]]],
    'ㅎ': [[[50, 0], [50, 12]], [[4, 25], [96, 25]], loop(50, 70, 36, 28)]
  };
  var PAIR = { 'ㄲ': 'ㄱㄱ', 'ㄸ': 'ㄷㄷ', 'ㅃ': 'ㅂㅂ', 'ㅆ': 'ㅅㅅ', 'ㅉ': 'ㅈㅈ', 'ㄳ': 'ㄱㅅ', 'ㄵ': 'ㄴㅈ', 'ㄶ': 'ㄴㅎ', 'ㄺ': 'ㄹㄱ', 'ㄻ': 'ㄹㅁ', 'ㄼ': 'ㄹㅂ', 'ㄽ': 'ㄹㅅ', 'ㄾ': 'ㄹㅌ', 'ㄿ': 'ㄹㅍ', 'ㅀ': 'ㄹㅎ', 'ㅄ': 'ㅂㅅ' };
  var STEM = {
    'ㅏ': [[[35, 0], [35, 100]], [[35, 45], [100, 45]]], 'ㅑ': [[[35, 0], [35, 100]], [[35, 34], [100, 34]], [[35, 58], [100, 58]]],
    'ㅓ': [[[0, 45], [65, 45]], [[65, 0], [65, 100]]], 'ㅕ': [[[0, 34], [65, 34]], [[0, 58], [65, 58]], [[65, 0], [65, 100]]], 'ㅣ': [[[50, 0], [50, 100]]],
    'ㅐ': [[[15, 0], [15, 96]], [[15, 48], [85, 48]], [[85, 0], [85, 100]]], 'ㅒ': [[[15, 0], [15, 96]], [[15, 36], [85, 36]], [[15, 58], [85, 58]], [[85, 0], [85, 100]]],
    'ㅔ': [[[0, 45], [45, 45]], [[45, 0], [45, 96]], [[90, 0], [90, 100]]], 'ㅖ': [[[0, 34], [45, 34]], [[0, 58], [45, 58]], [[45, 0], [45, 96]], [[90, 0], [90, 100]]]
  };
  var FLAT = {
    'ㅗ': [[[50, 0], [50, 85]], [[0, 88], [100, 88]]], 'ㅛ': [[[32, 0], [32, 85]], [[68, 0], [68, 85]], [[0, 88], [100, 88]]],
    'ㅜ': [[[0, 12], [100, 12]], [[50, 12], [50, 100]]], 'ㅠ': [[[0, 12], [100, 12]], [[32, 12], [30, 100]], [[68, 12], [68, 100]]], 'ㅡ': [[[0, 50], [100, 50]]]
  };
  var MIX = { 'ㅘ': 'ㅗㅏ', 'ㅙ': 'ㅗㅐ', 'ㅚ': 'ㅗㅣ', 'ㅝ': 'ㅜㅓ', 'ㅞ': 'ㅜㅔ', 'ㅟ': 'ㅜㅣ', 'ㅢ': 'ㅡㅣ' };
  var CHO = Array.from('ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'), JUNG = Array.from('ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'), JONG = [''].concat(Array.from('ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'));
  function fit(list, x, y, w, h) { return list.map(function (line) { return line.map(function (p) { return [x + p[0] * w / 100, y + p[1] * h / 100]; }); }); }
  function consonant(c, x, y, w, h) {
    var two = PAIR[c];
    return two ? fit(CON[two[0]], x, y, w * .46, h).concat(fit(CON[two[1]], x + w * .54, y, w * .46, h)) : fit(CON[c], x, y, w, h);
  }
  var known = {};
  /* 글자 하나의 획 목록. 모르는 글자는 null(왼쪽에서 오른쪽으로 쓸어 나타낸다) */
  function strokesOf(ch) {
    if (known[ch] !== undefined) return known[ch];
    var code = ch.charCodeAt(0) - 0xAC00, out = GLYPH[ch] || null;
    if (!out && (CON[ch] || PAIR[ch])) out = consonant(ch, 0, 0, 100, 100);
    if (code >= 0 && code < 11172) {
      var c = CHO[Math.floor(code / 588)], v = JUNG[Math.floor(code % 588 / 28)], f = JONG[code % 28], H = f ? 60 : 100;
      if (STEM[v]) out = consonant(c, 0, H * .06, 56, H * .84).concat(fit(STEM[v], 64, 0, 36, H));
      else if (FLAT[v]) out = consonant(c, 14, 0, 72, H * .54).concat(fit(FLAT[v], 0, H * .56, 100, H * .44));
      else out = consonant(c, 4, 0, 56, H * .5).concat(fit(FLAT[MIX[v][0]], 0, H * .54, 66, H * .38), fit(STEM[MIX[v][1]], 70, 0, 30, H));
      if (f) out = out.concat(consonant(f, 14, 68, 74, 32));
    }
    return (known[ch] = out);
  }
  function far(a, b) { return Math.hypot(b[0] - a[0], b[1] - a[1]); }
  function lengthOf(line) { for (var i = 1, n = 0; i < line.length; i += 1) n += far(line[i - 1], line[i]); return n; }
  function along(line, d) {
    for (var i = 1; i < line.length; i += 1) {
      var n = far(line[i - 1], line[i]);
      if (d <= n && n) return [line[i - 1][0] + (line[i][0] - line[i - 1][0]) * d / n, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * d / n];
      d -= n;
    }
    return line[line.length - 1];
  }
  var NS = 'http://www.w3.org/2000/svg', inkNo = 0;
  function svgEl(name, attrs) { var e = document.createElementNS(NS, name); Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); }); return e; }
  function charPlace(node) {
    var t = node.parentNode, i = Array.prototype.indexOf.call(t.children, node);
    return t.getStartPositionOfChar(Array.from(t.textContent).slice(0, i).join('').length);
  }
  /* 색칠할 때 펜이 오가는 길: 도형 안쪽 폭에 맞춘 지그재그 */
  function hatch(node, b) {
    var rows = Math.max(3, Math.min(9, Math.round(b.height / Math.max(b.width, b.height) * 9))), step = b.height / rows, out = [], svg = node.ownerSVGElement;
    for (var i = 0; i < rows; i += 1) {
      var y = b.y + step * (i + .5), lo = null, hi = null;
      for (var j = 0; j <= 24; j += 1) {
        var pt = svg.createSVGPoint(); pt.x = b.x + b.width * j / 24; pt.y = y;
        if (node.isPointInFill(pt)) { if (lo === null) lo = pt.x; hi = pt.x; }
      }
      if (lo === null) continue;
      out.push(i % 2 ? [hi, y - step * .25] : [lo, y - step * .25], i % 2 ? [lo, y + step * .25] : [hi, y + step * .25]);
    }
    return { line: out.length ? out : [[b.x, b.y + b.height / 2], [b.x + b.width, b.y + b.height / 2]], w: step * 2.1 };
  }
  /* 펜이 지나간 자리만 보이게 하는 잉크. draw(v) 는 펜 끝의 좌표를 돌려준다 */
  function ink(node) {
    if (node._ink) return node._ink;
    var lines, w, box, ghost = null, ch = node.classList.contains('lb-ch'), i;
    if (ch) {
      var c = node.textContent, text = node.parentNode, size = parseFloat(node.getAttribute('font-size') || text.getAttribute('font-size')), at;
      if (!c.trim()) return null;
      try { at = charPlace(node); } catch (e) { return null; }
      /* 화면 배율에 따라 글자 크기가 아주 작을 수 있어 100px 로 잰 뒤 줄인다 */
      meter.font = '100px ' + FONT;
      var m = meter.measureText(c), k = size / 100, left = at.x - m.actualBoundingBoxLeft * k, top = at.y - m.actualBoundingBoxAscent * k;
      var bw = Math.max((m.actualBoundingBoxLeft + m.actualBoundingBoxRight) * k, size * .04), bh = Math.max((m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) * k, size * .04);
      var known = strokesOf(c);
      lines = known ? fit(known, left, top, bw, bh) : [[[left, top + bh / 2], [left + bw, top + bh / 2]]];
      w = known ? size * .17 : bh * 1.3;
      box = { x: left - size, y: top - size, width: bw + size * 2, height: bh + size * 2 };
      ghost = svgEl('text', { x: at.x, y: at.y, 'font-size': size, 'font-family': FONT, fill: text.getAttribute('fill') });
      ghost.textContent = c;
    } else {
      var b = node.getBBox();
      if (node.getAttribute('fill') !== 'none') { var z = hatch(node, b); lines = [z.line]; w = z.w; }
      else {
        var L = node.getTotalLength(), pts = [];
        for (i = 0; i <= 48; i += 1) { var q = node.getPointAtLength(L * i / 48); pts.push([q.x, q.y]); }
        lines = [pts]; w = parseFloat(node.getAttribute('stroke-width')) * 3;
      }
      var edge = w + Math.max(b.width, b.height) * .1;
      box = { x: b.x - edge, y: b.y - edge, width: b.width + edge * 2, height: b.height + edge * 2 };
    }
    var id = 'lb-ink-' + (inkNo += 1), mask = svgEl('mask', { id: id, maskUnits: 'userSpaceOnUse', x: box.x, y: box.y, width: box.width, height: box.height });
    var parts = [], total = 0, prev = null;
    lines.forEach(function (line) {
      if (prev) { var hop = far(prev, line[0]) * .45; parts.push({ line: [prev, line[0]], n: hop, up: true }); total += hop; }
      var path = svgEl('path', { d: 'M' + line.map(function (p) { return p[0] + ' ' + p[1]; }).join('L'), fill: 'none', stroke: '#fff', 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', visibility: 'hidden' });
      var n = lengthOf(line) || .001;
      path.style.strokeDasharray = n + ' ' + n * 2;
      mask.append(path); parts.push({ line: line, n: n, path: path }); total += n; prev = line[line.length - 1];
    });
    node.ownerSVGElement.append(mask);
    var target = ghost || node;
    target.setAttribute('mask', 'url(#' + id + ')');
    if (ghost) node.parentNode.parentNode.append(ghost);
    return (node._ink = {
      from: lines[0][0], at: lines[0][0], up: false,
      draw: function (v) {
        var d = v * total, self = this, found = false;
        parts.forEach(function (p) {
          var part = found ? 0 : Math.min(1, d / p.n);
          if (!found && d <= p.n) { self.at = along(p.line, p.up ? d / .45 : d); self.up = !!p.up; found = true; }
          d -= p.n;
          if (!p.path) return;
          p.path.setAttribute('visibility', part > 0 ? 'visible' : 'hidden');
          p.path.style.strokeDashoffset = p.n * (1 - part);
          /* 획 길이 어긋난 곳이 갑자기 튀어나오지 않게 끝에서 조금씩 넓힌다 */
          if (ch) p.path.setAttribute('stroke-width', w * (1 + 1.6 * Math.pow(v, 5)));
        });
      },
      done: function () { mask.remove(); if (ghost) ghost.remove(); else node.removeAttribute('mask'); node._ink = null; }
    });
  }
  /* 펜으로 칠하거나 긋는 것: 글자, 색칠, 점선. 흰색으로 지우기와 빠른 획은 그냥 나타난다 */
  function inked(node) {
    var c = node.classList;
    return c.contains('lb-ch') || (c.contains('lb-fade') && node.tagName === 'path' && !c.contains('lb-quick') && node.getAttribute('fill') !== '#fff');
  }

  /* ---------- 손판서가 없는 문제 ---------- */
  function sentences(q) {
    var t = String(q.solution || '').replace(/\u0000/g, '').replace(/＝/g, '=').replace(/＋/g, '+').replace(/－/g, '−').replace(/：/g, ':').replace(/˚/g, '°').replace(/⋯/g, '…')
      .replace(//g, '□').replace(/[]/g, '○').replace(//g, '●');
    /* 교재 글에서 위아래 두 줄로 나온 분수를 한 줄로 모으고, 글자 인식에서 빠진 □ 를 되살린다 */
    t = t.replace(/([×÷+−=]\s*)(\d+)[ \t]*\n[ \t]*(\d+)(?=\s*[=×÷+−(])/g, '$1$2/$3')
      .replace(/(^|\n|, |\(|하면 )(?=(?:[×÷]|[+=]\d))/g, '$1□').replace(/([을를]) 라고/g, '$1 □라고');
    if (root.BOOK_ID === 'problem') {
      var m = t.match(/(구하시오|구하여라|구해\s?보시오|쓰시오|고르시오|입니까\?|인가\?)\.?(\s*\([^)\n]*\))?/);
      if (m && m.index < t.length * .75) t = t.slice(m.index + m[0].length);
    }
    var rows = t.split('\n').map(function (s) { return s.replace(/\[풀이\]/g, '').replace(/[\t ]+/g, ' ').trim(); })
      .filter(function (s) { return s.length > 1 && !/^\[?정답/.test(s) && !/^\d{1,2}$/.test(s) && !/^(모양|직선 수|점의 수\(개\)|조각의 수\(개\))/.test(s) && !/^.\.$/.test(s); });
    var joined = '';
    rows.forEach(function (s, i) {
      if (!i) { joined = s; return; }
      var prev = joined.slice(-1);
      if (/^(과|와|은|는|이|가|을|를|의|도|로|에)\s/.test(s) && /[가-힣]/.test(prev)) joined += s;
      else joined += (/[.?]$/.test(joined) ? '\n' : /[=+−×÷]$/.test(joined) || /^[=+−×÷,]/.test(s) ? ' ' : /다$|요$/.test(prev) ? '.\n' : ' ') + s;
    });
    var out = joined.split(/\n|(?<=다\.|요\.)\s+/).map(function (s) { return s.trim(); }).filter(Boolean);
    while (out.length > 7) {
      var best = 0;
      for (var i = 1; i < out.length - 1; i += 1) if (out[i].length + out[i + 1].length < out[best].length + out[best + 1].length) best = i;
      out.splice(best, 2, out[best] + ' ' + out[best + 1]);
    }
    return out;
  }
  /* 숫자만 있는 식은 검산한다. 글자 인식이 깨져 계산이 맞지 않는 식은 판서에 쓰지 않는다 */
  function value(x) {
    var e = x.replace(/\([^()0-9]*\)/g, '').replace(/(\d+) (\d+)\/(\d+)/g, '($1+$2/$3)').replace(/(\d+)\/(\d+)/g, '($1/$2)')
      .replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').trim();
    if (!/^[\d\s.+\-*\/()]+$/.test(e)) return null;
    try { var v = Function('return (' + e + ')')(); return isFinite(v) ? v : null; } catch (err) { return null; }
  }
  function truthful(eq) {
    if ((eq.match(/\(/g) || []).length !== (eq.match(/\)/g) || []).length || /[×÷+−=]$/.test(eq)) return false;
    if (eq.indexOf(':') >= 0) return true;
    var parts = eq.split('='), rest = /^(\d+)…(\d+)/.exec(parts[1] || ''), div = /^\s*(\d+)\s*÷\s*(\d+)\s*$/.exec(parts[0]);
    if (rest && div) return +rest[1] * +div[2] + +rest[2] === +div[1];
    for (var i = 1; i < parts.length; i += 1) {
      var a = value(parts[i - 1]), b = value(parts[i]);
      if (a !== null && b !== null && Math.abs(a - b) > .006 * Math.max(1, Math.abs(b))) return false;
    }
    return true;
  }
  function equations(s) {
    var keep = [];
    var t = s.replace(/\(°\)/g, '°')
      .replace(/\([^()]*[가-힣ㄱ-ㅎ][^()]*\)/g, function (g) { keep.push(g); return '\u0001' + String.fromCharCode(0x2460 + keep.length - 1); });
    var runs = (t.match(/[0-9□\u0001㉠-㉣(][0-9□\u0001①-⑳㉠-㉣A-Za-z().,\/ +\-−×÷=:…°%²³]*/g) || [])
      .reduce(function (all, r) { return all.concat(r.split(/,\s+(?![^()]*\))/)); }, []);
    return runs.map(function (r) { return r.replace(/[\s,.=:(]+$/g, '').replace(/^\)+/, '').trim(); })
      .filter(function (r) { return /[=:…]/.test(r) && /[0-9□]/.test(r) && r.length > 2; })
      .map(function (r) { return r.replace(/\u0001([①-⑳])/g, function (_, c) { return keep[c.charCodeAt(0) - 0x2460]; }); })
      .filter(truthful);
  }
  function namedMarks(q, text, W, H) {
    var v = q.vertices || {}, out = [], m, p = function (n) { return v[n] && [v[n][0] * W / 1000, v[n][1] * H / 1000]; };
    var poly = /(?:삼각형|사각형|사다리꼴) *([ㄱ-ㅎ]{3,4})/g;
    while ((m = poly.exec(text))) { var pts = Array.from(m[1]).map(p); if (pts.every(Boolean)) out.push(tools.fill(pts, BLUE), tools.line(pts.concat([pts[0]]), BLUE, { w: 3.5 })); }
    var seg = /(?:변|선분|대각선|직선) *([ㄱ-ㅎ])([ㄱ-ㅎ])/g;
    while ((m = seg.exec(text))) if (p(m[1]) && p(m[2])) out.push(tools.line([p(m[1]), p(m[2])], RED));
    return out;
  }
  function auto(q, fallback, W, H) {
    var rows = sentences(q);
    if (!rows.length) rows = (fallback || []).map(function (s) { return s.text; });
    if (!rows.length) rows = ['교재 풀이 글이 없는 문제예요.'];
    var seen = {};
    var steps = rows.map(function (say) {
      return { say: say, draw: namedMarks(q, say, W, H), write: equations(say).filter(function (e) { if (seen[e]) return false; seen[e] = 1; return true; }) };
    });
    var a = q.answer == null ? '' : String(q.answer).replace(/˚/g, '°');
    if (a && a.length <= 30) steps[steps.length - 1].write.push({ t: '답  ' + a, c: GREEN, ring: a, size: 50 });
    return { w: W, h: H, steps: steps };
  }

  /* 도형은 항상 전체가 보이도록 고정한다. 손글씨와 단계 설명만 각각 스크롤한다. */
  var CSS = `
    html:has(dialog.lb-panel[open]){overflow:hidden}
    dialog.lb-panel[open]{
      position:fixed;inset:0;margin:0;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;
      display:grid;grid-template-columns:minmax(0,1.35fr) minmax(296px,1fr);
      grid-template-rows:auto auto minmax(0,1fr) auto;grid-template-areas:"head head" "sheet prompt" "sheet list" "sheet dock";
      background:#f5f8fc;color:#142b48;overflow:hidden;word-break:keep-all;
    }
    .lb-panel button{font:inherit;font-size:14px;font-weight:700;cursor:pointer;min-height:44px;padding:0 10px;border-radius:9px;border:1px solid #c6d1e8;background:#fff;color:inherit;white-space:nowrap}
    .lb-panel button:disabled{opacity:.48;cursor:default}
    .lb-panel button:focus-visible{outline:2px solid #2158b8;outline-offset:1px}
    .lb-head{grid-area:head;position:relative;display:flex;align-items:center;gap:8px;padding:5px 12px;border-bottom:1px solid #d5deef;background:white}
    .lb-head b{color:#2158b8;font-size:16px}
    .lb-head span{font-size:14px;color:#52647b;margin-right:auto;font-variant-numeric:tabular-nums}
    .lb-tools{position:relative}
    .lb-tools summary{display:grid;min-height:44px;align-items:center;padding:0 8px;font-size:14px;font-weight:600;cursor:pointer;list-style:none}
    .lb-tools summary::-webkit-details-marker{display:none}
    .lb-tools div{position:absolute;right:0;z-index:3;display:flex;gap:6px;background:#fff;border:1px solid #d5deef;border-radius:12px;padding:8px;box-shadow:0 5px 20px #1b2a5a18}
    .lb-sheet{grid-area:sheet;display:grid;grid-template-rows:minmax(0,1fr);min-height:0;min-width:0;background:#fff;border-right:1px solid #d5deef}
    .lb-sheet:has(.lb-figure:not(:empty)):has(.lb-paper:not(:empty)){grid-template-rows:minmax(0,1.7fr) minmax(0,1fr)}
    .lb-figure:empty,.lb-paper:empty,.lb-prompt:empty{display:none}
    .lb-figure{min-height:0;min-width:0;padding:6px}
    .lb-figure>svg{display:block;margin:0 auto;width:100%;height:100%;max-width:none!important}
    .lb-paper{overflow:auto;overscroll-behavior:contain;border-top:1px solid #edf1f7}
    .lb-paper>svg{display:block;width:100%;height:auto;margin:auto;max-width:660px}
    .lb-prompt{grid-area:prompt;margin:0;padding:12px 16px;font-weight:700;line-height:1.6;font-size:16px;overflow:auto;max-height:28vh;background:#fff;border-bottom:1px solid #d5deef}
    .lb-prompt .geo-given{color:inherit;background:linear-gradient(transparent 67%,#ffe79a 67%)}
    .lb-prompt .geo-goal{background:none;color:#2158b8;text-decoration:underline;text-underline-offset:3px}
    .lb-list{grid-area:list;margin:0;padding:12px;list-style:none;counter-reset:lb;overflow:auto;overscroll-behavior:contain;overflow-wrap:anywhere}
    .lb-list li{counter-increment:lb;position:relative;padding:9px 8px 9px 34px;border-radius:8px;line-height:1.6;font-size:16px}
    .lb-list li::before{content:counter(lb) ".";position:absolute;left:8px;font-weight:800;color:#2158b8}
    .lb-list li[aria-current]{background:#e3eeff}
    .lb-dock{grid-area:dock;display:grid;grid-template-columns:1fr 1.2fr 1fr;gap:6px;padding:9px 10px calc(9px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #d5deef}
    .lb-panel .lb-dock button{padding:0 4px}
    .lb-panel [data-a=next]{background:#2158b8;border-color:#2158b8;color:#fff}
    .lb-nib{position:fixed;left:0;top:0;z-index:2;width:42px;height:42px;pointer-events:none;margin:-38.5px 0 0 -3.5px;transform-origin:3.5px 38.5px;filter:drop-shadow(0 3px 3px #0004);will-change:transform}
    .lb-bar{position:absolute;left:0;right:0;bottom:-2px;z-index:2;height:3px;display:flex;gap:3px;pointer-events:none}
    .lb-bar i{flex:1;background:#dbe5f6;overflow:hidden}
    .lb-bar i::before{content:"";display:block;height:100%;background:#2158b8;transform:scaleX(var(--v,0));transform-origin:0 50%}
    .lb-figure [data-step]{transition:opacity .35s}
    .lb-figure [data-step].lb-rest{opacity:.42}
    .lb-list li{transition:background .3s}
    .lb-panel button{transition:background .15s,transform .12s}
    .lb-panel button:active:not(:disabled){transform:scale(.96)}
    @media(prefers-reduced-motion:no-preference){
      .lb-panel .lb-sheet>*,.lb-panel .lb-prompt{animation:lb-open .36s cubic-bezier(.2,.8,.3,1)}
      .lb-list li.lb-new{animation:lb-say .42s cubic-bezier(.2,.8,.3,1)}
    }
    @keyframes lb-open{from{opacity:0;transform:translateY(18px)}}
    @keyframes lb-say{from{opacity:0;transform:translateY(12px)}}
    .lb-nib[hidden]{display:none}
    @media(max-width:700px) and (orientation:portrait){
      dialog.lb-panel[open]{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr) 20vh auto;grid-template-areas:"head" "prompt" "sheet" "list" "dock"}
      .lb-prompt{font-size:15px;max-height:19vh;padding:8px 12px;line-height:1.45}
      .lb-sheet{border:0}
      .lb-list{border-top:1px solid #d5deef;padding:6px}
      .lb-head{gap:4px;padding:4px 8px}
    }
    @media(max-height:450px){
      .lb-head{padding:2px 10px}
      .lb-prompt{font-size:14px;line-height:1.4;padding:6px 10px}
      .lb-list{padding:4px 6px}
      .lb-list li{font-size:14px;padding:5px 6px 5px 28px;line-height:1.5}
      .lb-dock{padding:5px 7px calc(5px + env(safe-area-inset-bottom))}
      .lb-figure{padding:3px}
      .lb-paper>svg{max-width:420px}
    }
    @media(max-height:300px){
      .lb-prompt{font-size:13px;line-height:1.35;max-height:31vh;padding:4px 10px}
    }
  `;

  var el = null, st = null;
  function halt() { if (!st || !el) return; cancelAnimationFrame(st.raf); clearTimeout(st.wait); st.raf = 0; st.wait = 0; el.nib.setAttribute('hidden', ''); }
  function close() {
    if (!el) return;
    halt();
    document.removeEventListener('keydown', onKey);
    root.removeEventListener('resize', adjust);
    el.panel.close(); el.panel.remove();
    el = null; st = null;
  }
  function mount() {
    if (!document.getElementById('lb-style')) { var style = document.createElement('style'); style.id = 'lb-style'; style.textContent = CSS; document.head.append(style); }
    var panel = document.createElement('dialog');
    panel.className = 'lb-panel'; panel.setAttribute('aria-label', '실시간 풀이');
    panel.innerHTML = `
      <div class="lb-head"><b>풀이</b><span></span>
        <details class="lb-tools"><summary>재생 설정</summary>
          <div><button type="button" data-a="restart">처음부터</button><button type="button" data-a="speed" aria-label="재생 속도 변경">1배속</button></div>
        </details>
        <button type="button" data-a="close">풀이 닫기</button>
        <div class="lb-bar" aria-hidden="true"></div>
      </div>
      <div class="lb-prompt" tabindex="0"></div>
      <div class="lb-sheet"><div class="lb-figure"></div><div class="lb-paper" tabindex="0"></div></div>
      <ol class="lb-list" aria-live="polite" tabindex="0"></ol>
      <div class="lb-dock">
        <button type="button" data-a="prev">이전 단계</button>
        <button type="button" data-a="play">멈추기</button>
        <button type="button" data-a="next">다음 단계</button>
      </div>`;
    var prompt = document.querySelector('.practice-question:not([hidden])');
    if (prompt) panel.querySelector('.lb-prompt').replaceChildren(...Array.from(prompt.childNodes, function (n) {return n.cloneNode(true); }));

    var nib = document.createElement('div');
    nib.innerHTML = '<svg class="lb-nib" viewBox="0 0 24 24" aria-hidden="true" hidden><path d="M2 22l2-7L16 3a2 2 0 013 0l2 2a2 2 0 010 3L9 20z" fill="#ffcf3f" stroke="#2b2b2b" stroke-width="1.4"/><path d="M2 22l2-7 5 5z" fill="#2b2b2b"/></svg>';
    nib = nib.firstChild;
    el = {
      panel: panel, nib: nib, sheet: panel.querySelector('.lb-sheet'), figure: panel.querySelector('.lb-figure'),
      paper: panel.querySelector('.lb-paper'), list: panel.querySelector('.lb-list'), count: panel.querySelector('.lb-head span'),
      tools: panel.querySelector('.lb-tools'), bar: panel.querySelector('.lb-bar')
    };
    panel.append(nib);
    document.body.append(panel);
    panel.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]');
      if (!e.target.closest('.lb-tools') || b) el.tools.open = false;
      if (b) act(b.dataset.a);
    });
    panel.showModal();
    root.addEventListener('resize', adjust);
    document.addEventListener('keydown', onKey);
    return true;
  }
  function onKey(e) {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === 'ArrowRight') act('next'); else if (e.key === 'ArrowLeft') act('prev'); else if (e.key === 'Escape') { if (el.tools.open) el.tools.open = false; else act('close'); } else return;
    e.preventDefault();
  }
  function btn(a) { return el.panel.querySelector('[data-a="' + a + '"]'); }
  function paint() {
    var last = st.step >= st.board.steps.length - 1 && !st.queue.length;
    btn('play').textContent = st.playing ? '멈추기' : last ? '다시 보기' : '이어서 보기';
    btn('prev').disabled = st.step <= 0;
    btn('next').disabled = last;
    el.count.textContent = (st.step + 1) + ' / ' + st.board.steps.length + ' 단계';
  }

  /* 종이에 쓸 것들의 자리를 미리 모두 잡아 둔다(화면이 튀지 않게) */
  function layout(board) {
    var y = 14, placed = {}, any = false, groups = board.steps.map(function (step, i) {
      var h = '';
      (step.write || []).forEach(function (w) {
        any = true;
        if (typeof w === 'string') w = { t: w };
        /* 아래에 새로 그리는 그림: { sketch:{ name, h, ops } }. 나중 단계에서 { on:name, ops } 로 같은 그림에 덧그린다 */
        if (w.sketch || w.on) {
          var at = w.on ? placed[w.on] : y;
          if (w.sketch) { placed[w.sketch.name] = y; y += w.sketch.h + 22; }
          h += '<g transform="translate(0 ' + at + ')">' + (w.sketch || w).ops.flat().map(function (o) { return stroke(o, 1); }).join('') + '</g>';
          return;
        }
        var size = w.size || 44, color = w.c || INK, x = w.x || 34;
        wrap(w.t, size, PAPER - x - 30).forEach(function (row, j) {
          var yy = y + size;
          h += written(row, x + (j ? 26 : 0), yy, size, color);
          if (w.ring && row.indexOf(w.ring) >= 0) { var head = row.slice(0, row.lastIndexOf(w.ring)); h += ringPath(x + (j ? 26 : 0) + lineWidth(head, size), yy, lineWidth(w.ring, size), size, /\d\s?\/\s?\d/.test(w.ring)); }
          y += Math.max(LINE, size * 1.3) + (/\d\s?\/\s?\d/.test(row) ? size * .55 : 0);
        });
      });
      return '<g data-step="' + i + '">' + h + '</g>';
    });
    return any ? '<svg viewBox="0 0 ' + PAPER + ' ' + Math.ceil(y + 20) + '" role="img" aria-label="문제 아래에 쓴 손글씨 풀이">' + groups.join('') + '</svg>' : '';
  }

  function figure(q, board, room) {
    var W = board.w, H = board.h, pad = board.pad || [10, 10, 10, 10];
    var vw = W + pad[1] + pad[3], vh = H + pad[0] + pad[2];
    var wide = room || Math.max(280, el.sheet.clientWidth - 12), tall = Math.max(260, root.innerHeight * .66);
    var shown = Math.min(wide, tall * vw / vh, 900), s = shown / vw;
    var img = q.image ? '<image href="' + esc(q.image) + '" width="' + W + '" height="' + H + '"/>' : '';
    if (!q.image && q.svg) {
      var box = document.createElement('div'); box.innerHTML = q.svg; var inner = box.querySelector('svg');
      if (inner) { inner.setAttribute('width', W); inner.setAttribute('height', H); img = inner.outerHTML; }
    }
    if (!img) return '';
    return '<svg style="max-width:' + Math.round(shown) + 'px" viewBox="' + -pad[3] + ' ' + -pad[0] + ' ' + vw + ' ' + vh + '" role="img" aria-label="문제 그림">' + img
      // map = [배율, 가로 이동, 세로 이동]: 그림을 다시 자른 문항에서 예전 좌표의 표시를 새 그림에 맞춘다.
      + (board.map ? '<g transform="translate(' + board.map[1] + ' ' + board.map[2] + ') scale(' + board.map[0] + ')">' : '')
      + board.steps.map(function (step, i) { var k = board.map ? s * board.map[0] : s; return '<g data-step="' + i + '">' + (step.draw || []).flat().map(function (o) { return stroke(o, k); }).join('') + '</g>'; }).join('')
      + (board.map ? '</g>' : '') + '</svg>';
  }

  function itemsOf(n) { return Array.from(el.sheet.querySelectorAll('[data-step="' + n + '"]')).map(function (g) { return Array.from(g.querySelectorAll('.lb-pen,.lb-fade,.lb-ch,.lb-move')); }); }
  function smooth(v) { return v * v * (3 - 2 * v); }
  function set(node, v) {
    if (v > 0 && v < 1 && inked(node)) {
      var wet = ink(node);
      if (wet) { node.style.opacity = node.classList.contains('lb-ch') ? '0' : ''; wet.draw(v); return; }
    }
    if (node._ink) node._ink.done();
    if (node.classList.contains('lb-pen')) { node.style.strokeDasharray = v >= 1 ? '' : '1 2'; node.style.strokeDashoffset = v >= 1 ? '' : String(1 - smooth(v)); node.style.opacity = v <= 0 ? '0' : ''; }
    else if (node.classList.contains('lb-move')) { pose(node, v); node.style.opacity = v <= 0 ? '0' : ''; }
    else if (node.tagName === 'circle') {
      /* 점은 콕 찍히며 살짝 커졌다 돌아온다 */
      if (!node._r) node._r = parseFloat(node.getAttribute('r'));
      node.setAttribute('r', v >= 1 ? node._r : r1(node._r * Math.max(0, 1 + 2.7 * Math.pow(v - 1, 3) + 1.7 * Math.pow(v - 1, 2)) * 10) / 10);
      node.style.opacity = v <= 0 ? '0' : '';
    }
    else node.style.opacity = v >= 1 ? '' : String(inked(node) ? 0 : v);
  }
  /* 펜 끝의 화면 좌표. v 가 0 이면 시작점 */
  function spot(node, v) {
    var m = node.getScreenCTM && node.getScreenCTM(), p, wet;
    if (!m) return null;
    if (node.classList.contains('lb-pen')) p = node.getPointAtLength(node.getTotalLength() * smooth(v));
    else if (node.tagName === 'circle') p = { x: +node.getAttribute('cx'), y: +node.getAttribute('cy') };
    else if (inked(node) && (wet = ink(node))) { var a = v > 0 ? wet.at : wet.from; p = { x: a[0], y: a[1] }; }
    else return null;
    var sp = new DOMPoint(p.x, p.y).matrixTransform(m);
    return [sp.x, sp.y, v > 0 && wet && wet.up ? .35 : 0];
  }
  /* 펜을 화면 좌표에 놓는다. lift(0~1) 만큼 종이에서 떨어진다 */
  function pen(at, lift, node) {
    if (at && el.paper.contains(node)) {
      var area = el.paper.getBoundingClientRect();
      if (at[1] > area.bottom + 2 || at[1] < area.top) at = null;
    }
    if (!at) { el.nib.setAttribute('hidden', ''); return; }
    var lean = st.pen ? Math.max(-9, Math.min(9, (at[0] - st.pen[0]) * .9)) : 0;
    st.lean += (lean - st.lean) * .18;
    st.pen = at;
    el.nib.style.transform = 'translate(' + r1(at[0] + lift * 3) + 'px,' + r1(at[1] - lift * 13) + 'px) rotate(' + r1(st.lean) + 'deg)';
    el.nib.removeAttribute('hidden');
  }
  function reveal(node, glide) {
    if (!node || !el.paper.contains(node)) return;
    var b = node.getBoundingClientRect(), area = el.paper.getBoundingClientRect(), by = 0;
    if (b.bottom > area.bottom - 3) by = b.bottom - area.bottom + (glide ? 16 : 4);
    else if (b.top < area.top) by = b.top - area.top - 4;
    if (by) el.paper.scrollTo({ top: el.paper.scrollTop + by, behavior: glide ? 'smooth' : 'auto' });
  }
  function adjust() {
    if (!el || !st) return;
    // 재생이 끝난 상태와 회전 직후에도 현재 단계의 마지막 수식이 보이게 한다.
    var items = el.paper.querySelectorAll('[data-step="' + st.step + '"] .lb-ch, [data-step="' + st.step + '"] .lb-pen, [data-step="' + st.step + '"] .lb-fade');
    // 분수로 끝나는 줄은 분모가 마지막 글자보다 아래에 있으므로 가장 낮은 것을 기준으로 삼는다.
    reveal(Array.from(items).reduce(function (low, node) { return !low || node.getBoundingClientRect().bottom > low.getBoundingClientRect().bottom ? node : low; }, null));
    var line = el.list.lastElementChild;
    if (line) el.list.scrollTop = Math.min(el.list.scrollHeight - el.list.clientHeight, line.offsetTop - el.list.offsetTop);
  }
  function toTop() { el.paper.scrollTop = 0; }

  function sayList(n, fresh) {
    el.list.innerHTML = st.board.steps.slice(0, n + 1).map(function (step, i) { return '<li' + (i === n ? ' aria-current="step"' + (fresh ? ' class="lb-new"' : '') : '') + '>' + esc(step.say) + '</li>'; }).join('');
    el.list.scrollTop = el.list.scrollHeight;
  }

  /* n 단계를 펜으로 그린다. 앞 단계는 다 그려 두고 뒤 단계는 숨긴다 */
  function show(n, animate) {
    halt();
    st.step = n; st.queue = [];
    st.board.steps.forEach(function (_, i) {
      itemsOf(i).forEach(function (list) { list.forEach(function (node) { set(node, i < n || (i === n && !animate) ? 1 : 0); }); });
    });
    sayList(n, animate);
    progress(animate ? 0 : 1);
    rest(false);
    var lists = itemsOf(n), first = lists.reduce(function (a, l) { return a.concat(l); }, [])[0];
    if (first && n === 0) toTop();
    if (first) reveal(first, animate && n > 0);
    if (!animate) { adjust(); paint(); if (st.playing) finished(); return; }
    /* 그림의 표시를 먼저, 그다음 아래에 쓴다 */
    lists.forEach(function (list) {
      list.forEach(function (node) {
        var c = node.classList, m, ms = 34, px;
        if (c.contains('lb-ch')) {
          var known = strokesOf(node.textContent);
          ms = !node.textContent.trim() ? 30 : known ? Math.min(290, 50 + known.reduce(function (a, line) { return a + lengthOf(line); }, 0) * .55) : 120;
        }
        else if (c.contains('lb-pen')) { m = node.getScreenCTM(); ms = 260 + Math.min(950, node.getTotalLength() * (m ? Math.abs(m.a) : 1) * 1.6); }
        else if (c.contains('lb-move')) ms = 1300;
        else if (node.tagName === 'circle') ms = 240;
        else if (c.contains('lb-quick')) ms = 30;
        else if (c.contains('lb-fade')) {
          ms = 160;
          if (inked(node)) { m = node.getScreenCTM(); var b = node.getBBox(); px = Math.hypot(b.width, b.height) * (m ? Math.abs(m.a) : 1); ms = 200 + Math.min(850, px * (node.getAttribute('fill') === 'none' ? 1.6 : 2.6)); }
        }
        st.queue.push({ node: node, ms: ms });
      });
    });
    /* 펜을 옮기는 시간까지 더해 5초가 넘으면 점점 빨리 쓰고, 많아도 12초쯤에 끝낸다 */
    var total = st.queue.reduce(function (t, item) { return t + item.ms; }, 0);
    var whole = total + st.queue.length * 70, goal = whole > 5000 ? Math.min(12000, 5000 + (whole - 5000) * .35) : whole;
    st.rate = goal / (whole || 1);
    st.queue.forEach(function (item) { item.ms *= st.rate; });
    st.total = total * st.rate; st.done = 0; st.spent = 0;
    st.t = 0; st.last = 0; paint();
    /* 그림에 새로 그리는 동안 앞 단계의 표시는 뒤로 물러난다 */
    rest(n > 0 && !!lists[0] && lists[0].length > 0 && el.figure.contains(lists[0][0]));
    st.raf = requestAnimationFrame(tick);
  }
  function rest(on) {
    el.figure.querySelectorAll('[data-step]').forEach(function (g) {
      /* 원본을 흰색으로 지운 단계가 흐려지면 지운 그림이 다시 비치므로 그대로 둔다 */
      g.classList.toggle('lb-rest', on && +g.dataset.step < st.step && !g.querySelector('[fill="#fff"]'));
    });
  }
  function progress(v) { Array.from(el.bar.children).forEach(function (i, n) { i.style.setProperty('--v', n < st.step ? 1 : n > st.step ? 0 : v); }); }
  /* 다 그은 표시는 한 번 굵어졌다 돌아온다 */
  function settle(node) {
    if (!node.animate || !node.classList.contains('lb-pen') || !el.figure.contains(node) || st.rate < .4) return;
    var w = parseFloat(node.getAttribute('stroke-width'));
    node.animate([{ strokeWidth: w + 'px' }, { strokeWidth: w * 1.75 + 'px' }, { strokeWidth: w + 'px' }], { duration: 380, easing: 'ease-out' });
  }
  /* 마지막 답 동그라미 둘레에 짧은 선이 퍼진다 */
  function cheer() {
    var rings = el.paper.querySelectorAll('[data-step="' + st.step + '"] path.lb-pen[stroke="' + RED + '"][stroke-width="3.6"]'), ring = rings[rings.length - 1];
    if (!ring || !ring.animate) return;
    var b = ring.getBBox(), cx = b.x + b.width / 2, cy = b.y + b.height / 2, colors = [ORANGE, PINK, BLUE, GREEN];
    ring.animate([{ strokeWidth: '3.6px' }, { strokeWidth: '7px' }, { strokeWidth: '3.6px' }], { duration: 480, easing: 'ease-out' });
    for (var i = 0; i < 12; i += 1) {
      var t = Math.PI * 2 * (i + .5) / 12, c = Math.cos(t), n = Math.sin(t), x = cx + c * (b.width / 2 + 9), y = cy + n * (b.height / 2 + 9);
      var ray = svgEl('path', { d: 'M' + r1(x) + ' ' + r1(y) + 'l' + r1(c * 17) + ' ' + r1(n * 17), stroke: colors[i % 4], 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none', opacity: 0 });
      ring.parentNode.append(ray);
      ray.animate([{ opacity: 0, transform: 'translate(' + -c * 8 + 'px,' + -n * 8 + 'px)' }, { opacity: 1, offset: .35 }, { opacity: 0, transform: 'translate(' + c * 14 + 'px,' + n * 14 + 'px)' }], { duration: 760, delay: i % 3 * 40, easing: 'ease-out' }).onfinish = ray.remove.bind(ray);
    }
  }
  function tick(now) {
    if (!st) return;
    /* 다른 탭에 다녀와도 건너뛰지 않게 한 번에 흐르는 시간을 묶는다 */
    var dt = st.last ? Math.min(100, now - st.last) * st.speed : 0, item;
    st.last = now; st.t += dt; st.spent += dt;
    while ((item = st.queue[0])) {
      if (item.hop === undefined) {
        /* 다음 획의 시작점까지 펜을 들어 옮긴다 */
        reveal(item.node, true);
        var to = spot(item.node, 0), gap = to && st.pen ? far(st.pen, to) : 0;
        item.from = st.pen; item.hop = gap < 7 ? 0 : Math.min(280, 35 + gap * .45) * st.rate;
      }
      if (st.t < item.hop) {
        var goal = spot(item.node, 0), u = smooth(st.t / item.hop);
        if (goal) pen([item.from[0] + (goal[0] - item.from[0]) * u, item.from[1] + (goal[1] - item.from[1]) * u], Math.sin(Math.PI * u) * Math.min(1, item.hop / 180), item.node);
        break;
      }
      var v = (st.t - item.hop) / item.ms;
      if (v < 1) { if (v > 0) { set(item.node, v); var at = spot(item.node, v); pen(at, at ? at[2] : 0, item.node); } break; }
      set(item.node, 1); settle(item.node);
      st.t -= item.hop + item.ms; st.done += item.ms; st.queue.shift();
    }
    if (item) {
      progress((st.done + Math.max(0, Math.min(item.ms, st.t - item.hop))) / (st.total || 1));
      st.raf = requestAnimationFrame(tick); return;
    }
    st.raf = 0; el.nib.setAttribute('hidden', ''); progress(1); rest(false); adjust();
    if (st.step === st.board.steps.length - 1) cheer();
    finished();
  }
  function finished() {
    var more = st.step < st.board.steps.length - 1;
    if (!more) st.playing = false;
    paint();
    if (st.playing) st.wait = setTimeout(function () { show(st.step + 1, true); }, Math.max(1200, st.board.steps[st.step].say.length * 55 - st.spent * .5) / st.speed);
  }
  function flush() { halt(); st.queue.forEach(function (i) { set(i.node, 1); }); st.queue = []; progress(1); rest(false); adjust(); }
  function act(a) {
    if (!st) return;
    if (a === 'close') { close(); return; }
    var n = st.board.steps.length;
    if (a === 'speed') { st.speed = st.speed === 1 ? 1.6 : st.speed === 1.6 ? .7 : 1; btn('speed').textContent = st.speed + '배속'; return; }
    if (a === 'restart') { st.playing = true; toTop(); show(0, !st.still); return; }
    if (a === 'play') {
      /* 쓰던 획에서 그대로 멈추고, 이어서 보면 그 자리부터 쓴다 */
      if (st.playing) { st.playing = false; halt(); paint(); }
      else if (st.queue.length) { st.playing = true; paint(); if (!st.raf) { st.last = 0; st.raf = requestAnimationFrame(tick); } }
      else { st.playing = true; if (st.step >= n - 1) { toTop(); show(0, !st.still); } else show(st.step + 1, !st.still); }
      return;
    }
    st.playing = false;
    if (a === 'next') { if (st.queue.length) { flush(); paint(); } else if (st.step < n - 1) show(st.step + 1, !st.still); else paint(); }
    if (a === 'prev') { if (st.step > 0) show(st.step - 1, false); else paint(); }
  }

  function natural(q) {
    return new Promise(function (done) {
      if (!q.image) return done({ w: 400, h: 240 });
      var im = new Image();
      im.onload = function () { done({ w: im.naturalWidth, h: im.naturalHeight }); };
      im.onerror = function () { done({ w: 1000, h: 700 }); };
      im.src = q.image;
    });
  }
  var opening = 0;
  function open(q, fallback, options) {
    close();
    var mine = ++opening;
    var ready = document.fonts && document.fonts.load ? document.fonts.load('44px Gaegu', '가1').catch(function () {}) : Promise.resolve();
    return Promise.all([natural(q), ready]).then(function (got) {
      if (mine !== opening || !mount()) return;
      var size = got[0];
      var authored = !q.isPractice && root.GEO_BOARDS && root.GEO_BOARDS[q.id];
      var board = authored || auto(q, fallback && fallback.steps, size.w, size.h);
      var still = root.matchMedia('(prefers-reduced-motion: reduce)').matches;
      st = { board: board, step: 0, queue: [], playing: options && typeof options.autoplay === 'boolean' ? options.autoplay : !still, speed: 1, still: still, raf: 0, wait: 0, pen: null, lean: 0, rate: 1, total: 0, done: 0, spent: 0 };
      el.bar.innerHTML = board.steps.map(function () { return '<i></i>'; }).join('');
      var fig = figure(q, board);
      el.figure.innerHTML = fig;
      el.paper.innerHTML = layout(board);
      toTop();
      show(0, !still);
      btn('play').focus({ preventScroll: true });
    });
  }

  /* 검사용: 화면 없이 끝 상태의 그림과 종이를 만든다 */
  function preview(q, board, room) { return { fig: figure(q, board, room), paper: layout(board) }; }

  root.LiveBoard = { open: open, close: function () { opening += 1; close(); }, tools: tools, kit: kit, sentences: sentences, equations: equations, preview: preview, pose: pose, strokesOf: strokesOf };
})(window);
