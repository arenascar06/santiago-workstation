const chapterList=@@HISTORIA@@,voiceovers=@@VOZ@@,howardHints=@@PISTAS@@;
// Avoid passing full voice recordings to the JavaScript compiler at startup.
function localizedClip(id,original){
 if(window.workshopPWA)return window.workshopPWA.clip(id);
 const locale=window.workshopLocale;
 return locale&&locale!=='es-419'?$('clip-'+locale+'-'+id).textContent:original()
}
for(const [id,localHint] of Object.entries(howardHints)){
 const index=localHint[1];
 Object.defineProperty(localHint,1,{get:()=>localizedClip(id,()=>$('pista-'+index).textContent)})
}
const clipSource=value=>window.workshopPWA?value:'data:audio/mpeg;base64,'+value;
window.workshopAudio=id=>clipSource(howardHints[id][1]);

function drawSantiago(x,step,walking,heading,bend=0){
 const canvas=$('santiago'),c=canvas.getContext('2d');
 canvas.style.left=(x-71)+'px';
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,164,204);
 const ink='#352633',skin='#de8952',blue='#267c94';
 function stroke(d,color,border=ink,w=3){
  const p=new Path2D(d);
  if(color){c.fillStyle=color;c.fill(p)}
  if(border){c.lineWidth=w;c.strokeStyle=border;c.lineCap='round';c.lineJoin='round';c.stroke(p)}
 }
 function oval(x,y,w,h,color,border=ink,thickness=3){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill();
  if(border){c.lineWidth=thickness;c.strokeStyle=border;c.stroke()}
 }
 if(!bend)oval(82,193,56,7,'#381b1380',null);
 const swing=(walking?Math.sin(step)*.49:.025)*(1-bend);
 c.translate(82,walking?-4*Math.abs(Math.cos(step)):0);c.scale(heading,1);
 function leg(side){
  c.save();c.translate(side*12,136);c.rotate(side*swing-bend*(side>0?.86:.13));
  if(bend){
   stroke('M-12 -9L12 -9L11 23L-11 23Z',side===1?'#324870':'#283454');
   c.translate(0,19);c.rotate(bend*(side>0?1.16:.77));c.translate(0,-19)
  }
  stroke(bend?'M-11 19Q0 12 11 19L10 39L-11 39Z':'M-12 -9L12 -9L10 39L-11 39Z',side===1?'#324870':'#283454');
  stroke('M-10 36L10 36Q12 42 20 43Q25 45 23 54H-12Z','#bb5034');
  stroke('M-12 49H23V55H-12Z','#ffedc1',ink,2);c.restore()
 }
 function arm(side){
  c.save();c.translate(23*side,97);c.rotate(-side*(swing+.18+bend*.68));
  oval(0,43,9,11,skin);stroke('M-10 0Q-2 -10 9 -2L10 35L-10 35Z',blue);stroke('M-10 30H10V37H-10Z','#ffbb42');c.restore()
 }
 leg(-1);leg(1);arm(1);
 stroke('M-24 96Q-13 81 15 89L27 136L-27 136Z','#1b546c');
 stroke('M-23 99Q-34 87-40 102V127Q-39 139-21 133Z','#b9703c');
 stroke('M-12 95L4 110L16 94L13 134L-8 134Z','#f3a934');
 stroke('M-1 106L16 85Q1 80-17 88Z','#ef7240');arm(-1);
 stroke('M-31 47Q-33 21 5 24Q43 23 40 63Q39 89 11 91Q-22 91-28 74Z','#ffbb77');
 oval(-28,65,9,11,skin);
 stroke('M-31 63Q-45 45-33 30L-42 29Q-35 13-19 14L-21 6Q5 9 18 17L32 13Q50 18 44 35L49 40Q45 50 31 47L24 35Q16 46-8 46L-21 66Z','#4c2b25');
 stroke('M-29 28Q-14 15 3 23M22 25Q36 20 37 30',null,'#91502e',4);
 stroke('M-31 48Q-2 34 43 41',null,'#2f4858',8);
 for(const xx of [-1,28]){
  oval(xx,39,14,13,'#ffbb4b');oval(xx,39,9,8,'#146278');stroke('M'+(xx-5)+' 40l6 -6',null,'#abf8ff',3);
  oval(xx+4,63,4,7,ink,null);oval(xx+5,60,1.5,2,'white',null)
 }
 stroke('M9 75Q17 83 25 74',null,'#8b3e2d',2.7);
 stroke('M15 66l4 3h-4',null,'#bb6038',2)
}

