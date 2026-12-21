function modelFair(litItems,newEntry=-1){
 const lights=new Set(litItems.filter(i=>Number.isInteger(i)&&i>=0&&i<12));
 const series=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const colors=['#ffd66d','#a9f1cd','#ffaf94','#caf0ff'];
 const garland=series(12,i=>{
  const x=i*60+30,t=(x%240)/240,y=4+64*t*(1-t),isActive=lights.has(i),color=colors[i%4];
  return `<g transform="translate(${x} ${y})" data-bombilla="${i}" role="img" aria-label="Luz ${i+1} ${isActive?'encendida':'apagada'}">
   <path d="M0 0V10"/><rect x="-6" y="5" width="12" height="9" rx="2" fill="#bb8d55"/>
   <g${isActive&&i===newEntry?' class="feriaDestello"':''}>
   ${isActive?`<circle cy="24" r="22" fill="${color}" stroke="none" opacity=".24"/><path d="M-18 24h-5m41 0h5M-13 11l-4 -4m30 4l4 -4M0 42v4" stroke="${color}" stroke-width="2.6"/>`:''}
   <circle cy="24" r="14" fill="${isActive?color:'#374567'}" stroke="${isActive?'#542d44':'#9aa5bf'}"/>
   <text y="29" text-anchor="middle" fill="${isActive?'#25223b':'#dbe4f7'}" stroke="none" font-family="Segoe UI,sans-serif" font-weight="bold" font-size="14">${i+1}</text>
   </g></g>`;
 });
 const wheel=series(8,i=>`<g transform="rotate(${i*45})"><path d="M0 0V-23"/><rect x="-4" y="-27" width="8" height="8" rx="3" fill="${colors[i%4]}"/></g>`);
 const tent=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M0 1V-12l17 5 -17 4" fill="#ffca65"/>
  <path d="M-34 22h68v23h-68Z" fill="#ffe3a5"/>
  <path d="M-44 24Q-15 15 0 0Q15 15 44 24Z" fill="#ea7065"/>
  <path d="M0 3L-24 23H-9ZM0 3L24 23H9Z" fill="#fff4d8" stroke="none"/>
  <path d="M0 24L-11 45H11Z" fill="#543653"/>
  <path d="M-34 24v19l15 -19M34 24v19L19 24" fill="#ce5255"/></g>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 720 116" role="img" aria-label="Feria al atardecer, ${lights.size} de 12 luces encendidas" style="display:block">
  <title>Las doce luces de la feria · ${lights.size} de 12 encendidas</title>
  <style>@media(prefers-reduced-motion:no-preference){.feriaDestello{transform-origin:0 24px;animation:feriaEncender .48s ease-out both}@keyframes feriaEncender{0%{transform:scale(.7);opacity:.4}55%{transform:scale(1.22)}100%{transform:scale(1);opacity:1}}}</style>
  <defs><linearGradient id="feriaAtardecer" x2="0" y2="1"><stop stop-color="#302955"/><stop offset=".52" stop-color="#995783"/><stop offset="1" stop-color="#ffaf71"/></linearGradient></defs>
  <rect width="720" height="116" fill="url(#feriaAtardecer)"/>
  <circle cx="374" cy="95" r="31" fill="#ffcf79"/><circle cx="374" cy="95" r="36" fill="#ffda87" opacity=".25"/>
  <path d="M0 77Q88 50 186 86T333 86Q401 105 472 77T602 91Q673 53 720 73V116H0Z" fill="#805079"/>
  <path d="M0 92Q72 71 152 94T291 89Q348 86 390 101Q511 73 610 93T720 85V116H0Z" fill="#413761"/>
  <g stroke="#221f39" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none">
   ${tent(80,68,1)}${tent(155,83,.68)}${tent(520,76,.86)}
   <g transform="translate(635 81)"><path d="M-17 33L0 0L17 33" stroke-width="5"/><circle r="24" stroke="#ffbf79" stroke-width="4"/><circle r="24"/>${wheel}<circle r="5" fill="#ff967a"/></g>
   <path d="M0 114Q122 104 200 112Q292 99 364 112Q483 105 560 112Q668 104 720 111V116H0Z" fill="#221f39"/>
   <path d="M0 4q120 32 240 0q120 32 240 0q120 32 240 0" stroke-width="3"/>
   ${garland}
   <rect x="1.5" y="1.5" width="717" height="113" stroke-width="3"/>
  </g></svg>`;
}
