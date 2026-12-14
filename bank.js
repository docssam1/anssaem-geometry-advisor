// 경시사고력 문제은행. 문항 자료와 생성기는 교재와 같은 열쇠로 잠긴 파일에서 읽는다.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const keyName = 'anssaem.books.reader.v2';
const books = {
  algebra: { label: '대수', units: '생물의 수|사물의 개수와 양|다양한 계산|일의 양|금액 계산|농도|배수와 약수|수 찾기'.split('|') },
  geometry: { label: '기하＋조합', units: '점, 선, 각|삼각형|사각형|원|닮음|평면도형 응용|겉넓이와 부피|쌓기나무|경우의 수|가짓수|최단·최장|집합·논리'.split('|') },
  problem: { label: '문제 해결력', units: '요일, 날짜, 나이|무게와 들이|비와 비율|속력|시간|규칙 찾기|수 나열|교점과 영역'.split('|') }
};
// 생성기가 준비된 단원
const bankUnits = [...Array.from({ length: 8 }, (_, i) => 'algebra' + (i + 1)), ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(i => 'geometry' + i), ...[1, 2, 3, 4, 5, 6, 7, 8].map(i => 'problem' + i)];
const levels = ['쉬움', '기준', '어려움'];
const state = { book: 'algebra', questions: [], chosen: new Set(), open: new Set(['algebra1', 'geometry1']), sheet: [], seed: 0 };

// 교재 글의 '˚'·'＋'는 인쇄 글꼴에 없어 같은 뜻의 글자로 바꿔 보여 준다.
const tidy = s => String(s ?? '').replace(/\s*˚/g, '°').replace(/＋/g, '+').replace(/＝/g, '=').replace(/－/g, '-').replace(/　/g, ' ');
const esc = s => tidy(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 글의 a/b 는 위아래 분수로, 줄바꿈은 그대로 보여 준다.
const rich = s => esc(s).replace(/([+=−＋＝－])(?=[\d(□㉠-㉭])/g, '$1<wbr>').replace(/(?<![\d./])(\d+)\/(\d+)(?![\d/])/g, '<math><mfrac><mn>$1</mn><mn>$2</mn></mfrac></math>').replace(/\n/g, '<br>');
const images = q => q.images || (q.image ? [q.image] : []);
const pictures = (q, alt) => images(q).map(src => `<img alt="${alt}" src="${src}">`).join('');
const node = (tag, className, html) => { const n = document.createElement(tag); if (className) n.className = className; if (html !== undefined) n.innerHTML = html; return n; };

// ── 잠금 해제와 자료 읽기 ───────────────────────────────
async function load(secret) {
  const keyFile = await fetch('reader-key.bin', { cache: 'no-store' });
  if (!keyFile.ok) throw Error('열람 정보를 불러오지 못했어요. 잠시 후 다시 열어 주세요.');
  const wrapped = new Uint8Array(await keyFile.arrayBuffer());
  let key;
  try {
    const pin = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), 'PBKDF2', false, ['deriveKey']);
    const wrapping = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: wrapped.slice(0, 16), iterations: 600000, hash: 'SHA-256' }, pin, { name: 'AES-GCM', length: 256 }, false, ['unwrapKey']);
    key = await crypto.subtle.unwrapKey('raw', wrapped.slice(28), wrapping, { name: 'AES-GCM', iv: wrapped.slice(16, 28) }, 'AES-GCM', false, ['decrypt']);
  } catch { const e = Error('열람 코드를 다시 확인해 주세요.'); e.badCode = true; throw e; }
  const open = async url => {
    const res = await fetch(url);
    if (!res.ok) throw Error('자료를 불러오지 못했어요. 잠시 후 다시 열어 주세요.');
    const raw = new Uint8Array(await res.arrayBuffer());
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, key, raw.slice(12));
    return new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  };
  const all = [];
  // 대수는 원문이 생성기 파일에 함께 들어 있고, 나머지는 교재 권에서 읽는다.
  const loaded = await Promise.all(bankUnits.map(async unit => {
    const [, book, number] = /^([a-z]+)(\d+)$/.exec(unit);
    const [code, html] = await Promise.all([open('volumes/bank-' + unit + '.bin?v=3'), book === 'algebra' ? '' : open('volumes/' + unit + '.bin?v=5')]);
    return { unit, book, number: +number, code, html };
  }));
  for (const { unit, book, number, code, html } of loaded) {
    const script = document.createElement('script');
    script.textContent = code;
    document.head.append(script);
    let list;
    if (book === 'algebra') list = Object.values(window.GEOBANK.sources).filter(q => q.unit === number);
    else {
      const source = /window\.GEO_SOURCE=(\[[\s\S]*?\])<\/script>/.exec(html);
      if (!source) throw Error('교재 문항을 읽지 못했어요.');
      list = JSON.parse(source[1]);
    }
    for (const q of list) all.push(Object.assign(q, { book, unitNumber: number, key: unit + ':' + q.id }));
  }
  state.questions = all.filter(q => window.GEOBANK?.has(q.id));
}

