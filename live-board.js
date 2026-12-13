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
    var out = [], last = 0, re = /(\d+|□)\s?\/\s?(\d+|□)/g, m;
    while ((m = re.exec(s))) { if (m.index > last) out.push({ t: s.slice(last, m.index) }); out.push({ n: m[1], d: m[2] }); last = re.lastIndex; }
    if (last < s.length) out.push({ t: s.slice(last) });
    return out;
  }
  function pieceWidth(p, size) { return p.t !== undefined ? width(p.t, size) : Math.max(width(p.n, size * .8), width(p.d, size * .8)) + size * .28; }
  function lineWidth(s, size) { return pieces(s).reduce(function (a, p) { return a + pieceWidth(p, size); }, 0); }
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
  /* 한 줄을 종이에 쓴다. 분수는 위아래로 쌓는다 */
  function written(s, x, y, size, color) {
    var h = '';
    pieces(s).forEach(function (p) {
      var w = pieceWidth(p, size);
      if (p.t !== undefined) h += chars(p.t, x, y, size, color);
      else {
        var small = size * .8, mid = y - size * .26;
        h += chars(p.n, x + (w - width(p.n, small)) / 2, mid - size * .1, small, color);
        h += '<path class="lb-pen" pathLength="1" d="M' + r1(x + 3) + ' ' + r1(mid) + 'H' + r1(x + w - 3) + '" stroke="' + color + '" stroke-width="2.6"/>';
        h += chars(p.d, x + (w - width(p.d, small)) / 2, mid + size * .7, small, color);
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
    return '<g stroke="#fff" stroke-width="' + r1(5 / s) + '" paint-order="stroke">' + chars(o.s, o.x - (o.mid === false ? 0 : width(o.s, size) / 2), y, size, o.color) + '</g>';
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

  /* ---------- 화면: 새 창 없이 문제 카드 안에서 그린다 ---------- */
  var CSS = '.study-grid.lb-grid{grid-template-columns:minmax(0,1.35fr) minmax(300px,.65fr);gap:18px;align-items:start}'
    + '.question-card.lb-card{display:block!important;aspect-ratio:auto!important;width:100%!important;min-height:0!important;overflow:visible!important}'
    + '.question-card.lb-card>:not(.lb-sheet){display:none!important}'
    + '.lb-sheet{width:100%;justify-self:stretch;background:#fff;padding:6px 10px 14px}.lb-sheet svg{display:block;width:100%;height:auto;margin:0 auto}.lb-sheet .lb-paper svg{max-width:' + PAPER + 'px;margin-top:6px}'
    + '.question-column.lb-col .image-tools{display:none!important}'
    + '.board-column.lb-on>:not(.lb-panel):not(#related){display:none!important}'
    + '.lb-panel{position:sticky;top:10px;background:#fff;border:1px solid #d5deef;border-radius:14px;padding:14px 16px;color:' + INK + '}'
    + '.lb-panel button{font:inherit;font-size:14px;font-weight:700;cursor:pointer;min-height:44px;padding:0 12px;border-radius:10px;border:1.5px solid #c6d1e8;background:#fff;color:' + INK + '}.lb-panel button:disabled{opacity:.4;cursor:default}'
    + '.lb-head{display:flex;align-items:center;gap:10px;margin-bottom:8px}.lb-head b{color:' + BLUE + '}.lb-head span{font-size:13px;color:#667;margin-right:auto;font-variant-numeric:tabular-nums}.lb-panel .lb-head button{min-height:34px;font-size:13px}'
    + '.lb-list{margin:0 0 12px;padding:0;list-style:none;counter-reset:lb;max-height:46vh;overflow:auto}.lb-list li{counter-increment:lb;position:relative;padding:6px 6px 6px 30px;border-radius:8px;line-height:1.6;word-break:keep-all;font-size:16px}'
    + '.lb-list li::before{content:counter(lb) ".";position:absolute;left:6px;font-weight:800;color:' + BLUE + '}.lb-list li[aria-current]{background:#eef4ff}'
    + '.lb-now{display:none}.lb-bar{display:flex;gap:6px;flex-wrap:wrap}.lb-panel .lb-bar .main{flex:1;min-width:104px;background:' + BLUE + ';border-color:' + BLUE + ';color:#fff}'
    + '.lb-nib{position:fixed;z-index:50;width:30px;height:30px;pointer-events:none;margin:-28px 0 0 -2px;filter:drop-shadow(0 3px 3px #0004)}.lb-nib[hidden]{display:none}'
    + '@media(max-width:1000px){.study-grid.lb-grid{grid-template-columns:minmax(0,1fr)}.lb-panel{position:static;margin-bottom:150px}'
    + '.lb-list{max-height:none}.lb-dock{position:fixed;left:0;right:0;bottom:0;z-index:40;background:#fff;border-top:1px solid #c6d1e8;box-shadow:0 -6px 18px #1b2a5a1c;padding:8px 10px calc(8px + env(safe-area-inset-bottom))}'
    + '.lb-now{display:block;margin:0 0 8px;text-align:center;font-size:15px;line-height:1.5;word-break:keep-all;max-height:4.6em;overflow:auto}.lb-bar{justify-content:center;flex-wrap:nowrap}.lb-bar button{white-space:nowrap}.lb-panel .lb-bar .main{flex:0 1 120px;min-width:84px}.lb-panel .lb-bar button{padding:0 9px;font-size:13px}}';

  var el = null, st = null;
  function halt() { if (!st || !el) return; cancelAnimationFrame(st.raf); clearTimeout(st.wait); st.raf = 0; st.wait = 0; el.nib.setAttribute('hidden', ''); }
  function close() {
    if (!el) return;
    halt();
    document.removeEventListener('keydown', onKey);
    el.sheet.remove(); el.panel.remove(); el.nib.remove();
    el.card.classList.remove('lb-card'); el.board.classList.remove('lb-on');
    if (el.column) el.column.classList.remove('lb-col');
    if (el.grid) el.grid.classList.remove('lb-grid');
    el = null; st = null;
  }
  function mount() {
    if (!document.getElementById('lb-style')) { var style = document.createElement('style'); style.id = 'lb-style'; style.textContent = CSS; document.head.append(style); }
    var card = document.querySelector('.question-card'), board = document.querySelector('.board-column');
    if (!card || !board) return false;
    var sheet = document.createElement('div'); sheet.className = 'lb-sheet'; sheet.innerHTML = '<div class="lb-figure"></div><div class="lb-paper"></div>';
    var panel = document.createElement('section'); panel.className = 'lb-panel'; panel.setAttribute('aria-label', '실시간 풀이');
    panel.innerHTML = '<div class="lb-head"><b>풀이</b><span></span><button type="button" data-a="close">풀이 닫기</button></div><ol class="lb-list" aria-live="polite"></ol>'
      + '<div class="lb-dock"><p class="lb-now" aria-hidden="true"></p><div class="lb-bar"><button type="button" data-a="restart">처음부터</button><button type="button" data-a="prev">이전 단계</button><button type="button" class="main" data-a="play">멈추기</button><button type="button" data-a="next">다음 단계</button><button type="button" data-a="speed">1배속</button></div></div>';
    var nib = document.createElement('div');
    nib.innerHTML = '<svg class="lb-nib" viewBox="0 0 24 24" aria-hidden="true" hidden><path d="M2 22l2-7L16 3a2 2 0 013 0l2 2a2 2 0 010 3L9 20z" fill="#ffcf3f" stroke="#2b2b2b" stroke-width="1.4"/><path d="M2 22l2-7 5 5z" fill="#2b2b2b"/></svg>';
    nib = nib.firstChild;
    el = { card: card, board: board, column: card.closest('.question-column'), grid: card.closest('.study-grid'), sheet: sheet, panel: panel, nib: nib,
      figure: sheet.querySelector('.lb-figure'), paper: sheet.querySelector('.lb-paper'), list: panel.querySelector('.lb-list'), now: panel.querySelector('.lb-now'), count: panel.querySelector('.lb-head span') };
    card.append(sheet); board.prepend(panel); document.body.append(nib);
    card.classList.add('lb-card'); board.classList.add('lb-on');
    if (el.column) el.column.classList.add('lb-col');
    if (el.grid) el.grid.classList.add('lb-grid');
    panel.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (b) act(b.dataset.a); });
    document.addEventListener('keydown', onKey);
    return true;
  }
  function onKey(e) {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === 'ArrowRight') act('next'); else if (e.key === 'ArrowLeft') act('prev'); else if (e.key === 'Escape') act('close'); else return;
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
    var wide = room || Math.max(280, el.card.clientWidth - 20), tall = Math.max(260, root.innerHeight * .66);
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
  function set(node, v) {
    if (node.classList.contains('lb-pen')) { node.style.strokeDasharray = v >= 1 ? '' : '1 2'; node.style.strokeDashoffset = v >= 1 ? '' : String(1 - v); node.style.opacity = v <= 0 ? '0' : ''; }
    else if (node.classList.contains('lb-move')) { pose(node, v); node.style.opacity = v <= 0 ? '0' : ''; }
    else node.style.opacity = v >= 1 ? '' : String(v);
  }
  function tip(node, v) {
    var m = node.getScreenCTM && node.getScreenCTM(), p;
    if (!m) return;
    if (node.classList.contains('lb-pen')) p = node.getPointAtLength(node.getTotalLength() * v);
    else if (node.classList.contains('lb-ch')) { var t = node.parentNode, i = Array.prototype.indexOf.call(t.children, node); try { p = t.getEndPositionOfChar(Array.from(t.textContent).slice(0, i).join('').length); } catch (e) { return; } }
    else return;
    var sp = new DOMPoint(p.x, p.y).matrixTransform(m);
    el.nib.style.left = sp.x + 'px'; el.nib.style.top = sp.y + 'px'; el.nib.removeAttribute('hidden');
  }
  /* 지금 쓰는 곳이 화면 밖이면 따라 내려간다 */
  function reveal(node) {
    var b = node.getBoundingClientRect();
    if (!b.width && !b.height) return;
    var dock = el.panel.querySelector('.lb-dock'), low = root.innerHeight - (getComputedStyle(dock).position === 'fixed' ? dock.offsetHeight : 0) - 16;
    var by = b.bottom > low ? b.bottom - low + 60 : b.top < 8 ? b.top - 60 : 0;
    if (by) root.scrollBy({ top: by, behavior: st.still ? 'auto' : 'smooth' });
  }
  function toTop() { var y = el.card.getBoundingClientRect().top; if (y < 0 || y > root.innerHeight * .5) root.scrollBy({ top: y - 12, behavior: st.still ? 'auto' : 'smooth' }); }

  function sayList(n) {
    el.list.innerHTML = st.board.steps.slice(0, n + 1).map(function (step, i) { return '<li' + (i === n ? ' aria-current="step"' : '') + '>' + esc(step.say) + '</li>'; }).join('');
    el.list.scrollTop = el.list.scrollHeight;
    el.now.textContent = st.board.steps[n].say; el.now.scrollTop = 0;
  }

  /* n 단계를 펜으로 그린다. 앞 단계는 다 그려 두고 뒤 단계는 숨긴다 */
  function show(n, animate) {
    halt();
    st.step = n; st.queue = [];
    st.board.steps.forEach(function (_, i) {
      itemsOf(i).forEach(function (list) { list.forEach(function (node) { set(node, i < n || (i === n && !animate) ? 1 : 0); }); });
    });
    sayList(n);
    var lists = itemsOf(n), first = lists.reduce(function (a, l) { return a.concat(l); }, [])[0];
    if (first) { if (el.figure.contains(first)) toTop(); else reveal(first); }
    if (!animate) { paint(); if (st.playing) finished(); return; }
    /* 그림의 표시를 먼저, 그다음 아래에 쓴다 */
    lists.forEach(function (list) {
      list.forEach(function (node) {
        var ms = 34;
        if (node.classList.contains('lb-pen')) { var m = node.getScreenCTM(); ms = 220 + Math.min(900, node.getTotalLength() * (m ? Math.abs(m.a) : 1) * 1.5); }
        else if (node.classList.contains('lb-move')) ms = 1100;
        else if (node.classList.contains('lb-fade')) ms = node.classList.contains('lb-quick') ? 30 : 160;
        st.queue.push({ node: node, ms: ms });
      });
    });
    /* 그릴 것이 많은 단계도 16초 안에 끝나게 빠르기를 맞춘다 */
    var total = st.queue.reduce(function (t, item) { return t + item.ms; }, 0);
    if (total > 16000) st.queue.forEach(function (item) { item.ms *= 16000 / total; });
    st.t = 0; st.last = 0; paint();
    st.raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    if (!st) return;
    if (!st.last) st.last = now;
    st.t += (now - st.last) * st.speed; st.last = now;
    var item;
    while ((item = st.queue[0]) && st.t >= item.ms) { set(item.node, 1); st.t -= item.ms; st.queue.shift(); if (st.queue[0] && el.paper.contains(st.queue[0].node) && st.queue[0].node.getBoundingClientRect().bottom > root.innerHeight - 90) reveal(st.queue[0].node); }
    if (item) {
      var v = st.t / item.ms;
      set(item.node, v); tip(item.node, v);
      st.raf = requestAnimationFrame(tick); return;
    }
    st.raf = 0; el.nib.setAttribute('hidden', ''); finished();
  }
  function finished() {
    var more = st.step < st.board.steps.length - 1;
    if (!more) st.playing = false;
    paint();
    if (st.playing) st.wait = setTimeout(function () { show(st.step + 1, true); }, Math.max(1500, st.board.steps[st.step].say.length * 55) / st.speed);
  }
  function flush() { halt(); st.queue.forEach(function (i) { set(i.node, 1); }); st.queue = []; }
  function act(a) {
    if (!st) return;
    if (a === 'close') { close(); return; }
    var n = st.board.steps.length;
    if (a === 'speed') { st.speed = st.speed === 1 ? 1.6 : st.speed === 1.6 ? .7 : 1; btn('speed').textContent = st.speed + '배속'; return; }
    if (a === 'restart') { st.playing = true; toTop(); show(0, !st.still); return; }
    if (a === 'play') {
      if (st.playing) { st.playing = false; flush(); paint(); }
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
      st = { board: board, step: 0, queue: [], playing: options && typeof options.autoplay === 'boolean' ? options.autoplay : !still, speed: 1, still: still, raf: 0, wait: 0 };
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

  root.LiveBoard = { open: open, close: function () { opening += 1; close(); }, tools: tools, kit: kit, sentences: sentences, equations: equations, preview: preview, pose: pose };
})(window);
