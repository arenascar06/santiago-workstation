// The observatory reuses the laboratory's walking animation and voice.
// The central window opens the spaceport. Flights have their own save slot.
let enDome=false,placeDome=2,xWorkshop;
const dome=$('observatorio'),windowsDome=dome.querySelector('.historiasLab').children;
function prepareObservatory(){
 const symbols=['tren',1,'cielo',2,'tinta'];
 dome.querySelector('.historiasLab').innerHTML=symbols.map((symbol,i)=>i===2?
  `<button data-proxima="2" id="spaceport" onclick="announceStory(2)">
   <svg class="simbolo" viewBox="0 0 60 60" aria-hidden="true">
    <g transform="rotate(38 30 30)" stroke="#142139" stroke-width="2" stroke-linejoin="round">
     <path fill="#fd8951" d="M27 39Q17 55 30 58Q41 50 33 39"/><path fill="#f56248" d="M25 23Q11 27 12 45L30 39L48 45Q49 27 35 23Z"/>
     <path fill="#fff2da" d="M30 3Q14 18 23 42H37Q46 18 30 3Z"/><path fill="#fa735c" d="M22 15Q25 7 30 3Q35 7 38 15Z"/>
     <circle cx="30" cy="25" r="5.7" fill="#56ddda"/><path stroke="#fff" d="M27 25L30 22"/>
    </g>
   </svg><span>Puerto espacial<small>Viajes • 50 misiones</small></span>
  </button>`:
  `<button data-proxima="${i}" data-sonido="manual" onclick="announceStory(${i})">
   ${badge(symbol)}<span>Historia ${i<2?i+4:i+3}<small>Próximamente</small></span>
  </button>`).join('')
}
function chooseWindowData(i){
 placeDome=i;
 $('enterTouch').classList.toggle('listenOnly',i!==2);
 for(const b of windowsDome)b.classList.toggle('actual',b===windowsDome[i])
}
function announceStory(i=placeDome){
 chooseWindowData(i);
 if(i===2){
  cancelRunning();
  openGame(12);
  return
 }
 $('parlamento').textContent=howardHint('observatorio')
}
function goUpToObservatory(){
 cancelRunning();muteVoice();welcome='';
 xWorkshop=x;enDome=true;dome.hidden=false;
 lab.classList.add('enCupula');
 lab.querySelector('.cabecera strong').textContent='Observatorio de Santiago';
 faceGuide();
 $('capitulo').textContent='HOWARD　·　SEGUNDO PISO';
 $('parlamento').textContent='Elige Puerto espacial para construir tu nave y explorar la Vía Láctea. Las otras cuatro aventuras llegarán pronto.';
 $('seguir').textContent='Volver al laboratorio';
 document.activeElement?.blur();
 chooseWindowData(2);
 x=683;drawSantiago(x,0,false,-1)
}
function returnToDome(){
 map=false;lab.hidden=false;lab.inert=false;workshop.hidden=true;
 cancelRunning();chooseWindowData(2);x=683;drawSantiago(x,0,false,-1);
 $('parlamento').textContent='Elige Puerto espacial para construir tu nave y explorar la Vía Láctea. Las otras cuatro aventuras llegarán pronto.';
 $('spaceport').focus({preventScroll:true})
}
function goDownToLab(){
 cancelRunning();muteVoice();
 enDome=false;dome.hidden=true;
 lab.classList.remove('enCupula');
 lab.querySelector('.cabecera strong').textContent='Laboratorio de Santiago';
 x=xWorkshop;refreshLab();
 document.activeElement?.blur()
}
function keysDome(e){
 if(e.key==='Escape'||e.key==='ArrowDown')goDownToLab();
 else if(e.key==='Enter')announceStory();
 else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  walk(Math.max(0,Math.min(windowsDome.length-1,placeDome+(e.key==='ArrowRight'?1:-1))));
  windowsDome[placeDome].focus({preventScroll:true})
 }else return;
 e.preventDefault()
}
