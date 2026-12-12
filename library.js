(() => {
  'use strict';
  const books=[
    {id:'algebra',counts:[36,35,36,33,35,36,40,29],title:'대수',cover:'algebra.png',accent:'#e98643',wash:'#fff3e8',mascot:0,greet:'안녕! 대수를 만나봐요.',subtitle:'수를 읽고, 생각을 엮어요.',units:['생물의 수','사물의 개수와 양','다양한 계산','일의 양','금액 계산','농도','배수와 약수','수 찾기']},
    {id:'geometry',counts:[32,32,32,32,32,32,32,32,32,32,34,33],title:'기하＋조합',cover:'geometry.png',accent:'#e9578b',wash:'#fff0f5',mascot:3,greet:'안녕! 그림을 함께 볼까요?',subtitle:'도형 속 관계를 발견해요.',units:['점, 선, 각','삼각형','사각형','원','닮음','평면도형 응용','겉넓이와 부피','쌓기나무','경우의 수','확률','수열','포함, 배제, 서랍']},
    {id:'problem',counts:[38,36,30,35,32,30,30,28],title:'문제 해결력',cover:'problem.png',accent:'#5067bd',wash:'#eef2ff',mascot:6,greet:'안녕! 단서를 찾아봐요.',subtitle:'차근차근 생각을 이어가요.',units:['요일, 날짜, 나이','무게와 들이','비와 비율','속력','시간','규칙 찾기','대책','논리 추리']}
  ];
  const $=id=>document.getElementById(id),escapeHTML=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const intro=$('brand-intro');
  if(intro){const finish=()=>{intro.classList.add('is-leaving');setTimeout(()=>intro.remove(),460)};setTimeout(finish,1150)}
  let selected=null,timer;
  function show(view){$('library-home').hidden=view!=='home';$('unit-view').hidden=view!=='units';window.scrollTo({top:0,behavior:'smooth'})}
  function mascotMarkup(index){return window.geoMascot?.(index)||'<span class="mascot-fallback" aria-hidden="true">✳</span>'}
  function renderBooks(){const grid=$('book-grid');grid.innerHTML='';books.forEach((book,index)=>{const card=document.createElement('article');card.className='book-card';card.tabIndex=0;card.setAttribute('aria-label',`${book.title} 교재의 단원 보기`);card.onclick=e=>{if(e.target.closest('button'))return;openBook(book.id)};card.onkeydown=e=>{if(e.target===card&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openBook(book.id)}};card.style.setProperty('--book-accent',book.accent);card.style.setProperty('--book-wash',book.wash);card.style.setProperty('--delay',`${index*.13}s`);card.innerHTML=`<div class="book-card-top"><div class="book-cover-wrap"><img class="book-cover" src="${book.cover}" alt="안쌤 경시사고력 ${escapeHTML(book.title)} 교재 표지"><span class="cover-edition">${escapeHTML(book.title)} 편</span></div><div class="card-mascot-zone"><div class="mascot-greeting">안녕!</div>${mascotMarkup(book.mascot)}</div></div><div class="book-card-copy"><p class="eyebrow">${String(index+1).padStart(2,'0')} · 안쌤 경시사고력</p><h3>${escapeHTML(book.title)}</h3><p class="book-subtitle">${escapeHTML(book.subtitle)}</p><div class="book-card-bottom"><span class="chapter-count">${book.units.length}개 단원 · ${book.counts.reduce((a,b)=>a+b)}문항</span><button class="open-book" type="button">단원 보기 <i aria-hidden="true">›</i></button></div></div>`;card.querySelector('.open-book').onclick=()=>openBook(book.id);card.querySelector('.book-cover').onerror=e=>{e.currentTarget.alt=`${book.title} 표지를 불러오지 못했습니다.`};grid.append(card)})}
  function openBook(bookId){selected=books.find(book=>book.id===bookId);if(!selected)return;document.documentElement.style.setProperty('--book-accent',selected.accent);$('selected-cover').src=selected.cover;$('selected-cover').alt=`안쌤 경시사고력 ${selected.title} 교재 표지`;$('selected-edition').textContent=`교재 ${String(books.indexOf(selected)+1).padStart(2,'0')} · 안쌤 경시사고력`;$('unit-view-title').textContent=selected.title;$('selected-subtitle').textContent=selected.subtitle;$('unit-progress').textContent=`${selected.units.length}개 단원`;$('unit-mascot').innerHTML=`${mascotMarkup(selected.mascot)}<span>${escapeHTML(selected.greet)}</span>`;const grid=$('unit-grid');grid.innerHTML='';selected.units.forEach((title,index)=>{const button=document.createElement('button');button.type='button';button.className='unit-button';button.style.setProperty('--book-accent',selected.accent);button.innerHTML=`<span class="unit-number">${String(index+1).padStart(2,'0')}</span><span class="unit-name">${escapeHTML(title)}<small>${selected.counts[index]}문항</small></span><span class="unit-arrow" aria-hidden="true">↗</span>`;button.onclick=()=>{if(typeof window.openReader==='function')window.openReader(selected.id,index+1,title);else notice('공부 화면을 준비 중이에요.')};grid.append(button)});show('units')}
  function notice(message){const toast=$('library-toast');toast.textContent=message;toast.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>toast.classList.remove('show'),2200)}
  $('home-link').onclick=e=>{e.preventDefault();selected=null;show('home')};$('back-to-books').onclick=$('back-to-books-bottom').onclick=()=>{selected=null;show('home')};
  renderBooks();
  const mascotVoices=[
    ['수의 관계를 식으로!','비율도 차근차근!','조건을 계산으로!','먼저 기준을 찾아요!'],
    ['도형 위에 표시해요!','경우를 빠짐없이!','같은 부분을 찾아요!','그림부터 정리해요!'],
    ['조건을 표로 정리!','규칙을 따라가요!','예외도 놓치지 마요!','단서를 연결해요!']
  ];
  const bubbles=[...document.querySelectorAll('#book-grid .mascot-greeting')];
  bubbles.forEach((bubble,index)=>bubble.textContent=mascotVoices[index][0]);
  let voiceStep=0;
  setInterval(()=>{
    if(document.hidden)return;
    voiceStep++;
    bubbles.forEach((bubble,index)=>{
      const phrases=mascotVoices[index];
      bubble.textContent=phrases[voiceStep%phrases.length];
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        bubble.animate([{opacity:.35,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:320,easing:'ease-out'});
      }
    });
  },2800);
})();
