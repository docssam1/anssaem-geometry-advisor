// 권별 진단 테스트: 20문항 시험지 → 틀린 번호만 누르기 → 분석지 + 오답 유사문제.
// 문항은 문제은행 생성기(volumes/bank-*.bin, 열람 코드로 잠김)로 만든다. 같은 회차는 언제나 같은 시험지다.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const keyName = 'anssaem.books.reader.v2', storeName = 'anssaem.test.v1';
const levels = ['쉬움', '기준', '어려움'];

// [생성기 id, 난이도, 유형 이름]. 권마다 쉬움 6 · 기준 10 · 어려움 4.
const TESTS = {
  algebra: {
    label: '대수',
    units: { 1: '생물의 수', 2: '사물의 개수와 양', 3: '다양한 계산', 4: '일의 양', 5: '금액 계산', 6: '농도', 7: '배수와 약수', 8: '수 찾기' },
    items: [
      ['u1t01', 0, '동물 수와 다리 수'], ['u1t04', 1, '긴 의자에 앉기'], ['u1t08', 1, '평균'],
      ['u2t02', 0, '거꾸로 생각하기'], ['u2t05', 2, '절반 활용하기'],
      ['u3t01', 0, '분수 계산'], ['u3t05', 2, '작은 수의 곱으로 나타내기'],
      ['u4t02', 1, '두 사람이 함께 일하기'], ['u4t04', 1, '여러 사람이 함께 일하기'], ['u4t05', 2, '늘어나며 줄어드는 양'],
      ['u5t01', 0, '한 개의 값 구하기'], ['u5t06', 1, '두 종류 동전의 수'], ['u5t07', 1, '할인율'],
      ['u6t02', 1, '소금을 더 넣기'], ['u6t04', 1, '두 용액 섞기'], ['u6t07', 2, '일정한 비율로 섞기'],
      ['u7t01', 0, '배수 판정법'], ['u7e82_00', 1, '나머지로 나누는 수 찾기'],
      ['u8t01', 0, '사칙연산으로 수 찾기'], ['u8e92_00', 1, '숫자 카드로 뺄셈식 완성']
    ]
  },
  geometry: {
    label: '기하',
    units: { 1: '점, 선, 각', 2: '삼각형', 3: '사각형', 4: '원', 5: '닮음', 6: '평면도형 응용', 7: '겉넓이와 부피', 8: '쌓기나무' },
    items: [
      ['u1-p6-1', 0, '선으로 도형 나누기'], ['u1-p9-1', 1, '평행선과 각'], ['u1-p11-1', 1, '정다각형의 각'],
      ['u2-p19-1', 0, '삼각형의 넓이'], ['u2-p22-1', 1, '직각삼각형의 길이'], ['u2-p23-1', 1, '겹친 직사각형'],
      ['u3-p30-1', 0, '평행사변형의 넓이'], ['u3-p32-1', 0, '사다리꼴의 넓이'], ['u3-p35-1', 2, '겹친 정사각형의 넓이'],
      ['u4-p43-1', 1, '점이 움직인 거리'], ['u4-p46-1', 1, '부채꼴의 넓이'],
      ['u5-p54-1', 0, '닮음으로 길이 구하기'], ['u5-p57-1', 1, '넓이의 비'], ['u5-p61-1', 2, '닮음과 삼각형의 넓이'],
      ['u6-p66-1', 1, '삼각형의 개수'], ['u6-p72-1', 2, '조건에 맞는 사각형의 개수'],
      ['u7-p83-1', 0, '각뿔의 부피'], ['u7-p81-1', 1, '원기둥의 겉넓이'],
      ['u8-p90-1', 1, '색칠된 면의 수'], ['u8-p93-1', 2, '규칙에 따라 쌓은 개수']
    ]
  },
  combi: {
    label: '조합',
    units: { 9: '경우의 수', 10: '확률', 11: '수열', 12: '포함과 배제, 서랍 원리' },
    items: [
      ['u9-p102-1', 0, '합이 일정한 경우'], ['u9-p103-1', 0, '조건에 맞는 수 만들기'], ['u9-p104-1', 1, '물건 나누기'], ['u9-p105-1', 1, '계단 오르기'], ['u9-p108-1', 1, '길 찾기'],
      ['u10-p115-1', 0, '주사위의 확률'], ['u10-p114-1', 0, '대표를 뽑을 확률'], ['u10-p116-1', 1, '줄 세우기 확률'], ['u10-p117-1', 1, '이길 확률'], ['u10-p119-1', 2, '서로 다를 확률'],
      ['u11-p126-1', 0, '차가 일정한 수열'], ['u11-p127-1', 1, '수열의 합'], ['u11-p129-1', 1, '피보나치 수열'], ['u11-p130-1', 1, '도형으로 만든 수열'], ['u11-p133-1', 2, '수열 응용'],
      ['u12-p138-1', 0, '모두 포함된 경우'], ['u12-p140-1', 1, '하나만 포함된 경우'], ['u12-p144-1', 1, '비둘기집 원리'], ['u12-p142-1', 2, '겹치는 수의 최대·최소'], ['u12-p143-1', 2, '두 가지만 포함된 경우']
    ]
  },
  problem: {
    label: '문제 해결력',
    units: { 1: '요일, 날짜, 나이', 2: '무게와 들이', 3: '비와 비율', 4: '속력', 5: '시간', 6: '규칙 찾기', 7: '대책', 8: '논리 추리' },
    items: [
      ['ps-u1-p6-1', 0, '요일 구하기'], ['ps-u1-p9-1', 1, '달력의 규칙'], ['ps-u1-p11-1', 1, '나이 관계'],
      ['ps-u2-p18-1', 0, '합과 차로 무게 구하기'], ['ps-u2-p22-1', 2, '저울의 수평'],
      ['ps-u3-p31-1', 2, '비가 바뀌는 상황'], ['ps-u3-p32-1', 1, '비와 인원'], ['ps-u3-p37-1', 1, '톱니바퀴의 비'],
      ['ps-u4-p42-1', 0, '기차가 지나가는 거리'], ['ps-u4-p48-1', 1, '따라잡기'],
      ['ps-u5-p54-1', 0, '시간 계산'], ['ps-u5-p57-1', 2, '시곗바늘이 겹치는 시각'], ['ps-u5-p60-1', 1, '빠르고 늦은 시계'],
      ['ps-u6-p66-1', 0, '일의 자리 규칙'], ['ps-u6-p68-1', 0, '피보나치 규칙'], ['ps-u6-p72-1', 1, '원판 옮기기'],
      ['ps-u7-p81-1', 1, '원으로 앉아 빠지기'], ['ps-u7-p79-1', 2, '이기는 방법 찾기'],
      ['ps-u8-p90-1', 1, '참말과 거짓말'], ['ps-u8-p92-1', 1, '경기 결과표']
    ]
  }
};
const unitOf = id => +/u(\d+)/.exec(id)[1];
const bankOf = (test, unit) => (test === 'combi' ? 'geometry' : test) + unit;

