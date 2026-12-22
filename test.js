// 권별 진단 테스트: 20문항 시험지 → 틀린 번호만 누르기 → 분석지 + 오답 유사문제.
// 문항은 문제은행 생성기(volumes/bank-*.bin, 열람 코드로 잠김)로 만든다. 같은 회차는 언제나 같은 시험지다.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const keyName = 'anssaem.books.reader.v2', storeName = 'anssaem.test.v2';
const levels = ['쉬움', '기준', '어려움'];

// [생성기 id, 난이도, 유형 이름, 교재 위치(단원은 id 에서), 핵심]. 권마다 쉬움 6 · 기준 10 · 어려움 4.
const TESTS = {
  algebra: {
    label: '대수',
    units: { 1: '생물의 수', 2: '사물의 개수와 양', 3: '다양한 계산', 4: '일의 양', 5: '금액 계산', 6: '농도', 7: '배수와 약수', 8: '수 찾기' },
    items: [
      ['u1t01', 0, '동물 수와 다리 수', '6쪽 · 연습 1·2', '모두 한 동물이라 가정하고, 다리 수 차이를 한 마리 바꿀 때의 차로 나누기'],
      ['u1t04', 1, '긴 의자에 앉기', '9쪽 · 연습 1~3', '남는 사람과 빈자리를 합쳐, 한 의자에 앉는 인원의 차로 나누기'],
      ['u1t08', 1, '평균', '13쪽 · 연습 1·2', '평균×개수로 합계를 만들고, 전체 합계를 전체 개수로 나누기'],
      ['u2t02', 0, '거꾸로 생각하기', '20쪽 · 연습 1·2', '마지막 수에서 출발해 더하기·빼기를 거꾸로 되돌리기'],
      ['u2t05', 2, '절반 활용하기', '23쪽 · 연습 1~3', '세 양을 □ 하나로 나타내고, 같은 양을 두 가지로 써서 비교하기'],
      ['u3t01', 0, '분수 계산', '30~31쪽 · 연습 1~5', '남은 부분이 전체의 몇 분의 몇인지 구한 뒤, 양÷비율로 전체 구하기'],
      ['u3t05', 2, '작은 수의 곱으로 나타내기', '36쪽 · 연습 1~4', '작은 수의 곱으로 쪼갠 뒤, 두 묶음에 똑같이 나누어 담기'],
      ['u4t02', 1, '두 사람이 함께 일하기', '44~45쪽 · 연습 1~6', '한 사람이 1시간에 하는 양을 각각 구해 더하고 빼기'],
      ['u4t04', 1, '여러 사람이 함께 일하기', '48쪽 · 연습 1·2', '한 사람이 1시간에 하는 일을 1로 놓고 전체 일의 양 구하기'],
      ['u4t05', 2, '늘어나며 줄어드는 양', '49쪽 · 연습 1·2', '한 번 반복할 때 늘어나는 양을 구하고, 마지막 부분은 따로 계산하기'],
      ['u5t01', 0, '한 개의 값 구하기', '54~55쪽 · 연습 1~4', '누가 몇 개 더 가졌는지와 주고받은 돈을 연결해 1개의 값 구하기'],
      ['u5t06', 1, '두 종류 동전의 수', '59쪽', '바꿔 생긴 금액 차를, 동전 하나 바꿀 때의 차로 나누기'],
      ['u5t07', 1, '할인율', '60쪽', '무료가 몇 번인지 먼저 세고, 덜 낸 돈÷제값 총액으로 할인율 구하기'],
      ['u6t02', 1, '소금을 더 넣기', '67쪽 유형 02 · 연습 1~3', '변하지 않는 물의 양을 기준으로 전체 소금물의 양 다시 구하기'],
      ['u6t04', 1, '두 용액 섞기', '69쪽 유형 04 · 연습 1·2', '녹아 있는 설탕의 양을 기준으로 □를 써서 식 세우기'],
      ['u6t07', 2, '일정한 비율로 섞기', '73쪽 유형 07 · 연습 1·2', '두 번 섞은 결과를 더하고 빼서 각 농도 구하기'],
      ['u7t01', 0, '배수 판정법', '78쪽', '9의 배수는 각 자리 숫자의 합이 9의 배수 — 합별로 나누어 세기'],
      ['u7e82_00', 1, '나머지로 나누는 수 찾기', '82쪽', '(수−나머지)의 약수 가운데 나머지보다 큰 것만 고르기'],
      ['u8t01', 0, '사칙연산으로 수 찾기', '90쪽', '두 식에 똑같이 한 계산을 차를 이용해 지우고 어떤 수 찾기'],
      ['u8e92_00', 1, '숫자 카드로 뺄셈식 완성', '92쪽', '자리별로 가능한 범위를 먼저 정하고 큰 수부터 확인하기']
    ]
  },
  geometry: {
    label: '기하',
    units: { 1: '점, 선, 각', 2: '삼각형', 3: '사각형', 4: '원', 5: '닮음', 6: '평면도형 응용', 7: '겉넓이와 부피', 8: '쌓기나무' },
    items: [
      ['u1-p6-1', 0, '선으로 도형 나누기', '6쪽 유형 01 · 연습 1·2', '직선을 하나 더 그을 때 늘어나는 조각 수의 규칙 찾기'],
      ['u1-p9-1', 1, '평행선과 각', '9쪽 유형 04 · 연습 1·2', '꺾인 점에 평행선을 긋고 엇각으로 각 옮기기'],
      ['u1-p11-1', 1, '정다각형의 각', '11쪽 유형 06 · 연습 1·2', '같은 각을 □로 놓고 한 외각을 구해 360°÷외각'],
      ['u2-p19-1', 0, '삼각형의 넓이', '19쪽 유형 02 · 연습 1·2', '밑변×높이 식을 모아 전체 높이와 넓이 구하기'],
      ['u2-p22-1', 1, '직각삼각형의 길이', '22쪽 유형 05 · 연습 1·2', '접은 그림에서 닮은 직각삼각형을 찾아 변의 비 세우기'],
      ['u2-p23-1', 1, '겹친 직사각형', '23쪽 유형 06 · 연습 1·2', '닮음으로 길이를 구하고, 전체에서 겹치지 않는 부분 빼기'],
      ['u3-p30-1', 0, '평행사변형의 넓이', '30쪽 유형 01 · 연습 1·2', '두 대각선이 나눈 네 삼각형의 넓이가 같음을 이용하기'],
      ['u3-p32-1', 0, '사다리꼴의 넓이', '32쪽 유형 03 · 연습 1·2', '주어진 삼각형 넓이로 작은 정사각형의 한 변부터 구하기'],
      ['u3-p35-1', 2, '겹친 정사각형의 넓이', '35쪽 유형 06 · 연습 1·2', '겹친 부분의 둘레로 가로+세로를 구하고, 같을 때 넓이가 최대'],
      ['u4-p43-1', 1, '점이 움직인 거리', '43쪽 유형 02 · 연습 1·2', '도는 중심·반지름·중심각을 한 번씩 표시해 호의 길이 더하기'],
      ['u4-p46-1', 1, '부채꼴의 넓이', '46쪽 유형 05 · 연습 1·2', '가장 작은 조각을 □로 놓고, 부채꼴 넓이로 중심각 구하기'],
      ['u5-p54-1', 0, '닮음으로 길이 구하기', '54~55쪽 유형 01 · 연습 1~5', '넓이로 변의 길이를 구한 뒤 닮음비로 나누기'],
      ['u5-p57-1', 1, '넓이의 비', '57쪽 유형 03 · 연습 1·2', '닮음비로 대각선이 나뉘는 비율을 구해 넓이의 비로 바꾸기'],
      ['u5-p61-1', 2, '닮음과 삼각형의 넓이', '61쪽 유형 07 · 연습 1·2', '중점을 잇는 보조선을 긋고, 선분의 비를 넓이의 비로 바꾸기'],
      ['u6-p66-1', 1, '삼각형의 개수', '66쪽 유형 01 · 연습 1·2', '크기별·방향별로 나누어 빠짐없이 세기'],
      ['u6-p72-1', 2, '조건에 맞는 사각형의 개수', '72쪽 유형 07 · 연습 1·2', '★을 포함하는 가로 범위의 수 × 세로 범위의 수'],
      ['u7-p83-1', 0, '각뿔의 부피', '83쪽 유형 06 · 연습 1·2', '한 모서리를 1로 놓고 뿔의 부피(밑넓이×높이×1/3) 비교하기'],
      ['u7-p81-1', 1, '원기둥의 겉넓이', '81쪽 유형 04 · 연습 1·2', '밑면 2개와 옆면(밑면 둘레×높이)으로 나누어 계산하기'],
      ['u8-p90-1', 1, '색칠된 면의 수', '90쪽 유형 01 · 연습 1·2', '위·앞·옆에서 보이는 면을 센 뒤 2배 하기'],
      ['u8-p93-1', 2, '규칙에 따라 쌓은 개수', '93쪽 유형 04 · 연습 1·2', '층마다 늘어나는 개수를 찾아 규칙으로 계산하기']
    ]
  },
  combi: {
    label: '조합',
    units: { 9: '경우의 수', 10: '확률', 11: '수열', 12: '포함과 배제, 서랍 원리' },
    items: [
      ['u9-p102-1', 0, '합이 일정한 경우', '102쪽 유형 01 · 연습 1·2', '가장 큰 수를 먼저 정하고 나머지를 차례대로 나열하기'],
      ['u9-p103-1', 0, '조건에 맞는 수 만들기', '103쪽 유형 02 · 연습 1·2', '곱이 10의 거듭곱이 되는 수(2와 5)만 골라 경우 나누기'],
      ['u9-p104-1', 1, '물건 나누기', '104쪽 유형 03 · 연습 1·2', '받는 개수의 묶음을 먼저 정하고, 누가 받는지 곱하기'],
      ['u9-p105-1', 1, '계단 오르기', '105쪽 유형 04 · 연습 1·2', '처음에 오르는 칸 수로 나누어, 앞의 경우의 수 더하기'],
      ['u9-p108-1', 1, '길 찾기', '108쪽 유형 07 · 연습 1·2', '각 점에 왼쪽과 위쪽에서 오는 방법의 수를 더해 적기'],
      ['u10-p115-1', 0, '주사위의 확률', '115쪽 유형 02 · 연습 1·2', '조건에 맞는 눈의 짝(홀·짝)을 나누어 세고 36으로 나누기'],
      ['u10-p114-1', 0, '대표를 뽑을 확률', '114쪽 유형 01 · 연습 1·2', '순서 없이 뽑는 방법의 수를 세고 전체 경우로 나누기'],
      ['u10-p116-1', 1, '줄 세우기 확률', '116쪽 유형 03 · 연습 1·2', '이웃하는 경우를 한 묶음으로 세어 전체에서 빼기'],
      ['u10-p117-1', 1, '이길 확률', '117쪽 유형 04 · 연습 1·2', '몇 번째에 이기는지 나누어, 확률을 곱한 뒤 더하기'],
      ['u10-p119-1', 2, '서로 다를 확률', '119쪽 유형 06 · 연습 1·2', '통을 고를 확률×구슬을 꺼낼 확률을 각각 구해 더하기'],
      ['u11-p126-1', 0, '차가 일정한 수열', '126쪽 유형 01 · 연습 1~3', 'n번째 수 = 첫 수 + 차×(n−1)'],
      ['u11-p127-1', 1, '수열의 합', '127쪽 유형 02 · 연습 1·2', '(첫 수+끝 수)×개수÷2 로 짝지어 더하기'],
      ['u11-p129-1', 1, '피보나치 수열', '129쪽 유형 04 · 연습 1·2', '앞의 두 수의 합이 다음 수가 되는지 확인하고 차례로 쓰기'],
      ['u11-p130-1', 1, '도형으로 만든 수열', '130쪽 유형 05 · 연습 1·2', '늘어나는 개수의 규칙을 먼저 찾아 더하기'],
      ['u11-p133-1', 2, '수열 응용', '133쪽 유형 08 · 연습 1·2', '홀수 번째와 짝수 번째를 두 수열로 나누어 보기'],
      ['u12-p138-1', 0, '모두 포함된 경우', '138쪽 유형 01 · 연습 1·2', '두 번 센 「둘 다」 인원을 한 번 빼기(그림으로 나타내기)'],
      ['u12-p140-1', 1, '하나만 포함된 경우', '140쪽 유형 03 · 연습 1·2', '둘 다 아닌 인원을 먼저 빼고 영역별로 나누기'],
      ['u12-p144-1', 1, '비둘기집 원리', '144쪽 유형 07 · 연습 1~3', '똑같이 나누어 담고, 남는 것이 있으면 1 더하기'],
      ['u12-p142-1', 2, '겹치는 수의 최대·최소', '142쪽 유형 05 · 연습 1·2', '겹침이 가장 많을 때와 가장 적을 때를 각각 따지기'],
      ['u12-p143-1', 2, '두 가지만 포함된 경우', '143쪽 유형 06 · 연습 1·2', '「두 가지만」 겹친 영역을 나누어 식을 더하고 빼기']
    ]
  },
  problem: {
    label: '문제 해결력',
    units: { 1: '요일, 날짜, 나이', 2: '무게와 들이', 3: '비와 비율', 4: '속력', 5: '시간', 6: '규칙 찾기', 7: '대책', 8: '논리 추리' },
    items: [
      ['ps-u1-p6-1', 0, '요일 구하기', '6~7쪽 유형 01 · 연습 1~6', '날짜 차를 7로 나눈 나머지만큼 요일 옮기기'],
      ['ps-u1-p9-1', 1, '달력의 규칙', '9쪽 유형 03 · 연습 1~3', '같은 요일은 7씩 차이 — 첫 날짜를 □로 놓고 합 세우기'],
      ['ps-u1-p11-1', 1, '나이 관계', '11쪽 유형 05 · 연습 1~3', '몇 년 뒤 나이의 합은 (사람 수×햇수)만큼 늘어남'],
      ['ps-u2-p18-1', 0, '합과 차로 무게 구하기', '18~19쪽 유형 01 · 연습 1~6', '똑같이 덜어도 차는 그대로 — 차가 몇 배인지 보기'],
      ['ps-u2-p22-1', 2, '저울의 수평', '22쪽 유형 04 · 연습 1·2', '저울끼리 더하고 같은 것을 덜어 한 모양으로 바꾸기'],
      ['ps-u3-p31-1', 2, '비가 바뀌는 상황', '31쪽 유형 02 · 연습 1·2', '주고받아도 합은 같다 — 두 비의 합을 같게 맞추기'],
      ['ps-u3-p32-1', 1, '비와 인원', '32쪽 유형 03 · 연습 1', '학년별 인원을 비의 배수(●, ▲)로 놓고 전체 비의 식 세우기'],
      ['ps-u3-p37-1', 1, '톱니바퀴의 비', '37쪽 유형 08 · 연습 1·2', '톱니 수×회전 수가 같다 — 톱니 수는 회전 수의 반비'],
      ['ps-u4-p42-1', 0, '기차가 지나가는 거리', '42~43쪽 유형 01 · 연습 1~6', '기차가 간 거리 = 터널의 길이 + 기차의 길이'],
      ['ps-u4-p48-1', 1, '따라잡기', '48쪽 유형 05 · 연습 1~3', '앞서 간 거리 ÷ 1분에 좁혀지는 거리'],
      ['ps-u5-p54-1', 0, '시간 계산', '54~55쪽 유형 01 · 연습 1~5', '짧은바늘은 1분에 0.5°, 긴바늘은 6°로 위치를 따로 구하기'],
      ['ps-u5-p57-1', 2, '시곗바늘이 겹치는 시각', '57쪽 유형 03 · 연습 1·2', '긴바늘이 1분에 5.5°씩 짧은바늘을 따라잡음'],
      ['ps-u5-p60-1', 1, '빠르고 늦은 시계', '60쪽 유형 06 · 연습 1·2', '정확한 시계와 자명종이 가는 시간의 비 세우기'],
      ['ps-u6-p66-1', 0, '일의 자리 규칙', '66쪽 유형 01 · 연습 1·2', '일의 자리 숫자가 반복되는 묶음을 찾아 나머지 보기'],
      ['ps-u6-p68-1', 0, '피보나치 규칙', '68쪽 유형 03 · 연습 1·2', '앞의 두 수의 합이 다음 수 — 차례로 빠짐없이 쓰기'],
      ['ps-u6-p72-1', 1, '원판 옮기기', '72~73쪽 유형 07 · 연습 1~3', '원판 1·2·3·4개의 횟수에서 「×2+1」 규칙 찾기'],
      ['ps-u7-p81-1', 1, '원으로 앉아 빠지기', '81쪽 유형 04 · 연습 1', '1번부터 지워 남는 번호를 찾고, 그 차이만큼 시작 번호 옮기기'],
      ['ps-u7-p79-1', 2, '이기는 방법 찾기', '79쪽 유형 02 · 연습 1·2', '마지막에 남길 수를 정하고, 상대가 지운 수에 짝 맞추기'],
      ['ps-u8-p90-1', 1, '참말과 거짓말', '90~91쪽 유형 01 · 연습 1~4', '경우를 하나씩 가정해 참말·거짓말이 어긋나는지 확인하기'],
      ['ps-u8-p92-1', 1, '경기 결과표', '92~93쪽 유형 02 · 연습 1~4', '확실한 경기부터 채우고 득점과 실점의 합 맞추기']
    ]
  }
};
const unitOf = id => +/u(\d+)/.exec(id)[1];
const bankOf = (test, unit) => (test === 'combi' ? 'geometry' : test) + unit;

