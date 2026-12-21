// The observatory reuses the laboratory's walking animation and voice.
// The windows are previews and are excluded from the save.
let enDome=false,placeDome=2,xWorkshop;
const dome=$('observatorio'),windowsDome=dome.querySelector('.historiasLab').children;
function prepareObservatory(){
 const symbols=['tren',1,'cielo',2,'tinta'];
 dome.querySelector('.historiasLab').innerHTML=symbols.map((symbol,i)=>
  `<button data-proxima="${i}" data-sonido="manual" onclick="announceStory(${i})">
   ${badge(symbol)}<span>Historia ${i+4}<small>Próximamente</small></span>
  </button>`).join('')
}
function chooseWindowData(i){
 placeDome=i;
 for(const b of windowsDome)b.classList.toggle('actual',b===windowsDome[i])
}
function announceStory(i=placeDome){
 chooseWindowData(i);
 $('parlamento').textContent=howardHint('observatorio')
}
function goUpToObservatory(){
 cancelRunning();muteVoice();welcome='';
 xWorkshop=x;enDome=true;dome.hidden=false;
 lab.classList.add('enCupula');
 lab.querySelector('.cabecera strong').textContent='Observatorio de Santiago';
 faceGuide();
 $('capitulo').textContent='HOWARD　·　SEGUNDO PISO';
 $('parlamento').textContent='¡Llegamos al observatorio! Toca una de las cinco historias para escuchar mi mensaje.';
 $('seguir').textContent='Volver al laboratorio';
 document.activeElement?.blur();
 chooseWindowData(2);
 x=683;drawSantiago(x,0,false,-1)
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