async function unlock(secret) {
  $('gate-message').textContent = '문제은행을 여는 중이에요…';
  try {
    await load(secret);
  } catch (e) {
    if (e.badCode) sessionStorage.removeItem(keyName);
    $('gate-message').textContent = e.message;
    $('gate').hidden = false;
    return;
  }
  sessionStorage.setItem(keyName, secret);
  $('gate').hidden = true;
  $('select-step').hidden = false;
  renderBooks();
  renderTree();
  renderSummary();
}
$('gate-form').onsubmit = e => { e.preventDefault(); unlock($('gate-code').value.trim()); };

// ── 1단계: 유형 선택 ─────────────────────────────────
function renderBooks() {
  $('book-filter').replaceChildren(...Object.entries(books).map(([id, book]) => {
    const b = node('button', '', esc(book.label));
    b.type = 'button';
    b.setAttribute('aria-pressed', String(state.book === id));
    b.onclick = () => { state.book = id; renderBooks(); renderTree(); };
    return b;
  }));
}

const typeLabel = q => q.number ? `${q.page}쪽 ${q.number}번` : `${q.page}쪽`;

function renderTree() {
  const word = $('type-search').value.trim();
  const list = $('tree-list');
  list.replaceChildren();
  books[state.book].units.forEach((name, i) => {
    const unit = state.book + (i + 1);
    const items = state.questions.filter(q => q.book === state.book && q.unitNumber === i + 1 && (!word || (q.title + ' ' + typeLabel(q)).includes(word)));
    const ready = bankUnits.includes(unit);
    const box = node('div', 'unit' + (ready ? '' : ' waiting'));
    const head = node('div', 'unit-head');
    const check = node('input');
    check.type = 'checkbox';
    check.disabled = !ready || !items.length;
    check.checked = items.length > 0 && items.every(q => state.chosen.has(q.key));
    check.indeterminate = !check.checked && items.some(q => state.chosen.has(q.key));
    check.setAttribute('aria-label', name + ' 모두 고르기');
    check.onchange = () => { for (const q of items) check.checked ? state.chosen.add(q.key) : state.chosen.delete(q.key); renderTree(); renderSummary(); };
    const toggle = node('button', 'unit-toggle', `<i>${i + 1}</i><span><strong>${esc(name)}</strong><small>${ready ? items.length + '개 유형 생성 가능' : '준비 중'}</small></span>`);
    toggle.type = 'button';
    toggle.disabled = !ready;
    const open = ready && (state.open.has(unit) || !!word);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.onclick = () => { state.open.has(unit) ? state.open.delete(unit) : state.open.add(unit); renderTree(); };
    head.append(check, toggle);
    box.append(head);
    if (open) {
      const rows = node('div', 'rows');
      for (const q of items) {
        const row = node('div', 'row' + (state.chosen.has(q.key) ? ' picked' : ''));
        const pick = node('label', '', `<input type="checkbox"><span><strong>${esc(q.title)}</strong><small>${esc(typeLabel(q))} · ${esc(String(originalOf(q).prompt).replace(/\n/g, ' ').slice(0, 46))}…</small></span>`);
        const input = pick.querySelector('input');
        input.checked = state.chosen.has(q.key);
        input.onchange = () => { input.checked ? state.chosen.add(q.key) : state.chosen.delete(q.key); renderTree(); renderSummary(); };
        const view = node('button', 'view', '미리보기');
        view.type = 'button';
        view.onclick = () => preview(q);
        row.append(pick, view);
        rows.append(row);
      }
      box.append(rows);
    }
    list.append(box);
  });
}
$('type-search').oninput = renderTree;

