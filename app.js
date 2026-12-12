(() => {
'use strict';
const $=id=>document.getElementById(id),BOOK_ID=String(window.BOOK_ID||'geometry'),IS_PROBLEM=BOOK_ID==='problem',units=IS_PROBLEM?['요일, 날짜, 나이','무게와 들이','비와 비율','속력','시간','규칙 찾기','대책','논리 추리']:['점, 선, 각','삼각형','사각형','원','닮음','평면도형 응용','겉넓이와 부피','쌓기나무','경우의 수','확률','수열','포함, 배제, 서랍'],source=IS_PROBLEM?(window.PROBLEM_SOURCE||window.GEO_SOURCE||[]):(window.GEO_SOURCE||[]),EMBEDDED=window.parent!==window,INITIAL_UNIT=Number(window.BOOK_UNIT)||0,UNIT_SCOPE=EMBEDDED&&INITIAL_UNIT>0?`.unit-${INITIAL_UNIT}`:'',STORE_PREFIX=IS_PROBLEM?'problem':'geometry-advisor',noteKey=`anssaem.${STORE_PREFIX}${UNIT_SCOPE}.notes.v1`,stateKey=`anssaem.${STORE_PREFIX}${UNIT_SCOPE}.answers.v1`,BOOK_LABEL=IS_PROBLEM?'문제 해결력':'기하＋조합';
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch{return d}};let notes=read(noteKey,[]).map(n=>typeof n==='string'?n:n?.id).filter(Boolean),answers=read(stateKey,{}),base=null,active=null,hintIndex=0,stepIndex=-1,tool='pen',strokes=[],drawing=false,currentStroke=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=value=>{let s=String(value??'').normalize('NFKC').trim().toLowerCase().replace(/[，,]/g,'').replace(/[˚º°도]/gu,'deg').replace(/cm2/g,'cm^2').replace(/cm3/g,'cm^3').replace(/mm2/g,'mm^2').replace(/mm3/g,'mm^3').replace(/m2/g,'m^2').replace(/m3/g,'m^3').replace(/\s*\/\s*/g,'/');const mixed=s.match(/^([+-]?\d+)\s+(\d+)\/(\d+)(.*)$/u);if(mixed){const whole=Number(mixed[1]),num=Number(mixed[2]),den=Number(mixed[3]);if(den)return `${Math.sign(whole||1)*(Math.abs(whole)*den+num)}/${den}${mixed[4].replace(/\s+/g,'')}`}return s.replace(/\s+/g,'')};
const persist=()=>localStorage.setItem(stateKey,JSON.stringify(answers)),persistNotes=()=>{localStorage.setItem(noteKey,JSON.stringify(notes));$('note-count').textContent=notes.length},show=v=>{for(const id of ['home','study','notes'])$(id).hidden=id!==v};
function toast(s){let t=$('toast');t.textContent=s;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2200)}
function renderHome(){document.title=`안쌤 경시사고력 어드바이저 · ${IS_PROBLEM?'문제 해결력':'기하＋조합'}`;$('site-kicker').textContent=IS_PROBLEM?'PROBLEM SOLVING STUDY DESK':'GEOMETRY + COMBINATORICS STUDY DESK';$('home-headline').textContent=IS_PROBLEM?'문제 해결력, 단서부터 차근차근.':'기하, 그림부터 천천히.';$('home-copy').textContent=IS_PROBLEM?'문제를 읽고 조건을 정리해, 단계별로 해결해 봐요.':'단원과 문제를 고르고, 직접 풀어 본 뒤 필요한 만큼 도움을 받아요.';$('book-label').textContent=`${BOOK_LABEL} · ${units.length} chapters`;$('brand-label').textContent=IS_PROBLEM?'문제 해결력 편':'기하＋조합';$('notes-kicker').textContent=IS_PROBLEM?'MY PROBLEM SOLVING NOTES':'MY GEOMETRY + COMBINATORICS NOTES';const selector=$('unit-switch');if(selector){selector.innerHTML=units.map((name,i)=>`<option value="${i+1}">${i+1}단원 · ${esc(name)}</option>`).join('');selector.onchange=()=>openUnit(Number(selector.value))}const grid=$('chapter-grid');grid.innerHTML='';units.forEach((name,i)=>{let qs=source.filter(q=>+q.unit===i+1),card=document.createElement('button');card.type='button';card.className='chapter-card';card.innerHTML=`<div class="chapter-image"><span class="chapter-number">${i+1}</span></div><div class="chapter-caption"><strong>${esc(name)}</strong><span>CHAPTER ${String(i+1).padStart(2,'0')}</span></div>`;let frame=card.querySelector('.chapter-image'),q=qs[0];if(q?.image){let im=new Image();im.alt='';im.src=q.image;im.onload=()=>cropImage(im,q.figure);frame.append(im)}const mascot=window.geoMascot?.(i);if(mascot){let m=document.createElement('div');m.className='chapter-mascot';m.innerHTML=String(mascot);card.querySelector('.chapter-caption').append(m)}if(!qs.length){let empty=document.createElement('span');empty.className='empty-library';empty.textContent='문항 준비 중';frame.append(empty)}card.onclick=()=>openUnit(i+1);grid.append(card)})}
function cropImage(im,f){if(!f)return;let[x,y,w,h]=f.map(Number),iw=im.naturalWidth,ih=im.naturalHeight;if(Math.max(x,y,w,h)>1){x/=iw;y/=ih;w/=iw;h/=ih}if(w>0&&h>0)im.style.cssText=`left:${-100*x/w}%;top:${-100*y/h}%;width:${100/w}%;height:${100/h}%`}
function openUnit(n,fromParent=false){base=null;show('study');$('side-unit').textContent=`${n}단원 · ${units[n-1]}`;if($('unit-switch'))$('unit-switch').value=String(n);window.BOOK_UNIT=n;if(EMBEDDED&&typeof parent.openReader==='function'&&!fromParent){parent.openReader(BOOK_ID,n,units[n-1]);return}let qs=source.filter(q=>+q.unit===n),list=$('question-list');list.innerHTML='';if(!qs.length){list.innerHTML='<p class="empty-state">문항 자료가 준비 중입니다.</p>';return}qs.forEach((q,i)=>{let b=document.createElement('button');b.type='button';b.className='question-link';b.dataset.id=q.id;b.innerHTML=`<b>${esc(q.number??i+1)}</b><span>${esc(q.title||'문제')}<br><small>${esc(q.page)}쪽</small></span>`;b.onclick=()=>openQuestion(q);list.append(b)});openQuestion(qs[0])}
function saveDrawing(){
 if(!active)return;
 try{const key=stateKey+'.ink.'+active.id;if(strokes.length)localStorage.setItem(key,JSON.stringify(strokes));else localStorage.removeItem(key)}
 catch{toast('필기를 저장할 공간이 부족해요.')}
}
const straight=document.createElement('button');
straight.type='button';straight.textContent='직선';straight.dataset.tool='line';
document.querySelector('[data-tool="pen"]').after(straight);
function initDraw(){let layer=$('draw-layer');layer.innerHTML='';let svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),scaleX=active?.isPractice?400:1000,scaleY=active?.isPractice?240:1000;svg.setAttribute('viewBox',active?.isPractice?'0 0 400 240':'0 0 1000 1000');svg.setAttribute('preserveAspectRatio','none');layer.append(svg);strokes.forEach(s=>svg.append(drawingPath(s)));svg.onpointerdown=e=>{let rect=svg.getBoundingClientRect();drawing=true;svg.setPointerCapture(e.pointerId);if(tool==='erase'){eraseAt(e.clientX,e.clientY);return}currentStroke={tool,points:[[(e.clientX-rect.left)/rect.width*scaleX,(e.clientY-rect.top)/rect.height*scaleY]]};currentStroke.id=`stroke-${Date.now()}-${strokes.length}`;strokes.push(currentStroke);svg.append(drawingPath(currentStroke))};svg.onpointermove=e=>{if(!drawing)return;if(tool==='erase'){eraseAt(e.clientX,e.clientY);return}if(!currentStroke)return;let r=svg.getBoundingClientRect();if(currentStroke.tool==="line")currentStroke.points.length=1;currentStroke.points.push([(e.clientX-r.left)/r.width*scaleX,(e.clientY-r.top)/r.height*scaleY]);svg.lastElementChild.setAttribute('d',pathD(currentStroke.points))};svg.onpointerup=svg.onpointercancel=()=>{drawing=false;currentStroke=null;saveDrawing()}}
function eraseAt(x,y){let path=document.elementsFromPoint(x,y).find(el=>el instanceof SVGPathElement&&el.dataset.strokeId);if(!path)return;let id=path.dataset.strokeId;strokes=strokes.filter(s=>s.id!==id);path.remove()}
function pathD(points){return points.map((p,i)=>`${i?'L':'M'}${p[0]} ${p[1]}`).join(' ')}function drawingPath(s){let p=document.createElementNS('http://www.w3.org/2000/svg','path');p.dataset.strokeId=s.id;p.setAttribute('d',pathD(s.points));p.setAttribute('fill','none');p.setAttribute('stroke',s.tool==='highlighter'?'#ffe23a':s.tool==='line'?'#194fb5':'#e84379');p.setAttribute('stroke-width',s.tool==='highlighter'?14:2.4);p.setAttribute('stroke-linecap','round');p.setAttribute('vector-effect','non-scaling-stroke');p.setAttribute('stroke-linejoin','round');p.setAttribute('opacity',s.tool==='highlighter'?.38:.9);return p}
function setPrompt(q){updateActions();
 $('answer-input').placeholder=q.typeset?'그림에 직접 풀거나 답을 적어 보세요':'답을 적어 보세요';
 $('submit-answer').textContent=q.typeset?'답·필기 확인':'답 확인';
strokes=read(stateKey+'.ink.'+q.id,[]);
 const frameBox=document.querySelector('.question-card');
 frameBox.classList.toggle('diagram-only',!!(q.typeset&&q.image));
 frameBox.style.setProperty('--ratio',q.ratio||1);
 $('question-image').onload=null;
 if(q.typeset&&!q.image){
   $('question-image').hidden=true;$('question-svg').replaceChildren();$('question-svg').style.display='none';
   frameBox.style.aspectRatio='auto';return;
 }
let im=$('question-image'),svgbox=$('question-svg'),frame=document.querySelector('.question-card');svgbox.innerHTML='';im.hidden=!q.image;svgbox.style.display=q.svg?'block':'none';if(q.image){im.src=q.image;im.alt=q.typeset?'교재 원본 도형':`${q.page}쪽 ${q.number}번 문제`;im.onload=()=>{frame.style.aspectRatio=`${im.naturalWidth}/${im.naturalHeight}`;initDraw()};if(im.complete&&im.naturalWidth)frame.style.aspectRatio=`${im.naturalWidth}/${im.naturalHeight}`}else if(q.svg){svgbox.innerHTML=q.svg;let [,,w,h]=(svgbox.querySelector('svg')?.getAttribute('viewBox')||'0 0 400 240').trim().split(/[ ,]+/).map(Number);if(w&&h)frame.style.aspectRatio=`${w}/${h}`;initDraw()}else{frame.style.aspectRatio='auto';svgbox.style.display='block';svgbox.innerHTML=`<div class="prompt-copy">${esc(q.typeset?'':q.prompt||'')}</div>`;initDraw()}}
function openQuestion(q){base=q;active=q;hintIndex=0;stepIndex=-1;strokes=[];$('practice-back').hidden=true;$('question-meta').textContent=`${q.page}쪽 · ${q.unit}단원 ${q.number}번`;$('question-title').textContent=q.title||`문제 ${q.number}`;$('answer-input').value=answers[q.id]?.value||'';$('answer-feedback').textContent=answers[q.id]?.submitted?'답을 제출했어요. 풀이 보기를 눌러 이어서 공부해요.':'';$('answer-feedback').className='feedback';$('hint-text').hidden=true;$('hint-text').textContent='';$('hint-next').textContent='힌트 보기';$('board-progress').textContent='';$('board-steps').innerHTML='<p class="empty-state">직접 풀어 본 뒤 풀이 보기를 눌러요.</p>';$('solution-open').hidden=!q.typeset&&!answers[q.id]?.submitted;$('solution-controls').hidden=true;$('final-answer').hidden=true;$('related').hidden=true;$('teacher-layer').innerHTML='';$('bookmark').setAttribute('aria-pressed',String(notes.includes(q.id)));setPrompt(q);initDraw();document.querySelectorAll('.question-link').forEach(b=>b.setAttribute('aria-current',String(b.dataset.id===q.id)))}
function getBoard(){if(active?.isPractice)return{hint:active.hint,hints:active.hints,steps:active.steps||[]};try{return window.geoBoard?.(active)||{hint:'그림에서 주어진 조건을 살펴보세요.',steps:[]}}catch(e){console.error(e);return{hint:'그림에서 주어진 조건을 살펴보세요.',steps:[]}}}
function showHint(){let b=getBoard(),h=b.hints||[b.hint].filter(Boolean);if(!h.length)return toast('힌트가 준비 중입니다.');hintIndex=hintIndex%h.length+1;let box=$('hint-text');box.innerHTML='';let mark=active.typeset?'':b.steps?.[Math.min(hintIndex-1,(b.steps||[]).length-1)]?.marks||'';let reading=figureReading(active,{text:h[hintIndex-1],marks:mark});if(reading)box.append(reading);else box.textContent=h[hintIndex-1];box.hidden=false;let layer=$('teacher-layer');layer.innerHTML='';if(mark){let svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox',active?.isPractice?'0 0 400 240':'0 0 1000 1000');svg.setAttribute('preserveAspectRatio','none');svg.innerHTML=mark;layer.append(svg)}$('hint-next').textContent=hintIndex<h.length?'다음 힌트':'힌트 처음부터'}
function figureReading(q,step){if(q.typeset||!q.image||!Array.isArray(q.figure))return null;let[x,y,w,h]=q.figure.map(Number),im=$('question-image'),iw=im.naturalWidth||1000,ih=im.naturalHeight||1000;if(Math.max(x,y,w,h)>1){x/=iw;y/=ih;w/=iw;h/=ih}const wrap=document.createElement('div');wrap.className='figure-reading';const crop=document.createElement('div');crop.className='figure-crop';crop.style.aspectRatio=`${Math.max(.02,w*iw)}/${Math.max(.02,h*ih)}`;const copy=new Image();copy.src=q.image;copy.alt='풀이에서 살펴볼 원문 그림';copy.style.cssText=`left:${-100*x/w}%;top:${-100*y/h}%;width:${100/w}%;height:${100/h}%`;crop.append(copy);if(step.marks){const overlay=document.createElementNS('http://www.w3.org/2000/svg','svg');overlay.setAttribute('viewBox',`${x*1000} ${y*1000} ${w*1000} ${h*1000}`);overlay.setAttribute('preserveAspectRatio','none');overlay.innerHTML=step.marks;crop.append(overlay)}const note=document.createElement('p');note.className='figure-note';note.innerHTML=`<span aria-hidden="true">↖</span><b>여기서 생각해요</b>${esc(step.text||'')}`;wrap.append(crop,note);return wrap}
function showStep(n){let steps=getBoard().steps||[];if(!steps.length)return toast('풀이 자료가 준비 중입니다.');stepIndex=Math.max(0,Math.min(n,steps.length-1));let root=$('board-steps');root.innerHTML='';steps.slice(0,stepIndex+1).forEach((s,i)=>{let el=document.createElement('section');el.className=`board-step${i===stepIndex?' is-current':''}`;let title=document.createElement('h3');title.textContent=`생각 ${i+1}`;el.append(title);let reading=figureReading(active,s);if(reading)el.append(reading);else{let p=document.createElement('p');p.className='step-why';p.textContent=s.text||s.title||'';el.append(p)}
 if(s.visual){const visual=document.createElement('div');visual.className='step-visual';visual.innerHTML=s.visual;el.append(visual)}
 if(i===steps.length-1&&s.solutionImage){let img=new Image();img.className='teacher-solution-image';img.src=s.solutionImage;img.alt='교사용 풀이와 정답';el.append(img)}root.append(el)});let layer=$('teacher-layer');layer.innerHTML='';const marks=[...new Set(steps.slice(0,stepIndex+1).map(s=>s.marks).filter(Boolean))].join('');
 if(marks){let svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox',active?.isPractice?'0 0 400 240':'0 0 1000 1000');svg.setAttribute('preserveAspectRatio','none');svg.innerHTML=marks;
 layer.append(svg);
 const paths=[...svg.querySelectorAll('path')];
 paths.forEach((path,index)=>{
   try{const length=path.getTotalLength();path.style.strokeDasharray=String(length);path.style.strokeDashoffset=String(length);path.style.transition='none';requestAnimationFrame(()=>requestAnimationFrame(()=>{
     path.style.transition='stroke-dashoffset .55s ease '+Math.min(index,6)*.12+'s,opacity .2s ease';
     path.style.strokeDashoffset='0';
   }))}catch{}
 });
 svg.querySelectorAll('polygon,ellipse,circle').forEach((shape,index)=>{
   shape.style.opacity='0';
   shape.style.transition='opacity .3s ease '+Math.min(index,6)*.12+'s';
   requestAnimationFrame(()=>requestAnimationFrame(()=>shape.style.opacity=shape.getAttribute('fill-opacity')||'1'));
 });}$('solution-controls').hidden=false;$('solution-previous').disabled=stepIndex===0;$('solution-next').disabled=stepIndex===steps.length-1;$('solution-next').textContent=stepIndex===steps.length-1?'마지막 풀이':'다음 풀이';$('board-progress').textContent=`${stepIndex+1} / ${steps.length}`;let last=stepIndex===steps.length-1;$('final-answer').hidden=!last;if(last)$('final-answer').textContent=active.answer==null||String(active.answer).length>22?'교사용 풀이 그림에서 답을 확인해요.':`답　${active.answer}`;if(last)renderRelated()}
function submit(){if(!active)return;let value=$('answer-input').value.trim();if(!value&&active.typeset&&strokes.length){
 answers[active.id]={submitted:true,value:'',drawing:true};persist();saveDrawing();
 $('answer-feedback').textContent='그림에 쓴 풀이를 저장했어요. 해설과 비교해 보세요.';
 $('solution-open').hidden=false;return;
}if(!value)return $('answer-feedback').textContent='답을 적어 주세요.';let selfCheck=active.answer==null||String(active.answer).length>22;let correct=selfCheck?null:norm(value)===norm(active.answer);answers[active.id]={value,submitted:true,correct};persist();$('answer-feedback').textContent=selfCheck?'답을 기록했어요. 교사용 풀이와 직접 비교해 보세요.':correct?'정답이에요. 풀이를 확인해 보세요.':'답을 기록했어요. 힌트를 보고 풀이에서 다시 확인해요.';$('answer-feedback').className=`feedback ${correct?'ok':''}`;$('solution-open').hidden=false;$('solution-controls').hidden=true;$('board-steps').innerHTML='<p class="empty-state">풀이 보기를 눌러 첫 단계부터 확인해요.</p>';$('final-answer').hidden=true;$('teacher-layer').innerHTML='';stepIndex=-1}
const practiceNext=document.createElement('button');
practiceNext.type='button';
practiceNext.className='quick-practice';
$('bookmark').before(practiceNext);
$('practice-back').textContent='원문으로';
$('bookmark').className='quiet save-review';
const promptCopy=document.createElement('p');
promptCopy.className='practice-question';
document.querySelector('.question-card').before(promptCopy);
function updateActions(){
 const saved=notes.includes(active.id);
 $('bookmark').textContent=saved?'✓ 저장됨':'오답노트 저장';
 $('bookmark').title=saved?'오답노트에서 삭제':'오답노트에 저장';
 $('bookmark').setAttribute('aria-label',$('bookmark').title);
 $('bookmark').setAttribute('aria-pressed',String(saved));
 practiceNext.textContent=active.isPractice?'유사문제 모아 풀기':'유사문제 풀기';
 promptCopy.hidden=!(active.isPractice||active.typeset);
 if(active.typeset)window.emphasizeGeometry(promptCopy,active);else promptCopy.textContent=active.prompt||'';
}
function nextPractice(current){
 const original=source.find(x=>x.id===(current.originalId||current.id));
 if(!original)return;
 const items=Array.from({length:9},(_,i)=>window.geoPractice(original,i));
 for(const q of items)q.previous=[answers[q.id]?.value||''];
 window.showPracticeSheet({
   items,current:current.id,saved:id=>notes.includes(id),
   toggle(q,values){
     const old=notes;
     notes=notes.includes(q.id)?notes.filter(id=>id!==q.id):[q.id,...notes];
     try{persistNotes()}catch{notes=old;return false}
     if(values[0]&&answers[q.id]?.value!==values[0]){answers[q.id]={value:values[0],submitted:false};persist()}
     return true;
   },
   check(q,[value]){
     const correct=norm(value)===norm(q.answer);
     answers[q.id]={value,submitted:true,correct};persist();return correct;
   },
   refresh(){if(!$('notes').hidden)renderNotes();else updateActions()},
   open(q,i,[value]){
     base=original;show('study');openPractice(i);$('answer-input').value=value;
   }
 });
}
practiceNext.onclick=()=>nextPractice(active);
function renderRelated(){
 const button=document.createElement('button');
 button.type='button';button.className='quick-practice';
 button.textContent=practiceNext.textContent;button.onclick=practiceNext.onclick;
 $('practice-grid').replaceChildren(button);
 $('related').hidden=false;
}
function openPractice(i){if(!base)return;let q;try{q=window.geoPractice?.(base,i)}catch(e){console.error(e)}if(!q)return toast('유사 문항 자료가 준비 중입니다.');active={...q,id:q.id||`${base.id}-practice-${i+1}`,unit:q.unit??base.unit,page:q.page??base.page,number:q.number??i+1,isPractice:true,originalId:base.id,variantIndex:i};hintIndex=0;stepIndex=-1;strokes=[];$('practice-back').hidden=false;$('question-meta').textContent=`${active.page}쪽 · ${active.unit}단원 · 연습 ${i+1}`;$('question-title').textContent=active.title||`비슷한 문제 ${i+1}`;$('answer-input').value=answers[active.id]?.value||'';$('answer-feedback').textContent='';$('answer-feedback').className='feedback';$('hint-text').hidden=true;$('hint-next').textContent='힌트 보기';$('board-steps').innerHTML='<p class="empty-state">직접 풀어 본 뒤 답을 제출해요.</p>';$('board-progress').textContent='';$('solution-open').hidden=!answers[active.id]?.submitted;$('solution-controls').hidden=true;$('final-answer').hidden=true;$('related').hidden=true;$('teacher-layer').innerHTML='';$('bookmark').setAttribute('aria-pressed',String(notes.includes(active.id)));setPrompt(active);initDraw();
 document.querySelectorAll('.question-link').forEach(b=>b.setAttribute('aria-current',String(b.dataset.id===base.id)));
 window.scrollTo(0,0)}
function noteToggle(){if(!active)return;let i=notes.indexOf(active.id);if(i>=0)notes.splice(i,1);else notes.unshift(active.id);persistNotes();updateActions();toast(i<0?'오답 노트에 저장했어요.':'오답 노트에서 삭제했어요.')}
function resolveNote(id){let q=source.find(x=>x.id===id);if(q)return q;let m=String(id).match(/^(.*)-similar-(\d+)$/u);if(m){let original=source.find(x=>x.id===m[1]);if(original){let practice=window.geoPractice?.(original,Number(m[2])-1);return practice?{...practice,originalId:original.id,variantIndex:Number(m[2])-1,isPractice:true}:null}}return null}
function renderNotes(){show('notes');let root=$('notes-list');root.innerHTML='';if(!notes.length)return root.innerHTML='<p class="empty-state">저장한 문제가 없어요.</p>';notes.forEach(id=>{let q=resolveNote(id);if(!q)return;let card=document.createElement('article');card.className='note-card';card.innerHTML=`<div class="note-card-head"><h2>${esc(q.unit)}단원 · ${esc(q.title||`${q.number}번`)}</h2><div><button type="button" data-open>열기</button> <button type="button" data-practice>유사문제 풀기</button> <button type="button" data-delete>삭제</button></div></div>${q.typeset?`<p class="note-prompt">${esc(q.prompt)}</p>`:''}${q.image?`<img src="${esc(q.image)}" alt="문제 원문">`:`<p>${esc(q.typeset?'':q.prompt||'')}</p>${q.svg||''}`}<p>내 답: ${esc(answers[id]?.value||(answers[id]?.drawing?'그림 필기':'미제출'))}</p>`;card.querySelector('[data-open]').onclick=()=>{if(q.isPractice){let original=source.find(x=>x.id===q.originalId);if(original){base=original;show('study');openPractice(q.variantIndex||0)}}else{openQuestion(q);show('study')}};card.querySelector('[data-practice]').onclick=()=>nextPractice(q);card.querySelector('[data-delete]').onclick=()=>{notes=notes.filter(x=>x!==id);persistNotes();renderNotes()};root.append(card)})}
function printBooklet(kind,solutions=false){
 const items=kind==='notes'?notes.map(resolveNote).filter(Boolean):kind==='unit'?source.filter(q=>+q.unit===+window.BOOK_UNIT):active?[active]:[];
 if(!items.length)return toast('인쇄할 문제가 없어요.');
 window.printQuestions(items,kind==='notes'?'오답노트':BOOK_LABEL+' '+window.BOOK_UNIT+'단원',solutions,kind==='one');
}
$('print-open').textContent='단원 인쇄';
$('print-open').onclick=()=>printBooklet('unit');
$('print-one').onclick=()=>printBooklet('one');
$('notes-print').onclick=()=>printBooklet('notes');
for(const [id,kind] of [['print-open','unit'],['notes-print','notes'],['print-one','one']]){
 const button=document.createElement('button');button.type='button';button.className='quiet';button.textContent=kind==='unit'?'단원 풀이 인쇄':'풀이 인쇄';button.onclick=()=>printBooklet(kind,true);$(id).after(button);
}
$('submit-answer').onclick=submit;$('answer-input').onkeydown=e=>{if(e.key==='Enter')submit()};$('hint-next').onclick=showHint;$('solution-open').onclick=()=>showStep(0);$('solution-previous').onclick=()=>showStep(stepIndex-1);$('solution-next').onclick=()=>showStep(stepIndex+1);$('practice-back').onclick=()=>base&&openQuestion(base);$('side-collapse').onclick=()=>{$('study').classList.toggle('is-collapsed');$('side-collapse').textContent=$('study').classList.contains('is-collapsed')?'›':'‹'};const goHome=()=>{if(EMBEDDED&&typeof parent.closeReader==='function'){parent.closeReader();return}show('home')};$('back-home').onclick=goHome;document.querySelector('[data-home]').onclick=goHome;const brand=document.querySelector('.brand'),portalRoute=/\/(?:geometry|problem)\//u.test(location.pathname);if(portalRoute)brand.href='../index.html';brand.onclick=e=>{if(EMBEDDED&&typeof parent.closeReader==='function'){e.preventDefault();parent.closeReader();return}if(portalRoute)return;e.preventDefault();show('home')};$('notes-open').onclick=renderNotes;$('bookmark').onclick=noteToggle;$('undo').onclick=()=>{strokes.pop();saveDrawing();initDraw()};$('clear-draw').onclick=()=>{strokes=[];saveDrawing();initDraw()};document.addEventListener('click',e=>{let b=e.target.closest('[data-tool]');if(b){tool=b.dataset.tool;document.querySelectorAll('[data-tool]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))}});$('note-count').textContent=notes.length;renderHome();window.openBookUnit=n=>openUnit(Number(n),true);window.openBookQuestion=openQuestion;if(INITIAL_UNIT>0&&INITIAL_UNIT<=units.length)openUnit(INITIAL_UNIT,true);
})();
