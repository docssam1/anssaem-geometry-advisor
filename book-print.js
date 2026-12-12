window.printQuestions=async function(items,title,solutions=false,includeInk=false){
 if(!items.length)return;
 const root=document.getElementById('print-root');
 root.replaceChildren();
 const node=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
 root.className='book-output';
 for(const [i,q] of items.entries()){
   const card=node('article','');
   card.append(node('h2',title+' · '+(items.length>1?(i+1)+'번 · ':'')+(q.title||'')));
   const prompt=node('div','');
   prompt.className='printed-prompt';
   if(window.BOOK_ID==='algebra')prompt.innerHTML=q.prompt;
   else prompt.textContent=q.prompt||'';
   card.append(prompt);
   const picture=node('div','');
   picture.className='printed-picture';
   if(q.svg)picture.innerHTML=q.svg;
   for(const src of [q.image,...(q.sourceImages||[])].filter(Boolean)){
     const image=new Image();image.src=src;image.alt='문제 그림';picture.append(image);
   }
   if(includeInk){
     const drawing=document.querySelector('#draw-layer svg');
     if(drawing?.childElementCount){
       const copy=drawing.cloneNode(true);copy.classList.add('printed-ink');picture.append(copy);
       if(!q.image&&!q.svg)picture.style.cssText='width:95%;height:54mm';
     }
   }
   card.append(picture);
   if(solutions){
     const steps=q.steps||window.geoBoard?.(q)?.steps||[];
     if(q.typeset&&q.image&&steps.at(-1)?.marks){
       const overlay=document.createElementNS('http://www.w3.org/2000/svg','svg');
       overlay.setAttribute('viewBox','0 0 1000 1000');
       overlay.setAttribute('preserveAspectRatio','none');
       overlay.classList.add('printed-ink');
       overlay.innerHTML=steps.at(-1).marks;
       picture.append(overlay);
     }
     for(const step of steps)card.append(node('p',step.text||[step.name,step.math,step.second,step.check,step.reason].filter(Boolean).join('  ')));
     if(q.solutionImage){const im=new Image();im.src=q.solutionImage;im.alt='교사용 풀이';card.append(im)}
     if(q.answer!=null)card.append(node('strong','답　'+(Array.isArray(q.answer)?q.answer.join(', '):q.answer)));
   }else card.append(node('p','답　__________________________________'));
   root.append(card);
 }
 await Promise.all([...root.querySelectorAll('img')].map(im=>im.decode().catch(()=>{})));
 await document.fonts.ready;
 window.print();
};
