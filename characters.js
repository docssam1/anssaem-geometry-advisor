(function(root){
  'use strict';
  const names=['점이','선이','각이','삼각','사각','동그리','닮음이','쌓기'];
  const colors=['#f27db1','#f398b8','#ec78a9','#f2a284','#6f76aa','#5ca99a','#b080bd','#d49347'];
  const motifs=[
    '<circle cx="66" cy="75" r="20"/>',
    '<rect x="39" y="54" width="54" height="43" rx="20"/><path d="M48 91L84 61" fill="none" stroke="#fff" stroke-width="5"/>',
    '<path d="M40 95L91 52L91 95Z"/>',
    '<path d="M66 49L94 95H38Z"/>',
    '<path d="M43 56L89 56L96 94L39 94Z"/>',
    '<circle cx="66" cy="76" r="29"/>',
    '<path d="M39 91L57 58L72 91Z M68 91L84 64L99 91Z"/>',
    '<path d="M39 96V78H57V96 M58 96V59H77V96 M78 96V43H98V96Z"/>'
  ];
  function geoMascot(index){
    const i=((Number(index)||0)%8+8)%8,c=colors[i];
    return `<svg class="mascot-art mascot-${i}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 132 142" role="img" aria-label="${names[i]} 캐릭터" focusable="false">
      <g class="character-turn"><g class="character-body" stroke="#29272a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M48 105L39 126M82 105L91 126" fill="none"/><path d="M35 125q-9 5-12 0M89 125q9 5 12 0" fill="none"/>
        <path d="M44 91L30 101M88 91L103 99" fill="none"/><circle cx="29" cy="102" r="4" fill="${c}"/><circle cx="104" cy="100" r="4" fill="${c}"/>
        <g class="shape" fill="${c}">${motifs[i]}</g>
        <circle cx="58" cy="75" r="3.2" fill="#29272a" stroke="none"/><circle cx="75" cy="75" r="3.2" fill="#29272a" stroke="none"/>
        <path d="M60 84q7 7 14 0" fill="none"/>
        <g class="monocle"><circle cx="79" cy="74" r="12" fill="none" stroke="#333" stroke-width="2.8"/><path d="M90 81l7 10" fill="none" stroke="#333" stroke-width="2.5"/></g>
        <path d="M66 91q-10 9-18 2q7-1 10-8q4 2 8 1q4-1 8-1q3 7 10 8q-8 7-18-2Z" fill="#29272a" stroke="none"/>
        <g class="hat-tip"><path d="M46 38Q48 17 66 17Q84 17 86 38Z" fill="${c}"/><path d="M37 39Q66 33 95 39L101 45Q66 52 31 45Z" fill="#29272a"/><path d="M49 35Q66 31 84 35" fill="none" stroke="#fff" stroke-width="2"/><circle cx="79" cy="29" r="3" fill="#fff1cf" stroke="none"/></g>
      </g></g><title>${names[i]}</title></svg>`;
  }
  root.geoMascot=geoMascot;
})(typeof window!=='undefined'?window:globalThis);