const state = { test: 'algebra', round: 1, sheet: [], wrong: new Set(), view: 'test' };

// ── 글과 화면 도구 (문제은행과 같은 표기) ───────────────────
const tidy = s => String(s ?? '').replace(/\s*˚/g, '°').replace(/＋/g, '+').replace(/＝/g, '=').replace(/－/g, '-').replace(/　/g, ' ');
const esc = s => tidy(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rich = s => esc(s).replace(/([+=−＋＝－])(?=[\d(□㉠-㉭])/g, '$1<wbr>').replace(/(?<![\d./])(\d+)\/(\d+)(?![\d/])/g, '<math><mfrac><mn>$1</mn><mn>$2</mn></mfrac></math>').replace(/\n/g, '<br>');
const node = (tag, className, html) => { const n = document.createElement(tag); if (className) n.className = className; if (html !== undefined) n.innerHTML = html; return n; };

// ── 잠금 해제와 생성기 읽기 ──────────────────────────────
let cryptoKey = null;
const loaded = new Set();
async function unwrap(secret) {
  const res = await fetch('reader-key.bin', { cache: 'no-store' });
  if (!res.ok) throw Error('열람 정보를 불러오지 못했어요. 잠시 후 다시 열어 주세요.');
  const wrapped = new Uint8Array(await res.arrayBuffer());
  try {
    const pin = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), 'PBKDF2', false, ['deriveKey']);
    const wrapping = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: wrapped.slice(0, 16), iterations: 600000, hash: 'SHA-256' }, pin, { name: 'AES-GCM', length: 256 }, false, ['unwrapKey']);
    return await crypto.subtle.unwrapKey('raw', wrapped.slice(28), wrapping, { name: 'AES-GCM', iv: wrapped.slice(16, 28) }, 'AES-GCM', false, ['decrypt']);
  } catch { const e = Error('열람 코드를 다시 확인해 주세요.'); e.badCode = true; throw e; }
}
async function loadUnits(test) {
  const names = Object.keys(TESTS[test].units).map(u => bankOf(test, u)).filter(n => !loaded.has(n));
  const codes = await Promise.all(names.map(async name => {
    const res = await fetch('volumes/bank-' + name + '.bin?v=3');
    if (!res.ok) throw Error('자료를 불러오지 못했어요. 잠시 후 다시 열어 주세요.');
    const raw = new Uint8Array(await res.arrayBuffer());
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, cryptoKey, raw.slice(12));
    return new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  }));
  codes.forEach((code, i) => {
    const script = document.createElement('script');
    script.textContent = code;
    document.head.append(script);
    loaded.add(names[i]);
  });
}
async function unlock(secret) {
  $('gate-message').textContent = '시험지를 준비하는 중이에요…';
  try {
    cryptoKey = await unwrap(secret);
  } catch (e) {
    if (e.badCode) sessionStorage.removeItem(keyName);
    $('gate-message').textContent = e.message;
    $('gate').hidden = false;
    return;
  }
  sessionStorage.setItem(keyName, secret);
  $('gate').hidden = true;
  $('pick-step').hidden = false;
  renderPick();
}
$('gate-form').onsubmit = e => { e.preventDefault(); unlock($('gate-code').value.trim()); };