// 「교재 문제」의 지문과 그림. 대수에서 원문 그림이 있는 문항은 그림에 풀이 글·풀이용 표시나 지문이 섞여 있어
// 교재의 수를 넣어 생성기가 다시 만든 것(교재 답과 같음을 검사함)을 쓴다. 지문만으로 답이 정해지지 않는 문항도 같다.
function originalOf(q) {
  const def = window.GEOBANK.types[q.id];
  if (!def.sourceError && q.book !== 'problem' && !(q.book === 'algebra' && images(q).length)) return { prompt: q.prompt, pictures: pictures(q, '문제 그림') };
  const made = window.GEOBANK.pack(q.id, def.original);
  // 정답 칸이 비어 있는 교재 문항은 생성기가 구한 답을 싣는다.
  return Object.assign({ prompt: made.prompt, svg: made.svg }, def.sourceError || !q.answer ? { answer: made.answer, solution: made.steps } : {});
}

function preview(q) {
  const level = $('opt-level').value === 'mix' ? 1 : +$('opt-level').value;
  const made = window.GEOBANK.make(q.id, level, 1);
  const dialog = node('dialog', 'preview');
  dialog.innerHTML = `<header><strong>${esc(q.title)}</strong><button type="button">닫기</button></header>
    <h4>교재 문제</h4><p>${rich(originalOf(q).prompt)}</p>${originalOf(q).svg || originalOf(q).pictures || ''}
    <h4>유사문제 예 · ${levels[level]}</h4><p>${rich(made.prompt)}</p>${made.svg}`;
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
}

const chosenList = () => state.questions.filter(q => state.chosen.has(q.key));
const options = () => ({ original: +$('opt-original').value, similar: +$('opt-similar').value, level: $('opt-level').value });

function renderSummary() {
  const chosen = chosenList(), o = options(), count = chosen.length * (o.original + o.similar);
  $('sum-types').textContent = chosen.length + '개';
  $('sum-count').textContent = count + '문항';
  $('foot-sum').textContent = `선택한 유형 ${chosen.length}개 · 예상 ${count}문항`;
  $('make').disabled = !count;
  $('chosen').replaceChildren(...chosen.map(q => {
    const row = node('div', '', `<span><b>${esc(q.title)}</b><small>${q.unitNumber}단원 · ${esc(typeLabel(q))}</small></span>`);
    const x = node('button', '', '×');
    x.type = 'button';
    x.setAttribute('aria-label', q.title + ' 선택 해제');
    x.onclick = () => { state.chosen.delete(q.key); renderTree(); renderSummary(); };
    row.append(x);
    return row;
  }));
  if (!chosen.length) $('chosen').innerHTML = '<p>왼쪽에서 유형을 골라 주세요.</p>';
}
for (const id of ['opt-original', 'opt-similar', 'opt-level']) $(id).onchange = renderSummary;

