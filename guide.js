(()=>{
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 function sequence(panel,play,buttons,caption,label,delay,onSelect){
   const paragraphs=panel.querySelectorAll(caption);
   let current=0,timer,visible=false,automatic=!motion.matches;
   function select(index){
     current=index;
     buttons.forEach((button,i)=>{
       if(button.hasAttribute('aria-pressed'))button.setAttribute('aria-pressed',String(i===index));
       else if(i===index)button.setAttribute('aria-current','step');
       else button.removeAttribute('aria-current');
       paragraphs[i].hidden=i!==index;
     });
     onSelect(index);
   }
   function sync(){
     clearTimeout(timer);
     const running=visible&&automatic&&!document.hidden;
     panel.classList.toggle('running',running);
     play.classList.toggle('playing',automatic);
     play.textContent=automatic?'일시정지':label+' 재생';
     play.setAttribute('aria-label',label+(automatic?' 일시정지':' 재생'));
     if(running)timer=setTimeout(()=>{select((current+1)%buttons.length);sync()},delay);
   }
   buttons.forEach((button,i)=>button.onclick=()=>{select(i);sync()});
   play.onclick=()=>{automatic=!automatic;sync()};
   motion.addEventListener('change',()=>{if(motion.matches){automatic=false;sync()}});
   document.addEventListener('visibilitychange',sync);
   new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.45;sync()},{threshold:.45}).observe(panel);
   select(0);sync();
 }
 const talk=document.querySelector('.book-talk'),speakers=talk.querySelectorAll('.speakers button');
 speakers.forEach((button,i)=>{
   button.insertAdjacentHTML('afterbegin',window.geoMascot(i*3));
   button.querySelector('svg').setAttribute('aria-hidden','true');
 });
 sequence(talk,document.querySelector('#talk-play'),speakers,'.speech p','교재 소개',4500,i=>talk.dataset.index=i);
 const map=document.querySelector('.study-map'),steps=map.querySelectorAll('.map-track button');
 const friend=document.querySelector('#guide-friend');
 friend.innerHTML=window.geoMascot(1);
 const travel=map.querySelector('.travel'),trailLength=travel.getTotalLength();
 travel.style.strokeDasharray=String(trailLength);
 sequence(map,document.querySelector('#guide-play'),steps,'.map-caption p','학습 안내',3000,i=>{
   for(const prop of ['--x','--y'])friend.style.setProperty(prop,steps[i].style.getPropertyValue(prop));
   map.style.setProperty('--offset',String(trailLength*(1-i/(steps.length-1))));
 });
})();
