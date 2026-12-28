
const titlesStory={tren:'El tren de papel',cielo:'El cielo de bolsillo',tinta:'La ciudad de tinta'};
let isActive=readSession('aventuraActiva.v1','cielo'),entryStory='inicio';
if(!Object.hasOwn(titlesStory,isActive))isActive='cielo';
const howardFaces=@@GESTOS@@;
const titlesCap=@@PORTADAS@@;
const idle=matchMedia('(prefers-reduced-motion: reduce)');
let mouthRaf=0,identityVoice='',lastGesture=0;
function activeBook(){return isActive}
function destinationBook(){return entryStory}
function bookVoiceState(){return activeVoice}
function changeVoiceBook(){
 activeVoice=!activeVoice;saveSession('voz',activeVoice);
 const resume=alFinish;muteVoice();if(!activeVoice)resume?.('silencio');
 return activeVoice
}
function faceGuide(name='Howard'){
 const b=$('guia');
 b.querySelector('[data-personaje]')?.remove();
 b.querySelector('img').hidden=name!=='Howard';
 b.setAttribute('aria-label','Escuchar a '+name);
 b.querySelector('small').textContent='▶ '+name.toUpperCase();
 if(name!=='Howard'){
  const face=document.createElement('span');
  face.dataset.personaje=name;face.innerHTML=portraitGuest(name);b.prepend(face)
 }
}
function actorOnScreen(){
 if(!identityVoice)return;
 if(cur<0)return $('guia').querySelector('[data-personaje="'+identityVoice+'"]');
 return game.contentDocument?.querySelector('[data-personaje="'+identityVoice+'"]')
}
// Reuse the same portrait and animation frames for hints in every workshop.
let tableGuide=null;
game.addEventListener('load',()=>{
 tableGuide=null;
 if(cur===12){
  tableGuide=game.contentDocument?.getElementById("guide-face");
  return
 }
 if(![3,5,6,7].includes(cur))return;
 const doc=game.contentDocument,button=doc?.querySelector('#howard,#voice');
 if(!button)return;
 const portrait=doc.createElement('img');
 portrait.src='data:image/png;base64,'+howardFaces[0];portrait.alt='';
 portrait.style.cssText='width:29px;height:29px;border-radius:50%;border:2px solid #efb657;vertical-align:middle;object-fit:cover;pointer-events:none;margin:-4px 5px -4px 0';
 portrait.className='retratoHoward';
 button.querySelector('svg[data-icono]')?.remove();
 button.prepend(portrait);tableGuide=portrait
});
function gesture(n,blink=false){
 const frame=n+(blink?4:0);
 const guide=document.querySelector('#howard-guide.howard-speaking:not([hidden]) #howard-card img');
 if(guide&&guide.dataset.gesto!==String(frame)){
  guide.dataset.gesto=String(frame);
  guide.src='data:image/png;base64,'+howardFaces[frame]
 }
 if(!identityVoice&&cur>=0&&tableGuide?.isConnected){
  const img=tableGuide;
  if(img.dataset.gesto!==String(frame)){
   img.dataset.gesto=String(frame);img.src='data:image/png;base64,'+howardFaces[frame];
   img.style.boxShadow=n?'0 0 10px #ffbb42':'none'
  }
 }
 const portrait=actorOnScreen();
 if(portrait){
  const a=portrait.querySelector('.bocaAbierta'),c=portrait.querySelector('.bocaCerrada');
  if(a&&c){a.style.display=n?'':'none';c.style.display=n?'none':''}
  portrait.classList.toggle('diciendo',!!n);
 }
 if(cur===-1){
  const src='data:image/png;base64,'+howardFaces[frame];
  for(const img of lab.querySelectorAll('#guia img,.miniHoward'))if(img.src!==src)img.src=src;
  $('guia').classList.toggle('dice',!!n)
 }
}
function rest(){
 cancelAnimationFrame(mouthRaf);mouthRaf=0;gesture(0)
}
async function animateSpeech(){
 rest();
 if(idle.matches)return;
 const sourceOrigin=recording.src;
 let levels=null;
 function move(t){
  if(recording.paused||sourceOrigin!==recording.src){rest();return}
  if(t-lastGesture>78){
   const i=Math.floor(recording.currentTime*12);
   const volume=levels?.[i];
   const mouth=volume==null?[0,2,1,3,1,2,0][i%7]:volume<.011?0:volume<.055?1:volume<.119?2:3;
   // Blink for two speech frames without interrupting the mouth movement.
   gesture(mouth,!identityVoice&&(i+16)%41<2);
   lastGesture=t
  }
  mouthRaf=requestAnimationFrame(move)
 }
 mouthRaf=requestAnimationFrame(move);
 try{
  const ctx=new OfflineAudioContext(1,16000,16000);
  const buffer=await ctx.decodeAudioData(Uint8Array.from(atob(sourceOrigin.split(',')[1]),c=>c.charCodeAt(0)).buffer);
  const pcm=buffer.getChannelData(0),step=Math.floor(buffer.sampleRate/12);
  levels=[];
  for(let i=0;i<pcm.length;i+=step){
   let sum=0;for(let k=i;k<Math.min(i+step,pcm.length);k++)sum+=pcm[k]**2;
   levels.push(Math.sqrt(sum/step))
  }
 }catch{}
}
recording.addEventListener('playing',animateSpeech);
for(const evt of ['ended','pause','error'])recording.addEventListener(evt,()=>{if(recording.paused)rest()});
function voiceFor(fieldKey){
 const k=fieldKey.split('-')[0];
 return {amanda:'Amanda',carmen:'Carmen',ali:'Alí',german:'Germán',carlos:'Carlos',veronica:'Verónica',vanessa:'Vanessa',gabriela:'Gabriela'}[k]||''
}
function summaryStory(k){
 return storyProgress(k,readSession(k+'.v1',{}))
}
function capCurrent(k){
 return k==='cielo'?Math.min(chapter()+1,12):Math.min(12,summaryStory(k).capitulos+1)
}
function storyChosen(){
 return Object.hasOwn(titlesStory,readSession('aventuraActiva.v1',''))||readSession('cielo.v1',null)!==null
}
function configureStory(k){
 isActive=k;saveSession('aventuraActiva.v1',k)
}
function openBook(k,view='inicio'){
 configureStory(k);entryStory=view;
 if(k==='cielo'){closePanel();home();refreshLab();return}
 if(cur!==-1){muteVoice();openGame(11)}else openFromLab(11)
}
function selectStory(k){
 configureStory(k);closePanel();cancelRunning();muteVoice();
 if(k==='cielo'){selection=4;refreshLab();myGift();return}
 selection=k==='tren'?0:2;refreshLab();openBook(k)
}
function chooseMission(){
 dialogue(`<h2>¿Qué historia quieres jugar?</h2><div class="elegirViaje">${Object.entries(titlesStory).map(([k,t],i)=>`<button class="paso" data-historia="${k}" onclick="selectStory('${k}')"><span>${['♫','✦','✎'][i]}　${t}<small>${['Al cuento del tren le falta el final. Invéntalo para la radio de Vanessa.','Amanda quiere que su abuela vea las estrellas. Construye un proyector.','La lluvia borró el mural de Gabriela. Dibuja el camino de vuelta de los perros.'][i]}</small></span><b>${k==='cielo'?(progressState('estreno')?'Regalo entregado':progressState('modulos')+'/5 piezas'):'Cap. '+capCurrent(k)} →</b></button>`).join('')}</div><p>Puedes cambiar de aventura cuando quieras. Tu trabajo se guarda en cada una.</p>`)
}
function enterFree(j){
 // The games menu keeps the last mission. Open the editor without an assignment here.
 if([0,5,6].includes(j))game.onload=()=>{
  const w=game.contentWindow;
  if(!w?.document.querySelector('header'))return;
  game.onload=null;
  if(j===0)w.changeMission(0);
  if(j===5)w.selectMission(-1);
  if(j===6)w.choose(-1)
 };
 openFromLab(j)
}
function openStation(i){
 if(i===4)return goUpToObservatory();
 const [zone,,,game]=stations[i],k=i<2?'tren':'tinta',area='RLDA'[i];
 const current=storyChosen()&&isActive===k;
 const freeItems=['Arma un auto y pruébalo en la pista.','Arma un avión y haz un vuelo de prueba.','Construye un circuito para los ratones.','Conecta piezas y enciende tu invento.'];
 const tasks=['Crea ritmos con los sonidos del garaje.','Juega con palabras para contar el viaje.','Dibuja caminos y completa figuras.','Combina colores para recuperar el mural.'];
 const tag=current?'Historia activa':storyChosen()?'Cambiar de historia':'Jugar una historia';
 const other=storyChosen()&&!current?`<button class="continuarViaje" onclick="selectStory('${isActive}')">Continuar «${titlesStory[isActive]}» →</button>`:'';
 dialogue(`<h2>${zone}</h2><p>¿Qué quieres hacer aquí?</p>
 <div class="modoTaller">
 <button data-modo="libre" onclick="enterFree(${game})">${badge(game)}<strong>Juego libre</strong><span>${freeItems[i]}</span><b>Entrar al taller →</b></button>
 <button data-modo="historia" onclick="openBook('${k}','${area}')">${badge(k)}<strong>${titlesStory[k]}</strong><span>${tasks[i]}</span><b>${tag} →</b></button>
 </div>${other}`);
}
const emblems=[
 'M3 11l3-7h12l3 7M2 16v-4l2-2h16l2 2v4l-2 2H4ZM5 18v2m14-2v2M6 14h2m8 0h2',
 'M10 8V4q2-5 4 0v4l8 6v2l-8-3v5l3 2v2l-5-1-5 1v-2l3-2v-5l-8 3v-2Z',
 'M5 21h11M7 21l-3-9L13 3l7 3-1 4-5-2-5 5 3 8M19 10v3m-2 3 2-3 3 2M7 13h.1M14 6h.1',
 'M9 17h6v-2a7 7 0 1 0-6 0ZM10 20h4m-3 2h2M12 16v-5L9 8m3 3 3-3'
];
function voiceFinalBook(){
 if(isActive==='cielo')return;
 const cap=isActive==='tren'?'TR12':'CI12';
 const chosenItem=readSession(isActive+'.v1',{})?.decisiones?.[cap];
 if(chosenItem!==cap+'-A'&&chosenItem!==cap+'-B')return;
 return (isActive==='tren'?'vanessa':'gabriela')+'-voz-'+chosenItem.toLowerCase()
}
function voiceProjector(){
 return progressState('modulos')===5?'cielo-encender':'cielo-piezas'
}
function describeWindowData(){
 const n=capCurrent(isActive);
 for(const b of document.querySelectorAll('[data-viaje]')){
  const enUse=storyChosen()&&b.dataset.viaje===isActive;
  b.classList.toggle('actual',enUse);b.setAttribute('aria-pressed',enUse);
  b.querySelector('small').textContent=!enUse?'':isActive==='cielo'?(progressState('estreno')?'✓':progressState('modulos')+'/5'):'Cap. '+n
 }
 $('marcaFeria').innerHTML=Array.from({length:12},(_,i)=>`<i class="${record.casos.includes(i)?'luzFeria':''}"></i>`).join('');
 $('casos').title='Repara las luces de la feria';
 $('contadorCasos').textContent=record.casos.length+' de 12 luces';accessPending();
 $('lucesTaller').innerHTML=record.casos.length?'<svg viewBox="0 0 1366 55"><path d="M0 6Q342 65 683 6Q1024 65 1366 6" stroke="#402437" fill="none" stroke-width="3"/>'+Array.from({length:12},(_,i)=>{
  const u=(i%6+.5)/6,y=6+118*u*(1-u);
  return '<g transform="translate('+((i+.5)*1366/12)+' '+y+')"><rect x="-4" y="-2" width="8" height="8" fill="#57331b"/><circle cy="11" r="7" stroke="#875637" fill="'+(record.casos.includes(i)?'#fff2a4" style="filter:drop-shadow(0 0 6px #ffc746)':'#444454')+'"/></g>'
 }).join('')+'</svg>':'';
 lab.dataset.historia=isActive;
 for(let i=0;i<4;i++){
  const b=$('estaciones').children[i],enUse=(i<2?'tren':'tinta')===isActive;
  b.classList.toggle('tarea',enUse);
  const name=stations[i][0]+(enUse?' · '+['Ritmo','Palabras','Dibujo','Color'][i]:'');
  b.firstChild.innerHTML=`<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${emblems[i]}"/></svg>${name}`
 }
 if(!storyChosen()){
  $('capitulo').textContent='HOWARD　·　TU TALLER';
  $('parlamento').textContent='Elige una historia en Misiones o entra en un taller para jugar libremente. Toca mi retrato para conocer los botones.';
  return
 }
 if(isActive==='cielo'){
  if(progressState('estreno')){
   $('capitulo').textContent='EL CIELO DE BOLSILLO　·　REGALO ENTREGADO';
   $('parlamento').textContent=chapterList[12][1]
  }else if(readSession('cielo.v1',{})?.abierto){
   $('capitulo').textContent='EL REGALO PARA CARMEN　·　'+progressState('modulos')+' DE 5 PIEZAS';
   $('parlamento').textContent=howardHints[voiceProjector()][0]+(progressState('modulos')===5?'':' Toca Mi misión y termina una fila de cinco retos en cada sala.')
  }else{
   $('capitulo').textContent='EL CIELO DE BOLSILLO　·　UNA CARTA PARA TI';
   $('parlamento').textContent=chapterList[0][1]
  }
  $('seguir').textContent=progressState('estreno')?'Ver mi regalo →':progressState('modulos')===5?'Mi invento →':'Mi misión →';
  return
 }
 const final=voiceFinalBook();
 if(final){
  $('capitulo').textContent=voiceFor(final).toUpperCase()+'　·　'+titlesStory[isActive].toUpperCase();
  $('parlamento').textContent=howardHints[final][0];
  faceGuide(voiceFor(final));
  $('seguir').textContent='Mi obra →';
  return
 }
 $('capitulo').textContent='HOWARD　/　CAPÍTULO '+n+' DE 12　·　'+titlesCap[isActive][n-1].toUpperCase();
 $('parlamento').textContent=howardHints[isActive+'-'+n][0];
 $('seguir').textContent='Mi misión →'
}
function narrateOrder(){
 if(enDome){
  if(placeDome!==2)return announceStory();
  $('parlamento').textContent=howardHint('space-welcome');
  return
 }
 if(welcome==='bienvenida-inicio'||(!welcome&&!storyChosen()))return traverseWorkshop();
 if(welcome)return howardHint(welcome);
 if(isActive!=='cielo')return howardHint(voiceFinalBook()||isActive+'-'+capCurrent(isActive));
 if(readSession('cielo.v1',{})?.abierto&&!progressState('estreno'))return howardHint(voiceProjector());
 playChapter(progressState('estreno')?12:0)
}
function turnOnFair(){
 const lights=record.casos.length;
 lab.classList.toggle('feriaActiva',lights>0);
 $('feria').innerHTML=Array.from({length:lights},(_,i)=>`<span style="--x:${9+(71*i%82)}%;--y:${19+(17*i%36)}%;--d:${i%4*.45}s">✦</span>`).join('')+
 (lights>=3?'<div class="cometa">✧</div>':'')+(lights>=6?'<div class="dirigible">✉</div>':'')+
 (lights===12?'<div class="granFinal">✺　✧　✺</div>':'');
 $('feria').hidden=false;
 clearTimeout(turnOnFair.fin);turnOnFair.fin=setTimeout(()=>{$('feria').hidden=true},7600)
}
function seeFair(){exitCaseData();turnOnFair()}