// ── 2단계: 문제 만들기 ─────────────────────────────────
function buildSheet() {
  const o = options(), sheet = [];
  state.seed = (Date.now() % 1000000007) >>> 0;
  chosenList().forEach((q, n) => {
    // 교재 문제의 풀이는 생성기에 교재의 수를 넣어 만든다(교재 풀이의 표는 글로 옮기면 뭉개진다).
    const def = window.GEOBANK.types[q.id];
    if (o.original) {
      const own = originalOf(q);
      sheet.push(Object.assign({ q, original: true, answer: q.answer, label: '교재', solution: def.build(def.original).steps }, own));
    }
    const seen = new Set();
    if (o.level === 'mix') {
      const taken = [0, 0, 0];
      for (let i = 0; i < o.similar; i++) taken[i % 3]++;
      taken.forEach((count, level) => {
        for (const m of window.GEOBANK.series(q.id, level, count, state.seed + n * 101, seen, q)) sheet.push(similar(q, m, level));
      });
    } else {
      for (const m of window.GEOBANK.series(q.id, +o.level, o.similar, state.seed + n * 101, seen, q)) sheet.push(similar(q, m, +o.level));
    }
  });
  state.sheet = sheet;
}
const similar = (q, m, level) => ({ q, prompt: m.prompt, svg: m.svg, answer: m.answer, solution: m.steps, label: levels[level] });

const figureOf = item => item.svg || item.pictures || '';
const head = (item, i) => `<header><b>${i + 1}</b><span>${item.q.unitNumber}단원 · ${esc(item.q.title)}</span><em>${item.original ? '교재 문제' : esc(item.label)}</em></header>`;

function page(kind, number, children) {
  const sheet = node('section', 'paper ' + kind);
  sheet.append(node('div', 'paper-top', `<span>안쌤 경시사고력 · ${esc($('sheet-title').textContent)}</span><span>${kind === 'problems' ? '문제' : '정답·풀이'} ${number} &nbsp;이름 <u>${esc($('opt-name').value.trim())}</u></span>`));
  const grid = node('div', 'grid');
  grid.append(...children);
  sheet.append(grid);
  const name = $('opt-name').value.trim();
  if ($('opt-mark').checked && name) sheet.append(node('div', 'watermark', `<span>${esc(name)}</span><span>${esc(name)}</span>`));
  return sheet;
}

// 글이 길어 칸(반쪽)에 들어가지 않는 풀이는 다음 쪽으로 넘긴다.
function paginate(box, kind, cards) {
  let number = 1, current = page(kind, number, []);
  box.append(current);
  for (const card of cards) {
    const grid = current.querySelector('.grid');
    grid.append(card);
    if (grid.children.length > 1 && (grid.scrollHeight > grid.clientHeight + 2 || grid.scrollWidth > grid.clientWidth + 2)) {
      card.remove();
      current = page(kind, ++number, [card]);
      box.append(current);
    }
  }
}

