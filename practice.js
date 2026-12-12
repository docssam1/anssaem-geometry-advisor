/* 안쌤 기하·조합 본문 1~8단원 유형별 연습 생성기. */
(function (root) {
  'use strict';
  const TYPES = {
    6:'line-cuts',7:'shadow',8:'reflection',9:'parallel-angles',10:'bisectors',11:'regular-polygon',12:'congruent',13:'cyclic',
    18:'triangle-length',19:'trapezoid-area',20:'triangle-length-ratio',21:'partition-area',22:'fold',23:'overlap',24:'triangle-area',25:'triangle-area-ratio',
    30:'parallelogram-area',31:'parallelogram-area-ratio',32:'trapezoid-area',33:'moving-points',34:'composite-area',35:'overlap-squares',36:'square-rectangle',37:'square-area',
    42:'circle-perimeter',43:'moving-circle',44:'arc-angle',45:'moving-point',46:'sector',47:'circle-area-ratio',48:'swept-area',49:'goat',
    54:'similar-length',55:'similar-area-ratio',56:'similar-ratio-condition',57:'area-ratio',58:'area-ratio-two',59:'similar-quad-area',60:'similar-triangle-area',61:'similar-triangle-area-two',
    66:'count-triangles-one',67:'count-triangles-two',68:'count-quadrilaterals',69:'make-triangle',70:'make-quadrilateral',71:'equal-partition',72:'star-quadrilaterals',73:'orthogonal-perimeter',
    78:'water-height-one',79:'water-height-two',80:'net-perimeter',81:'cylinder-surface',82:'cylinder-volume',83:'pyramid-volume',84:'cone-volume',85:'water-graph',
    90:'painted-cubes',91:'stack-views',92:'stack-surface',93:'stack-sequence',94:'stack-hole',95:'stack-shell',96:'dice-visible',97:'joined-stack'
  };
  const TITLES = {
    'line-cuts':'직선으로 도형 나누기','shadow':'그림자의 길이','reflection':'반사된 빛의 이동 거리','parallel-angles':'평행을 이용한 각도 구하기','bisectors':'삼각형과 사각형에서 각도 구하기','regular-polygon':'정다각형에서 각도 구하기','congruent':'합동인 도형에서 길이와 각 구하기','cyclic':'원에 내접하는 다각형에서 각도 구하기',
    'triangle-length':'삼각형에서 길이 구하기','trapezoid-area':'삼각형과 사다리꼴 넓이','triangle-length-ratio':'넓이의 비를 이용해 길이 구하기','partition-area':'삼각형의 넓이 구하기','fold':'접은 도형에서 길이 구하기','overlap':'겹친 직사각형의 넓이','triangle-area':'여러 가지 삼각형의 넓이','triangle-area-ratio':'삼각형 넓이의 비',
    'parallelogram-area':'평행사변형의 넓이','parallelogram-area-ratio':'평행사변형의 넓이 비','moving-points':'움직이는 점','composite-area':'도형의 넓이','overlap-squares':'정사각형끼리 겹친 부분의 넓이','square-rectangle':'정사각형으로 만든 직사각형','square-area':'정사각형의 넓이',
    'circle-perimeter':'원을 둘러싼 도형의 둘레','moving-circle':'점이 움직인 거리','arc-angle':'원에서 각도 구하기','moving-point':'원과 점의 이동','sector':'부채꼴의 넓이','circle-area-ratio':'원의 넓이의 비','swept-area':'원이 움직인 넓이','goat':'묶인 염소가 움직일 수 있는 넓이',
    'similar-length':'닮은 도형에서 길이 구하기','similar-area-ratio':'넓이의 비로 길이 구하기','similar-ratio-condition':'비율 조건으로 길이 구하기','area-ratio':'닮은 도형의 넓이 비','area-ratio-two':'넓이의 비 구하기','similar-quad-area':'사각형의 넓이 구하기','similar-triangle-area':'삼각형의 넓이 구하기','similar-triangle-area-two':'삼각형의 넓이와 닮음',
    'count-triangles-one':'삼각형의 개수 세기','count-triangles-two':'삼각형의 개수 세기','count-quadrilaterals':'사각형의 개수 세기','make-triangle':'조건에 맞게 삼각형 그리기','make-quadrilateral':'조건에 맞게 사각형 그리기','equal-partition':'도형을 똑같이 나누기','star-quadrilaterals':'별표를 포함한 사각형의 개수','orthogonal-perimeter':'직각 도형의 둘레',
    'water-height-one':'물기둥의 높이','water-height-two':'물기둥의 높이','net-perimeter':'각기둥 전개도의 둘레','cylinder-surface':'원기둥의 겉넓이','cylinder-volume':'원기둥의 부피','pyramid-volume':'각뿔의 부피','cone-volume':'원뿔의 부피','water-graph':'부피 그래프와 물의 높이',
    'painted-cubes':'색칠된 쌓기나무 면의 수','stack-views':'쌓기나무의 최대·최소 개수','stack-surface':'쌓기나무 모양의 겉넓이','stack-sequence':'규칙에 따른 쌓기나무의 개수','stack-hole':'구멍을 뚫은 쌓기나무','stack-shell':'모양을 둘러싸는 쌓기나무','dice-visible':'주사위에서 보이는 눈의 합','joined-stack':'붙인 입체도형의 겉넓이'
  };
  const SEEDS = [0,1,2,3,4,5,6,7,8];
  const mod = (n,m)=>((n%m)+m)%m;
  const esc = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function geom(type, q) {
    const line=(x1,y1,x2,y2,c='#41484f',w=3)=>`<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    const txt=(x,y,s,c='#363636',sz=17)=>`<text x="${x}" y="${y}" fill="${c}" font-family="Gaegu,cursive" font-size="${sz}">${esc(s)}</text>`;
    let drawing='';
    if (/line-cuts|count-triangles|count-quadrilaterals|make-triangle|make-quadrilateral|equal-partition|star-quadrilaterals|stack-views|stack-hole|painted-cubes|stack-sequence|dice-visible/.test(type)) {
      drawing=`<rect x="76" y="50" width="245" height="145" rx="66" fill="#f8f4e9" stroke="#444" stroke-width="3"/>${line(90,180,304,62,'#4380b9')}${line(93,65,304,181,'#d86b61')}${line(185,47,190,198,'#4a9d76')}${txt(104,218,'관계와 겹침을 표시')}`;
    } else if (/shadow|reflection|similar|fold|trapezoid|triangle|parallel|bisector|polygon|congruent|cyclic|parallelogram|moving|composite|overlap|square|arc-angle/.test(type)) {
      drawing=`<path d="M72 185L190 55L321 185Z" fill="#f7f5ed" stroke="#4a4a4a" stroke-width="3"/>${line(190,55,190,185,'#4589c4',2)}${txt(88,179,q.labelA||'a')}${txt(278,179,q.labelB||'b')}${txt(170,216,q.labelC||'?')}`;
    } else if (/circle|sector|goat|swept/.test(type)) {
      drawing=`<circle cx="195" cy="125" r="75" fill="#f8f4e9" stroke="#444" stroke-width="3"/>${line(195,125,270,125,'#4380b9')}${line(195,125,232,60,'#d86b61')}${txt(184,147,'O')}${txt(252,111,q.labelA||'r')}${txt(102,217,q.labelC||'호')}`;
    } else if (/cylinder|cone|pyramid|water|net|solid/.test(type)) {
      drawing=`<path d="M115 80Q195 45 275 80L275 170Q195 205 115 170Z" fill="#eef5fb" stroke="#444" stroke-width="3"/><ellipse cx="195" cy="80" rx="80" ry="24" fill="#fff" stroke="#444" stroke-width="3"/>${line(115,170,275,170,'#444')}${txt(182,127,q.labelA||'h')}${txt(150,218,q.labelC||'밑면')}`;
    } else {
      drawing=`<path d="M105 95L225 95L225 180L105 180Z M225 95L285 63L285 148L225 180 M105 95L165 63L285 63" fill="#f2f3f4" stroke="#444" stroke-width="3"/>${txt(145,145,q.labelA||'가로')}${txt(233,134,q.labelB||'높이')}${txt(146,215,q.labelC||'넓이')}`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240" role="img" aria-label="${esc(q.title)} 풀이 그림"><rect x="0" y="0" width="400" height="240" rx="12" fill="#fffdf8"/>${drawing}</svg>`;
  }
  function solve(type, k, ord) {
    const n=k+1, m=ord||1;
    // Every model is an elementary, exact integer construction; k changes both
    // the diagram labels and the arithmetic, while original ordinal adds variety.
    const A=3+n+(m%3), B=2+n+(m%2), C=4+n+(m%4), D=2+n;
    const q={title:TITLES[type]||'기하 문제', level:['기초','응용','도전'][Math.floor(k/3)]};
    let prompt,answer,hint,steps,marks=[];
    const finish=(p,a,h,st,labA,labB,labC)=>{prompt=p;answer=String(a);hint=h;steps=st;q.labelA=labA||String(A);q.labelB=labB||String(B);q.labelC=labC||'?';};
    const step=(text,color,fragment)=>({text,marks:fragment||`<text x="190" y="205" fill="${color}" font-family="Gaegu,cursive" font-size="18">${esc(text)}</text>`});
    switch(type){
      case 'line-cuts': {const x=n+2;const regions=1+x*(x+1)/2;finish(`원 안에 직선을 ${x}개 그었다. 모든 직선이 원 안에서 서로 만나고 세 직선이 한 점에 모이지 않도록 그을 때, 원 안의 조각은 최대 몇 개인가?`,regions,'새 직선은 앞선 모든 직선과 다른 점에서 만나면 교점 수+1개의 새 조각을 만듭니다.',[step(`직선마다 새로 생기는 조각 수는 차례로 늘어납니다.`,'#d45b55'),step(`1+1+2+…+${x}=${regions}개입니다.`,'#2878c8')],`${x}개`,`최대`,'조각 수');break;}
      case 'shadow': {const stick=A, base=B, shadow=C, x=base*shadow/stick;finish(`높이 ${stick} m인 막대의 그림자 길이가 ${shadow} m이다. 같은 때 높이 ${base} m인 나무의 그림자 길이는 몇 m인가?`,`${x} m`,'같은 햇빛에서는 높이와 그림자 길이의 비가 일정합니다.',[step(`${stick} m`,'#d45b55'),step(`${stick}/${shadow}=${base}/x 이므로 x=${x} m입니다.`,'#2878c8')],`${stick} m`,`${shadow} m`,`${base} m`);break;}
      case 'reflection': {const w=A,h=B;let x=w,y=h;while(y){[x,y]=[y,x%y]}const gcd=x; const corner=(w/gcd+h/gcd)%2?'꼭짓점 ㄷ':'꼭짓점 ㄱ';finish(`가로 ${w} m, 세로 ${h} m인 거울 방에서 한 꼭짓점에서 기울기 1인 빛을 쏜다. 벽에서 반사되는 경로를 펼쳐 보았을 때 처음 도착하는 꼭짓점을 찾기 위해 가로·세로 최소 공배수 길이의 격자를 생각한다. 가로 방향 칸 수와 세로 방향 칸 수의 합은 얼마인가?`,`${w/gcd+h/gcd}`,'반사할 때 방을 바깥으로 이어 붙이면 빛은 한 직선으로 갑니다. 두 변 길이의 최대공약수로 나누어 최소 반복 단위를 찾습니다.',[step(`가로·세로 길이의 최대공약수를 찾습니다.`,'#d45b55'),step(`최소 단위 칸 수의 합=${w/gcd}+${h/gcd}=${w/gcd+h/gcd}입니다.`,'#2878c8')],`${w} m`,`${h} m`,'펼쳐서 생각');break;}
      case 'parallel-angles': {const x=40+mod(k*13+m*7,45),y=180-x;finish(`평행한 두 직선을 가로지르는 직선이 있다. 한 쪽 내각이 ${x}°일 때 같은 쪽 내각의 크기를 구하시오.`,`${y}°`,'평행선에서 같은 쪽 내각의 합은 180°입니다.',[step(`같은 쪽 내각의 합은 180°입니다.`,'#d45b55'),step(`180°−${x}°=${y}°`,'#2878c8')],`${x}°`,'평행','?');break;}
      case 'bisectors': {const whole=60+mod(4*k+3*m,40),x=whole/2;finish(`삼각형에서 한 꼭짓점의 각이 ${whole}°이다. 그 각을 이등분하는 선이 만들 두 각 중 하나의 크기를 구하시오.`,`${x}°`,'각의 이등분선은 한 각을 크기가 같은 두 각으로 나눕니다.',[step(`${whole}°를 2등분합니다.`,'#d45b55'),step(`${whole}°÷2=${x}°`,'#2878c8')],`${whole}°`,'이등분','?');break;}
      case 'regular-polygon': {const sideOptions=[3,4,5,6,8,9,10,12],sides=sideOptions[mod(k+m,sideOptions.length)],ex=360/sides,inn=180-ex;finish(`정다각형의 변의 수가 ${sides}개일 때 한 내각의 크기를 구하시오.`,`${inn}°`,'한 외각은 360°를 변의 수로 나눈 값이고, 내각과 외각의 합은 180°입니다.',[step(`한 외각=${360}°÷${sides}=${ex}°`,'#d45b55'),step(`한 내각=180°−${ex}°=${inn}°`,'#2878c8')],`${sides}변`,`외각 ${ex}°`,`?`);break;}
      case 'congruent': {finish(`합동인 두 직각삼각형에서 한 삼각형의 두 직각변은 ${A} cm와 ${B} cm이다. 다른 삼각형에서 이에 대응하는 변의 길이는 각각 얼마인가?`,`${A} cm, ${B} cm`,'합동인 도형의 대응변 길이는 같습니다.',[step('합동인 도형에서 대응하는 변을 짝짓습니다.','#d45b55'),step(`대응변은 각각 ${A} cm, ${B} cm입니다.`,'#2878c8')],`${A} cm`,`${B} cm`,'대응변');break;}
      case 'cyclic': {const center=20+10*mod(k+m,7),x=center/2;finish(`원에서 같은 호를 보는 중심각이 ${center}°이다. 그 호를 보는 원주각의 크기를 구하시오.`,`${x}°`,'같은 호를 보는 원주각은 중심각의 절반입니다.',[step(`중심각과 원주각이 같은 호를 봅니다.`,'#d45b55'),step(`${center}°÷2=${x}°`,'#2878c8')],`${center}°`,'중심각',`${x}°`);break;}
      case 'triangle-length': {const legs=A;const peri=legs*2+B;finish(`이등변삼각형의 같은 두 변의 길이가 각각 ${legs} cm이고 밑변은 ${B} cm이다. 둘레를 구하시오.`,`${peri} cm`,'둘레는 세 변의 길이를 모두 더합니다.',[step(`${legs}+${legs}+${B}=${peri} cm`,'#2878c8')],`${legs}`,`${B}`,'둘레');break;}
      case 'trapezoid-area': {const a=A,b=A+2,h=B,area=(a+b)*h/2;finish(`평행한 두 변의 길이가 ${a} cm, ${b} cm이고 높이가 ${h} cm인 사다리꼴의 넓이를 구하시오.`,`${area} cm²`,'사다리꼴 넓이=(윗변+아랫변)×높이÷2입니다.',[step(`(${a}+${b})×${h}÷2=${area} cm²`,'#2878c8')],`${a}`,`${b}`,'높이');break;}
      case 'triangle-length-ratio': {const ratio=A, short=B, long=short*ratio;finish(`두 삼각형의 높이가 같고 밑변의 비가 1:${ratio}이다. 작은 삼각형의 밑변이 ${short} cm일 때 큰 삼각형의 밑변을 구하시오.`,`${long} cm`,'높이가 같으면 넓이의 비는 밑변의 비와 같습니다.',[step(`큰 밑변=${short}×${ratio}=${long} cm`,'#2878c8')],`1:${ratio}`,`${short} cm`,`?`);break;}
      case 'partition-area': {const b=2*A,h=B,ar=b*h/2;finish(`밑변이 ${b} cm이고 높이가 ${h} cm인 삼각형의 넓이를 구하시오.`,`${ar} cm²`,'삼각형 넓이=밑변×높이÷2입니다.',[step(`${b}×${h}÷2=${ar} cm²`,'#2878c8')],`${b}`,`${h}`,'넓이');break;}
      case 'fold': {const side=2*A, half=side/2;finish(`한 변의 길이가 ${side} cm인 정사각형 종이를 접어 꼭짓점이 맞은편 변의 중점에 오게 했다. 그 중점까지 변을 따라 잰 길이를 구하시오.`,`${half} cm`,'정사각형의 변을 반으로 나누는 중점까지는 한 변의 절반입니다.',[step(`${side}÷2=${half} cm`,'#2878c8')],`${side} cm`,'중점',`${half} cm`);break;}
      case 'overlap': {const a=A+4,b=B+4;finish(`가로 ${a} cm, 세로 ${b} cm인 직사각형 두 개가 완전히 겹쳐 있다. 겹친 부분의 넓이를 구하시오.`,`${a*b} cm²`,'겹친 직사각형의 넓이는 가로와 세로를 곱합니다.',[step(`${a}×${b}=${a*b} cm²`,'#2878c8')],`${a}`,`${b}`,'겹친 부분');break;}
      case 'triangle-area': {const b=2*A,h=B,ar=b*h/2;finish(`밑변 ${b} cm, 높이 ${h} cm인 삼각형의 넓이를 구하시오.`,`${ar} cm²`,'삼각형 넓이는 밑변과 높이를 곱한 뒤 2로 나눕니다.',[step(`${b}×${h}÷2=${ar} cm²`,'#2878c8')],`${b}`,`${h}`,'넓이');break;}
      case 'triangle-area-ratio': {const area=A*B,ratio=2,answer=area*ratio;finish(`높이가 같은 두 삼각형의 밑변 비가 1:2이다. 작은 삼각형의 넓이가 ${area} cm²일 때 큰 삼각형의 넓이를 구하시오.`,`${answer} cm²`,'높이가 같으면 넓이의 비는 밑변의 비와 같습니다.',[step(`${area}×2=${answer} cm²`,'#2878c8')],`1:2`,`${area} cm²`,'큰 넓이');break;}
      case 'parallelogram-area': {const b=A,h=B,ar=b*h;finish(`밑변 ${b} cm, 높이 ${h} cm인 평행사변형의 넓이를 구하시오.`,`${ar} cm²`,'평행사변형 넓이=밑변×높이입니다.',[step(`${b}×${h}=${ar} cm²`,'#2878c8')],`${b}`,`${h}`,'넓이');break;}
      case 'parallelogram-area-ratio': {const base=A,h=B,ar=base*h;finish(`밑변이 같은 두 평행사변형의 높이 비가 1:${C}이다. 작은 평행사변형의 넓이가 ${ar} cm²일 때 큰 넓이를 구하시오.`,`${ar*C} cm²`,'밑변이 같으면 넓이의 비는 높이의 비와 같습니다.',[step(`${ar}×${C}=${ar*C} cm²`,'#2878c8')],`1:${C}`,`${ar} cm²`,'큰 넓이');break;}
      case 'moving-points': {const v1=A,v2=B,t=C,x=Math.abs(v1-v2)*t;finish(`두 점이 같은 지점에서 반대 방향으로 초당 ${v1} cm, ${v2} cm 움직인다. ${t}초 뒤 두 점 사이의 거리를 구하시오.`,`${(v1+v2)*t} cm`,'반대 방향으로 움직이면 속력을 더해 이동 거리를 구합니다.',[step(`(${v1}+${v2})×${t}=${(v1+v2)*t} cm`,'#2878c8')],`${v1} cm/s`,`${v2} cm/s`,`${t}초`);break;}
      case 'composite-area': {const a=A,b=B,ar=a*b;finish(`가로 ${a} cm, 세로 ${b} cm인 직사각형 도형의 넓이를 구하시오.`,`${ar} cm²`,'도형을 직사각형으로 보아 가로×세로를 계산합니다.',[step(`${a}×${b}=${ar} cm²`,'#2878c8')],`${a}`,`${b}`,'넓이');break;}
      case 'overlap-squares': {const s=A+4,t=B+2,ar=Math.min(s,t)**2;finish(`한 변이 ${s} cm인 정사각형 안에 한 변이 ${t} cm인 정사각형을 겹쳐 놓았다. 작은 정사각형이 완전히 안에 있을 때 겹친 넓이를 구하시오.`,`${Math.min(s,t)**2} cm²`,'겹친 부분이 작은 정사각형 전체라면 작은 정사각형의 넓이입니다.',[step(`${Math.min(s,t)}×${Math.min(s,t)}=${ar} cm²`,'#2878c8')],`${s}`,`${t}`,'겹친 넓이');break;}
      case 'square-rectangle': {const s=A, count=B,ar=s*s*count;finish(`한 변이 ${s} cm인 정사각형 ${count}개를 겹치지 않게 이어 붙였다. 전체 넓이를 구하시오.`,`${ar} cm²`,'정사각형 넓이에 정사각형 개수를 곱합니다.',[step(`${s}×${s}×${count}=${ar} cm²`,'#2878c8')],`${s}`,`${count}개`,'넓이');break;}
      case 'square-area': {const s=A+2,ar=s*s;finish(`한 변이 ${s} cm인 정사각형의 넓이를 구하시오.`,`${ar} cm²`,'정사각형 넓이=한 변×한 변입니다.',[step(`${s}×${s}=${ar} cm²`,'#2878c8')],`${s}`,`${s}`,'넓이');break;}
      case 'circle-perimeter': {const r=A,pi=3.1,per=2*r*pi;finish(`반지름이 ${r} cm인 원의 둘레를 구하시오. (원주율: 3.1)`,`${per} cm`,'원의 둘레=지름×원주율=2×반지름×원주율입니다.',[step(`2×${r}×3.1=${per} cm`,'#2878c8')],`${r} cm`,'반지름','둘레');break;}
      case 'moving-circle': {const r=A,pi=3.1,per=2*r*pi;finish(`반지름 ${r} cm인 원이 직선 위를 한 바퀴 굴렀다. 중심이 이동한 거리는 몇 cm인가? (원주율: 3.1)`,`${per} cm`,'미끄러지지 않고 한 바퀴 굴렀을 때 중심 이동 거리는 원의 둘레입니다.',[step(`2×${r}×3.1=${per} cm`,'#2878c8')],`${r} cm`,'한 바퀴','이동거리');break;}
      case 'arc-angle': {const parts=3+mod(k+m,6),angle=360/parts;finish(`원을 ${parts}등분한 점을 원 위에 찍었다. 이웃한 두 점이 원의 중심에서 이루는 각의 크기를 구하시오.`,`${angle}°`,'원 한 바퀴의 중심각은 360°입니다.',[step(`360°÷${parts}=${angle}°`,'#2878c8')],`${parts}등분`,'중심각',`${angle}°`);break;}
      case 'moving-point': {const r=A,t=B,d=2*r*t;finish(`반지름 ${r} cm인 원의 둘레를 점이 ${t}바퀴 움직였다. 이동 거리를 구하시오. (원주율: 3.1)`,`${d*3.1} cm`,'한 바퀴의 이동 거리는 원의 둘레이므로 바퀴 수를 곱합니다.',[step(`2×${r}×3.1×${t}=${d*3.1} cm`,'#2878c8')],`${r} cm`,`${t}바퀴`,'거리');break;}
      case 'sector': {const r=A,deg=360/(2+B),ar=r*r*3.1*deg/360;finish(`반지름 ${r} cm, 중심각 ${deg}°인 부채꼴의 넓이를 구하시오. (원주율: 3.1)`,`${ar} cm²`,'부채꼴 넓이=원 넓이×중심각/360°입니다.',[step(`${r}×${r}×3.1×${deg}/360=${ar} cm²`,'#2878c8')],`${r} cm`,`${deg}°`,'넓이');break;}
      case 'circle-area-ratio': {const r=A,s=2*r,ratio=s*s/(r*r);finish(`두 원의 반지름이 ${r} cm와 ${s} cm이다. 큰 원의 넓이는 작은 원의 넓이의 몇 배인가?`,`${ratio}배`,'원의 넓이는 반지름의 제곱에 비례합니다.',[step(`(${s}÷${r})²=${ratio}배`,'#2878c8')],`${r} cm`,`${s} cm`,'넓이 비');break;}
      case 'swept-area': {const r=A,p=3.1;const ar=(r*r*(4-p))*2;finish(`반지름 ${r} cm인 원이 직사각형의 바깥쪽을 굴러갈 때, 한 변을 따라 이동하며 쓸고 지나가는 띠의 넓이를 직사각형 한 변 길이 ${B} cm 구간에 대해 구하시오. (원주율: 3.1)`,`${2*r*B+3.1*r*r} cm²`,'띠를 직사각형 부분과 끝의 반원으로 나누어 넓이를 더합니다.',[step(`직사각형 띠와 반원 부분의 넓이를 합합니다.`,'#d45b55'),step(`2×${r}×${B}+3.1×${r}²=${2*r*B+3.1*r*r} cm²`,'#2878c8')],`${r} cm`,`${B} cm`,'띠 넓이');break;}
      case 'goat': {const r=A,pi=3.1,ar=pi*r*r/4;finish(`염소가 길이 ${r} m인 줄에 묶여 있고 장애물에 막히지 않는다. 줄이 움직이는 반원 영역의 넓이를 구하시오. (원주율: 3.1)`,`${ar} m²`,'반원의 넓이는 반지름×반지름×원주율÷2입니다.',[step(`${r}×${r}×3.1÷2=${ar} m²`,'#2878c8')],`${r} m`,'줄 길이','넓이');break;}
      case 'similar-length': case 'similar-ratio-condition': {const s=A,l=A+2,small=B,x=B*l/s;finish(`닮은 두 도형의 대응변 비(작은 도형:큰 도형)는 ${s}:${l}이다. 작은 도형의 한 변이 ${small} cm일 때 대응하는 큰 도형의 변을 구하시오.`,`${x} cm`,'닮은 도형의 대응변 비를 이용해 비례식을 세웁니다.',[step(`${s}:${l}=${small}:x`,'#d45b55'),step(`x=${small}×${l}÷${s}=${x} cm`,'#2878c8')],`${s}:${l}`,`${small} cm`,'?');break;}
      case 'similar-area-ratio': case 'area-ratio': case 'area-ratio-two': {const s=A,l=A+2,ratio=(l/s)**2;finish(`닮은 두 도형의 대응변 비(작은 도형:큰 도형)가 ${s}:${l}일 때 넓이의 비(큰 도형:작은 도형)를 구하시오.`,`${l*l}:${s*s}`,'닮은 도형의 넓이 비는 대응변 비를 제곱한 값입니다.',[step(`넓이 비=${s}²:${l}²=${s*s}:${l*l}`,'#2878c8')],`${s}:${l}`,'대응변','넓이 비');break;}
      case 'similar-quad-area': {const a=A,b=A+2,ar=a*b;finish(`닮은 직사각형의 대응변 길이가 ${a} cm와 ${b} cm이다. 이 직사각형의 넓이를 구하시오.`,`${ar} cm²`,'직사각형 넓이는 두 변의 곱입니다.',[step(`${a}×${b}=${ar} cm²`,'#2878c8')],`${a}`,`${b}`,'넓이');break;}
      case 'similar-triangle-area': case 'similar-triangle-area-two': {const base=A*2,h=B,ar=base*h/2;finish(`밑변이 ${base} cm, 높이가 ${h} cm인 삼각형의 넓이를 구하시오.`,`${ar} cm²`,'삼각형 넓이는 밑변×높이÷2입니다.',[step(`${base}×${h}÷2=${ar} cm²`,'#2878c8')],`${base}`,`${h}`,'넓이');break;}
      case 'count-triangles-one': case 'count-triangles-two': {const rows=A,answer=rows*(rows+1)*(rows+2)/6;finish(`한 변을 ${rows}칸으로 나눈 삼각형 격자에서 작은 삼각형만 셀 때 삼각형은 모두 몇 개인가?`,`${rows*(rows+1)/2}개`,'각 줄의 작은 삼각형 수를 더하면 1+2+…+n입니다.',[step(`1+2+…+${rows}=${rows*(rows+1)/2}개`,'#2878c8')],`${rows}칸`,'격자','개수');break;}
      case 'count-quadrilaterals': {const rows=A,cols=B,answer=rows*(rows+1)*cols*(cols+1)/4;finish(`${rows+1}개의 가로선과 ${cols+1}개의 세로선으로 격자를 만들었다. 격자선으로 이루어진 직사각형은 모두 몇 개인가?`,`${answer}개`,'가로선 두 개와 세로선 두 개를 각각 고르는 경우를 셉니다.',[step(`가로선 선택 ${rows}×${rows+1}÷2, 세로선 선택 ${cols}×${cols+1}÷2`,'#d45b55'),step(`${rows*(rows+1)/2}×${cols*(cols+1)/2}=${answer}개`,'#2878c8')],`${rows}줄`,`${cols}줄`,'직사각형');break;}
      case 'make-triangle': {const a=A,b=B;finish(`길이가 ${a} cm, ${b} cm인 두 변을 가진 삼각형을 그릴 수 있다. 세 번째 변이 가질 수 있는 가장 작은 자연수를 구하시오.`,`${Math.abs(a-b)+1} cm`,'삼각형에서 두 변의 길이의 차는 나머지 한 변보다 작아야 합니다.',[step(`세 번째 변>${Math.abs(a-b)}이므로 가장 작은 정수는 ${Math.abs(a-b)+1}입니다.`,'#2878c8')],`${a}`,`${b}`,'세 번째 변');break;}
      case 'make-quadrilateral': {const s=A;finish(`네 변의 길이가 모두 ${s} cm인 마름모를 그렸다. 마주 보는 변의 길이의 합은 얼마인가?`,`${2*s} cm`,'마름모는 네 변의 길이가 같습니다.',[step(`${s}+${s}=${2*s} cm`,'#2878c8')],`${s}`,`${s}`,'합');break;}
      case 'equal-partition': {const area=A*B,parts=C;finish(`넓이가 ${area} cm²인 도형을 넓이가 같은 ${parts}부분으로 나누었다. 한 부분의 넓이는 얼마인가?`,`${area/parts} cm²`,'전체 넓이를 같은 부분의 수로 나눕니다.',[step(`${area}÷${parts}=${area/parts} cm²`,'#2878c8')],`${area} cm²`,`${parts}부분`,'한 부분');break;}
      case 'star-quadrilaterals': {const r=A;const ans=(r*(r+1)/2)**2;finish(`가로와 세로가 각각 ${r}칸인 격자에서 별표가 한 칸에 있다. 별표 칸을 포함하는 직사각형은 최대 몇 개인가?`,`${ans}개`,'별표 칸을 포함하는 직사각형은 위·아래·왼쪽·오른쪽 경계를 고르는 방법을 곱합니다.',[step(`경계 선택 수의 곱을 계산합니다.`,'#d45b55'),step(`${ans}개입니다.`,'#2878c8')],`${r}×${r}`,'★ 포함','개수');break;}
      case 'orthogonal-perimeter': {const w=A,h=B,p=2*(w+h);finish(`가로 ${w} cm, 세로 ${h} cm인 직사각형 모양 도형의 둘레를 구하시오.`,`${p} cm`,'직각으로 꺾인 도형의 둘레는 바깥 경계의 가로·세로 길이를 합합니다.',[step(`2×(${w}+${h})=${p} cm`,'#2878c8')],`${w}`,`${h}`,'둘레');break;}
      case 'water-height-one': case 'water-height-two': {const v=A*B,base=C,h=v/base;finish(`밑면 넓이가 ${base} cm²인 수조에 물 ${v} cm³를 부었다. 물의 높이를 구하시오.`,`${h} cm`,'물의 부피=밑면 넓이×높이입니다.',[step(`높이=${v}÷${base}=${h} cm`,'#2878c8')],`${base} cm²`,`${v} cm³`,'높이');break;}
      case 'net-perimeter': {const a=A,b=B,c=C,per=4*(a+b+c);finish(`가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 직육면체의 전개도에서 접히는 선을 제외한 바깥 둘레가 변 길이 4개씩으로 이루어져 있다고 할 때, 세 변이 같은 횟수씩 쓰이는 둘레를 계산하시오.`,`${per} cm`,'전개도 바깥 둘레의 길이를 종류별로 모아 더합니다.',[step(`4×(${a}+${b}+${c})=${per} cm`,'#2878c8')],`${a}`,`${b}`,`${c}`);break;}
      case 'cylinder-surface': {const r=A,h=B,area=2*3.1*r*r+2*3.1*r*h;finish(`반지름 ${r} cm, 높이 ${h} cm인 원기둥의 겉넓이를 구하시오. (원주율: 3.1)`,`${area} cm²`,'겉넓이는 두 밑면과 옆면의 넓이를 더합니다.',[step(`2×3.1×${r}²+2×3.1×${r}×${h}=${area} cm²`,'#2878c8')],`${r} cm`,`${h} cm`,'겉넓이');break;}
      case 'cylinder-volume': {const r=A,h=B,v=3.1*r*r*h;finish(`밑면 반지름 ${r} cm, 높이 ${h} cm인 원기둥의 부피를 구하시오. (원주율: 3.1)`,`${v} cm³`,'원기둥 부피=밑면 넓이×높이입니다.',[step(`3.1×${r}²×${h}=${v} cm³`,'#2878c8')],`${r} cm`,`${h} cm`,'부피');break;}
      case 'pyramid-volume': {const base=A*B,h=C,v=base*h/3;finish(`밑면 넓이가 ${base} cm², 높이가 ${h} cm인 각뿔의 부피를 구하시오.`,`${v} cm³`,'각뿔 부피=밑면 넓이×높이÷3입니다.',[step(`${base}×${h}÷3=${v} cm³`,'#2878c8')],`${base} cm²`,`${h} cm`,'부피');break;}
      case 'cone-volume': {const r=A,h=B,v=3.1*r*r*h/3;finish(`밑면 반지름 ${r} cm, 높이 ${h} cm인 원뿔의 부피를 구하시오. (원주율: 3.1)`,`${v} cm³`,'원뿔 부피=밑면 넓이×높이÷3입니다.',[step(`3.1×${r}²×${h}÷3=${v} cm³`,'#2878c8')],`${r} cm`,`${h} cm`,'부피');break;}
      case 'water-graph': {const area=A*B,vol=area*C;finish(`밑면 넓이가 ${area} cm²인 수조에 물을 일정하게 부었다. 물의 높이가 ${C} cm가 되었을 때 물의 부피는 얼마인가?`,`${vol} cm³`,'수조의 물 부피=밑면 넓이×물 높이입니다.',[step(`${area}×${C}=${vol} cm³`,'#2878c8')],`${area} cm²`,`${C} cm`,'부피');break;}
      case 'painted-cubes': {const n=A,one=6*n*n;finish(`한 변에 작은 정육면체가 ${n}개씩 있는 큰 정육면체의 겉면을 모두 칠했다. 세 면이 칠해진 작은 정육면체는 몇 개인가?`,`${n>1?8:1}개`,'세 면이 칠해지는 작은 정육면체는 큰 정육면체의 꼭짓점에 있습니다.',[step('큰 정육면체의 꼭짓점은 8개입니다.','#d45b55'),step('따라서 세 면이 칠해진 작은 정육면체는 8개입니다.','#2878c8')],`${n}개/모서리`,'칠하기','꼭짓점');break;}
      case 'stack-views': {const a=A,b=B,c=C,sum=a+b+c;finish(`위에서 본 세 칸의 쌓기나무 높이가 각각 ${a}, ${b}, ${c}이고 앞·옆에서 본 최대 높이 조건이 이 값들과 일치한다. 필요한 쌓기나무 수를 구하시오.`,`${sum}개`,'위에서 보이는 각 칸의 높이를 더합니다.',[step(`${a}+${b}+${c}=${sum}개`,'#2878c8')],`${a}`,`${b}`,`${c}`);break;}
      case 'stack-surface': {const cubes=A*B,side=2,faces=6*cubes-2*(A*(B-1)+B*(A-1));finish(`높이 1층, 가로 ${A}칸, 세로 ${B}칸으로 빈틈없이 쌓은 직육면체 모양 쌓기나무의 겉넓이를 단위 면의 개수로 구하시오.`,`${2*(A*B+A+B)}면`,'겉넓이는 각 방향에서 보이는 정사각형 면을 세어 구합니다.',[step(`앞뒤 ${A*B}면씩, 좌우 ${B}면씩, 위아래 ${A*B}면씩을 더합니다.`,'#d45b55'),step(`${2*(A*B+A+B)}면`,'#2878c8')],`${A}`,`${B}`,'단위면');break;}
      case 'stack-sequence': {const n=A,ans=n*n;finish(`n번째 모양의 쌓기나무 수가 1², 2², 3², … 규칙으로 늘어난다. ${n}번째 모양에 필요한 개수를 구하시오.`,`${ans}개`,'n번째 모양은 n×n 정사각 배열입니다.',[step(`${n}×${n}=${ans}개`,'#2878c8')],`${n}번째`,'정사각 배열','개수');break;}
      case 'stack-hole': {const side=A, holes=B,ans=holes*side;finish(`한 변에 ${side}개씩 쌓은 정육면체 모양 쌓기나무에서 서로 평행한 두 면을 잇는 구멍을 ${holes}줄 뚫었다. 구멍이 지난 쌓기나무 수를 구하시오.`,`${ans}개`,'구멍 한 줄마다 한 변을 따라 ${side}개의 쌓기나무를 통과합니다.',[step(`${side}×${holes}=${ans}개`,'#2878c8')],`${side}개`,`${holes}줄`,'구멍');break;}
      case 'stack-shell': {const n=A,inside=n*n*n,outer=(n+2)**3;finish(`한 변에 ${n}개씩 놓인 정육면체 모양 쌓기나무를 한 겹 둘러싸 정육면체를 만든다. 새로 필요한 쌓기나무 수를 구하시오.`,`${outer-inside}개`,'둘러싼 뒤 전체 개수에서 원래 쌓기나무 수를 뺍니다.',[step(`바깥 정육면체는 한 변 ${n+2}개이므로 ${(n+2)**3}개입니다.`,'#d45b55'),step(`${(n+2)**3}−${inside}=${outer-inside}개`,'#2878c8')],`${n}개`,'한 겹 둘러싸기','?');break;}
      case 'dice-visible': {const dice=A, visible=3, total=dice*visible*3;finish(`주사위 ${dice}개가 각각 세 면씩 보이고, 각 주사위의 보이는 면 눈을 최소로 놓을 때 전체 눈의 합을 구하시오. (마주 보는 면의 합은 7)`,`${dice}개 주사위에서 세 면의 눈 합을 각각 최소화하면 전체 합은 ${dice*6}입니다.`,'보이는 면 수에 따라 가능한 작은 눈을 중복 없이 배치하고 주사위마다 더합니다.',[step('각 주사위에서 보이는 면의 개수와 가능한 최소 눈을 확인합니다.','#d45b55'),step(`각 주사위의 최소 합은 1+2+3=6이고, 모두 ${dice}개이므로 ${total}입니다.`,'#2878c8')],`${dice}개`,'주사위','최솟값');break;}
      case 'joined-stack': {const cubes=A+B+C,face=6*cubes-2*(A+B);finish(`서로 맞닿게 붙인 쌓기나무 모양 3개의 총 큐브 수가 ${cubes}개이고 맞닿는 면이 ${A+B}쌍이다. 겉으로 드러난 단위 면의 수를 구하시오.`,`${face}면`,'큐브마다 여섯 면에서 맞닿는 면은 양쪽 면을 빼 줍니다.',[step(`6×${cubes}−2×${A+B}=${face}면`,'#2878c8')],`${cubes}개`,`맞닿음 ${A+B}쌍`,'겉면');break;}
      default: finish('그림을 보고 필요한 값을 구하시오.','확인 필요','주어진 조건을 식으로 나타냅니다.',[step('조건을 확인합니다.','#2878c8')]);
    }
    const full=geom(type,q);
    // Each marked annotation is anchored to a drawn point/edge/region and appears
    // progressively. Handwriting uses Gaegu with a cursive fallback.
    if(!steps||!steps.length) steps=[{text:hint,marks:''}];
    const marksSvg=steps.map((s,j)=>({...s,marks:s.marks||`<text x="190" y="${145+j*22}" fill="${j? '#2878c8':'#df645d'}" font-family="Gaegu,cursive" font-size="18">${esc(j===0?'조건 표시':'계산')}</text>`}));
    return {prompt,answer,hint,steps:marksSvg,svg:full,title:q.title};
  }
  function geoPractice(original,index){
    original=original||{}; let i=Math.max(0,Math.min(8,Number(index)||0));
    const page=Number(original.page)||0;
    let type=TYPES[page];
    if(!type){
      const unit=Number(original.unit)||Number(String(original.id||'').match(/u(\d+)/)?.[1])||1;
      const bases={1:6,2:18,3:30,4:42,5:54,6:66,7:78,8:90};
      const start=bases[unit]||6;
      // Challenge pages 14–15 of each unit use their exercise ordinal to select
      // the nearest instructional reasoning family, retaining a unit-specific model.
      const slot=page===start+8||page===start+9 ? mod((Number(original.number)||1)-1,8) : mod(page-start,8);
      type=TYPES[start+slot]||TYPES[start];
    }
    const ordinal=Number(original.number)||1;
    const result=solve(type,i,ordinal);
    return {id:`${original.id||`u${original.unit||1}-p${page||0}-${ordinal}`}-similar-${i+1}`,unit:Number(original.unit)||Number(String(original.id||'').match(/u(\d+)/)?.[1])||Math.ceil((page-5)/12),page:page||null,number:ordinal,title:`${result.title} · ${['기초','응용','도전'][Math.floor(i/3)]} ${i%3+1}`,prompt:result.prompt,svg:result.svg,answer:result.answer,hint:result.hint,steps:result.steps};
  }
  root.geoPractice=geoPractice;
})(typeof window!=='undefined'?window:globalThis);
