(()=>{
 function make(tag,cls,text){
   const node=document.createElement(tag);
   if(cls)node.className=cls;
   if(text!=null)node.textContent=text;
   return node;
 }
 window.showPracticeSheet=function({items,current,saved,toggle,open,refresh}){
   const sheet=make('dialog','practice-sheet');
   sheet.setAttribute('aria-label','유사문제 모아 풀기');
   const head=make('header'),grid=make('div','ps-grid'),close=make('button','ps-close','돌아가기');
   function printButton(label,questions,solutions=false){
     const b=make('button','ps-print',label);
     b.type='button';b.onclick=()=>window.printQuestions(questions,'유사문제',solutions);
     return b;
   }
   head.append(make('h2',null,'유사문제 '+items.length+'개'),printButton('전체 인쇄',items),printButton('풀이 인쇄',items,true),close);
   sheet.append(head,grid);
   close.onclick=()=>sheet.close();
   sheet.onclose=()=>sheet.remove();
   items.forEach((q,i)=>{
     const card=make('article','ps-card'),top=make('div','ps-top');
     const save=make('button','ps-save');
     function update(){
       const marked=saved(q.id);
       save.textContent=marked?'✓ 저장됨':'오답노트 저장';
       save.title=marked?'오답노트에서 삭제':'오답노트에 저장';
       save.setAttribute('aria-pressed',String(marked));
     }
     update();
     top.append(make('strong',null,(i+1)+'번 · '+(q.difficulty||['기초','응용','도전'][Math.floor(i/3)])),printButton('인쇄',[q]),save);
     const prompt=make('div','ps-prompt');
     if(window.BOOK_ID==='algebra')prompt.innerHTML=q.prompt;
     else prompt.textContent=q.prompt;
     for(const src of q.sourceImages||[]){const im=new Image();im.src=src;im.alt='문제 그림';prompt.append(im)}
     if(q.svg)prompt.insertAdjacentHTML('beforeend',q.svg);
     const actions=make('div','ps-actions');
     const details=make('details','ps-solution');
     const summary=make('summary',null,'풀이 보기');
     const content=make('div','ps-solution-content');
     const steps=q.steps||[];
     steps.forEach((step,j)=>{
       const line=make('p','ps-solution-step');
       line.textContent='생각 '+(j+1)+' · '+(step.text||[step.name,step.math,step.second,step.check,step.reason].filter(Boolean).join(' '));
       content.append(line);
     });
     if(q.answer!=null)content.append(make('strong','ps-answer','답　'+(Array.isArray(q.answer)?q.answer.join(', '):q.answer)));
     details.append(summary,content);
     const big=make('button','ps-study','태블릿으로 풀기');
     big.type='button';big.onclick=()=>{sheet.close();open(q,i,[])};
     save.onclick=()=>{
       if(!toggle(q,[])){card.setAttribute('data-feedback','오답노트에 저장하지 못했어요.');return}
       update();refresh?.();
     };
     actions.append(big,details);
     card.append(top,prompt,actions);grid.append(card);
     if(q.id===current)card.setAttribute('aria-current','true');
   });
   document.body.append(sheet);sheet.showModal();
 };
})();
