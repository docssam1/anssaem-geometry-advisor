(()=>{
 const map=document.querySelector('.study-map'), play=document.querySelector('#guide-play');
 const steps=[...map.querySelectorAll('.map-track button')], descriptions=map.querySelectorAll('.map-caption p');
 const friend=document.querySelector('#guide-friend'), motion=matchMedia('(prefers-reduced-motion: reduce)');
 friend.innerHTML=window.geoMascot(1);
 let index=0,timer,visible=false,automatic=!motion.matches;
 function select(i){
   index=i;
   steps.forEach((button,j)=>{
     if(i===j)button.setAttribute('aria-current','step');
     else button.removeAttribute('aria-current');
     descriptions[j].hidden=i!==j;
   });
   for(const prop of ['--x','--y'])friend.style.setProperty(prop,steps[i].style.getPropertyValue(prop));
   map.style.setProperty('--offset',340-i*109);
 }
 function sync(){
   clearTimeout(timer);
   play.classList.toggle('playing',automatic);
   play.textContent=automatic?'일시정지':index===3?'다시 보기':'안내 재생';
   if(automatic&&visible&&!document.hidden)timer=setTimeout(()=>{
     select(index+1);
     if(index===3)automatic=false;
     sync();
   },6000);
 }
 steps.forEach((button,i)=>button.onclick=()=>{automatic=false;select(i);sync()});
 play.onclick=()=>{automatic=!automatic;if(automatic&&index===3)select(0);sync()};
 motion.onchange=()=>{if(motion.matches){automatic=false;sync()}};
 document.addEventListener('visibilitychange',sync);
 new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.5;sync()},{threshold:.5}).observe(map);
 select(0);sync();
})();