// ── 1단계: 시험 고르기 ────────────────────────────────
function renderPick() {
  $('test-list').replaceChildren(...Object.entries(TESTS).map(([id, t]) => {
    const b = node('button', 'test-card', `<b>${esc(t.label)}</b><span>20문항 · 100점</span><small>${esc(Object.values(t.units).join(' · '))}</small>`);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(state.test === id));
    b.onclick = () => { state.test = id; renderPick(); };
    return b;
  }));
}

// ── 시험지 만들기 ────────────────────────────────────
const seedOf = (round, i) => round * 100003 + i * 101 + 1;
function buildSheet() {
  return TESTS[state.test].items.map(([id, level, name], i) => {
    const q = window.GEOBANK.make(id, level, seedOf(state.round, i));
    return { n: i + 1, id, level, name, unit: unitOf(id), prompt: q.prompt, svg: q.svg, answer: q.answer, solution: q.steps };
  });
}
// 틀린 문항의 유사문제: 한 단계 쉬운 것 1개로 시작해 같은 난이도를 이어서 푼다.
function similarOf(item, count) {
  const down = Math.max(0, item.level - 1), easy = count >= 5 ? 2 : 1;
  const seen = new Set([item.prompt + item.svg]), seed = seedOf(state.round, item.n - 1) + 5000, out = [];
  for (const [level, k] of down === item.level ? [[item.level, count]] : [[down, easy], [item.level, count - easy]])
    for (const q of window.GEOBANK.series(item.id, level, k, seed + level * 977, seen)) out.push({ prompt: q.prompt, svg: q.svg, answer: q.answer, solution: q.steps, level });
  return out;
}

const studentName = () => $('opt-name').value.trim();
const title = () => `${TESTS[state.test].label} 진단 테스트 ${state.round}회`;