const state = { test: 'algebra', round: 1, sheet: [], wrong: new Set(), confirmed: false, attempt: null, view: 'test' };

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
    const b = node('button', 'test-card', `<b>${esc(t.label)}</b><span>20문항 · 문항당 5점</span><small>${esc(Object.values(t.units).join(' · '))}</small>`);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(state.test === id));
    b.onclick = () => { state.test = id; renderPick(); };
    return b;
  }));
  showSaved();
}

// ── 시험지 만들기 ────────────────────────────────────
const seedOf = (round, i) => round * 100003 + i * 101 + 1;
function buildSheet() {
  return TESTS[state.test].items.map(([id, level, name, ref, tip], i) => {
    const q = window.GEOBANK.make(id, level, seedOf(state.round, i));
    return { n: i + 1, id, level, name, ref, tip, unit: unitOf(id), prompt: q.prompt, svg: q.svg, answer: q.answer, solution: q.steps };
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
// 같은 과목·회차·이름이라도 응시일과 응시 건을 구분한다. 기존 기록은 명시적으로만 불러온다.
const readStore = name => {
  try { return JSON.parse(localStorage.getItem(name)) || {}; } catch { return {}; }
};
const savedKey = () => JSON.stringify([state.test, $('opt-round').value, studentName(), $('opt-date').value]);
function savedAttempts() {
  const list = readStore(storeName)[savedKey()] || [];
  const legacy = readStore('anssaem.test.v1')[[state.test, $('opt-round').value, studentName()].join('|')];
  if (Array.isArray(legacy) && legacy.length) list.unshift({ id: 'legacy', wrong: legacy, confirmed: false });
  return list.reverse();
}
function showSaved() {
  const list = savedAttempts();
  $('saved-attempts').hidden = !list.length;
  $('make').textContent = list.length ? '새로 풀기' : '시험지 만들기 →';
  const numbered = list.filter(a => a.id !== 'legacy').length;
  $('saved-list').replaceChildren(...list.map((a, i) => {
    const result = a.confirmed ? (20 - a.wrong.length) * 5 + '점' : '채점 전';
    const date = a.id === 'legacy' ? '날짜 미상' : $('opt-date').value + ' · ' + (numbered - i) + '번째';
    return new Option(date + ' · ' + result, a.id);
  }));
}
function saveWrong() {
  const all = readStore(storeName), key = savedKey();
  const attempts = all[key] || [];
  const current = attempts.find(a => a.id === state.attempt);
  const record = { id: state.attempt, wrong: [...state.wrong], confirmed: state.confirmed };
  if (current) Object.assign(current, record);
  else attempts.push(record);
  all[key] = attempts;
  try {
    localStorage.setItem(storeName, JSON.stringify(all));
    $('save-warning').hidden = true;
  } catch { $('save-warning').hidden = false; }
}
function clearReport() {
  for (const id of ['report-summary', 'report-pages', 'similar-pages', 'similar-answers']) $(id).replaceChildren();
}
function changeMarks() {
  state.confirmed = false;
  clearReport();
  saveWrong();
  renderCheck();
}
function confirmMarks() {
  state.confirmed = true;
  saveWrong();
  show('report');
}
function renderCheck() {
  $('check-grid').replaceChildren(...state.sheet.map(q => {
    const on = state.wrong.has(q.n);
    const b = node('button', 'mark' + (on ? ' wrong' : ''), `<b>${q.n}</b><small>${esc(q.name)}</small><i aria-hidden="true">${on ? '✕' : ''}</i>`);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', `${q.n}번 ${on ? '틀림' : state.confirmed ? '맞음' : '미선택'}`);
    b.onclick = () => { on ? state.wrong.delete(q.n) : state.wrong.add(q.n); changeMarks(); $('check-grid').children[q.n - 1].focus(); };
    return b;
  }));
  const count = state.wrong.size;
  $('check-sum').textContent = (state.confirmed ? '채점 완료' : '채점 전') + ' · 오답 ' + count + '개';
  $('clear-marks').disabled = count === 0;
  $('all-correct').hidden = count > 0 || state.confirmed;
  $('to-report').hidden = !$('all-correct').hidden;
  $('to-report').textContent = state.confirmed ? '분석지 보기' : '오답 선택 완료';
}

// ── 분석지 ──────────────────────────────────────────
const tally = (list, wrong) => ({ total: list.length, right: list.filter(q => !wrong.has(q.n)).length });
const bar = (label, t, verdict) => {
  const rate = Math.round(t.right / t.total * 100);
  return `<tr><th>${esc(label)}</th><td class="num">${t.right} / ${t.total}</td><td class="track"><span style="width:${rate}%"></span></td><td class="num">${rate}%</td>${verdict === undefined ? '' : `<td class="verdict">${verdict}</td>`}</tr>`;
};
// 단원별 결과. 틀린 비율이 높은 단원부터 약한 단원으로 본다.
function unitResults() {
  return Object.entries(TESTS[state.test].units).map(([u, name]) => {
    const list = state.sheet.filter(q => q.unit === +u), r = tally(list, state.wrong), missed = r.total - r.right;
    return { no: +u, name, ...r, missed, rate: r.right / r.total, types: list.filter(q => state.wrong.has(q.n)), verdict: !missed ? '좋음' : missed >= 2 || r.right / r.total < .5 ? '집중 보완' : '다시 확인' };
  });
}
// 학습 순서: ① 쉬움에서 틀린 것과 집중 보완 단원 → ② 나머지 대표 유형 → ③ 어려움. 빈 단계는 건너뛴다.
function studyPlan(units) {
  const unit = new Map(units.map(u => [u.no, u]));
  const stageOf = q => q.level === 2 ? 2 : q.level === 0 || unit.get(q.unit).verdict === '집중 보완' ? 0 : 1;
  const titles = [['기초·약한 단원 먼저', '쉬운 문항과 많이 틀린 단원부터 바로잡습니다.'], ['대표 유형 다지기', '교재 대표 유형을 풀이 순서대로 다시 익힙니다.'], ['어려움 도전', '앞 단계를 마친 뒤에 풉니다.']];
  return titles.map(([title, note], stage) => ({ title, note, list: state.sheet.filter(q => state.wrong.has(q.n) && stageOf(q) === stage).sort((a, b) => a.level - b.level || unit.get(a.unit).rate - unit.get(b.unit).rate || a.n - b.n) })).filter(x => x.list.length);
}
const unitLabel = u => `${u.no}단원 ${u.name}`;
function diagnosis(units, wrong) {
  if (!wrong.length) return '<p class="headline">20문항을 모두 맞혔습니다.</p><p class="note">같은 권의 다음 회차를 보거나, 교재의 실력 기르기 문제로 넘어가 주세요.</p>';
  const weak = units.filter(u => u.missed).sort((a, b) => a.rate - b.rate || b.missed - a.missed || a.no - b.no);
  const worst = weak.filter(u => u.rate === weak[0].rate && u.missed === weak[0].missed);
  const headline = worst.length > 3 ? `${weak.length}개 단원에 걸쳐 고르게 틀렸습니다. 아래 학습 계획의 1단계부터 시작해 주세요.`
    : `가장 약한 부분은 <b>${worst.map(u => esc(unitLabel(u))).join(', ')}</b>입니다. (${worst.map(u => `${u.total}문항 중 ${u.missed}문항 틀림`).filter((x, i, all) => all.indexOf(x) === i).join(' · ')})`;
  const rows = weak.map(u => `<tr><th>${esc(unitLabel(u))}</th><td class="num">${u.missed}문항</td><td class="type">${u.types.map(q => `${esc(q.name)} <small>${q.n}번·${levels[q.level]}</small>`).join(', ')}</td></tr>`).join('');
  const missedAt = level => { const t = tally(state.sheet.filter(q => q.level === level), state.wrong); return { ...t, missed: t.total - t.right }; };
  const [easy, mid, hard] = [0, 1, 2].map(missedAt);
  const reading = easy.missed >= 2 ? `쉬움 ${easy.total}문항 중 ${easy.missed}문항을 틀렸습니다. 어려운 문제보다 <b>기본 개념과 계산</b>을 먼저 바로잡아야 합니다.`
    : mid.missed / mid.total >= .4 ? `기준(교재 대표 유형) ${mid.total}문항 중 ${mid.missed}문항을 틀렸습니다. <b>교재 유형 문제의 풀이 순서</b>를 익히는 것이 먼저입니다.`
    : hard.missed / hard.total >= .5 ? `쉬움·기준은 비교적 잘 풀었지만 어려움 ${hard.total}문항 중 ${hard.missed}문항을 틀렸습니다. <b>조건이 여러 번 얽힌 문제</b>를 연습해 주세요.`
    : `난이도에 따른 큰 쏠림은 없습니다. <b>틀린 유형만 골라</b> 다시 익혀 주세요.`;
  const good = units.filter(u => !u.missed);
  return `<p class="headline">${headline}</p>
    <table class="weakunits"><tr><th>약한 단원</th><th>틀림</th><th>다시 익힐 유형</th></tr>${rows}</table>
    <p class="note">${reading}</p>
    ${good.length ? `<p class="note">잘하는 부분: ${good.map(u => esc(unitLabel(u))).join(', ')} (모두 맞힘)</p>` : ''}`;
}
// 분석지 둘째 쪽부터: 무엇을 어떤 순서로, 어느 문제로 공부할지.
function planPages(box, stages, count) {
  const head = () => {
    const sheet = node('section', 'paper report plan', `<div class="paper-top"><span>안쌤 경시사고력 · ${esc(title())}</span><span>학습 계획 &nbsp;이름 <u>${esc(studentName())}</u></span></div>
      <h3>이 순서대로 학습해 주세요</h3><p class="note how">유형마다 ① 교재 문제를 풀이를 보며 다시 풀고 → ② 연습 문제(있는 유형)를 풀이 없이 풀고 → ③ 유사문제 ${count}개를 모두 맞히면 다음 유형으로 넘어갑니다.</p>
      <table class="steps"><tr><th>순서</th><th>유형</th><th>핵심</th><th>먼저 풀 교재 문제</th><th>유사문제</th></tr></table>`);
    box.append(sheet);
    return sheet;
  };
  const units = TESTS[state.test].units;
  let sheet = head(), order = 0;
  const add = rows => {
    const table = sheet.querySelector('.steps');
    table.insertAdjacentHTML('beforeend', rows);
    if (sheet.scrollHeight <= sheet.clientHeight + 2) return;
    const added = [...table.rows].slice(-(rows.split('<tr').length - 1));
    added.forEach(r => r.remove());
    sheet = head();
    sheet.querySelector('.steps').insertAdjacentHTML('beforeend', rows);
  };
  stages.forEach((stage, i) => stage.list.forEach((q, k) => {
    const label = k ? '' : `<tr class="stage"><th colspan="5">${i + 1}단계 · ${stage.title}<small>${stage.note}</small></th></tr>`;
    // 단계 제목은 첫 유형과 함께 넘어가야 하므로 한 번에 넣는다.
    add(`${label}<tr><td class="num">${++order}</td><td class="type"><b>${esc(q.name)}</b><small>${q.n}번 · ${q.unit}단원 ${esc(units[q.unit])} · ${levels[q.level]}</small></td><td class="type">${esc(q.tip)}</td><td class="type">${q.unit}단원 ${esc(q.ref)}</td><td class="num">${q.n}-1~${q.n}-${count}</td></tr>`);
  }));
}
function renderReport() {
  if (!state.confirmed) return;
  const t = TESTS[state.test], wrong = state.sheet.filter(q => state.wrong.has(q.n)), score = (20 - wrong.length) * 5;
  const units = unitResults(), stages = studyPlan(units), order = stages.flatMap(x => x.list), count = +$('opt-similar').value;
  const review = units.filter(u => u.missed).map(u => unitLabel(u)).join(' · ');
  $('report-summary').innerHTML = `<h2>${score}점 <span>정답 ${20 - wrong.length} · 오답 ${wrong.length}</span></h2>
    <p>${review ? '복습할 단원 · ' + esc(review) : '20문항을 모두 맞혔습니다.'}</p>`;
  const report = node('section', 'paper report', `
    <div class="paper-top"><span>안쌤 경시사고력 · ${esc(title())}</span><span>진단 분석지</span></div>
    <header class="report-head">
      <div><h2>${esc(t.label)} 진단 분석지</h2><p>이름 <u>${esc(studentName())}</u> &nbsp; 응시일 <u>${esc($('opt-date').value)}</u></p></div>
      <div class="score"><b>${score}</b><span>점 · ${20 - wrong.length}/20</span></div>
    </header>
    <h3>단원별 결과</h3>
    <table class="bars">${units.map(u => bar(unitLabel(u), u, u.verdict)).join('')}</table>
    <h3>난이도별 결과</h3>
    <table class="bars">${levels.map((name, i) => bar(name, tally(state.sheet.filter(q => q.level === i), state.wrong))).join('')}</table>
    <h3>약점 진단</h3>
    ${diagnosis(units, wrong)}
    ${order.length ? `<p class="first">가장 먼저: <b>${order[0].n}번 「${esc(order[0].name)}」</b> — 교재 ${order[0].unit}단원 ${esc(order[0].ref)}부터 다시 풀어 주세요.</p><p class="caveat">단원마다 문항 수가 적으므로, 유사문제를 푼 결과까지 보고 약점을 판단해 주세요.</p>` : ''}`);
  const pages = $('report-pages');
  pages.replaceChildren(report);
  if (order.length) shown(pages, () => planPages(pages, stages, count));

  const cards = [], answers = [];
  for (const q of order) similarOf(q, count).forEach((s, k) => {
    const no = `${q.n}-${k + 1}`, tag = `${q.n}번 유형 · ${q.name}`;
    cards.push(problemCard(no, tag, levels[s.level], s));
    answers.push({ no, tag, q: s });
  });
  $('similar-title').hidden = !cards.length;
  shown($('similar-pages'), () => problemPages($('similar-pages'), '오답 유사문제', cards));
  if (answers.length) shown($('similar-answers'), () => answerPages($('similar-answers'), '유사문제', answers));
  else $('similar-answers').replaceChildren();
  $('opt-similar').closest('label').hidden = !cards.length;
  for (const id of ['print-similar', 'print-similar-answers']) {
    $(id).disabled = !cards.length;
    $(id).hidden = !cards.length;
  }
}

// ── 화면 전환 ───────────────────────────────────────
function show(view) {
  const needsGrading = view === 'report' && !state.confirmed;
  if (needsGrading) view = 'check';
  state.view = view;
  if (view === 'check') renderCheck();
  if (view === 'report') renderReport();
  for (const id of ['test', 'answers', 'check', 'report']) {
    $('view-' + id).hidden = id !== view;
    $('tab-' + id).setAttribute('aria-selected', String(id === view));
  }
  if (needsGrading) $('tab-check').focus({preventScroll: true});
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
async function openAttempt(record) {
  if (!$('opt-date').reportValidity()) return;
  $('pick-step').inert = true;
  $('save-warning').hidden = true;
  $('pick-message').textContent = '시험지를 만드는 중이에요…';
  try {
    state.round = +$('opt-round').value;
    await Promise.all([loadUnits(state.test), fontsReady()]);
    state.sheet = buildSheet();
    state.attempt = record && record.id !== 'legacy' ? record.id : crypto.randomUUID();
    state.wrong = new Set(record ? record.wrong : []);
    state.confirmed = !!record?.confirmed;
    clearReport();
    showStep(2);
    show('test');
    $('view-answers').hidden = true;
    renderTest();
    $('run-title').textContent = title() + ' · ' + $('opt-date').value;
    if (record) show(state.confirmed ? 'report' : 'check');
    $('pick-message').textContent = '';
  } catch (e) {
    $('pick-message').textContent = e.message || '시험지를 만들지 못했어요.';
  }
  $('pick-step').inert = false;
}
for (const key of ['opt-name', 'opt-date', 'opt-round']) $(key).oninput = showSaved;
$('make').onclick = () => openAttempt();
$('resume').onclick = () => {
  const attempt = savedAttempts().find(a => a.id === $('saved-list').value);
  if (attempt) openAttempt(attempt);
  else showSaved();
};
$('back').onclick = () => { showSaved(); showStep(1); };
for (const id of ['test', 'answers', 'check', 'report']) $('tab-' + id).onclick = () => show(id);
$('to-report').onclick = () => {
  if (state.confirmed) show('report');
  else if (state.wrong.size) confirmMarks();
};
$('all-correct').onclick = () => { if (!state.wrong.size) confirmMarks(); };
$('clear-marks').onclick = () => { state.wrong.clear(); changeMarks(); };
$('opt-similar').onchange = () => renderReport();
// 브라우저는 「PDF로 저장」할 때 문서 제목을 파일 이름으로 쓴다.
const printNames = { test: '시험지', answers: '정답풀이', report: '분석지', similar: '분석지_유사문제', 'similar-answers': '유사문제_정답풀이' };
const pageTitle = document.title;
const fileName = target => ['안쌤', TESTS[state.test].label, `진단${state.round}회`, studentName(), printNames[target]].filter(Boolean).join('_').replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, '');
for (const button of document.querySelectorAll('[data-print-target]')) button.onclick = async () => {
  if (button.closest('#view-report') && !state.confirmed) return;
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
