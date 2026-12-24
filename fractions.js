(()=>{
  const ns='http://www.w3.org/1998/Math/MathML';
  function format(node){
    if(node.nodeType!==3||!node.data.includes('/')||!node.parentElement||
       node.parentElement.closest('script,style,svg,math,textarea,select,button,.sr-only,#progress,#board-progress'))return;
    const text=node.data,fragment=document.createDocumentFragment();
    let pos=0;
    for(const m of text.matchAll(/(?<![\d./])(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?|\(\d+[＋+]\d+\))(?![\d/])/g)){
      fragment.append(text.slice(pos,m.index));
      const math=document.createElementNS(ns,'math'),frac=document.createElementNS(ns,'mfrac');
      math.setAttribute('display','inline');
      math.setAttribute('displaystyle','true');
      math.style.cssText='font-size:1em;margin-inline:.1em;color:inherit';
      for(const value of m.slice(1)){
        const n=document.createElementNS(ns,value.startsWith('(')?'mrow':'mn');
        if(value.startsWith('(')){
          for(const token of value.slice(1,-1).split(/([＋+])/)){
            const part=document.createElementNS(ns,/[＋+]/.test(token)?'mo':'mn');
            part.textContent=token;n.append(part);
          }
        }else n.textContent=value;
        frac.append(n);
      }
      math.append(frac);
      fragment.append(math);
      pos=m.index+m[0].length;
    }
    if(pos){fragment.append(text.slice(pos));node.replaceWith(fragment)}
  }
  function scan(root){
    if(root.nodeType===3)return format(root);
    if(root.nodeType!==1||root.matches('svg,math,script,style'))return;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const list=[];
    while(walker.nextNode())list.push(walker.currentNode);
    list.forEach(format);
  }
  const observer=new MutationObserver(records=>{
    for(const r of records)for(const n of r.addedNodes)if(n.isConnected)scan(n);
  });
  observer.observe(document.documentElement,{subtree:true,childList:true});
  window.addEventListener('beforeprint',()=>scan(document.body));
})();