function page(kind, label, children) {
  const sheet = node('section', 'paper ' + kind);
  sheet.append(node('div', 'paper-top', `<span>안쌤 경시사고력 · ${esc(title())}</span><span>${esc(label)} &nbsp;이름 <u>${esc(studentName())}</u></span>`));
  const grid = node('div', 'grid');
  grid.append(...children);
  sheet.append(grid);
  const name = studentName();
  if ($('opt-mark').checked && name) sheet.append(node('div', 'watermark', `<span>${esc(name)}</span><span>${esc(name)}</span>`));
  return sheet;
}
// 문제 쪽: 한 쪽에 4문항.
function problemPages(box, label, cards) {
  box.replaceChildren();
  for (let i = 0; i < cards.length; i += 4) box.append(page('problems', `${label} ${i / 4 + 1}`, cards.slice(i, i + 4)));
}
// 풀이 쪽: 칸에 안 들어가면 다음 쪽으로 넘긴다.
function paginate(box, label, cards) {
  let number = 1, current = page('solutions', `${label} 1`, []);
  box.append(current);
  for (const card of cards) {
    const grid = current.querySelector('.grid');
    grid.append(card);
    if (grid.children.length > 1 && (grid.scrollHeight > grid.clientHeight + 2 || grid.scrollWidth > grid.clientWidth + 2)) {
      card.remove();
      current = page('solutions', `${label} ${++number}`, [card]);
      box.append(current);
    }
  }
}
const problemCard = (no, tag, level, q) => node('article', 'item', `<header><b>${no}</b><span>${esc(tag)}</span><em>${level}</em></header><p class="prompt">${rich(q.prompt)}</p><div class="figure">${q.svg || ''}</div><div class="answer-line">답</div>`);
const solutionCard = (no, tag, q) => node('article', 'item solution', `<header><b>${no}</b><span>${esc(tag)}</span></header><p class="answer">답 <b>${rich(q.answer)}</b></p>${q.solution.map(s => `<p>${rich(window.GEOBANK.stepText(s))}</p>`).join('')}`);
function answerPages(box, label, list) {
  box.replaceChildren();
  const rows = [];
  for (let i = 0; i < list.length; i += 5) rows.push('<tr>' + Array.from({ length: 5 }, (_, k) => list[i + k] ? `<th>${list[i + k].no}</th><td>${rich(list[i + k].q.answer)}</td>` : '<th></th><td></td>').join('') + '</tr>');
  const keyPage = () => {
    const key = node('section', 'paper key', `<div class="paper-top"><span>안쌤 경시사고력 · ${esc(title())}</span><span>${esc(label)} 빠른 정답</span></div><table></table>`);
    box.append(key);
    return key;
  };
  let key = keyPage();
  for (const row of rows) {
    const table = key.querySelector('table');
    table.insertAdjacentHTML('beforeend', row);
    if (table.rows.length > 1 && key.scrollHeight > key.clientHeight + 2) {
      const last = table.rows[table.rows.length - 1];
      key = keyPage();
      key.querySelector('table').append(last);
    }
  }
  paginate(box, label + ' 풀이', list.map(x => solutionCard(x.no, x.tag, x.q)));
}
// 높이를 재려면 잠깐 보여야 한다. 상자를 감싼 화면이 숨어 있어도 0 으로 재지므로 함께 연다.
function shown(box, work) {
  const closed = [];
  for (let n = box; n; n = n.parentElement) if (n.hidden) { n.hidden = false; closed.push(n); }
  work();
  for (const math of box.querySelectorAll('.figure .bank-html math')) {
    const room = math.closest('.figure').getBoundingClientRect().width, width = math.getBoundingClientRect().width;
    if (width > room) math.style.fontSize = (1.1 * room / width * .97).toFixed(3) + 'em';
  }
  for (const n of closed) n.hidden = true;
}

function renderTest() {
  shown($('test-pages'), () => problemPages($('test-pages'), '문제', state.sheet.map(q => problemCard(q.n, '', '', q))));
  for (const em of $('test-pages').querySelectorAll('.item>header em')) em.remove();
  shown($('test-answers'), () => answerPages($('test-answers'), '시험', state.sheet.map(q => ({ no: q.n, tag: `${q.name} · ${levels[q.level]}`, q }))));
}

// ── 오답 체크 ───────────────────────────────────────
const storeKey = () => [state.test, state.round, studentName()].join('|');
const readStore = () => { try { return JSON.parse(localStorage.getItem(storeName)) || {}; } catch { return {}; } };
function saveWrong() {
  const all = readStore();
  all[storeKey()] = [...state.wrong];
  try { localStorage.setItem(storeName, JSON.stringify(all)); } catch {}
}
function renderCheck() {
  $('check-grid').replaceChildren(...state.sheet.map(q => {
    const on = state.wrong.has(q.n);
    const b = node('button', 'mark' + (on ? ' wrong' : ''), `<b>${q.n}</b><small>${esc(q.name)}</small><i aria-hidden="true">${on ? '✕' : ''}</i>`);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', `${q.n}번 ${on ? '틀림' : '맞음'}`);
    b.onclick = () => { on ? state.wrong.delete(q.n) : state.wrong.add(q.n); saveWrong(); renderCheck(); $('check-grid').children[q.n - 1].focus(); };
    return b;
  }));
  $('check-sum').textContent = `틀린 문항 ${state.wrong.size}개 · ${(20 - state.wrong.size) * 5}점`;
}