const stations=[['Garaje',185,241,0],['Hangar',503,215,5],['Máquinas',887,203,6],['Aparatos',1164,242,7],['Ir al telescopio',757,155]];
const lab=$('lab'),panel=$('diario'),recording=new Audio();
let map=false,pathway=0,x=687,selection=4,activeVoice=readSession('voz',true)!==false;
const journeyStorageKey='aventura.v1';
let journeyData=readSession(journeyStorageKey,{});
if(!journeyData||typeof journeyData!=='object')journeyData={};
if(Number.isFinite(journeyData.x))x=Math.max(270,Math.min(1096,journeyData.x));
if(Number.isInteger(journeyData.zona)&&stations[journeyData.zona])selection=journeyData.zona;
function marksExtra(type){
 const values=journeyData[type],prefix={garaje:'ruta-',hangar:'ala-',maquinas:'MAQ-'}[type];
 return Array.from({length:type==='maquinas'?12:18},(_,i)=>prefix+String(i+1).padStart(2,'0')).filter(id=>Array.isArray(values)&&values.includes(id))
}
function extraProgress(type,id){
 if(({garaje:0,hangar:5,maquinas:6})[type]!==cur)return;
 journeyData[type]=[...new Set([...marksExtra(type),id])];journeyData[type]=marksExtra(type);saveJourney();
 if(typeof logActivity==='function'&&journeyData[type].includes(id))logActivity(modulesJournal[cur],'etapa',id,'Terminaste la etapa '+Number(id.slice(-2))+'.')
}
function progressState(k){
 if(/^g\d$/.test(k)){
  const j=Number(k.slice(1));return progress(j).filter(Boolean).length+wonExtra(j)
 }
 if(['garaje','hangar','maquinas'].includes(k))return marksExtra(k).length;
 const p=readSession('cielo.v1',{}),ids=new Set(Array.isArray(p?.resueltos)?p.resueltos:[]);
 if(k==='estreno')return p?.estreno===true?1:0;
 if(k==='modulos'){
  const units=new Map();
  for(const id of ids)if(typeof id==='string'&&/^[MFQPI]\d{2}-\d{2}$/.test(id)){
   const group=id.slice(0,3)+Math.floor((Number(id.slice(-2))-1)/5);
   units.set(group,(units.get(group)||0)+1)
  }
  return new Set([...units.keys()].filter(id=>units.get(id)===5).map(id=>id[0])).size
 }
 return [...ids].filter(id=>typeof id==='string'&&id.startsWith(k+'-')&&(+id.slice(-2)<=5)).length
}
function chapter(){return chapterList.findIndex(([, ,targets])=>!targets.length||targets.some(([k,n])=>progressState(k)<n))}
function saveJourney(){journeyData.x=x;journeyData.zona=selection;return saveSession(journeyStorageKey,journeyData)}
let welcome='',alFinish=null;
function muteVoice(){
 turnOffGuide();
 alFinish=null;recording.pause();recording.currentTime=0;rest()
}
function endDialogue(){
 const resume=alFinish;alFinish=null;
 resume?.()
}
recording.addEventListener('ended',()=>{if(recording.ended)endDialogue()});
function welcomeHoward(){
 faceGuide();
 const veteran=readSession('bienvenida.v1',false)||achievements.size||
  ['aventura.v1','cielo.v1','tren.v1','tinta.v1','aventuraActiva.v1'].some(k=>readSession(k,null)!==null);
 welcome=veteran?'bienvenida-regreso':'bienvenida-inicio';
 if(!readSession('bienvenida.v1',false))saveSession('bienvenida.v1',true);
 if(!veteran){traverseWorkshop();return}
 $('capitulo').textContent='HOWARD　·　¡QUÉ BUENO VERTE!';
 $('parlamento').textContent=howardHint(welcome);
}
function playHoward(mp3,actor="",resume){
 muteVoice();
 identityVoice=actor;
 if(!activeVoice||!mp3)return false;
 alFinish=resume;
 recording.src=clipSource(mp3);
 recording.play().catch(error=>{
  if(error.name==='AbortError')return;
  if(welcome&&cur===-1)$('guia').querySelector('small').textContent='▶ Escuchar';
  endDialogue()
 });
 return true
}
function playChapter(index){
 return playHoward(localizedClip('howard.'+index,()=>voiceovers[index]))
}
function howardHint(fieldKey){
 const localHint=howardHints[fieldKey];
 if(!localHint)return '';
 playHoward(localHint[1],voiceFor(fieldKey));
 return localHint[0]
}
const voiceCues=@@VOICE_CUES@@;
function playDialogue(cue,onEnd){
 const key=voiceCues[cue];
 if(!Object.hasOwn(voiceCues,cue))return false;
 return playHoward(howardHints[key][1],voiceFor(key),onEnd)
}
function dialogue(html){
 // Cancel pending entry if Santiago opens a menu while walking.
 if(pathway){cancelRunning();drawSantiago(x,0,false,lookLab)}
 if(stepGuide>=0){muteVoice();finishGuide()}
 $('contenido').innerHTML=html;if(!panel.open)panel.showModal();panel.scrollTop=0
}
function closePanel(){if(panel.open)panel.close()}
// Recommendations vary by chapter. The highlighted button always opens an unfinished task.
const ideasSky=[
 'Amanda me dejó una carta. Su abuela Carmen quiere ver estrellas desde casa. ¿Podré hacer un cielo con una tarjeta y una lámpara?',
 '¿Y si llevo el taller en un auto? Primero probaré las ruedas y luego cargaré las piezas.',
 'Sin luz no hay estrellas. Voy a encender una lámpara y a probar por dónde pasa la corriente.',
 'Programaré al robot para buscar las cajas. Después dibujaré un camino para la chispa.',
 'Probaré el recorrido con los ratones antes de mover las cajas. La grúa me ayudará con las más pesadas.',
 'Necesito cruzar el valle. Voy a practicar cómo mantener la altura antes de llevar el vidrio.',
 'Probaré cómo cambian los materiales. Después conectaré las luces del proyector.',
 'La lluvia dejó el camino resbaloso. Voy a probar las ruedas antes de salir por el motor.',
 'Ordenaré las tarjetas de Amanda. Si encuentro el patrón, podré enviar las piezas al lugar correcto.',
 'Si el camino se congela, llevaré las cajas por aire y haré el último tramo en auto.',
 'Antes de la feria probaré cada invento. Solo falta llevar al barrio lo que funcione.',
 'Voy a unir mis cinco piezas. Cuando encienda el proyector, el techo de Carmen se llenará de estrellas.'
];
function myGift(){
 const gameSave=readSession('cielo.v1',{}),pieces=progressState('modulos'),delivered=progressState('estreno');
 // The first visit begins with a video and a letter, following the other stories.
 if(!gameSave?.abierto&&!pieces)return openFromLab(8);
 const title=delivered?'¡Carmen ya ve las estrellas!':'El regalo para Carmen';
 const story=delivered?'La luz de tu proyector llegó hasta el techo de Carmen. Gracias a ti, Amanda pudo cumplir su promesa sin que su abuela saliera de casa.':
  pieces===5?'Ya tienes las cinco piezas. Elige el lugar y el ritmo de las luces. Pulsa Estrenar para mostrarle el cielo a Carmen.':
  'Ayuda a Amanda a construir un proyector. Elige una carpa y completa una fila de cinco retos para ganar su pieza.';
 const button=delivered?'Volver a proyectar mi cielo':pieces===5?'Preparar las luces':'Ir a la plaza';
 const n=chapter(),facts=1+pieces+delivered;
 const padlock='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 15v2"/></svg>';
 const stepList=Array.from({length:7},(_,i)=>i<facts?'<i class="listo">✓</i>':i===facts?'<i class="ahora">'+(i+1)+'</i>':'<i>'+padlock+'</i>').join('');
 dialogue(`<h2>${title}</h2><p>${story}</p>
 <button id="recorridoRegalo" onclick="window.entradaCielo='recorrido';openFromLab(8)">
  <span>Mi recorrido<small>Avance · ${facts} de 7</small></span>
  <span class="hitosRegalo" aria-hidden="true">${stepList}</span><span aria-hidden="true">→</span>
 </button>
 <button class="paso sugerido" data-objetivo="0" onclick="goToObjective(11,${pieces===5?1:0})">${badge('cielo')}<span>${button}</span><b>${pieces} / 5 piezas →</b></button>
 <div class="guiaPlan"><b>La feria del barrio</b> · ${n===12?'¡Ya llevaste la luz al barrio!':'También puedes ayudar a preparar la feria. Estos encargos se guardan por separado y puedes hacerlos después.'}</div>
 <button class="paso" onclick="showPlan()">${badge(0)}<span><small>La feria del barrio</small>${n===12?'Ver los encargos':(n+1)+' de 12 · '+chapterList[n][0]}</span><b>${n===12?'✓':'Ir →'}</b></button>`)
}
function returnToFairMission(){
 const n=window.encargoFeria?.capitulo;
 home();showPlan(chapterList[n]?.[2].some(([k,m])=>progressState(k)<m)?n:chapter())
}
function showPlan(n=chapter()){
 const [title,text,tasks]=chapterList[n];
 const places={M01:'Prensa de estrellas',P01:'Senderos de chispa',F03:'Grúa',Q01:'Materia',I01:'Observatorio',
  garaje:'Expedición',hangar:'Contratos del Hangar',maquinas:'Campaña de ratones',modulos:'Plaza de los cinco portales',estreno:'Mi invento'};
 const games=['Garaje','Pruebas de vuelo','Rutas de reparto','Circuitos','Carreras','Hangar','Circuito de ratones','Aparatos'];
 const count=tasks.map(([k,m])=>Math.min(progressState(k),m));
 const now=tasks.findIndex(([,m],i)=>count[i]<m);
 const step=i=>{
  const [k,m,j,t]=tasks[i],done=count[i]===m;
  const firstLetter=k==='M01'&&!readSession('cielo.v1',{})?.abierto;
  const destination=firstLetter?'Leer la carta de Amanda':places[k]||games[j];
  return `<button class="paso${now===i?' sugerido':''}" data-objetivo="${i}" data-sonido="enlace" onclick="goToObjective(${n},${i})">${badge(j===8?'cielo':j)}<span><small>${done?'Listo':now===i?'Ahora':'Otra tarea'} · ${destination}</small>${t}</span><b>${count[i]} / ${m} ${done?'✓':'→'}</b></button>`
 };
 // Narrate the highlighted task and skip completed steps.
 const clip=({2:'feria-luz',4:'feria-cajas',10:'feria-ensayo',11:voiceProjector()})[n];
 const listen=n===11?now>=0:now===0&&n!==0;
 const idea=n===0&&progressState('estreno')?'¡A Carmen le encantaron las estrellas! Voy a hacer más tarjetas para compartirlas con el barrio.':ideasSky[n];
 const proposal=n<12?`<p class="ideaSantiago"><b>Santiago</b>　«${idea}»</p>`:'';
 const action=now>=0?step(now):n===12?
  '<button class="paso sugerido" onclick="goToObjective(11,1)">✦ Volver a encender mi proyector →</button>':
  `<button class="paso sugerido" onclick="showPlan()">✓ Capítulo completo · ${chapter()===12?'Ver el final':'Ir a mi siguiente tarea'} →</button>`;
 dialogue(`<h2>${n<12?'Feria '+(n+1)+' · '+title:'¡Tu taller iluminó la feria!'}</h2>
 ${proposal}${action}
 ${listen?`<button class="escuchaPlan" onclick="${clip?"howardHint('"+clip+"')":'playChapter('+n+')'}">▶ Escuchar a Howard</button>`:''}
 <p class="guiaPlan">${n===12?text:'Para regresar, abre <b>El cielo de bolsillo</b> en el laboratorio y elige <b>La feria del barrio</b>.'}</p>
 ${tasks.map((_,i)=>i===now?'':step(i)).join('')}
 <details><summary>Los doce capítulos</summary>${chapterList.slice(0,12).map(([tit,,tt],i)=>`<button class="paso" data-sonido="pista" onclick="showPlan(${i})">${badge(['cielo',0,7,2,6,5,7,4,'cielo',5,6,'cielo'][i])}<span>${i+1}. ${tit}</span><b>${tt.every(([k,m])=>progressState(k)>=m)?'✓':'Ver'}</b></button>`).join('')}</details>`)
}
function goToObjective(n,i){
 const [k,m,j]=chapterList[n][2][i];
 if(j===8&&/^[MFQPI]\d\d$/.test(k))window.encargoFeria={grupo:k,cantidad:m,capitulo:n};
 const actions={hangar:'#contracts',maquinas:'#journey',garaje:'#expedicion',g0:'#missions',g5:'#missions'};
 if(actions[k]||j===8){
  game.onload=()=>{
   const w=game.contentWindow;
   if(!w.document.body?.children.length)return;
   game.onload=null;
   if(j===8&&w.document.getElementById('introCielo')?.open)return;
   if(actions[k])w.document.querySelector(actions[k])?.onclick();
   else if(k==='estreno')w.benchView();
   else if(k==='modulos')w.square();
   else if(!w.document.getElementById('carta')){
    const ids=Array.from({length:5},(_,z)=>k+'-0'+(z+1));
    const p=readSession('cielo.v1',{});w.localPlay(ids.find(id=>!p?.resueltos?.includes(id))||ids[0])
   }
  }
 }
 openFromLab(j)
}
function markStation(){
 [...$('estaciones').children].forEach((b,i)=>b.classList.toggle('elegido',i===selection));
}
function refreshLab(){
 if(stepGuide>=0)muteVoice();
 welcome='';faceGuide();
 $("santiago").style.bottom="";
 const n=chapter(),[t,p,targets]=chapterList[n];
 $('capitulo').textContent='HOWARD　 /　'+(n<12?'CAPÍTULO '+(n+1)+' DE 12　·　':'')+t.toUpperCase();
 $('parlamento').textContent=p;$('charla').textContent='Voz · '+(activeVoice?'Sí':'No');
 $('seguir').textContent=n<12?'Mi misión →':'Ver el final';
 markStation();describeWindowData();
 drawSantiago(x,0,false,x>680?-1:1)
}
function openFromLab(j){
 closePanel();cancelRunning();muteVoice();saveJourney();lab.hidden=true;map=false;openGame(j)
}
function seeMap(localActive){
 cancelRunning();muteVoice();map=localActive;closePanel();lab.inert=localActive;workshop.hidden=!localActive;draw();
 if(localActive)$('regreso').focus();else{refreshLab();$('mapa').focus()}
}
let destinationLab=null,airLab=false,entryLab=false,lookLab=-1,lastLab=0,sumLab=0,drawingLab=0;
function cancelRunning(){
 cancelAnimationFrame(pathway);pathway=0;
 destinationLab=null;airLab=false;entryLab=false;lastLab=0;sumLab=0;drawingLab=0;
 $('santiago').style.bottom=''
}
function walk(toward,enter=false){
 let goal;
 if(enDome){
  chooseWindowData(toward);
  goal=windowsDome[toward].offsetLeft+windowsDome[toward].offsetWidth/2
 }else{
  selection=toward;entryLab=enter;
  markStation();
  goal=Math.max(270,Math.min(1096,stations[toward][1]))
 }
 lookLab=Math.sign(goal-x)||lookLab;
 const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.abs(x-goal)*1.6;
 destinationLab={inicio:performance.now(),partida:x,meta:goal,duracion:duration};
 if(!pathway)pathway=requestAnimationFrame(stepLab)
}
function jumpLab(){
 if(map||airLab||lab.hidden||caseData>=0||panel.open)return;
 engineJumps.reiniciar(x,600);engineJumps.plataforma(0,1366,600);engineJumps.paso(0,1);
 effect("salto");airLab=true;lastLab=performance.now();sumLab=0;
 if(!pathway)pathway=requestAnimationFrame(stepLab)
}
function stepLab(t){
 pathway=0;
 if(destinationLab){
  const {inicio:startPoint,partida:gameSave,meta:goal,duracion:duration}=destinationLab;
  const u=duration?Math.min(1,Math.max(0,(t-startPoint)/duration)):1;
  x=gameSave+(goal-gameSave)*u;
  if(u===1){destinationLab=null;if(!enDome)saveJourney()}
 }
 if(airLab){
  sumLab+=Math.max(0,Math.min(t-lastLab,90));lastLab=t;
  while(sumLab>=1000/120){engineJumps.paso(0,0);sumLab-=1000/120}
  airLab=engineJumps.suelo()<0
 }
 const height=airLab?600-engineJumps.pos_y():0;
 if(t-drawingLab>=1000/48||(!destinationLab&&!airLab)){
  $('santiago').style.bottom=airLab?(158+height)+'px':'';
  drawSantiago(x,t/64,!!destinationLab,lookLab,Math.min(1,height/126));drawingLab=t
 }
 if(destinationLab||airLab)pathway=requestAnimationFrame(stepLab);
 else if(entryLab){entryLab=false;openStation(selection)}
}
// Saving on exit preserves the restore point Santiago created with “Guardar”.
function saveAndExit(){
 if(cur!==9||window.actualizaciones?.ocupado)return false;
 saveJourney();
 if(!retrySaved())return false;
 if(location.protocol==='file:')window.close();
 return true
}
function saveGame(){
 const n=chapter(),fieldKey='tallerInventosRemake.manual';
 let ok=false;
 if(saveJourney()&&retrySaved()){
  try{
   const copy=window.backup.leerManual();
   if(copy['tallerInventosRemake.'+journeyStorageKey]&&Object.values(copy).every(v=>typeof v==='string')){
    const previous=localStorage.getItem(fieldKey);
    ok=saveLocal(fieldKey,{copia:copy,cap:n,x,zona:selection});
    if(!ok&&previous!==null)localStorage.setItem(fieldKey,previous)
   }
  }catch{ok=false}
 }
 const challenges=k=>{const a=readSession(k+'.v1',{})?.[k==='cielo'?'resueltos':'ganados'];return Array.isArray(a)?a.length:0};
 dialogue(`<h2>${ok?'Partida guardada':'No se pudo guardar la partida'}</h2>
 ${ok?`<img class="ilustracion" alt="Despacho de Howard" src="data:image/png;base64,@@DESPACHO@@"><p>${chapterList[n][0]} · ${totalWon()} de ${totalChallenges} retos y ${['garaje','hangar','maquinas'].reduce((v,k)=>v+marksExtra(k).length,0)} de 48 etapas.</p>
 <p>El cielo de bolsillo · ${challenges('cielo')}/1.000　 El tren de papel · ${challenges('tren')}/400　 La ciudad de tinta · ${challenges('tinta')}/400</p>
 <p>Vuelve a abrir el taller desde el mismo lugar. Esta copia incluye fotos y fichas. El diario, la actividad y el borrador de tu ficha se guardan por separado.</p>`:
 '<p>Mantén esta ventana abierta. Revisa si el navegador permite guardar y si queda espacio disponible.</p><button onclick="saveGame()">Reintentar</button>'}
 <button class="encender" onclick="closePanel()">Seguir jugando</button>`);
 return ok
}
function recovery(){
 const data=readLocal('tallerInventosRemake.manual',null);
 if(!data?.copia||!chapterList[data.cap]){saveGame();return}
 dialogue(`<h2>Partida de Santiago</h2><p>Tu progreso se guarda automáticamente. «Guardar ahora» reemplaza tu copia anterior. Con «Recuperar copia» volverás al punto guardado en «${chapterList[data.cap][0]}».</p><button class="encender" onclick="saveGame()">Guardar ahora</button> <button onclick="requestRecover()">Recuperar copia</button>`)
}
function requestRecover(){
 dialogue('<h2>¿Volver a tu partida guardada?</h2><p>Se reemplazarán tu avance, diseños, fotos y fichas por los de la copia. Pueden volver fotos y fichas borradas. Tu diario, tu actividad y el borrador de tu ficha se conservarán como están.</p><button onclick="closePanel()">Cancelar</button> <button onclick="recoverManual()">Sí, recuperar</button>')
}
function recoverManual(){
 const copy=readLocal('tallerInventosRemake.manual',null)?.copia;
 if(!copy?.['tallerInventosRemake.'+journeyStorageKey]||Object.values(copy).some(v=>typeof v!=='string')){
  dialogue('<h2>No se pudo recuperar</h2><p>La copia está incompleta. Tu partida sigue igual.</p>');return
 }
 try{
  window.backup.recuperarManual(copy);
  location.reload()
 }catch{
  dialogue('<h2>No se pudo recuperar</h2><p>Revisa la copia y el espacio disponible. Mantén el juego abierto.</p>')
 }
}
// Keep the artwork and the walking coordinates in the same 1366-unit space.
// On touch screens, the extra height goes to controls above and below the scene.
function touchLayout(){
 if(!window.matchMedia?.('(any-pointer: coarse)').matches)return;
 const fitTouch=()=>{
  const {width,height}=document.documentElement.getBoundingClientRect();
  if(!width||!height)return;
  const margin=Math.min(660,Math.max(0,(height*1366/width-768)/2));
  lab.style.setProperty('--extra',margin+'px');
  const frame=game.contentDocument?.documentElement;
  if(frame&&game.clientWidth){
   frame.style.setProperty('--stage-height',Math.floor(1366*game.clientHeight/game.clientWidth)+'px')
  }
  if(stepGuide>=0&&!lab.hidden)illuminateStep(stepGuide)
 };
 game.addEventListener('load',fitTouch);
 window.addEventListener('resize',fitTouch);
 fitTouch();
 for(const button of lab.querySelectorAll('[data-walk]'))button.onclick=()=>{
  const d=Number(button.dataset.walk);
  if(enDome)walk(Math.max(0,Math.min(windowsDome.length-1,placeDome+d)));
  else stepStation(d)
 };
 $('jumpTouch').onclick=jumpLab;
 $('enterTouch').onclick=()=>enDome?announceStory():walk(selection,true)
}
function stepStation(delta){
 walk(selection===4?(delta<0?1:2):Math.max(0,Math.min(3,selection+delta)))
}
function startLab(){
 prepareObservatory();
 touchLayout();
 $('estaciones').innerHTML=stations.map(([name,x,y],i)=>`<button aria-label="${name}" data-puerta="${i}" style="left:${x}px;top:${y}px;${i===4?'height:96px;':''}" onclick="walk(${i},true)"><span>${name}</span></button>`).join('');
 $('mapa').onclick=()=>seeMap(true);$('regreso').onclick=()=>seeMap(false);
 $('mapaTren').onclick=()=>openBook('tren','mapa');
 $('mapaTinta').onclick=()=>openBook('tinta','mapa');
 $('mapaLibre').onclick=()=>openGame(10);
 workshop.onclick=e=>{if(e.target===workshop)seeMap(false)};
 $('consola').onclick=()=>openFromLab(9);$('disco').onclick=recovery;
 $('plan').onclick=chooseMission;$('seguir').onclick=()=>{
  if(enDome)return goDownToLab();
  if(welcome){muteVoice();refreshLab()}
  if(!storyChosen())chooseMission();
  else if(isActive!=='cielo')openBook(isActive,voiceFinalBook()?'obra':'inicio');
  else if(progressState('modulos')===5&&!progressState('estreno'))goToObjective(11,1);
  else myGift()
 };
 $('guia').onclick=()=>{if(!activeVoice)$('charla').click();else narrateOrder()};
 $('charla').onclick=()=>{activeVoice=!activeVoice;saveSession('voz',activeVoice);muteVoice();$('charla').textContent='Voz · '+(activeVoice?'Sí':'No');if(activeVoice)narrateOrder();else if(welcome==='bienvenida-inicio')illuminateStep(0)};
 window.addEventListener('keydown',e=>{
  if(caseData>=0||cur!==-1||!$('intro').hidden||panel.open)return;
  if(map){if(e.key==='Escape')seeMap(false);return}
  if(lab.hidden||e.repeat)return;
  if(e.key==='Enter'&&document.activeElement?.tagName==='BUTTON')return;
  if(enDome){keysDome(e);return}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();document.activeElement?.blur();stepStation(e.key==='ArrowLeft'?-1:1);return}
  let d={ArrowUp:4,ArrowDown:2,Enter:selection}[e.key];
  if(d!=null){e.preventDefault();document.activeElement?.blur();walk(d,e.key==='Enter'||e.key==='ArrowUp')}
 });
 workshop.hidden=true;lab.hidden=false;refreshLab()
}
function backToLab(){
 delete window.encargoFeria;
 map=false;lab.hidden=false;lab.inert=false;workshop.hidden=true;refreshLab()
}
