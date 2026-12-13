/* Standalone generators for the problem-solving book and geometry chapters 9–12. */
(function(root){
  'use strict';
  const previous=typeof root.geoPractice==='function'?root.geoPractice:null;
  const days=['월요일','화요일','수요일','목요일','금요일','토요일','일요일'];
  const mod=(n,m)=>((n%m)+m)%m;
  const fmt=n=>String(Number(Number(n).toFixed(3)));
  const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const data={
    1:'요일, 날짜, 나이',2:'무게와 들이',3:'비와 비율',4:'속력',5:'시계',6:'규칙 찾기',7:'대책',8:'논리 추리',
    9:'경우의 수',10:'확률',11:'수열',12:'포함, 배제, 서랍'
  };
  function sourceType(original, unit){
    const s=[original.title,original.prompt,original.solution].filter(Boolean).join(' ').toLowerCase();
    if(unit===1){if(/나이|살|어머니|아버지|언니|형제/.test(s))return'age';if(/요일|달력|월\s*일|윤년|날짜/.test(s))return'calendar';return'calendar';}
    if(unit===2){if(/체중계/.test(s))return'scale-error';if(/가짜.*동전|가짜.*추|동전.*가짜/.test(s))return'fake-coin';if(/저울.*최소.*번|최소.*저울.*번|추를.*무게/u.test(s))return'balance-strategy';if(/두 개의 식|큰 물통|작은 물통|함께 잰|배를.*담을/u.test(s))return'two-equations';if(/저울|동전|추|수평/u.test(s))return'balance';if(/나누어|담아|사탕|쿠키|소금/.test(s))return'divide-mass';return'mass';}
    if(unit===3){if(/톱니|바퀴/.test(s))return'gears';if(/섞|혼합|가격|원\/|g당/.test(s))return'mixture';if(/넓이|색칠|겹/.test(s))return'ratio-area';return'ratio';}
    if(unit===4){if(/트랙|만나|같은 방향|반대 방향/.test(s))return'track';if(/왕복|올라갈|내려올/.test(s))return'roundtrip';return'speed';}
    if(unit===5){if(/겹쳐|겹칠/.test(s))return'clock-overlap';if(/위치가 바뀌/.test(s))return'clock-swap';if(/십진법|눈금이 1부터 10/.test(s))return'decimal-clock';return'clock-angle';}
    if(unit===6){if(/파스칼/.test(s))return'pascal';if(/원판|막대|하노이/.test(s))return'hanoi';if(/일의 자리/.test(s))return'last-digit';if(/다음에 올/.test(s))return'next-term';return'pattern';}
    if(unit===7){if(/바둑돌|돌을|가져가/.test(s))return'stone-game';if(/번갈아|말하기|지우/.test(s))return'turn-game';return'strategy';}
    if(unit===8){if(/참말|거짓말/.test(s))return'truth';if(/경기 결과|경기/.test(s))return'ranking';return'logic';}
    if(unit===9){if(/계단/.test(s))return'steps';if(/과녁|홀수|짝수|배수/.test(s))return'target';if(/가장 짧|최단|길/.test(s))return'paths';if(/주사위/.test(s))return'dice-count';return'count';}
    if(unit===10){if(/대표|뽑/u.test(s))return'selection-prob';if(/주사위/.test(s))return'dice-prob';if(/줄|나란히|세우/.test(s))return'lineup-prob';if(/주머니|공을|꺼내/.test(s))return'draw-prob';return'prob';}
    if(unit===11){if(/두 가지 방법|같은 것은|몇 번째/.test(s))return'meet-sequence';if(/합/.test(s))return'sum-sequence';if(/위치|좌표|표/.test(s))return'coordinate-sequence';return'sequence';}
    if(unit===12){if(/반드시|최소 몇 명|같은 학생/.test(s))return'pigeonhole';if(/\d+\s*%|퍼센트/.test(s))return'percentage-sets';if(/세 문제|세 가지|세 학원/.test(s))return'three-sets';if(/최소 몇|최대 몇|이상|이하/.test(s))return'range-sets';if(/모두 포함|모두.*하나|모두.*선택|모두.*키우/.test(s))return'union-sets';return'two-sets';}
    return'general';
  }
  function svg(kind, labels){
    const t=(x,y,s,c='#333',z=16)=>`<text x="${x}" y="${y}" fill="${c}" font-family="Gaegu,cursive" font-size="${z}">${esc(s)}</text>`;
    const p=(d,c='#444',w=3)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const r=(x,y,w,h,c='#fbf4ec')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${c}" stroke="#454047" stroke-width="2.5"/>`;
    let g='';
    if(['calendar','age','clock-angle','clock-overlap','clock-swap','decimal-clock'].includes(kind)){
      if(kind==='calendar')g=`${r(92,43,216,152)}${r(92,43,216,34,'#f6cbdc')}${p('M124 77V194M160 77V194M196 77V194M232 77V194M268 77V194M92 111H308M92 145H308','#d3c8cc',1.4)}${t(120,67,labels[0]||'날짜')}${t(105,218,labels[1]||'7일마다 같은 요일')}`;
      else if(kind==='age')g=`${r(74,76,113,83,'#f5d8e5')}${r(213,76,113,83,'#dce9f2')}${t(102,111,labels[0]||'올해')}${t(111,139,labels[1]||'아이')}${t(242,111,labels[2]||'보호자')}${t(243,139,'나이')}${p('M190 117H209','#d36487',4)}${t(175,218,'해마다 모두 1살씩 더해요')}`;
      else g=`<circle cx="200" cy="123" r="77" fill="#fffaf1" stroke="#454047" stroke-width="3"/>${p('M200 123L200 61','#d55d79',4)}${p('M200 123L252 150','#4f84b5',4)}${p('M200 46V57M277 123H266M200 200V189M123 123H134','#444',3)}${t(186,134,'12')}${t(125,218,labels[0]||'시침과 분침')}`;
    }else if(['balance','scale-error','divide-mass','mass'].includes(kind)){
      g=`${p('M200 61V164M117 90H283M134 90L112 140M134 90L156 140M266 90L244 140M266 90L288 140M160 164H240M181 181H219','#454047',3)}${p('M106 140Q134 160 162 140M238 140Q266 160 294 140','#d36a8f',2)}${t(104,127,labels[0]||'무게')}${t(248,127,labels[1]||'비교')}${t(151,218,labels[2]||'같은 양을 맞춰요')}`;
    }else if(['ratio','ratio-area','gears','mixture'].includes(kind)){
      g=`${r(69,74,119,81,'#f7d7e3')}${r(212,74,119,81,'#dcebf3')}${t(95,108,labels[0]||'가')}${t(96,137,labels[1]||'비율')}${t(237,108,labels[2]||'나')}${t(238,137,labels[3]||'전체')}${p('M190 115H209','#dc7198',3)}${t(134,216,labels[4]||'같은 기준으로 비교')}`;
    }else if(['speed','track','roundtrip'].includes(kind)){
      g=`${p('M67 158H332','#454047',4)}${p('M86 158V133L111 111H170L194 133V158Z','#4b84b4',3)}${p('M222 158V133L247 111H306L330 133V158Z','#d26b81',3)}${r(126,176,131,23,'#f4ead6')}${t(140,194,labels[0]||'거리 = 속력 × 시간')}${t(121,88,labels[1]||'출발')}${t(264,88,labels[2]||'도착')}`;
    }else if(['pattern','next-term','last-digit','pascal','hanoi','turn-game','stone-game','strategy'].includes(kind)){
      g=`${r(70,69,260,92,'#fff')}${t(91,110,labels[0]||'2, 5, 8, 11, …','#ce5c85',18)}${p('M91 131H307','#b7aab0',1.5)}${t(104,151,labels[1]||'차이와 반복을 찾아요','#3f765e')}${t(135,214,labels[2]||'규칙을 한 단계씩')}`;
      if(kind==='hanoi')g=`${p('M112 72V181M200 72V181M288 72V181M82 182H318','#454047',3)}${r(91,151,42,19,'#e9b8cb')}${r(97,131,30,19,'#e5ca99')}${r(102,111,20,19,'#b9d3e6')}${t(136,218,labels[0]||'작은 원판부터 옮겨요')}`;
    }else if(['truth','ranking','logic'].includes(kind)){
      g=`${r(62,67,78,90,'#f7d9e7')}${r(161,67,78,90,'#f4ebce')}${r(260,67,78,90,'#dceaf4')}${t(83,110,labels[0]||'A')}${t(181,110,labels[1]||'B')}${t(281,110,labels[2]||'C')}${p('M140 178H260','#d27193',2)}${t(135,215,labels[3]||'조건을 하나씩 확인')}`;
    }else if(['steps','target','paths','dice-count','count','lineup-prob','prob','draw-prob','dice-prob','meet-sequence','sum-sequence','coordinate-sequence','sequence'].includes(kind)){
      g=`${r(77,58,246,128,'#fff')}${p('M98 151L146 115L190 135L236 88L302 106','#578a71',3)}${[98,146,190,236,302].map((x,i)=>`<circle cx="${x}" cy="${[151,115,135,88,106][i]}" r="5" fill="#d45d82"/>`).join('')}${t(104,216,labels[0]||'가능한 경우를 빠짐없이 세기')}`;
    }else{
      g=`${r(75,68,250,102,'#fff')}${t(113,115,labels[0]||'조건을 식으로 바꾸기')}`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240" role="img" aria-label="${esc(labels[5]||'문제 그림')}"><rect width="400" height="240" rx="12" fill="#fffdf8"/>${g}</svg>`;
  }
  function build(original,index,unit,kind){
    const i=Math.max(0,Math.min(8,Number(index)||0)),level=Math.floor(i/3),v=i%3,n=1+3*level+v,ord=Number(original.number)||1;
    const A=3+n+ord%3,B=2+n+ord%2,C=4+n+ord%4;
    let title,prompt,answer,hint,steps,labels=[];
    const mk=(text,color,fragment)=>({text,marks:fragment||`<circle cx="${175+v*22}" cy="${121+level*8}" r="15" fill="none" stroke="${color}" stroke-width="3"/><text x="${186+v*22}" y="${115+level*8}" fill="${color}" font-family="Gaegu,cursive" font-size="15">${v===0?'조건':'관계'}</text>`});
    function put(t,p,a,h,ss,l){title=t;prompt=p;answer=String(a);hint=h;steps=ss;labels=l||[];}
    if(unit===1){
      if(kind==='age'){
        const child=8+n,ratio=2+v,years=2+level,adult=ratio*child-(ratio-1)*years,future=2+v;
        put('나이의 차와 합',`현재 아이는 ${child}살이고 보호자는 ${adult}살이다. ${years}년 전 보호자의 나이는 아이 나이의 ${ratio}배였다. ${future}년 후 아이의 나이는 몇 살인가?`,`${child+future}살`,'해마다 두 사람의 나이가 똑같이 1살씩 늘고, 나이 차는 변하지 않습니다.',[mk(`${years}년 전 나이를 현재 나이에서 거꾸로 계산합니다.`,'#d45b79'),mk(`문제 조건이 맞는지 나이를 대입해 확인합니다.`,'#4e84b5')],[`${child}살`,`보호자 ${adult}살`,`비교`]);
      }else{
        const start=mod(n+ord,7),delta=28+7*n+v,day=days[mod(start+delta,7)];
        put('요일과 날짜',`${days[start]}에 해당하는 날부터 ${delta}일이 지난 날은 무슨 요일인가?`,day,'일주일은 7일이므로 지난 날짜 수를 7로 나눈 나머지만 더하면 됩니다.',[mk(`${delta}÷7의 나머지를 찾습니다.`,'#d45b79'),mk(`${days[start]}에서 나머지만큼 요일을 옮깁니다.`,'#4e84b5')],[`${days[start]}`,`${delta}일 후`,'달력']);
      }
    }else if(unit===2){
      if(kind==='scale-error'){const real=10+n,wrong=real-2-v;put('체중계 오차',`실제보다 늘 ${2+v} kg 가볍게 나오는 체중계가 있다. 이 체중계로 잰 한 사람의 표시가 ${wrong} kg일 때 실제 몸무게는 얼마인가?`,`${wrong+2+v} kg`,'표시 무게에 체중계가 덜 재는 무게를 더합니다.',[mk(`표시값과 실제값의 차이를 더합니다.`,'#d45b79'),mk(`${wrong}+${2+v}=${wrong+2+v} kg`,'#4e84b5')],[`${wrong} kg`,`−${2+v} kg`,'실제 무게']);}
      else if(kind==='two-equations'){const big=3+n,small=2+v,total1=2*big+3*small,total2=3*big+4*small;put('두 식으로 무게와 들이 구하기',`큰 물통 2개와 작은 물통 3개에 물 ${total1} L를 담을 수 있고, 큰 물통 3개와 작은 물통 4개에는 ${total2} L를 담을 수 있다. 각 물통의 용량을 구하시오.`,`${big} L, ${small} L`,'두 식을 빼서 큰 물통과 작은 물통의 용량 차이를 없앱니다.',[mk(`2큰+3작은=${total1}`,'#d45b79'),mk(`3큰+4작은=${total2}; 빼면 큰+작은=${big+small}`,'#4e84b5'),mk(`각 식에 대입하면 큰 ${big} L, 작은 ${small} L`,'#4e84b5')],[`큰 물통`,`작은 물통`,'용량']);}
      else if(kind==='fake-coin'){const coins=5+i,weigh=Math.ceil(Math.log(coins)/Math.log(3));put('가짜 동전을 찾는 횟수',`모양이 같은 동전 ${coins}개 중 1개만 가볍다. 양팔 저울로 가짜 동전을 찾으려면 최소 몇 번 재야 하는가?`,`${weigh}번`,'한 번의 양팔 저울 재기는 가벼운 동전이 왼쪽, 오른쪽, 남은 묶음 중 어디 있는지 세 가지로 나눌 수 있습니다.',[mk(`${coins}개를 세 묶음으로 나눕니다.`,'#d45b79'),mk(`한 번에 후보 수를 최대 3분의 1로 줄입니다.`,'#4e84b5'),mk(`3^${weigh}≥${coins}이므로 ${weigh}번`,'#4e84b5')],[`${coins}개`,'가벼운 동전','세 묶음']);}
      else if(kind==='balance-strategy'){const grams=2**(4+i),weigh=Math.log2(grams);put('양팔 저울로 반씩 나누기',`${grams} g의 소금을 양팔 저울로 한 번에 반씩 나누어 1 g씩 만들려고 한다. 저울을 최소 몇 번 사용해야 하는가?`,`${weigh}번`,'전체 무게를 매번 반으로 나누는 과정을 거쳐 1 g을 만듭니다.',[mk(`${grams}→${grams/2}→${grams/4}→…→1`,'#d45b79'),mk(`절반으로 나누는 단계는 ${weigh}번입니다.`,'#4e84b5')],[`${grams} g`,'반씩 나누기','1 g']);}
      else if(kind==='balance'){const unitMass=2+n, count=3+v,total=unitMass*count;put('양팔 저울의 무게 비교',`같은 물체 ${count}개의 무게가 ${total} g이다. 같은 물체 ${count+2}개의 무게는 몇 g인가?`,`${unitMass*(count+2)} g`,'먼저 물체 한 개의 무게를 구한 다음 개수를 곱합니다.',[mk(`${total}÷${count}=${unitMass} g`,'#d45b79'),mk(`${unitMass}×${count+2}=${unitMass*(count+2)} g`,'#4e84b5')],[`${count}개`,`무게 ${total} g`,'같은 물체']);}
      else{const groups=2+v,per=4+n,total=groups*per;put('무게와 들이의 단위',`${total} g의 사탕을 ${groups}명에게 똑같이 나누어 주었다. 한 명이 받는 사탕의 무게는 몇 g인가?`,`${per} g`,'전체 무게를 사람 수로 똑같이 나눕니다.',[mk(`${total}÷${groups}=${per} g`,'#4e84b5')],[`${total} g`,`${groups}명`,'나누기']);}
    }else if(unit===3){
      if(kind==='gears'){const a=2+n,b=3+n,turn=2+v,ans=turn*a/b;put('톱니바퀴의 회전 비',`맞물린 두 톱니바퀴의 톱니 수 비가 작은 바퀴:큰 바퀴=${a}:${b}이다. 작은 바퀴가 ${turn*b}바퀴 돌 때 큰 바퀴는 몇 바퀴 도는가?`,`${fmt(ans)}바퀴`,'맞물린 톱니 수와 회전수는 서로 반비례합니다.',[mk(`작은 바퀴 회전수에 톱니 수를 곱해 맞물린 톱니 수를 셉니다.`,'#d45b79'),mk(`${turn*b}×${a}÷${b}=${fmt(ans)}바퀴`,'#4e84b5')],[`${a}:${b}`,`${turn*b}바퀴`,'회전']);}
      else{const r1=2+n,r2=3+n,total=(r1+r2)*(5+n),x=total*r1/(r1+r2);put('비로 나눈 양',`두 양의 비가 ${r1}:${r2}이고 전체가 ${total}원이다. 앞의 양은 얼마인가?`,`${x}원`,'비의 두 수를 더해 전체 부분 수를 구한 뒤 앞쪽 몫을 계산합니다.',[mk(`${r1}+${r2}=${r1+r2}부분`,'#d45b79'),mk(`${total}×${r1}÷${r1+r2}=${x}원`,'#4e84b5')],[`${r1}:${r2}`,`${total}원`,'앞의 양']);}
    }else if(unit===4){
      if(kind==='track'){const length=120+12*n,s1=60+6*n,s2=24+3*n,time=length/(s1-s2);put('트랙에서 만나는 횟수',`둘레 ${length} m인 트랙에서 두 사람이 같은 방향으로 동시에 출발한다. 분속 ${s1} m와 ${s2} m로 달릴 때 빠른 사람이 느린 사람을 처음 따라잡는 데 걸리는 시간은 몇 분인가?`,`${fmt(time)}분`,'같은 방향에서는 두 속력의 차가 두 사람 사이의 거리를 줄이는 속력입니다.',[mk(`빠른 사람과 느린 사람의 속력 차를 구합니다.`,'#d45b79'),mk(`${length}÷(${s1}−${s2})=${fmt(time)}분`,'#4e84b5')],[`${s1} m/분`,`${s2} m/분`,`${length} m 트랙`]);}
      else if(kind==='roundtrip'){const d=30+5*n,up=3+v,down=5+v,time=d/up+d/down;put('왕복 거리와 시간',`두 마을 사이의 거리는 ${d} km이다. 갈 때는 시속 ${up} km, 돌아올 때는 시속 ${down} km로 이동했다. 전체 걸린 시간을 구하시오.`,`${fmt(time)}시간`,'가는 시간과 오는 시간을 각각 거리÷속력으로 구해 더합니다.',[mk(`${d}÷${up}시간`,'#d45b79'),mk(`${d}÷${down}시간을 더합니다.`,'#4e84b5')],[`${d} km`,`${up} km/h`,`${down} km/h`]);}
      else{const s=4+n,t=3+v,d=s*t;put('속력·거리·시간',`일정한 속력 ${s} m/s로 ${t*5}초 동안 움직였다. 이동 거리는 몇 m인가?`,`${d*5} m`,'거리=속력×시간입니다.',[mk(`${s}×${t*5}=${d*5} m`,'#4e84b5')],[`${s} m/s`,`${t*5}초`,'거리']);}
    }else if(unit===5){
      if(kind==='clock-overlap'){const h=1+mod(n-1,10),mins=60*h/11,whole=Math.floor(mins),num=Math.round((mins-whole)*11),g=gcd(num,11),frac=num?` ${num/g}/${11/g}`:'';put('시계 바늘이 겹치는 시각',`${h}시와 ${h+1}시 사이에서 시침과 분침이 처음 겹치는 시각을 구하시오.`,`${h}시 ${whole}${frac}분`,'분침은 1분에 6°, 시침은 1분에 0.5° 움직입니다. 시침이 앞서간 각을 분침이 따라잡는 시간을 계산합니다.',[mk(`${h}시에 시침은 30×${h}°에 있습니다.`,'#d45b79'),mk(`분침과 시침의 상대 속력은 5.5°/분입니다.`,'#4e84b5')],[`${h}시`,`분침·시침`,'겹침']);}
      else if(kind==='decimal-clock'){const realMinutes=60+6*n,decimalMinutes=realMinutes*100/60;put('십진법 시계',`실제 시계로 ${realMinutes}분이 지났다. 1시간을 100분으로 세는 십진법 시계에서는 몇 분이 지난 것인가?`,`${fmt(decimalMinutes)}분`,'십진법 시계의 1시간은 100분입니다.',[mk(`${realMinutes}÷60×100=${fmt(decimalMinutes)}분`,'#4e84b5')],[`${realMinutes}분`,'60분 → 100분','십진법 시계']);}
      else{const h=1+mod(n,11),m=5*(1+mod(n*2,11)),raw=Math.abs(30*h-5.5*m),angle=Math.min(raw,360-raw);put('시계 바늘 사이의 각',`${h}시 ${m}분에 시침과 분침이 이루는 작은 각의 크기를 구하시오.`,`${fmt(angle)}°`,'분침은 1분에 6°, 시침은 1분에 0.5° 움직입니다.',[mk(`시침 위치는 30×${h}+0.5×${m}°입니다.`,'#d45b79'),mk(`분침 위치는 6×${m}°이고 두 위치의 차에서 작은 각을 고릅니다.`,'#4e84b5')],[`${h}시`,`분 ${m}`,`${fmt(angle)}°`]);}
    }else if(unit===6){
      if(kind==='hanoi'){const disks=3+n,ans=2**disks-1;put('원판 옮기기',`크기가 다른 원판 ${disks}개를 규칙에 맞게 다른 막대로 옮긴다. 한 번에 원판 하나만 옮길 때 최소 몇 번 옮겨야 하는가?`,`${ans}번`,'원판 n개를 옮기려면 n−1개를 먼저 옮기고, 가장 큰 원판을 옮긴 뒤, n−1개를 다시 옮깁니다.',[mk(`이전 단계의 횟수를 두 배로 하고 1을 더합니다.`,'#d45b79'),mk(`2^${disks}−1=${ans}번`,'#4e84b5')],[`${disks}개`, '세 막대','최소 횟수']);}
      else if(kind==='pascal'){const row=4+n,sum=2**(row-1);put('파스칼의 삼각형',`파스칼의 삼각형에서 ${row}번째 줄에 있는 수를 모두 더하시오.`,`${sum}`,'파스칼 삼각형의 각 줄의 합은 2의 거듭제곱으로 늘어납니다.',[mk(`첫째 줄의 합은 1이고 줄마다 2배입니다.`,'#d45b79'),mk(`2^(${row}−1)=${sum}`,'#4e84b5')],[`${row}번째 줄`,'2배','합']);}
      else if(kind==='last-digit'){const bases=[2,3,7,8],base=bases[mod(n-1,bases.length)],power=3+n,cycles={2:[2,4,8,6],3:[3,9,7,1],7:[7,9,3,1],8:[8,4,2,6]},cycle=cycles[base],digit=cycle[mod(power-1,cycle.length)];put('거듭제곱의 일의 자리',`${base}의 ${power}제곱의 일의 자리 숫자를 구하시오.`,`${digit}`,'일의 자리 숫자는 10을 기준으로 반복되는 주기를 찾습니다.',[mk(`${base}의 거듭제곱 일의 자리 주기를 살핍니다.`,'#d45b79'),mk(`${power}를 반복 주기로 나눈 나머지를 이용합니다.`,'#4e84b5')],[`${base}^${power}`,'일의 자리','반복']);}
      else{const start=1+n,diff=2+v,term=4+2*n,ans=start+diff*(term-1);put('수의 규칙',`${start}, ${start+diff}, ${start+2*diff}, … 와 같이 일정하게 늘어나는 수열에서 ${term}번째 수를 구하시오.`,`${ans}`,'이웃한 두 수의 차가 일정한 등차수열입니다.',[mk(`첫 항은 ${start}, 공차는 ${diff}입니다.`,'#d45b79'),mk(`${start}+${diff}×(${term}−1)=${ans}`,'#4e84b5')],[`${start}, ${start+diff}, …`, `차이 ${diff}`,`${term}번째`]);}
    }else if(unit===7){
      const stones=12+3*n,maxTake=2+v,lose=maxTake+1,rem=mod(stones,lose),firstWin=rem!==0;
      put('차례로 돌 가져가기',`돌 ${stones}개를 놓고 두 사람이 번갈아 한 번에 1개부터 ${maxTake}개까지 가져간다. 마지막 돌을 가져가는 사람이 이긴다. 먼저 시작하는 사람이 이길 수 있는가?`,firstWin?'이길 수 있다':'이길 수 없다','한 번에 가져갈 수 있는 최대 개수에 1을 더한 수를 기준으로 남은 개수를 살펴봅니다.',[mk(`한 차례마다 두 사람이 가져가는 합을 ${lose}개로 맞추면 유리합니다.`,'#d45b79'),mk(`${stones}를 ${lose}로 나눈 나머지는 ${rem}입니다.`,'#4e84b5')],[`${stones}개`, `한 번에 1~${maxTake}개`, '게임']);
    }else if(unit===8){
      if(kind==='ranking'||kind==='logic'){const people=['민지','도현','수연','준호'],shift=mod(n+ord,4),order=people.map((_,j)=>people[mod(j+shift,4)]),rank=2+v,who=order[rank-1];put('순서 추리',`${order[0]}는 ${order[1]}보다 먼저 도착했고, ${order[1]}는 ${order[2]}보다 먼저 도착했다. ${order[2]}는 ${order[3]}보다 먼저 도착했다. ${rank}번째로 도착한 사람은 누구인가?`,who,'조건을 화살표처럼 이어 첫 번째부터 순서대로 놓습니다.',[mk(`${order[0]} → ${order[1]} → ${order[2]} → ${order[3]}`,'#d45b79'),mk(`${rank}번째는 ${who}입니다.`,'#4e84b5')],[order[0],order[1],order[2]]);}
      else{const n0=8+n,truth=mod(n0,2)===0;put('참과 거짓',`어떤 수는 ${n0}이다. “이 수는 ${truth?'짝수':'홀수'}이다.”라는 말은 참인가 거짓인가?`,truth?'참':'거짓','짝수는 2로 나누어떨어지고, 홀수는 나머지가 1입니다.',[mk(`${n0}을 2로 나눈 나머지를 확인합니다.`,'#d45b79'),mk(`나머지가 ${n0%2}이므로 ${truth?'짝수':'홀수'}입니다.`,'#4e84b5')],[`${n0}`, '참말/거짓말','확인']);}
    }else if(unit===9){
      if(kind==='steps'){const total=5+n,ways=Array(total+1).fill(0);ways[0]=1;for(let j=1;j<=total;j++)ways[j]=(j>=2?ways[j-2]:0)+(j>=3?ways[j-3]:0);put('계단을 오르는 방법',`${total}개의 계단을 한 번에 2개 또는 3개씩 오른다. 계단을 오르는 방법은 모두 몇 가지인가?`,`${ways[total]}가지`,'마지막에 2칸 오르거나 3칸 오르는 두 경우로 나누어 앞의 경우의 수를 더합니다.',[mk(`f(n)=f(n−2)+f(n−3)`,'#d45b79'),mk(`f(${total})=${ways[total]}가지`,'#4e84b5')],[`${total}칸`,'2칸 또는 3칸','경우']);}
      else if(kind==='target'){const tries=3+n,points=2+v,ans=points**tries;put('점수의 경우의 수',`화살을 ${tries}번 쏘고 매번 ${points}가지 점수가 나올 수 있다. 점수의 합이 홀수인지 짝수인지와 관계없이 가능한 점수 배열은 모두 몇 가지인가?`,`${ans}가지`,'각 번마다 가능한 점수 수가 같으므로 곱의 법칙을 사용합니다.',[mk(`각 차례에 ${points}가지 선택`,'#d45b79'),mk(`${points}^${tries}=${ans}가지`,'#4e84b5')],[`${tries}번`,`매번 ${points}가지`,'배열']);}
      else if(kind==='paths'){const right=3+n,down=2+v,total=right+down,ans=binom(total,right);put('최단 경로의 수',`격자 길에서 오른쪽으로 ${right}번, 아래쪽으로 ${down}번만 움직여 목적지까지 간다. 최단 경로는 몇 가지인가?`,`${ans}가지`,'움직임의 순서에서 오른쪽 이동 위치를 고르면 나머지는 아래쪽 이동입니다.',[mk(`전체 이동은 ${total}번입니다.`,'#d45b79'),mk(`오른쪽 ${right}번의 자리를 고르는 경우는 ${ans}가지입니다.`,'#4e84b5')],[`→ ${right}번`,`↓ ${down}번`,'최단 경로']);}
      else{const a=3+n,b=2+v,total=a*b;put('두 수를 뽑는 경우',`1부터 ${a}까지에서 하나, 1부터 ${b}까지에서 하나를 뽑는다. 두 수의 순서쌍은 모두 몇 가지인가?`,`${total}가지`,'첫 번째 선택과 두 번째 선택의 수를 곱합니다.',[mk(`${a}×${b}=${a*b}가지`,'#d45b79'),mk(`순서쌍은 ${a*b}가지입니다.`,'#4e84b5')],[`첫 선택 ${a}가지`,`둘째 선택 ${b}가지`,'순서쌍']);}
    }else if(unit===10){
      if(kind==='selection-prob'){const boys=3+n,girls=2+v,choose=3+v,bPick=1+v,gPick=choose-bPick,total=binom(boys+girls,choose),fav=binom(boys,bPick)*binom(girls,gPick),g=gcd(fav,total);put('대표를 뽑을 확률',`남학생 ${boys}명과 여학생 ${girls}명 중 대표 ${choose}명을 뽑는다. 남학생 ${bPick}명과 여학생 ${gPick}명이 뽑힐 확률을 구하시오.`,`${fav/g}/${total/g}`,'대표를 뽑는 전체 경우와 조건에 맞는 조합을 각각 셉니다.',[mk(`전체는 ${boys+girls}명 중 ${choose}명을 뽑는 경우입니다.`,'#d45b79'),mk(`조건에 맞는 경우=${binom(boys,bPick)}×${binom(girls,gPick)}=${fav}`,'#4e84b5')],[`${boys}남 ${girls}여`,`${choose}명`,`${bPick}남 ${gPick}여`]);}
      else if(kind==='dice-prob'){const s=2+i;let count=0;for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if((a+b)%s===0)count++;const g=gcd(count,36);put('주사위의 확률',`주사위 두 개를 동시에 던질 때 눈의 합이 ${s}의 배수일 확률을 구하시오.`,`${count/g}/${36/g}`,'전체 경우는 6×6이고, 조건을 만족하는 눈의 합을 표에서 셉니다.',[mk(`전체 경우는 36가지입니다.`,'#d45b79'),mk(`유리한 경우는 ${count}가지이므로 약분합니다.`,'#4e84b5')],[`합이 ${s}의 배수`,'36가지','확률']);}
      else if(kind==='lineup-prob'){const boys=3+n,girls=2+v,total=boys+girls;const all=fact(total),good=fact(boys)*binom(boys+1,girls)*fact(girls);const g=gcd(good,all),num=good;put('줄 세우기와 확률',`서로 다른 남학생 ${boys}명과 여학생 ${girls}명을 한 줄로 세운다. 여학생끼리 서로 이웃하지 않을 확률을 구하시오.`,`${num/g}/${all/g}`,'남학생을 먼저 세우고, 남학생 사이와 양끝의 자리 중 여학생 자리를 고릅니다.',[mk(`전체 배열은 ${total}!가지입니다.`,'#d45b79'),mk(`서로 이웃하지 않는 배열을 세어 전체 경우로 나눕니다.`,'#4e84b5')],[`${boys}명`,`여학생 ${girls}명`,'한 줄']);}
      else{const red=2+n,blue=2+v,total=red+blue;put('공을 꺼낼 확률',`주머니에 빨간 공 ${red}개와 파란 공 ${blue}개가 있다. 한 개를 꺼낼 때 파란 공이 나올 확률을 구하시오.`,`${blue}/${total}`,'원하는 색의 공 개수를 전체 공 개수로 나눕니다.',[mk(`전체 공은 ${red}+${blue}=${total}개입니다.`,'#d45b79'),mk(`파란 공은 ${blue}개입니다.`,'#4e84b5')],[`빨강 ${red}`,`파랑 ${blue}`,'한 번 뽑기']);}
    }else if(unit===11){
      if(kind==='meet-sequence'){const a=2+n,d=4+v,e=1+v,idx=2+n,b=a+idx*(d-e),term=a+d*idx;put('두 수열이 만나는 항',`첫 수열은 ${a}부터 ${d}씩 커지고, 둘째 수열은 ${b}부터 ${e}씩 커진다. 두 수열에 공통으로 있는 수 중 가장 작은 수를 구하시오.`,`${fmt(term)}`,'각 수열의 n번째 항을 식으로 나타내어 같은 값이 되는 위치를 찾습니다.',[mk(`첫 수열: ${a}+${d}×(n−1)`,'#d45b79'),mk(`둘째 수열과 같아지는 항을 비교합니다.`,'#4e84b5')],[`${a}, +${d}`,`${b}, +${e}`,'공통항']);}
      else if(kind==='sum-sequence'){const first=1+n,diff=2+v,count=5+n,sum=count*(2*first+(count-1)*diff)/2;put('등차수열의 합',`첫째 항이 ${first}이고 공차가 ${diff}인 수열의 앞 ${count}개 항의 합을 구하시오.`,`${sum}`,'첫째 항과 마지막 항의 합에 항의 수를 곱한 뒤 2로 나눕니다.',[mk(`마지막 항=${first}+${count-1}×${diff}`,'#d45b79'),mk(`합=${count}×(첫째 항+마지막 항)÷2=${sum}`,'#4e84b5')],[`첫째 ${first}`,`공차 ${diff}`,`${count}항`]);}
      else{const first=2+n,diff=2+v,term=5+n,ans=first+(term-1)*diff;put('수열의 n번째 수',`${first}, ${first+diff}, ${first+2*diff}, …에서 ${term}번째 수를 구하시오.`,`${ans}`,'처음 수에서 공차를 (항의 번호−1)번 더합니다.',[mk(`공차는 ${diff}입니다.`,'#d45b79'),mk(`${first}+${diff}×${term-1}=${ans}`,'#4e84b5')],[`${first}`,`+${diff}`,`${term}번째`]);}
    }else{
      if(kind==='pigeonhole'){const boxes=5+n,guarantee=2+v,people=(guarantee-1)*boxes+1;put('서랍 원리',`${boxes}가지 중 하나를 고르는 사람이 있다. 같은 선택을 한 사람이 적어도 ${guarantee}명 있음을 보장하려면 최소 몇 명이 필요한가?`,`${people}명`,'각 선택에 ${guarantee}−1명씩 두어도 되는 최대 인원에 1명을 더합니다.',[mk(`${boxes}×(${guarantee}−1)=${(guarantee-1)*boxes}명까지는 피할 수 있습니다.`,'#d45b79'),mk(`한 명을 더해 ${people}명입니다.`,'#4e84b5')],[`${boxes}가지`,`적어도 ${guarantee}명`,'보장']);}
      else if(kind==='percentage-sets'){const aPct=50+v*2,bothPct=20+v,nonePct=10+v,total=100*(1+n),bPct=100-aPct+bothPct-nonePct,bCount=total*bPct/100;put('비율을 이용한 두 집합',`전체 인원은 알 수 없다. A를 선택한 사람은 ${aPct}%, A와 B를 모두 선택한 사람은 ${bothPct}%, 둘 다 선택하지 않은 사람은 ${nonePct}%이다. B를 선택한 사람이 ${bCount}명일 때 전체 인원은 몇 명인가?`,`${total}명`,'A만 선택한 비율과 아무것도 선택하지 않은 비율을 전체에서 빼면 B의 비율을 얻습니다.',[mk(`B의 비율=100−${aPct}+${bothPct}−${nonePct}=${bPct}%`,'#d45b79'),mk(`${bCount}명이 전체의 ${bPct}%이므로 전체=${total}명`,'#4e84b5')],[`A ${aPct}%`,`공통 ${bothPct}%`,`둘 다 아님 ${nonePct}%`]);}
      else if(kind==='union-sets'){const a=17+n,b=20+n,both=5+v,total=a+b-both;put('모두 포함된 두 집합',`강아지를 키우는 사람 ${a}명, 고양이를 키우는 사람 ${b}명이며 두 동물을 모두 키우는 사람은 ${both}명이다. 모두 둘 중 하나 이상을 키운다면 전체 사람은 몇 명인가?`,`${total}명`,'두 집합의 사람 수를 더한 다음, 겹쳐서 두 번 센 사람 수를 한 번 뺍니다.',[mk(`${a}+${b}=${a+b}`,'#d45b79'),mk(`${a+b}−${both}=${total}명`,'#4e84b5')],[`A ${a}`,`B ${b}`,`겹침 ${both}`]);}
      else if(kind==='three-sets'){const all=100+n*3,a=45+n,b=40+n,c=35+n,ab=15,ac=12,bc=10,abc=5,union=a+b+c-ab-ac-bc+abc;put('세 집합의 포함과 배제',`전체 ${all}명 중 A를 좋아하는 사람 ${a}명, B ${b}명, C ${c}명이다. 두 집합씩 모두 좋아하는 사람은 각각 ${ab}, ${ac}, ${bc}명이고 세 가지 모두 좋아하는 사람은 ${abc}명이다. 적어도 하나를 좋아하는 사람은 몇 명인가?`,`${union}명`,'세 집합의 합을 더하고, 두 집합 교집합을 빼고, 세 집합 교집합을 다시 더합니다.',[mk(`A+B+C=${a+b+c}`,'#d45b79'),mk(`−${ab}−${ac}−${bc}+${abc}=${union}명`,'#4e84b5')],[`A ${a}`,`B ${b}`,`C ${c}`]);}
      else if(kind==='range-sets'){const total=90+2*n,amin=30+n,amax=34+n,bmin=36+n,bmax=40+n;let min=Infinity,max=-Infinity;for(let a=amin;a<=amax;a++)for(let b=bmin;b<=bmax;b++){const xMin=Math.max(0,a+b-total),xMax=Math.min(a,b);min=Math.min(min,b-xMax);max=Math.max(max,b-xMin);}put('범위가 있는 두 집합',`전체 ${total}명 중 A를 선택한 사람은 ${amin}~${amax}명, B를 선택한 사람은 ${bmin}~${bmax}명이다. B만 선택한 사람 수의 최솟값과 최댓값을 구하시오.`,`${min}명, ${max}명`,'B만 선택한 수는 B의 인원에서 두 집합 모두에 속하는 인원을 뺀 값입니다. 가능한 교집합의 범위를 살펴봅니다.',[mk(`교집합 최솟값은 A+B−전체와 0 중 큰 값입니다.`,'#d45b79'),mk(`각 범위에서 가능한 끝값을 비교하면 ${min}명부터 ${max}명입니다.`,'#4e84b5')],[`${amin}~${amax}`,`${bmin}~${bmax}`,`${total}명`]);}
      else{const total=50+3*n,a=20+n,b=18+n,both=7+v,none=total-(a+b-both),only=a+b-2*both;put('두 집합의 포함과 배제',`전체 ${total}명 중 A를 선택한 사람은 ${a}명, B는 ${b}명, 둘 다 선택한 사람은 ${both}명이다. A와 B 중 한 가지만 선택한 사람은 몇 명인가?`,`${only}명`,'한 가지만 선택한 수는 두 집합의 합에서 공통 부분을 두 번 빼면 됩니다.',[mk(`A∪B=${a}+${b}−${both}=${a+b-both}`,'#d45b79'),mk(`한 가지만=${a+b-both}−${both}=${only}명`,'#4e84b5')],[`A ${a}`,`B ${b}`,`공통 ${both}`]);}
    }
    const marks=steps.map(s=>s.marks).join('');
    return {id:`${original.id||`u${unit}-p${original.page||0}-${ord}`}-similar-${i+1}`,unit,page:Number(original.page)||null,number:ord,title:`${title} · ${['기초','응용','도전'][level]} ${v+1}`,prompt,svg:svg(kind,labels),answer,hint,steps:steps.map(x=>({text:x.text,marks:x.marks}))};
  }
  function binom(n,k){let out=1;for(let j=1;j<=k;j++)out=out*(n-j+1)/j;return Math.round(out)}
  function fact(n){let f=1;for(let i=2;i<=n;i++)f*=i;return f}
  root.geoPractice=function(original,index){
    original=original||{};if(root.GEOBANK&&root.GEOBANK.has(original.id))return root.GEOBANK.similar(original,index); // 문제은행 생성기
    const unit=Number(original.unit)||Number(String(original.id||'').match(/u(\d+)/)?.[1])||0;
    if(root.BOOK_ID==='problem'&&unit>=1&&unit<=8)return build(original,index,unit,sourceType(original,unit));
    if(root.BOOK_ID!=='problem'&&unit>=9&&unit<=12)return build(original,index,unit,sourceType(original,unit));
    return previous?previous(original,index):null;
  };
})(typeof window!=='undefined'?window:globalThis);