// ── 분석지 ──────────────────────────────────────────
const tally = (list, wrong) => ({ total: list.length, right: list.filter(q => !wrong.has(q.n)).length });
const bar = (label, t, verdict) => {
  const rate = Math.round(t.right / t.total * 100);
  return `<tr><th>${esc(label)}</th><td class="num">${t.right} / ${t.total}</td><td class="track"><span style="width:${rate}%"></span></td><td class="num">${rate}%</td>${verdict === undefined ? '' : `<td class="verdict">${verdict}</td>`}</tr>`;
};
function comment(score, wrong, weak, easy) {
  if (!wrong.length) return ['20문항을 모두 맞혔습니다. 같은 권의 다음 회차나 어려움 단계 유사문제로 넘어가 보세요.'];
  const lines = [score >= 90 ? '대부분의 유형이 잘 잡혀 있습니다. 틀린 유형만 확인하면 됩니다.'
    : score >= 70 ? '기본은 갖추었습니다. 틀린 유형을 유사문제로 다시 풀어 빈틈을 메워 주세요.'
    : score >= 50 ? '유형별 편차가 있습니다. 보완할 단원부터 순서대로 다시 익혀 주세요.'
    : '교재의 대표 유형부터 차근차근 다시 익히는 것이 좋습니다.'];
  if (weak.length) lines.push(`먼저 볼 단원: ${weak.map(u => u.name).join(', ')}.`);
  if (easy) lines.push(`쉬움 문항을 ${easy}개 틀렸습니다. 문제를 끝까지 읽고 계산을 확인하는 습관부터 점검해 주세요.`);
  lines.push('단원마다 문항 수가 적으므로, 유사문제를 푼 결과까지 보고 약점을 판단해 주세요.');
  return lines;
}
function renderReport() {
  const t = TESTS[state.test], wrong = state.sheet.filter(q => state.wrong.has(q.n)), score = (20 - wrong.length) * 5;
  const units = Object.entries(t.units).map(([u, name]) => {
    const list = state.sheet.filter(q => q.unit === +u), r = tally(list, state.wrong), missed = r.total - r.right;
    return { no: +u, name, ...r, missed, verdict: !missed ? '좋음' : missed >= 2 || r.right / r.total < .5 ? '집중 보완' : '다시 확인' };
  });
  const weak = units.filter(u => u.verdict === '집중 보완').sort((a, b) => a.right / a.total - b.right / b.total);
  const easy = wrong.filter(q => q.level === 0).length;
  const order = [...wrong].sort((a, b) => a.level - b.level || a.n - b.n);
  // 약점 유형이 많으면 두 단으로 나눠 한 쪽에 담는다(단원은 위의 단원별 결과에 있다).
  const two = order.length > 10, half = two ? Math.ceil(order.length / 2) : order.length;
  const weakTable = (list, from) => `<table class="weak"><tr><th>순서</th><th>번호</th><th>유형</th>${two ? '' : '<th>단원</th>'}<th>난이도</th></tr>${list.map((q, i) => `<tr><td>${from + i + 1}</td><td>${q.n}</td><td class="type">${esc(q.name)}</td>${two ? '' : `<td>${esc(t.units[q.unit])}</td>`}<td>${levels[q.level]}</td></tr>`).join('')}</table>`;
  const weakList = !wrong.length ? '<p class="none">틀린 유형이 없습니다.</p>'
    : two ? `<div class="weak-two">${weakTable(order.slice(0, half), 0)}${weakTable(order.slice(half), half)}</div>` : weakTable(order, 0);
  const report = node('section', 'paper report', `
    <div class="paper-top"><span>안쌤 경시사고력 · ${esc(title())}</span><span>진단 분석지</span></div>
    <header class="report-head">
      <div><h2>${esc(t.label)} 진단 분석지</h2><p>이름 <u>${esc(studentName())}</u> &nbsp; 응시일 <u>${esc($('opt-date').value)}</u></p></div>
      <div class="score"><b>${score}</b><span>점 · ${20 - wrong.length}/20</span></div>
    </header>
    <h3>단원별 결과</h3>
    <table class="bars">${units.map(u => bar(`${u.no}단원 ${u.name}`, u, u.verdict)).join('')}</table>
    <h3>난이도별 결과</h3>
    <table class="bars">${levels.map((name, i) => bar(name, tally(state.sheet.filter(q => q.level === i), state.wrong))).join('')}</table>
    <h3>약점 유형 ${wrong.length ? `<small>${wrong.length}개 · 쉬운 것부터 보완</small>` : ''}</h3>
    ${weakList}
    <h3>학습 안내</h3>
    ${comment(score, wrong, weak, easy).map(line => `<p class="note">${esc(line)}</p>`).join('')}`);
  $('report-pages').replaceChildren(report);

  const count = +$('opt-similar').value, cards = [], answers = [];
  for (const q of order) similarOf(q, count).forEach((s, k) => {
    const no = `${q.n}-${k + 1}`, tag = `${q.n}번 유형 · ${q.name}`;
    cards.push(problemCard(no, tag, levels[s.level], s));
    answers.push({ no, tag, q: s });
  });
  $('similar-title').hidden = !cards.length;
  shown($('similar-pages'), () => problemPages($('similar-pages'), '오답 유사문제', cards));
  if (answers.length) shown($('similar-answers'), () => answerPages($('similar-answers'), '유사문제', answers));
  else $('similar-answers').replaceChildren();
  for (const id of ['print-similar', 'print-similar-answers']) $(id).disabled = !cards.length;
}

