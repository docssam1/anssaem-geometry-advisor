/* 실시간 판서 — 원본 그림 위에 펜으로 표시하고, 빈 종이에 식을 써 내려간다.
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
    fill: function (pts, color, o) { return Object.assign({ k: 'fill', d: 'M' + pts.map(function (p) { return r1(p[0]) + ' ' + r1(p[1]); }).join('L') + 'Z', color: color || BLUE }, o); },
    dot: function (p, color) { return { k: 'dot', p: p, color: color || RED }; },
    text: function (x, y, s, color, o) { return Object.assign({ k: 'label', x: x, y: y, s: s, color: color || BLUE }, o); }
  };

  /* ---------- 글자 폭과 분수 ---------- */
  var meter = document.createElement('canvas').getContext('2d');
  function width(s, size) { meter.font = size + 'px ' + FONT; return meter.measureText(s).width; }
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
    Array.from(s).forEach(function (ch) { h += '<tspan class="lb-ch">' + esc(ch) + '</tspan>'; });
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
  function ringPath(x, y, w, size) {
    var h = size * 1.18, r = h / 2, X = x - 14, Y = y - size * .88, W = w + 28;
    return '<path class="lb-pen" pathLength="1" fill="none" stroke="' + RED + '" stroke-width="3.6" d="M' + r1(X + W * .45) + ' ' + r1(Y) + 'H' + r1(X + W - r) + 'a' + r1(r) + ' ' + r1(r) + ' 0 0 1 0 ' + r1(h) + 'H' + r1(X + r) + 'a' + r1(r) + ' ' + r1(r) + ' 0 0 1 0 ' + r1(-h) + 'H' + r1(X + W * .55) + '"/>';
  }

  /* 그림·밑그림 위의 획. s 는 좌표를 화면 크기로 바꾸는 배율 */
  function stroke(o, s) {
    if (o.k === 'path') return '<path class="' + (o.dash ? 'lb-fade' : 'lb-pen') + '"' + (o.dash ? ' stroke-dasharray="' + r1(9 / s) + ' ' + r1(8 / s) + '"' : ' pathLength="1"') + ' d="' + o.d + '" fill="none" stroke="' + o.color + '" stroke-width="' + r1((o.w || 4.5) / s) + '"' + (o.soft ? ' stroke-opacity=".5"' : '') + '/>';
    if (o.k === 'fill') return '<path class="lb-fade" d="' + o.d + '" fill="' + o.color + '" fill-opacity="' + (o.op || .22) + '"/>';
    if (o.k === 'dot') return '<circle class="lb-fade" cx="' + o.p[0] + '" cy="' + o.p[1] + '" r="' + r1(6.5 / s) + '" fill="' + o.color + '"/>';
    var size = (o.size || 30) / s;
    return '<g stroke="#fff" stroke-width="' + r1(5 / s) + '" paint-order="stroke">' + chars(o.s, o.x - (o.mid === false ? 0 : width(o.s, size) / 2), o.y, size, o.color) + '</g>';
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

  /* ---------- 화면 ---------- */
  var CSS = '.lb{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#eef2f9;color:' + INK + ';font:16px/1.55 system-ui,"Apple SD Gothic Neo",sans-serif}'
    + '.lb[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto}.lb header{display:flex;align-items:center;gap:12px;padding:8px 16px;background:#14224f;color:#fff}.lb header b{margin-right:auto;font-size:17px}.lb header span{font-variant-numeric:tabular-nums;opacity:.85}'
    + '.lb button{font:inherit;cursor:pointer;min-height:44px;padding:0 16px;border-radius:10px;border:1.5px solid #c6d1e8;background:#fff;color:' + INK + '}.lb button:disabled{opacity:.4;cursor:default}'
    + '.lb header button{background:transparent;color:#fff;border-color:#ffffff55;min-height:36px}'
    + '.lb-stage{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;padding:12px;min-height:0;position:relative}.lb-stage.wide{grid-template-columns:minmax(0,1fr);grid-template-rows:max-content minmax(0,1fr)}'
    + '.lb-card{background:#fff;border:1px solid #d5deef;border-radius:14px;min-height:0;overflow:auto;box-shadow:0 8px 24px #1b2a5a12}'
    + '.lb-figure{display:flex;flex-direction:column;padding:12px}.lb-figure p{margin:0 0 8px;font-size:15px;word-break:keep-all}.lb-figure svg{flex:1;min-height:120px;width:100%}.lb-stage.wide .lb-figure svg{flex:none;min-height:0;height:auto;max-height:30vh}'
    + '.lb-paper{background:#fff repeating-linear-gradient(transparent 0 33px,#e7edf8 33px 34px)}.lb-paper svg{display:block;width:100%;max-width:' + PAPER + 'px;height:auto;margin:0 auto}'
    + '.lb footer{background:#fff;border-top:1px solid #d5deef;padding:10px 16px calc(10px + env(safe-area-inset-bottom))}'
    + '.lb-say{margin:0 auto 10px;max-width:980px;min-height:3.1em;max-height:22vh;overflow:auto;font-size:19px;word-break:keep-all;text-align:center}'
    + '.lb-bar{display:flex;justify-content:center;gap:8px;flex-wrap:wrap}.lb-bar .main{min-width:132px;background:' + BLUE + ';border-color:' + BLUE + ';color:#fff;font-weight:700}'
    + '.lb-nib{position:fixed;z-index:5;width:30px;height:30px;pointer-events:none;margin:-28px 0 0 -2px;filter:drop-shadow(0 3px 3px #0004)}.lb-nib[hidden]{display:none}'
    + '@media(max-width:760px){.lb header{gap:8px;padding:6px 10px}.lb header b{font-size:14px;line-height:1.3}.lb header span,.lb header button{white-space:nowrap;font-size:13px}.lb footer{padding-left:8px;padding-right:8px}.lb-bar{gap:5px;flex-wrap:nowrap}.lb-bar button{white-space:nowrap}.lb-stage,.lb-stage.wide{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,.9fr) minmax(0,1.1fr);gap:8px;padding:8px}.lb-say{font-size:16px}.lb button{padding:0 9px;font-size:13px}.lb-bar .main{min-width:88px}}';

  var dlg, el = {}, st = null;
  function build() {
    var style = document.createElement('style'); style.textContent = CSS; document.head.append(style);
    dlg = document.createElement('dialog'); dlg.className = 'lb'; dlg.setAttribute('aria-label', '실시간 판서 풀이');
    dlg.innerHTML = '<header><b></b><span></span><button type="button" data-a="close">닫기</button></header>'
      + '<div class="lb-stage"><div class="lb-card lb-figure"></div><div class="lb-card lb-paper"></div></div>'
      + '<footer><div class="lb-say" aria-live="polite"></div><div class="lb-bar"><button type="button" data-a="restart">처음부터</button><button type="button" data-a="prev">이전</button><button type="button" class="main" data-a="play">멈추기</button><button type="button" data-a="next">다음</button><button type="button" data-a="speed">1배속</button></div></footer>'
      + '<svg class="lb-nib" viewBox="0 0 24 24" aria-hidden="true" hidden><path d="M2 22l2-7L16 3a2 2 0 013 0l2 2a2 2 0 010 3L9 20z" fill="#ffcf3f" stroke="#2b2b2b" stroke-width="1.4"/><path d="M2 22l2-7 5 5z" fill="#2b2b2b"/></svg>';
    document.body.append(dlg);
    ['b', 'span', '.lb-stage', '.lb-figure', '.lb-paper', '.lb-say', '.lb-nib'].forEach(function (s) { el[s.replace('.lb-', '')] = dlg.querySelector(s); });
    dlg.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (b) act(b.dataset.a); });
    dlg.addEventListener('close', function () { halt(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') act('next'); else if (e.key === 'ArrowLeft') act('prev'); else return;
      e.preventDefault();
    });
  }

  function halt() { if (!st) return; cancelAnimationFrame(st.raf); clearTimeout(st.wait); st.raf = 0; st.wait = 0; el.nib.setAttribute('hidden', ''); }
  function paint() {
    var b = dlg.querySelector('[data-a="play"]'), last = st.step >= st.board.steps.length - 1 && !st.queue.length;
    b.textContent = st.playing ? '멈추기' : last ? '다시 보기' : '이어서 보기';
    dlg.querySelector('[data-a="prev"]').disabled = st.step <= 0;
    dlg.querySelector('[data-a="next"]').disabled = last;
    el.b.ownerDocument; dlg.querySelector('header span').textContent = (st.step + 1) + ' / ' + st.board.steps.length + ' 단계';
  }

  /* 종이에 쓸 것들의 자리를 미리 모두 잡아 둔다(화면이 튀지 않게) */
  function layout(board) {
    var y = 26, placed = {}, groups = board.steps.map(function (step, i) {
      var h = '';
      (step.write || []).forEach(function (w) {
        if (typeof w === 'string') w = { t: w };
        /* 밑그림: { sketch:{ name, h, ops } }. 나중 단계에서 { on:name, ops } 로 같은 밑그림에 덧그린다 */
        if (w.sketch || w.on) {
          var at = w.on ? placed[w.on] : y;
          if (w.sketch) { placed[w.sketch.name] = y; y += w.sketch.h + 22; }
          h += '<g transform="translate(0 ' + at + ')">' + (w.sketch || w).ops.map(function (o) { return stroke(o, 1); }).join('') + '</g>';
          return;
        }
        var size = w.size || 44, color = w.c || INK, x = w.x || 34;
        wrap(w.t, size, PAPER - x - 30).forEach(function (row, j) {
          var yy = y + size;
          h += written(row, x + (j ? 26 : 0), yy, size, color);
          if (w.ring && row.indexOf(w.ring) >= 0) { var head = row.slice(0, row.lastIndexOf(w.ring)); h += ringPath(x + (j ? 26 : 0) + lineWidth(head, size), yy, lineWidth(w.ring, size), size); }
          y += Math.max(LINE, size * 1.3) + (/\d\s?\/\s?\d/.test(row) ? size * .55 : 0);
        });
      });
      return '<g data-step="' + i + '">' + h + '</g>';
    });
    return '<svg viewBox="0 0 ' + PAPER + ' ' + Math.max(300, Math.ceil(y + 24)) + '" role="img" aria-label="손글씨 풀이">' + groups.join('') + '</svg>';
  }

  function figure(q, board) {
    var W = board.w, H = board.h, pad = board.pad || [10, 10, 10, 10];
    var s = 560 / Math.max(W, H * 1.25);
    var img = q.image ? '<image href="' + esc(q.image) + '" width="' + W + '" height="' + H + '"/>' : '';
    if (!q.image && q.svg) {
      var box = document.createElement('div'); box.innerHTML = q.svg; var inner = box.querySelector('svg');
      if (inner) { inner.setAttribute('width', W); inner.setAttribute('height', H); img = inner.outerHTML; }
    }
    if (!img) return '';
    return '<svg viewBox="' + -pad[3] + ' ' + -pad[0] + ' ' + (W + pad[1] + pad[3]) + ' ' + (H + pad[0] + pad[2]) + '" role="img" aria-label="문제 그림">' + img
      + board.steps.map(function (step, i) { return '<g data-step="' + i + '">' + (step.draw || []).map(function (o) { return stroke(o, s); }).join('') + '</g>'; }).join('') + '</svg>';
  }

  function itemsOf(n) { return Array.from(dlg.querySelectorAll('[data-step="' + n + '"]')).map(function (g) { return Array.from(g.querySelectorAll('.lb-pen,.lb-fade,.lb-ch')); }); }
  function set(node, v) {
    if (node.classList.contains('lb-pen')) { node.style.strokeDasharray = v >= 1 ? '' : '1 2'; node.style.strokeDashoffset = v >= 1 ? '' : String(1 - v); node.style.opacity = v <= 0 ? '0' : ''; }
    else node.style.opacity = v >= 1 ? '' : String(v);
  }
  function tip(node, v) {
    var svg = node.ownerSVGElement, m = node.getScreenCTM && node.getScreenCTM(), p;
    if (!svg || !m) return;
    if (node.classList.contains('lb-pen')) p = node.getPointAtLength(node.getTotalLength() * v);
    else if (node.classList.contains('lb-ch')) { var t = node.parentNode, i = Array.prototype.indexOf.call(t.children, node); try { p = t.getEndPositionOfChar(Array.from(t.textContent).slice(0, i).join('').length); } catch (e) { return; } }
    else return;
    var sp = new DOMPoint(p.x, p.y).matrixTransform(m);
    el.nib.style.left = sp.x + 'px'; el.nib.style.top = sp.y + 'px'; el.nib.removeAttribute('hidden');
  }
  function reveal(box, node) {
    var b = node.getBoundingClientRect(), f = box.getBoundingClientRect();
    if (b.bottom > f.bottom - 24) box.scrollTop += b.bottom - f.bottom + 70;
    else if (b.top < f.top) box.scrollTop -= f.top - b.top + 40;
  }

  /* n 단계를 펜으로 그린다. 앞 단계는 다 그려 두고 뒤 단계는 숨긴다 */
  function show(n, animate) {
    halt();
    st.step = n; st.queue = [];
    var board = st.board;
    board.steps.forEach(function (_, i) {
      itemsOf(i).forEach(function (list) { list.forEach(function (node) { set(node, i < n || (i === n && !animate) ? 1 : 0); }); });
    });
    el.say.textContent = board.steps[n].say; el.say.scrollTop = 0;
    if (!animate) { paint(); var g = el.paper.querySelector('[data-step="' + n + '"]'); if (g && g.childNodes.length) reveal(el.paper, g); if (st.playing) finished(); return; }
    var lists = itemsOf(n);
    /* 그림의 표시를 먼저, 그다음 종이에 쓴다 */
    lists.forEach(function (list) {
      list.forEach(function (node) {
        var ms = 34;
        if (node.classList.contains('lb-pen')) { var m = node.getScreenCTM(); ms = 220 + Math.min(900, node.getTotalLength() * (m ? Math.abs(m.a) : 1) * 1.5); }
        else if (node.classList.contains('lb-fade')) ms = 160;
        st.queue.push({ node: node, ms: ms });
      });
    });
    st.t = 0; st.last = 0; paint();
    st.raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    if (!st.last) st.last = now;
    st.t += (now - st.last) * st.speed; st.last = now;
    var item;
    while ((item = st.queue[0]) && st.t >= item.ms) { set(item.node, 1); st.t -= item.ms; st.queue.shift(); if (el.paper.contains(item.node)) reveal(el.paper, item.node); }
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
  function act(a) {
    if (a === 'close') { dlg.close(); return; }
    var n = st.board.steps.length;
    if (a === 'speed') { st.speed = st.speed === 1 ? 1.6 : st.speed === 1.6 ? .7 : 1; dlg.querySelector('[data-a="speed"]').textContent = st.speed + '배속'; return; }
    if (a === 'restart') { st.playing = true; el.paper.scrollTop = 0; show(0, !st.still); return; }
    if (a === 'play') {
      if (st.playing) { st.playing = false; halt(); st.queue.forEach(function (i) { set(i.node, 1); }); st.queue = []; paint(); }
      else { st.playing = true; if (st.step >= n - 1) { el.paper.scrollTop = 0; show(0, !st.still); } else show(st.step + 1, !st.still); }
      return;
    }
    st.playing = false;
    if (a === 'next') { if (st.queue.length) { halt(); st.queue.forEach(function (i) { set(i.node, 1); }); st.queue = []; paint(); } else if (st.step < n - 1) show(st.step + 1, !st.still); }
    if (a === 'prev' && st.step > 0) show(st.step - 1, false);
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
  function open(q, fallback, options) {
    if (!dlg) build();
    var ready = document.fonts && document.fonts.load ? document.fonts.load('44px Gaegu', '가1').catch(function () {}) : Promise.resolve();
    return Promise.all([natural(q), ready]).then(function (got) {
      var size = got[0];
      var authored = !q.isPractice && root.GEO_BOARDS && root.GEO_BOARDS[q.id];
      var board = authored || auto(q, fallback && fallback.steps, size.w, size.h);
      var still = root.matchMedia('(prefers-reduced-motion: reduce)').matches;
      halt();
      st = { board: board, step: 0, queue: [], playing: options && typeof options.autoplay === 'boolean' ? options.autoplay : !still, speed: 1, still: still, raf: 0, wait: 0 };
      el.b.textContent = (q.page ? q.page + '쪽 · ' : '') + (q.title || '풀이');
      var fig = figure(q, board);
      el.figure.innerHTML = (q.prompt ? '<p>' + esc(q.prompt) + '</p>' : '') + fig;
      el.figure.hidden = !fig && !q.prompt;
      el.stage.classList.toggle('wide', size.w / size.h > 3);
      el.paper.innerHTML = layout(board); el.paper.scrollTop = 0;
      dlg.querySelector('[data-a="speed"]').textContent = '1배속';
      if (!dlg.open) dlg.showModal();
      show(0, !still);
      dlg.querySelector('[data-a="play"]').focus();
    });
  }

  root.LiveBoard = { open: open, tools: tools, sentences: sentences, equations: equations };
})(window);