function renderSheet() {
  const units = [...new Set(state.sheet.map(i => i.q.unitNumber))];
  const book = books[state.sheet[0].q.book];
  $('sheet-title').textContent = tidy(units.length === 1 ? `${book.label} ${units[0]}단원 ${book.units[units[0] - 1]}` : `${book.label} 학습지`);
  const o = options();
  $('sheet-meta').textContent = `${state.sheet.length}문항 · 난이도 ${o.level === 'mix' ? '섞어서' : levels[+o.level]} · 유형 ${new Set(state.sheet.map(i => i.q.key)).size}개`;
  $('sheet-name').textContent = $('opt-name').value.trim() || '—';
  $('sheet-list').replaceChildren(...state.sheet.map((item, i) => node('li', '', `<b>${i + 1}</b><span>${esc(item.q.title)}<small>${item.original ? '교재 문제' : esc(item.label)}</small></span>`)));

  const problems = $('problem-pages');
  problems.replaceChildren();
  for (let i = 0; i < state.sheet.length; i += 4) {
    const cards = state.sheet.slice(i, i + 4).map((item, k) => node('article', 'item', `${head(item, i + k)}<p class="prompt">${rich(item.prompt)}</p><div class="figure">${figureOf(item)}</div><div class="answer-line">답</div>`));
    problems.append(page('problems', i / 4 + 1, cards));
  }

  const answers = $('answer-pages');
  answers.replaceChildren();
  const rows = [];
  for (let i = 0; i < state.sheet.length; i += 5) rows.push('<tr>' + Array.from({ length: 5 }, (_, k) => {
    const item = state.sheet[i + k];
    return item ? `<th>${i + k + 1}</th><td>${rich(item.answer)}</td>` : '<th></th><td></td>';
  }).join('') + '</tr>');
  const cards = state.sheet.map((item, i) => node('article', 'item solution', `${head(item, i)}<p class="answer">답 <b>${rich(item.answer)}</b></p>${item.solution.map(s => `<p>${rich(window.GEOBANK.stepText(s))}</p>`).join('')}`));
  // 높이를 재려면 잠깐 보여야 한다.
  const hidden = answers.hidden;
  answers.hidden = false;
  // 빠른 정답도 길면 다음 쪽으로 넘긴다.
  const keyPage = () => {
    const key = node('section', 'paper key');
    key.innerHTML = `<div class="paper-top"><span>안쌤 경시사고력 · ${esc($('sheet-title').textContent)}</span><span>빠른 정답</span></div><table></table>`;
    answers.append(key);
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
  paginate(answers, 'solutions', cards);
  answers.hidden = hidden;
  fitMath();
}

// 한 줄이 칸보다 긴 식은 글자를 줄여 넣는다.
function fitMath() {
  const problems = $('problem-pages'), hidden = problems.hidden;
  problems.hidden = false;
  for (const math of problems.querySelectorAll('.figure .bank-html math')) {
    const room = math.closest('.figure').getBoundingClientRect().width, width = math.getBoundingClientRect().width;
    if (width > room) math.style.fontSize = (1.1 * room / width * .97).toFixed(3) + 'em';
  }
  problems.hidden = hidden;
}

function showTab(answer) {
  $('problem-pages').hidden = answer;
  $('answer-pages').hidden = !answer;
  $('tab-problem').setAttribute('aria-selected', String(!answer));
  $('tab-answer').setAttribute('aria-selected', String(answer));
}
function showStep(n) {
  $('select-step').hidden = n !== 1;
  $('sheet-step').hidden = n !== 2;
  $('flow1').classList.toggle('on', n === 1);
  $('flow2').classList.toggle('on', n === 2);
  scrollTo(0, 0);
}
// 풀이 쪽 나누기는 글자 높이를 재므로 인쇄 글꼴이 온 뒤에 한다.
const fontsReady = () => Promise.all([['400', 'Bank Serif'], ['700', 'Bank Serif'], ['400', 'Bank Sans']].map(([w, f]) => document.fonts.load(`${w} 14px "${f}"`, '가1□'))).catch(() => {});
async function compose() {
  await fontsReady();
  buildSheet();
  if (!state.sheet.length) return;
  showStep(2);
  showTab(false);
  renderSheet();
}
$('make').onclick = compose;
$('remake').onclick = () => { buildSheet(); renderSheet(); };
$('back').onclick = () => showStep(1);
$('tab-problem').onclick = () => showTab(false);
$('tab-answer').onclick = () => showTab(true);

const closePrint = () => { $('print-list').hidden = true; $('print-open').setAttribute('aria-expanded', 'false'); };
$('print-open').onclick = () => {
  const open = $('print-list').hidden;
  $('print-list').hidden = !open;
  $('print-open').setAttribute('aria-expanded', String(open));
};
for (const button of $('print-list').children) button.onclick = async () => {
  closePrint();
  document.body.dataset.print = button.dataset.print;
  await document.fonts.ready;
  window.print();
};
addEventListener('afterprint', () => delete document.body.dataset.print);

const saved = sessionStorage.getItem(keyName);
if (saved) unlock(saved);
})();