// ── 화면 전환 ───────────────────────────────────────
function show(view) {
  state.view = view;
  if (view === 'check') renderCheck();
  if (view === 'report') renderReport();
  for (const id of ['test', 'answers', 'check', 'report']) {
    $('view-' + id).hidden = id !== view;
    $('tab-' + id).setAttribute('aria-selected', String(id === view));
  }
  scrollTo(0, 0);
}
function showStep(n) {
  $('pick-step').hidden = n !== 1;
  $('run-step').hidden = n !== 2;
  $('flow1').classList.toggle('on', n === 1);
  $('flow2').classList.toggle('on', n === 2);
  scrollTo(0, 0);
}
// 풀이 쪽 나누기는 글자 높이를 재므로 인쇄 글꼴이 온 뒤에 한다.
const fontsReady = () => Promise.all([['400', 'Bank Serif'], ['700', 'Bank Serif'], ['400', 'Bank Sans']].map(([w, f]) => document.fonts.load(`${w} 14px "${f}"`, '가1□'))).catch(() => {});
$('make').onclick = async () => {
  const button = $('make');
  button.disabled = true;
  $('pick-message').textContent = '시험지를 만드는 중이에요…';
  try {
    state.round = +$('opt-round').value;
    await Promise.all([loadUnits(state.test), fontsReady()]);
    state.sheet = buildSheet();
    state.wrong = new Set(readStore()[storeKey()] || []);
    showStep(2);
    show('test');
    $('view-answers').hidden = true;
    renderTest();
    $('run-title').textContent = title();
    $('pick-message').textContent = '';
  } catch (e) {
    $('pick-message').textContent = e.message || '시험지를 만들지 못했어요.';
  }
  button.disabled = false;
};
$('back').onclick = () => showStep(1);
for (const id of ['test', 'answers', 'check', 'report']) $('tab-' + id).onclick = () => show(id);
$('to-report').onclick = () => show('report');
$('clear-marks').onclick = () => { state.wrong.clear(); saveWrong(); renderCheck(); };
$('opt-similar').onchange = () => renderReport();
// 브라우저는 「PDF로 저장」할 때 문서 제목을 파일 이름으로 쓴다.
const printNames = { test: '시험지', answers: '정답풀이', report: '분석지', similar: '분석지_유사문제', 'similar-answers': '유사문제_정답풀이' };
const pageTitle = document.title;
const fileName = target => ['안쌤', TESTS[state.test].label, `진단${state.round}회`, studentName(), printNames[target]].filter(Boolean).join('_').replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, '');
for (const button of document.querySelectorAll('[data-print-target]')) button.onclick = async () => {
  document.body.dataset.print = button.dataset.printTarget;
  await document.fonts.ready;
  document.title = fileName(button.dataset.printTarget);
  window.print();
};
addEventListener('afterprint', () => { delete document.body.dataset.print; document.title = pageTitle; });

const today = new Date();
$('opt-date').value = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
const saved = sessionStorage.getItem(keyName);
if (saved) unlock(saved);
})();
