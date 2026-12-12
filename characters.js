(function(root){
  'use strict';
  const names=['각이','삼각이','사각이','동그리','닮음이','조각이','입체이','쌓기'];
  const colors=['#f27db1','#f398b8','#ec78a9','#f2a284','#6f76aa','#5ca99a','#b080bd','#d49347'];
  const motifs=[
    '<path d="M39 96L67 51L96 96Z"/>',
    '<path d="M66 47L98 99H34Z"/>',
    '<path d="M43 57L90 57L97 96L38 96Z"/>',
    '<circle cx="66" cy="76" r="29"/>',
    '<path d="M35 94L51 62L66 94Z M66 94L82 62L98 94Z"/>',
    '<path d="M40 61L64 51L77 68L96 66L91 92L70 99L55 84L38 91Z"/>',
    '<path d="M42 66L67 51L94 65L69 81Z M42 66V94L69 109V81 M69 81L94 65V93L69 109Z"/>',
    '<path d="M38 97V79H57V97 M58 97V60H77V97 M78 97V43H98V97Z"/>'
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
