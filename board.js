/* Teacher explanations indexed by printed page and item number. */
(() => {
'use strict';
let records=window.GEO_SOURCE||[],book=new Map(records.map(q=>[`${q.page}-${q.number}`,q]));
function refreshRecords(){const now=window.GEO_SOURCE||[];if(now!==records){records=now;book=new Map(records.map(q=>[`${q.page}-${q.number}`,q]));}}
const CHAPTERS={
1:{fallback:['새로 그은 선이 원래 선과 만나는 자리를 차례로 표시해요.','선이 하나 더 생길 때 새 영역이 몇 개 나뉘는지 살펴봐요.','각이 주어졌다면 평행선이나 삼각형의 각 관계로 바꾸어 봐요.']},
2:{fallback:['그림에서 밑변과 높이가 같은 삼각형을 찾아요.','삼각형의 넓이와 내각의 합 가운데 어떤 관계가 필요한지 골라요.','같은 높이를 가진 삼각형의 넓이는 밑변의 길이에 따라 비교해요.']},
3:{fallback:['평행한 변과 사각형의 종류를 먼저 확인해요.','보조선을 그어 넓이가 같은 삼각형이나 사다리꼴을 찾아요.','같은 높이에서 변의 길이와 넓이의 비를 비교해요.']},
4:{fallback:['원의 중심과 원 위의 점을 연결해 반지름을 살펴봐요.','같은 반지름으로 만들어지는 이등변삼각형이나 중심각을 찾아요.','호와 둘레의 비가 원 전체에서 어떻게 유지되는지 생각해요.']},
5:{fallback:['서로 닮은 도형의 꼭짓점을 대응 순서로 짝지어요.','대응하는 변을 같은 순서로 놓고 비를 비교해요.','넓이를 물으면 길이의 비를 먼저 찾아 제곱 관계를 써요.']},
6:{fallback:['그림을 작은 삼각형이나 사각형으로 나누어 봐요.','크기나 모양이 같은 부분을 묶어서 개수를 세어요.','겹친 부분과 바깥 부분이 빠지거나 두 번 세어지지 않았는지 확인해요.']},
7:{fallback:['단면의 모양과 밑면, 높이를 그림에서 찾아요.','물의 양은 그대로라는 점을 이용해 단면의 넓이와 높이를 비교해요.','겉넓이는 각 방향에서 보이는 면으로 나누어 세어요.']},
8:{fallback:['위, 앞, 옆에서 본 모양을 같은 칸끼리 대응해요.','쌓인 높이는 층별로, 겉면은 이웃한 면을 제외하고 세어요.','앞에서 보이지 않는 칸도 위나 옆에서 확인해 빠뜨리지 않아요.']},
9:{fallback:['가능한 선택을 한 단계씩 나누어 빠짐없이 세어요.','순서를 구분하는지, 같은 대상을 하나로 보는지 먼저 확인해요.','빠진 경우나 두 번 센 경우가 없는지 점검해요.']},
10:{fallback:['전체 경우의 수를 먼저 정리해요.','조건에 맞는 경우만 따로 세어요.','확률은 유리한 경우의 수를 전체 경우의 수로 나눈 값이에요.']},
11:{fallback:['앞뒤 항의 차이와 반복되는 묶음을 살펴봐요.','항의 번호에 따라 규칙을 식이나 표로 나타내요.','구한 항을 앞의 규칙에 대입해 확인해요.']},
12:{fallback:['각 집합의 수와 겹치는 수를 따로 표시해요.','두 번 더해진 교집합이나 빠진 여집합을 확인해요.','서랍 원리에서는 각 칸에 먼저 들어갈 수 있는 최대 인원을 세어요.']}
};
function lines(q){const all=String(q.solution||'').replace(/\u0000/g,'').split(/\n/u).map(s=>s.replace(/[\t ]+/g,' ').trim()).filter(Boolean);if(!all.length)return{early:[],final:[]};const answerIndex=all.map((s,i)=>/^정답/u.test(s)?i:-1).filter(i=>i>=0).pop(),stop=answerIndex==null?all.length:answerIndex,conclusions=all.map((s,i)=>i<stop&&/(?:따라서|이므로.*(?:변|각|넓이|부피|길이|개수|수는|크기))/u.test(s)?i:-1).filter(i=>i>=0),boundary=conclusions.length?conclusions[conclusions.length-1]:(answerIndex==null?Math.max(0,all.length-2):Math.max(0,answerIndex-2)),valid=s=>s&&!/^(풀이|정답|유형\s*\d+)/u.test(s);return{early:all.slice(0,boundary).filter(valid),final:all.slice(boundary,stop).filter(valid)}}
function bbox(q){let f=Array.isArray(q.figure)?q.figure.map(Number):[.69,.32,.26,.62];let[x,y,w,h]=f;if(Math.max(x,y,w,h)>1){x/=1000;y/=1000;w/=1000;h/=1000}x=Math.max(0,Math.min(.98,x));y=Math.max(0,Math.min(.98,y));w=Math.max(.02,Math.min(1-x,w));h=Math.max(.02,Math.min(1-y,h));return{x:x*1000,y:y*1000,w:w*1000,h:h*1000}}
function marksFor(q,step,explanation=''){
 if(q.typeset){
   if(q.id==='u1-p6-1'||q.id==='u1-p6-2'){
     const first=q.id==='u1-p6-1';
     const points=first?[[211,648],[350,648],[661,648],[795,648]]:[[395,63],[459,321],[547,678],[612,937]];
     return points.slice(1).map((b,i)=>`<path d="M${points[i].join(' ')} L${b.join(' ')}" stroke="${['#1b64c0','#d63763','#04856c'][i]}" stroke-width="4" vector-effect="non-scaling-stroke"/>`)[Math.min(step,2)]||'';
   }
   const strokes=[];
   const vertices=q.vertices||{};
   for(const match of explanation.matchAll(/(?:변|선분|대각선|직선) *([ㄱ-ㅎ])([ㄱ-ㅎ])/g)){
     const start=vertices[match[1]],end=vertices[match[2]];
     if(!start||!end)continue;
     strokes.push(`<path d="M${start.join(' ')} L${end.join(' ')}" stroke="#1966bd" stroke-width="2.5" vector-effect="non-scaling-stroke" fill="none" opacity=".83"/>`);
   }
   const regions=[];
   for(const m of explanation.matchAll(/(?:삼각형|사각형|사다리꼴) *([ㄱ-ㅎ]{3,4})/g)){
     const points=[...m[1]].map(name=>vertices[name]);
     if(points.some(p=>!p)||new Set(points.map(String)).size!==points.length)continue;
     regions.push(points.map(p=>p.join(',')).join(' '));
   }
   const fills=[...new Set(regions)].slice(-2).map((points,i)=>`<polygon points="${points}" fill="${i?'#fbab2b':'#2a87e6'}" fill-opacity=".19"/>`);
   return fills.join('')+strokes.join('');
 }
const u=Number(q.unit)||Number(String(q.id||'').match(/u(\d+)/u)?.[1])||1,text=`${q.title||''} ${q.solution||''}`,bookId=window.BOOK_ID||'geometry';const visual=/그림|오른쪽|표와 같이|달력|저울|시계|원판|트랙|말판|과녁|격자|막대|도형|주사위|쌓기나무|그림자/u.test(text),hasFigure=Array.isArray(q.figure)&&q.figure.length===4;if((bookId==='problem'||u>=9)&&(!visual||!hasFigure))return '';const {x,y,w,h}=bbox(q);let mode=u===1?'angle':u===2?'triangle':u===3?'quadrilateral':u===4?'circle':u===5?'similar':u===6?'partition':u===7?'solid':u===8?'cubes':u===9?'count':u===10?'probability':u===11?'sequence':'sets';
 if(bookId==='problem'){if(/요일|달력|날짜/u.test(text))mode='calendar';else if(/나이|살/u.test(text))mode='age';else if(/저울|무게/u.test(text))mode='balance';else if(/속력|트랙|달리/u.test(text))mode='track';else if(/시계|시침|분침/u.test(text))mode='clock';else if(/규칙|수열|원판/u.test(text))mode='sequence';else if(/게임|바둑돌|번갈아/u.test(text))mode='game';else if(/경기|순서|참말|거짓말/u.test(text))mode='logic';}if(/닮음|그림자|물기둥|대응하는 변/u.test(text))mode='similar';else if(/중심각|원의 중심|원주각|원의 둘레/u.test(text))mode='circle';else if(/쌓기나무|쌓은 모양|층별|주사위/u.test(text))mode='cubes';else if(/겉넓이|부피|물의 높이|기둥/u.test(text))mode='solid';else if(/평행선|엇각|동위각|각의 크기/u.test(text))mode='angle';
 const targets={calendar:[[.25,.28],[.74,.42],[.50,.72]],age:[[.32,.48],[.69,.48],[.50,.68]],balance:[[.50,.35],[.31,.66],[.70,.66]],track:[[.25,.65],[.74,.65],[.50,.35]],clock:[[.50,.50],[.70,.35],[.35,.68]],sequence:[[.30,.40],[.50,.55],[.72,.67]],game:[[.30,.65],[.50,.38],[.72,.65]],logic:[[.26,.45],[.50,.45],[.74,.45]],count:[[.30,.35],[.70,.38],[.50,.68]],probability:[[.30,.35],[.70,.35],[.50,.67]],sets:[[.36,.48],[.64,.48],[.50,.65]],angle:[[.50,.50],[.31,.40],[.69,.62]],triangle:[[.49,.57],[.32,.62],[.68,.43]],quadrilateral:[[.51,.51],[.33,.37],[.69,.67]],circle:[[.50,.50],[.68,.38],[.34,.66]],similar:[[.31,.58],[.70,.58],[.51,.39]],partition:[[.34,.38],[.66,.39],[.50,.68]],solid:[[.50,.46],[.36,.67],[.68,.67]],cubes:[[.50,.32],[.33,.62],[.70,.62]]}[mode];
 const c=['#e8467d','#3d68c6','#ef9a31'],out=[];for(let i=0;i<=step&&i<targets.length;i++){let[rx,ry]=targets[i],cx=x+w*rx,cy=y+h*ry,r=Math.max(7,Math.min(w,h)*(.065-i*.006));out.push(`<ellipse cx="${cx}" cy="${cy}" rx="${r*1.2}" ry="${r*.78}" fill="${c[i]}" fill-opacity=".12" stroke="${c[i]}" stroke-width="3" stroke-dasharray="5 3"/><circle cx="${cx}" cy="${cy}" r="3.2" fill="${c[i]}"/>`)}return out.join('')}
function problemHints(text,page,number,f,unit){const defaults={1:['달력의 날짜를 7씩 묶어 요일을 찾아요.','날짜가 지나가면 모든 사람의 나이도 같은 만큼 변해요.','윤년에는 2월이 29일까지 있다는 점을 확인해요.'],2:['전체 무게와 부분 무게를 식으로 나타내요.','양팔 저울이 수평이면 양쪽 접시의 무게가 같아요.','kg와 g처럼 단위가 다르면 먼저 하나로 통일해요.'],3:['비의 항을 같은 순서로 놓아 비교해요.','전체를 비의 합만큼 나누어 한 부분을 구해요.','두 번 바뀐 비는 공통 항을 맞춰 이어 붙여요.'],4:['거리=속력×시간 관계를 먼저 써요.','같은 방향으로 움직이면 속력의 차를 이용해요.','왕복할 때는 가는 시간과 오는 시간을 따로 계산해요.'],5:['분침은 1분에 6°, 시침은 1분에 0.5° 움직여요.','두 바늘이 움직인 각의 차를 구해요.','몇 분인지 구한 다음 시각으로 고쳐 써요.'],6:['이웃한 항의 차이를 적어 반복을 찾아요.','규칙을 항의 번호와 연결해요.','구한 값을 다음 항에 넣어 확인해요.'],7:['한 번에 할 수 있는 행동의 범위를 확인해요.','상대에게 남길 수를 정해 거꾸로 생각해요.','작은 수로 해 보고 반복되는 이기는 수를 찾아요.'],8:['각 사람의 말을 조건으로 옮겨 적어요.','조건에 맞지 않는 순서를 하나씩 지워요.','남은 경우가 모두 조건을 만족하는지 확인해요.']}[unit]||f.fallback;let h,keyword=(text.match(/요일|달력|날짜|윤년|나이|살|무게|들이|저울|톱니|비율|속력|거리|시간|시계|시침|분침|규칙|수열|원판|바둑돌|번갈아|게임|참말|거짓말|경기|순서|확률|집합|겹치는/u)||[])[0];if(/요일|달력|날짜|윤년/u.test(text))h='지난 날짜를 7로 나눈 나머지만큼 요일을 옮겨요.';else if(/나이|살/u.test(text))h='몇 년 전이나 후에도 두 사람의 나이는 같은 수만큼 변해요.';else if(/무게|들이|저울|kg|g/u.test(text))h='전체 무게와 한 부분의 무게를 같은 단위로 맞춰요.';else if(/비와 비율|비율|톱니/u.test(text))h='비의 두 항이 무엇을 비교하는지 같은 순서로 놓아요.';else if(/속력|거리|시간|트랙/u.test(text))h='거리, 속력, 시간 가운데 무엇을 구하는지 식으로 나타내요.';else if(/시계|시침|분침/u.test(text))h='시침과 분침이 움직인 각도를 각각 구해 비교해요.';else if(/규칙|수열|원판/u.test(text))h='이웃한 항의 차이와 반복되는 묶음을 먼저 찾아요.';else if(/바둑돌|번갈아|게임|가져/u.test(text))h='한 차례에 가져갈 수 있는 수와 다음 차례를 함께 생각해요.';else if(/참말|거짓말|경기|순서/u.test(text))h='조건을 한 줄씩 적고 모순되는 경우를 지워요.';else if(/확률/u.test(text))h='전체 경우와 조건을 만족하는 경우를 따로 세어요.';else if(/집합|학생|모두|겹치는/u.test(text))h='각 집합과 겹치는 부분을 따로 표시해요.';else h=defaults[0];const focus=keyword?`먼저 “${keyword}” 조건을 표시해요.`:defaults[1];return [`${page}쪽 ${number}번 · ${h}`,`${page}쪽 ${number}번 · ${focus}`,`${page}쪽 ${number}번 · ${defaults[2]}`]}
function hintsFor(q,unit,page,number){const text=`${q.title||''} ${q.solution||''}`,f=CHAPTERS[unit]||CHAPTERS[1],h=[];
 if((window.BOOK_ID||'geometry')==='problem')return problemHints(text,page,number,f,unit);
 if(/직선이|직선으로|나누어진 조각/u.test(text))h.push('새로 그은 선이 원래 선과 만나는 자리를 하나씩 표시해 보세요.');
 else if(/그림자|빛이|반사/u.test(text))h.push('빛의 진행을 직선으로 펴서 그리고, 막대와 그림자의 비를 비교해요.');
 else if(/엇각|평행선|동위각/u.test(text))h.push('꼭짓점을 지나 주어진 선과 평행한 보조선을 그어 각을 나누어 봐요.');
 else if(/닮은 도형|닮음/u.test(text))h.push('그림에서 닮은 삼각형 두 개를 찾아 대응하는 꼭짓점을 짝지어요.');
 else if(/같은 높이|삼각형.*넓이|넓이.*삼각형/u.test(text))h.push('밑변과 높이가 같은 삼각형끼리 넓이를 비교해 보세요.');
 else if(/원의 중심|반지름|중심각|원주각/u.test(text))h.push('원의 중심과 원 위의 점을 연결해 같은 반지름부터 표시해요.');
 else if(/층별|쌓기나무|보이는 면/u.test(text))h.push('위에서 본 칸을 층별로 나누고, 맞닿아 가려진 면을 살펴봐요.');
 else if(/겉넓이|부피|물의 높이|물기둥/u.test(text))h.push('단면의 모양과 높이를 찾아 넓이 또는 부피의 관계를 비교해요.');
 else if(unit===9)h.push(/계단/u.test(text)?'마지막에 한 번에 오를 수 있는 칸 수에 따라 앞의 경우를 더해요.':/가장 짧|최단/u.test(text)?'최단 경로에서 각 방향으로 움직이는 횟수를 먼저 세어요.':'선택을 한 단계씩 나누고 곱의 법칙이나 합의 법칙을 골라요.');
 else if(unit===10)h.push('전체 경우의 수와 조건에 맞는 경우의 수를 따로 세어 분수로 나타내요.');
 else if(unit===11)h.push(/합/u.test(text)?'첫째 항과 마지막 항을 이용해 수열의 합을 구해요.':'이웃한 항의 차이를 비교해 규칙을 식으로 나타내요.');
 else if(unit===12)h.push(/반드시|같은 학생|최소 몇/u.test(text)?'각 서랍에 먼저 들어갈 수 있는 최대 인원을 세고 한 명을 더해요.':'교집합을 먼저 표시하고 더한 수에서 겹치는 부분을 빼요.');
 else if(/삼각형|사각형|도형/u.test(text))h.push('그림에서 같은 높이, 같은 길이, 같은 각을 가진 부분을 먼저 찾아요.');
 else h.push(f.fallback[0]);
 const remaining=f.fallback.filter(x=>!h.includes(x));h.push(...remaining.slice(0,2));
 return h.slice(0,3).map((t,i)=>`${page}쪽 ${number}번 · ${t}`)}
function comboVisual(q,index,total){
 const u=Number(q.unit),sol=String(q.solution||'');
 const text=(x,y,s,color)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+color+'" font-size="17" font-family="Gaegu, sans-serif">'+String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))+'</text>';
 const svg=body=>'<svg class="combo-visual" viewBox="0 0 420 150" role="img" aria-label="풀이 단계 그림">'+body+'</svg>';
 if(u===9){
  const pairs=[...sol.matchAll(/\((\d+)\s*,\s*(\d+)\)/g)].map(m=>'('+m[1]+', '+m[2]+')');
  const shown=pairs.slice(0,Math.max(3,Math.ceil(pairs.length*(index+1)/total)));
  if(shown.length)return svg(shown.map((v,i)=>{const x=12+(i%4)*100,y=22+Math.floor(i/4)*34;return '<rect x="'+x+'" y="'+y+'" width="88" height="27" rx="12" fill="'+(i===shown.length-1?'#fff0c2':'#eff5ff')+'" stroke="#9eb5d6"/>'+text(x+44,y+19,v,'#294c7c')}).join('')+text(210,145,'빠짐없이 '+shown.length+'가지','#ae5a19'));
 }
 if(u===10){
  const counts=[...sol.matchAll(/＝\s*(\d+)\s*\(가지\)/g)].map(m=>+m[1]);
  const totalWays=counts[0]||0,fav=counts.length>=3?counts[1]+counts[2]:counts[1]||0,stage=Math.min(3,Math.floor((index+1)*4/total));
  const frac=sol.match(/(\d+)\s*[\n ]+(\d+)\s*＝\s*(\d+)\s*[\n ]+(\d+)/);
  const bar='<rect x="35" y="30" width="350" height="30" rx="9" fill="#e8edf5"/><rect x="35" y="30" width="'+Math.max(5,330*fav/Math.max(1,totalWays))+'" height="30" rx="9" fill="'+(stage>=2?'#f3aa6a':'#78a5df')+'"/>';
  return svg(bar+(stage>=1?text(210,23,'전체 '+totalWays+'가지','#244a91'):'')+(stage>=2?text(210,91,'조건에 맞는 경우 '+fav+'가지','#a64c20'):'')+(stage>=3?text(210,135,frac?'확률 '+frac[1]+'/'+frac[2]+' = '+frac[3]+'/'+frac[4]:'유리한 경우 ÷ 전체 경우','#176747'):''));
 }
 if(u===11){
  const sequence=[...(String(q.prompt||'')+'\n'+sol).matchAll(/(?:^|\n)\s*((?:\d+\s+){3,}\d+)\s*(?:……|…)/g)].flatMap(m=>m[1].trim().split(/\s+/)).slice(0,6);
  const shown=sequence.slice(0,Math.min(sequence.length,Math.max(2,index+2))),gap=shown.length>1?+shown[1]-+shown[0]:0;
  const nodes=shown.map((n,i)=>{const x=36+i*68;return '<circle cx="'+x+'" cy="52" r="22" fill="'+(i===shown.length-1?'#fff0c2':'#eef4ff')+'" stroke="#9eb5d6" stroke-width="2"/>'+text(x,58,n,'#294c7c')+(i<shown.length-1?'<path d="M'+(x+23)+' 52H'+(x+44)+'" stroke="#7393bc" stroke-width="2"/>':'')});
  const formula=sol.match(/(\d+)\s*[＋+]\s*(\d+)\s*[×x]\s*(\d+)\s*＝\s*(\d+)/);
  return svg(nodes.join('')+text(210,103,'차례로 '+gap+'씩 더해요','#a64c20')+(formula&&index+1>=total?text(210,140,formula[1]+' + '+formula[2]+' × '+formula[3]+' = '+formula[4],'#176747'):''));
 }
 if(u===12){
  const region='<circle cx="170" cy="69" r="52" fill="#dbe9ff" fill-opacity=".72" stroke="#6486bb" stroke-width="2"/><circle cx="250" cy="69" r="52" fill="#ffe2ed" fill-opacity=".75" stroke="#bf7895" stroke-width="2"/>';
  const labels=['㉠','㉡','㉢','㉣'],xs=[137,210,283,355],shown=Math.min(4,index+1);
  return svg(region+labels.slice(0,shown).map((v,i)=>text(xs[i],75,v,'#294c7c')).join('')+text(210,143,'두 집합의 겹침과 바깥을 나눠 세어요','#244a91'));
 }
 return '';
}
function makeSteps(q){
 if(Number(q.unit)===11&&q.typeset){
  const source=String(q.prompt||'')+'\n'+String(q.solution||'');
  const first=source.match(/((?:\d+\s+){3,}\d+)\s*(?:……|…)/);
  const values=first?first[1].trim().split(/\s+/):[];
  const difference=source.match(/(\d+)\s*[－-]\s*(\d+)\s*＝\s*(\d+)/);
  const formula=source.match(/(\d+)\s*[＋+]\s*(\d+)\s*[×x]\s*(\d+)\s*＝\s*(\d+)/);
  const last=String(q.solution||'').split(/\n/).map(x=>x.trim()).filter(Boolean).at(-1)||'';
  const stages=[
   difference?('이웃한 두 항의 차를 비교해요. '+difference[1]+'－'+difference[2]+'＝'+difference[3]+'이므로 같은 수만큼 늘거나 줄어요.'):('앞에 나온 수를 차례로 적어 규칙을 찾아요. '+values.slice(0,3).join(', ')),
   values.length>3?('항을 차례대로 늘어놓으면 '+values.slice(0,5).join(', ')+' …예요. 같은 차이가 계속되는지 확인해요.'):('몇 번째 항까지인지 세어 반복되는 횟수를 확인해요.'),
   formula?('첫째 항에서 같은 차이를 필요한 횟수만큼 더해요. '+formula[1]+'＋'+formula[2]+'×'+formula[3]+'＝'+formula[4]+'이에요. '+last):last
  ];
  return stages.map((text,i)=>({text,visual:comboVisual(q,i,stages.length)}));
 }
 if(q.typeset&&q.id==='u2-p20-1'){
   const [right,left]=['변 ㄱㅁ 삼각형 ㄱㄹㅁ 삼각형 ㄹㅁㄷ','변 ㄱㅁ 삼각형 ㄱㄴㅁ 삼각형 ㄱㅁㄷ'];
   return [
    ['변 ㄱㅁ을 그어요. 파란 삼각형과 주황 삼각형은 점 ㅁ에서 직선 ㄱㄷ까지의 높이가 같아요. 그래서 넓이의 비는 밑변의 길이의 비와 같아요.',right],
    ['주황 삼각형의 밑변 ㄹㄷ은 파란 삼각형의 밑변 ㄱㄹ의 2배예요. 파란 부분은 전체의 4/11 × 1/2 ＝ 2/11이에요.',right],
    ['두 부분을 합친 오른쪽 삼각형은 전체의 2/11 ＋ 4/11 ＝ 6/11이에요. 왼쪽에는 1 － 6/11 ＝ 5/11이 남아요.',left],
    ['이번에는 두 삼각형의 꼭짓점이 ㄱ이고 밑변이 직선 ㄴㄷ 위에 있어요. 높이가 같으니 ㄴㅁ과 ㅁㄷ의 길이의 비도 5：6이에요.',left],
    ['전체 22 cm를 11등분한 것 중 5개가 ㄴㅁ이에요. 22 ÷ 11 × 5 ＝ 10(cm)예요.',left+' 변 ㄴㅁ']
   ].map(([text,parts],i)=>({text,marks:marksFor(q,i,parts)}));
 }

 if(q.typeset&&q.id==='u1-p6-1')return [
  '그림에서 가로로 그은 직선은 다른 두 직선과 서로 다른 곳에서 만나요. 그래서 원 안의 가로선이 세 부분으로 나뉘어요.',
  '색이 다른 세 부분은 각각 한 조각을 둘로 나눠요. 그래서 세 번째 직선을 그으면 조각이 3개 더 생겨요.',
  '새 직선이 앞의 모든 직선과 원 안에서 서로 다른 점에서 만나면 조각이 가장 많이 늘어요. 네 번째부터는 4개, 5개, 6개씩 더 생겨요.',
  '처음 원 한 조각에 늘어난 조각을 더하면 1＋1＋2＋3＋4＋5＋6＝22(개)예요.'
 ].map((text,i)=>({text,marks:marksFor(q,i,text)}));
let parts=lines(q),early=parts.early,tail=parts.final;if(!early.length&&!tail.length){const f=CHAPTERS[q.unit]||CHAPTERS[1],fallback=(window.BOOK_ID||'geometry')==='problem'?problemHints(String(q.title||''),q.page,q.number,f,q.unit):f.fallback;early=[`${q.page}쪽 ${q.number}번 · ${q.title||'문제'}`,...fallback.slice(0,2)];tail=[(window.BOOK_ID||'geometry')==='problem'?fallback[2]:f.fallback[2]]}const pack=(rows,max)=>{let out=[];for(const line of rows){let prev=out[out.length-1];if(prev&&prev.length+line.length<115)out[out.length-1]=`${prev} ${line}`;else out.push(line)}if(out.length>max)out=[...out.slice(0,max-1),out.slice(max-1).join(' ')];return out};let text=pack(early,4);const conclusion=pack(tail,1).join(' ');if(conclusion)text.push(conclusion);if(!text.length)text=[`${q.page}쪽 ${q.number}번 · ${q.title||'주어진 도형의 조건을 정리해요.'}`];return text.map((value,i)=>({text:value,marks:marksFor(q,i,q.typeset?text.slice(0,i+1).join(' '):value),...(q.unit>=9&&q.unit<=12?{visual:comboVisual(q,i,text.length)}:{}),...(i===text.length-1&&q.solutionImage?{solutionImage:q.solutionImage}:{})}))}
function geoBoard(original){if(!original)return{hint:'',hints:[],steps:[]};refreshRecords();const m=String(original.id||'').match(/u(\d+)-p(\d+)-(\d+)/u),unit=Number(original.unit||m?.[1])||1,page=Number(original.page||m?.[2])||0,number=Number(original.number||m?.[3])||1,record=book.get(`${page}-${number}`)||records.find(q=>q.id===original.id)||original,hints=hintsFor(record,unit,page,number);return{hint:hints[0],hints,steps:makeSteps({...record,unit,page,number})}}
window.geoBoard=geoBoard;
})();
