(()=>{
 const conditions=[
   /(?:길이|넓이|부피)의 비가 *\d+(?:[：:] *\d+)+|(?:각 )?반원의 중심|(?:큰 )?원의 지름|길이가 모두 같을 때|거꾸로 세웠을 때|원기둥 부분만큼|\d+의 위치를 *\(\d+, *\d+\)로|중점이고|수선이다/g,
   /(?:서로 |각각 )?(?:평행한|수직인|서로 다른|겹치지 않는|중복되지 않는|같은 크기의|크기가 같은) (?:두 |세 |네 )?[가-힣]+?(?=을 |를 |이 |가 |의 |[,.]| )/g,
   /(?:[가-힣]+의 )?(?:길이|넓이|높이|거리|크기|반지름|지름|둘레|부피|두께|무게|확률|한 변)(?:가|이|는|은|의|보다)? *(?:각각 )?\d+(?:[./]\d+)? *(?:[cmk]+[²³]?|˚|°|배|%|만큼)?/g,
   /(?:가장 (?:많|적|크|작|짧|길)[가-힣]*|최대|최소|최단)(?: (?:개수|거리|길이|몇 개|때|경우))?/g,
   /(?:겹치지 않[가-힣]*|한 번씩만|한 번만|모두 다르[가-힣]*|나머지가 같은|높이가 같[가-힣]*|평행하다|수직이다|직각이다|정사각형이다|닮음이다|같은 비율로|몇 배|반드시|적어도 한 번|빠짐없이)/g,
   /(?:직선 |원 |정사각형 |쌓기나무 |한 변이 |반지름이 |지름이 )?\d+(?:[./]\d+)? *(?:cm[²³]?|mm[²³]?|km|m[²³]?|개|번째|명|번|장|배|분|칸|˚|°|%)/g
 ];
 const goal=/(?:몇 (?:개|가지|명|번|장|배|칸|분|초|번째|cm|m)|(?:[가-힣]+의 )?(?:길이|넓이|높이|크기|개수|거리|확률|부피|둘레|수|합|차|비|값))(?:를|을|가|이|인지|인지를)? *구하시오/;
 const exact={
 'u1-p6-1':[['직선 6개를 그어','나누어진 조각이 가장 많을 때'],'조각의 수를 구하시오'],
 'u1-p6-2':[['평행한 두 직선','직선 3개를 그어','나누어진 조각이 가장 많을 때'],'조각의 수를 구하시오'],
 'u2-p18-1':[['직각이다','넓이가 42 cm²'],'변 ㄱㅁ의 길이를 구하시오'],
 'u2-p20-1':[['길이의 2배','넓이의 4/11','길이가 22 cm'],'변 ㄴㅁ의 길이를 구하시오']
 };
 window.emphasizeGeometry=(node,q)=>{
   const text=q.prompt,spans=[];
   function add(start,end,type){
     if(start<0||end<=start||spans.some(x=>x.start<end&&x.end>start))return;
     spans.push({start,end,type});
   }
   const fixed=exact[q.id];
   if(fixed){
     for(const term of fixed[0])add(text.lastIndexOf(term),text.lastIndexOf(term)+term.length,'given');
     add(text.lastIndexOf(fixed[1]),text.lastIndexOf(fixed[1])+fixed[1].length,'goal');
   }else{
     const alternate=text.match(/(?:길이|넓이|부피)의 비를 간단한 자연수의 비로 나타내시오|물의 높이를 하시오|\d+의 위치를 나타내시오/);
     if(alternate)add(alternate.index,alternate.index+alternate[0].length,'goal');
     const stop=text.lastIndexOf('구하시오');
     if(stop>0){
       const part=text.slice(0,stop+4),m=part.match(goal);
       const clause=part.split(/(?:이때,? |일 때,? |을 때,? |는 경우,? |[.] |, )/).pop();
       let phrase=clause.length<=24?clause:m?.[0];
       if(!phrase||phrase.length<7)phrase=part.split(' ').slice(-3).join(' ');
       add(part.length-phrase.length,part.length,'goal');
     }
     for(const rule of conditions)for(const m of text.matchAll(rule)){
       if(spans.length>=4)break;
       add(m.index,m.index+m[0].trimEnd().length,'given');
     }
   }
   let offset=0;node.replaceChildren();
   for(const span of spans.sort((a,b)=>a.start-b.start)){
     const mark=document.createElement('mark');mark.className='geo-'+span.type;
     mark.textContent=text.slice(span.start,span.end);
     node.append(text.slice(offset,span.start),mark);offset=span.end;
   }
   node.append(text.slice(offset));
 };
})();
