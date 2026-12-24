(()=>{
'use strict';
const keyName='anssaem.books.reader.v2';
const incoming=new URLSearchParams(location.hash.slice(1)).get('access');
let secret=sessionStorage.getItem(keyName)||'';
if(incoming){secret=incoming;history.replaceState(null,'',location.pathname+location.search)}
const viewer=document.createElement('dialog');
viewer.className='book-reader';
viewer.innerHTML='<nav><button type="button" id="leave-reader">‹ 단원 목록</button><strong></strong><select aria-label="단원 바꾸기"></select></nav><div class="reader-body"></div>';
document.body.append(viewer);
const style=document.createElement('style');
style.textContent='.book-reader{box-sizing:border-box;position:fixed;inset:0;width:100%;height:100dvh;max-width:none;max-height:none;border:none;background:#fff;padding:0;margin:0;color:#222;font:16px system-ui,sans-serif}.book-reader[open]{display:grid;grid-template-rows:auto 1fr}.book-reader nav{padding:6px 12px;display:flex;align-items:center;gap:12px;border-bottom:1px solid #ddd}.book-reader nav strong{margin-right:auto}.book-reader button,.book-reader input{font:inherit;color:inherit;padding:9px 12px;border:1px solid #ddd;border-radius:8px;background:#fff;max-width:50vw}.book-reader button{cursor:pointer}.reader-body{min-height:0;display:grid;place-items:center}.reader-body iframe{border:0;width:100%;height:100%}.reader-body form{width:min(400px,88vw);display:grid;gap:16px}.reader-body form input{max-width:none}.reader-body form button{background:#123e80;color:white}.reader-body p{line-height:1.6;margin:0}@media(max-width:600px){.book-reader nav strong{display:none}.book-reader nav{justify-content:space-between;font-size:14px}}';
document.head.append(style);
const body=viewer.querySelector('.reader-body'),select=viewer.querySelector('select');
const names={algebra:'생물의 수|사물의 개수와 양|다양한 계산|일의 양|금액 계산|농도|배수와 약수|수 찾기',geometry:'점, 선, 각|삼각형|사각형|원|닮음|평면도형 응용|겉넓이와 부피|쌓기나무|경우의 수|확률|수열|포함, 배제, 서랍',problem:'요일, 날짜, 나이|무게와 들이|비와 비율|속력|시간|규칙 찾기|대책|논리 추리'};
// 문제은행 생성기가 있는 단원: 교재 화면의 「유사문제」도 같은 생성기를 쓴다. bank.js 의 bankUnits 와 같이 고친다.
const bankUnits=new Set([...Array.from({length:8},(_,i)=>'algebra'+(i+1)),...[1,2,3,4,5,6,7,8,9,10,11,12].map(i=>'geometry'+i),...[1,2,3,4,5,6,7,8].map(i=>'problem'+i)]);
let sequence=0;
const boardUnits=new Set([...Array.from({length:12},(_,i)=>'geometry'+(i+1)),...Array.from({length:8},(_,i)=>'problem'+(i+1))]);
window.closeReader=()=>{sequence++;viewer.close();body.replaceChildren()};
viewer.querySelector('button').onclick=window.closeReader;
viewer.oncancel=e=>{e.preventDefault();window.closeReader()};
window.openReader=async (book,unit)=>{
 if(!Object.hasOwn(names,book)||!Number.isInteger(+unit))return;
 const run=++sequence;unit=Number(unit);
 const chapters=names[book].split('|');if(!chapters[unit-1])return;
 viewer.querySelector('strong').textContent={algebra:'대수',geometry:'기하＋조합',problem:'문제 해결력'}[book];
 select.replaceChildren(...chapters.map((t,i)=>new Option((i+1)+'단원 · '+t,i+1,false,i+1===unit)));
 select.onchange=()=>openReader(book,+select.value);
 if(!viewer.open)viewer.showModal();
 function unlock(message){
 body.innerHTML='<form><h2>교재 열기</h2><p></p><label for="book-code">교재 열람 코드</label><input type="password" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" required autocomplete="off" id="book-code"><button>교재 열기</button></form>';
 body.querySelector('p').textContent=message;
 body.querySelector('form').onsubmit=e=>{e.preventDefault();secret=body.querySelector('input').value.trim();openReader(book,unit)};
 }
 if(!secret)return unlock('교재 열람 코드를 입력하면 이 탭에서 세 권을 모두 열 수 있어요.');
 body.textContent='교재를 펼치고 있어요…';
 try{
 const keyFile=await fetch('reader-key.bin',{cache:'no-store'});
 if(!keyFile.ok)throw Error('열람 정보를 불러오지 못했어요. 잠시 후 다시 열어 주세요.');
 const wrapped=new Uint8Array(await keyFile.arrayBuffer());
 const res=await fetch('volumes/'+book+(book==='algebra'?'':unit)+'.bin?v=5');
 if(!res.ok)throw Error('자료를 불러오지 못했어요. 잠시 후 다시 열어 주세요.');
 const raw=new Uint8Array(await res.arrayBuffer());
 let plain,key;
 try{
 const pin=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),'PBKDF2',false,['deriveKey']);
 const wrappingKey=await crypto.subtle.deriveKey({name:'PBKDF2',salt:wrapped.slice(0,16),iterations:600000,hash:'SHA-256'},pin,{name:'AES-GCM',length:256},false,['unwrapKey']);
 const k=await crypto.subtle.unwrapKey('raw',wrapped.slice(28),wrappingKey,{name:'AES-GCM',iv:wrapped.slice(16,28)},'AES-GCM',false,['decrypt']);
 plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12)},k,raw.slice(12));
 key=k;
 }catch{if(run===sequence){secret='';sessionStorage.removeItem(keyName);unlock('열람 코드를 다시 확인해 주세요.')}return}
 const unzip=data=>new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
 const html=await unzip(plain);
 // 손판서가 있는 단원만 추가 파일이 있다. 교재 본문과 같은 열쇠로 잠겨 있다.
 let boards='';
 if(boardUnits.has(book+unit)){
  const extra=await fetch('volumes/boards-'+book+unit+'.bin?v=3');
  if(extra.ok){const b=new Uint8Array(await extra.arrayBuffer());boards=await unzip(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12)))}
 }
 if(bankUnits.has(book+unit)){
  const extra=await fetch('volumes/bank-'+book+unit+'.bin?v=3');
  if(extra.ok){const b=new Uint8Array(await extra.arrayBuffer());boards+='\n;\n'+await unzip(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12)))}
 }
 if(run!==sequence)return;
 sessionStorage.setItem(keyName,secret);
 const frame=document.createElement('iframe');frame.title=chapters[unit-1];
 const page=html.replace(/src="(app|board)\.js(?:\?v=4|\?v=5|\?v=6)?"/g,'src="$1.js?v=10"').replace('src="extra-practice.js"','src="extra-practice.js?v=2"').replace('href="styles.css"','href="styles.css?v=10"').replace('</head>','<link rel="stylesheet" href="select.css?v=1"></head>').replace('<head>',()=>'<head><base href="'+new URL('./',location.href).href+'"><script>window.BOOK_ID="'+book+'";window.BOOK_UNIT='+unit+';</script>'+(book==='problem'?'<style>.tablet-problem-surface .question-card{min-height:0!important;min-width:0}</style>':'')+(book==='algebra'?'<style>#answer-form{display:none!important}</style>':'')+'<script src="fractions.js?v=5"></script><link rel="stylesheet" href="practice-sheet.css?v=2"><script src="emphasis.js"></script><script src="book-print.js"></script><script src="practice-sheet.js?v=2"></script>'+(book==='algebra'?(boards?'<script>'+boards.replaceAll('</','<\\/')+'</script>':''):'<script src="live-board.js?v=6"></script><script>'+boards.replaceAll('</','<\\/')+'</script>'));
 // 대수는 교재 앱이 다 읽힌 뒤에 유사문제를 생성기 문제로 바꾼다.
 const end=page.lastIndexOf('</body>');
 frame.srcdoc=book==='algebra'&&boards&&end>=0?page.slice(0,end)+'<script>window.GEOBANK&&window.GEOBANK.installAlgebra()</script>'+page.slice(end):page;
 body.replaceChildren(frame);
 document.querySelectorAll('.unit-button').forEach((button,i)=>button.setAttribute('aria-current',String(i+1===unit)));
 }catch(err){if(run===sequence)body.textContent=err.message}
};
})();
