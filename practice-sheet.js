(()=>{
 const drafts=new Map();
 function make(tag,cls,text){
   const node=document.createElement(tag);
   if(cls)node.className=cls;
   if(text!=null)node.textContent=text;
   return node;
 }
 window.showPracticeSheet=function({items,current,saved,toggle,open,check,refresh}){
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
     const form=make('form'),feedback=make('div','ps-result'),buttons=make('div','ps-actions');
     feedback.setAttribute('role','status');
     const fields=(q.labels||['답']).map((caption,j)=>{
       const label=make('label',null,caption),input=make('input');
       input.autocomplete='off';input.value=drafts.get(q.id)?.[j]??q.previous?.[j]??'';
       if(q.labels)input.inputMode='numeric';
       label.append(input);form.append(label);return input;
     });
     const values=()=>fields.map(f=>f.value.trim());
     form.oninput=()=>{drafts.set(q.id,values());feedback.textContent=''};
     save.onclick=()=>{
       if(!toggle(q,values())){feedback.textContent='저장 공간을 확인해 주세요.';return}
       update();refresh();
     };
     const study=make('button','ps-study','크게 풀기'),submit=make('button','ps-check','답 확인');
     study.type='button';
     study.onclick=()=>{sheet.close();open(q,i,values())};
     form.onsubmit=e=>{
       e.preventDefault();
       const raw=values();
       if(raw.some(v=>!v)){feedback.textContent='답을 입력해 주세요.';return}
       const ok=check(q,raw);
       feedback.textContent=ok?'정답이에요.':'다시 생각해 보세요.';
       feedback.dataset.ok=String(ok);
     };
     buttons.append(study,submit);form.append(buttons,feedback);
     card.append(top,prompt,form);grid.append(card);
     if(q.id===current)card.setAttribute('aria-current','true');
   });
   document.body.append(sheet);sheet.showModal();sheet.scrollTop=0;
 };
})();
