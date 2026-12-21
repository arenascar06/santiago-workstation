let historyLog=[],result=null,speed=430;
function localPlay(id,reset=false){
 silenceReading();stopPlayback();practiceMode=false;historyLog=[];result=null;
 current=levels.get(id);if(!current){square();return}
 door=id[0];player.abierto=true;player.aplazados=player.aplazados.filter(x=>x!==id);
 // Reviewing a solution preserves Santiago's unfinished challenge.
 if(reset||!player.borradores[id]?.cerrado)player.ultimo=id;
 if(reset||!player.borradores[id])player.borradores[id]={a:{},pista:0,demo:false,variantes:[],id:++player.intento};
 trial=player.borradores[id];save();editor();window.scrollTo(0,0)
}
function edit(obj){
 if(!current||practiceMode||trial.cerrado||json(obj)===json(trial.a))return;
 stopPlayback();
 historyLog.push(trial.a);if(historyLog.length>64)historyLog.shift();
 apply(obj)
}
function apply(obj){
 trial.a=obj;result=null;
 const trialRun=paint();
 if(trialRun?.ok)markComplete(trialRun);else save()
}
function adjust(input,route,writing=false){
 if(!current||practiceMode||trial.cerrado)return;
 if(input.value===''){if(!writing)paint();return}
 const number=input.type==='number';
 if(number&&(input.valueAsNumber<+input.min||input.valueAsNumber>+input.max||(!Number.isInteger(input.valueAsNumber)&&!(current.id.startsWith('M09')&&input.valueAsNumber%0.5===0)))){
  if(writing)return;
  const note='Elige un valor entre '+input.min+' y '+input.max+'.';paint();message(note);return
 }
 const newValue=structuredClone(trial.a);let p=newValue;
 for(let i=0;i<route.length-1;i++)p=p[route[i]]??=(typeof route[i+1]==='number'?[]:{});
 p[route.at(-1)]=number?input.valueAsNumber:JSON.parse(input.value);
 // Allow multi-digit input without replacing the control in the middle of an answer.
 if(!writing||model(current,newValue).ok)edit(newValue)
}
function undo(){
 if(!historyLog.length||practiceMode||trial.cerrado)return;
 stopPlayback();apply(historyLog.pop())
}
function defer(){if(!player.resueltos.includes(current.id))add(player,'aplazados',current.id);save();localNext()}
function localNext(){
 const k=current.id.slice(0,3),rows=scriptData.juegos[k].misiones;
 const row=rows.find(m=>m.escenarios.includes(current.id)).escenarios;
 // After a win, return to the gaps in the same row even if Santiago started at the end.
 const pending=trial.cerrado&&(upcoming(player,current.id,row)||row.find(id=>!player.resueltos.includes(id)));
 const id=pending||upcoming(player,current.id,rows.flatMap(m=>m.escenarios));id?localPlay(id):bench(k)
}
function message(text){el('nota').textContent=text}
function localHint(){
 trial.pista=Math.min(2,trial.pista+1);save();
 message(current['pista'+trial.pista]);el('pista').textContent=trial.pista===2?'Pista 2':'Otra pista'
}
function read(){
 if(player.resueltos.includes(current.id)){
  add(player,'leidos',current.id);save();message(current.explica)
 }
}
function demo(){
 silenceReading();stopPlayback();result=null;practiceMode=!practiceMode;
 if(practiceMode){trial.demo=true;add(player,'demostrados',current.id);save()}
 editor();if(practiceMode)rehearse()
}
function visibleSteps(finished){
 el('guia').className=finished?'rutaCielo completa':'rutaCielo';
 el('fase').textContent=finished?'¡Reto resuelto!':practiceMode?'Ejemplo de Amanda':'Tu turno';
 const helpActive=!finished&&!practiceMode;
 const m=scriptData.juegos[current.id.slice(0,3)].misiones.find(m=>m.escenarios.includes(current.id));
 const facts=m.escenarios.filter(id=>player.resueltos.includes(id)).length;
 const r=summary(player),piece=scriptData.salas[door].modulo;
 const own=r.modulos.includes(door);
 if(helpActive)el('fase').textContent='Tu turno · '+testPocketSky(m);
 el('metaPieza').textContent=practiceMode?'EJEMPLO · SIN PUNTOS':piece+(own?' ✓':'')+' · '+facts+' / 5';
 el('filaPruebas').innerHTML=m.escenarios.map(id=>`<i class="${player.resueltos.includes(id)?'ganada':id===current.id?'esta':''}"></i>`).join('');
 el('motivoPieza').textContent=finished&&facts===5?usesSky[door]:projectsSky[current.id.slice(0,3)][0];
 const fair=finished&&facts===5?orderSky():null;
 const delivery=fair&&!fair.pendiente&&fair.ids.includes(current.id);
 el('rumboPieza').innerHTML=finished&&facts===5?delivery?buttonFair(fair):continuePlaySky(r):'';
 el('miniAlternar').hidden=!helpActive;
 el('miniCielo').hidden=!helpActive;
 if(helpActive)showMini();
 else el('gesto').textContent=finished?'Pulsa Siguiente. '+(facts===4?'Falta un reto':'Faltan '+(5-facts)+' retos')+(own?' para cerrar esta fila.':' para conseguir la pieza.'):
  'Observa los pasos. Vuelve a tu diseño cuando quieras.';
 if(finished&&facts===5)el('gesto').textContent=delivery?'¡Encargo de la feria listo! Vuelve a tu misión.':player.estreno?'Prueba otro cielo para Carmen o sigue jugando.':r.modulos.length===5?'¡Las cinco piezas están en la caja! Vamos a casa de Carmen.':'¡Fila completa! Pulsa el botón dorado para buscar otra pieza.';
 el('sig').className=finished&&facts<5?'oro resaltar':'';
 el('reset').textContent=finished?'Repetir':'Reiniciar';
 el('luego').hidden=finished;
 el('pista').hidden=finished||practiceMode;
 el('reset').disabled=practiceMode;
 el('montaje').inert=finished||practiceMode;
 el('undo').disabled=finished||practiceMode||!historyLog.length
}
function editor(){
 stepMini=0;miniClosed=false;
 const b=scriptData.juegos[current.id.slice(0,3)];
 zone.innerHTML=`<div class="barra"><button onclick="bench('${b.id}')">← ${b.nombre}</button><h3>${current.id} · ${esc(current.nombre)}</h3><button id="sig" onclick="localNext()">Siguiente →</button></div>
 <div class="zona tallerCielo"><article class="panel">
 <div id="guia">${effectProjector(door)}<div><strong id="fase"></strong><div id="gesto"></div></div><div id="rumboPieza"></div><button id="miniAlternar" aria-controls="miniCielo" onclick="toggleMini()">Dibujo</button></div>
 <div id="miniCielo">
 <div id="miniDibujo"></div>
 <div class="miniMandos"><small id="miniTexto"></small><div id="miniIdea" aria-live="polite"></div>
 <div><button id="miniAtras" aria-label="Paso anterior del dibujo" onclick="showMini(stepMini-1)">‹</button>
 <button class="primario" id="miniAvanza" onclick="showMini((stepMini+1)%3)"></button>
 <button id="miniIr" onclick="goToControlRoom()">A mi reto ↓</button></div></div>
 </div>
 <div id="lecturaPremio" hidden></div><div id="montaje" data-juego="${b.id}"></div></article>
 <aside><div class="fichaProyecto"><small id="metaPieza"></small><div id="filaPruebas" aria-hidden="true"></div><p id="motivoPieza"></p></div><p id="consigna">${esc(current.consigna.replace('y pulsa FIN.', 'y termina con la última palabra de algún verso del archivo.'))}</p>
 <div id="nota" role="status" class="aviso"></div><div class="fila">
 <button id="pista" onclick="localHint()">Pista ${trial.pista?'2':'1'}</button>
 <button id="demo" onclick="demo()">${practiceMode?'Volver a mi diseño':'Ver solución'}</button>
 <button id="leer" onclick="read()" ${player.resueltos.includes(current.id)?'':'hidden'}>Releer</button></div>
 <details><summary>Cómo funciona</summary><p>${esc(b.encargo)}</p><p>${esc(b.ayuda)}</p><p>${esc(b.regla)}</p></details>
 <div id="traza"></div><input type="range" aria-label="Paso de la prueba" hidden min="0" value="0" id="paso" oninput="manualStep(+this.value)">
 <div id="premio"></div></aside></div>
 <div id="fiesta" aria-hidden="true"></div><div class="acciones">
 <button class="primario" id="previa" onclick="rehearse()">Ver recorrido</button><button id="avanzar" onclick="manualStep()">Paso</button><button id="pausa" onclick="pause()">Pausa</button>
 <select aria-label="Velocidad" onchange="speed=+this.value"><option value="430">Normal</option><option value="110">Rápido</option><option value="850">Lento</option></select>
 <button id="undo" onclick="undo()">Deshacer</button><button id="reset" onclick="localPlay('${current.id}',true)">Reiniciar</button><button id="luego" onclick="defer()">Aplazar</button></div>`;
 zone.querySelector('.acciones select').value=speed;
 const trialRun=paint();
 if(trialRun?.ok&&!practiceMode&&!trial.cerrado)markComplete(trialRun)
}
function paint(){
 const m=el('montaje'),y=m.scrollTop;
 try{
  const r=model(current,practiceMode?current.solucion:trial.a);
  m.innerHTML=r.html;m.scrollTop=y;visibleSteps(!practiceMode&&trial.cerrado);
  if(!m.innerHTML)throw Error('tablero');
  let drag=null;
  for(const b of m.querySelectorAll('[data-origen]'))b.ondragstart=ev=>{drag=b;ev.dataTransfer.setData('text/plain',b.dataset.origen)};
  for(const destination of m.querySelectorAll('[data-destino]')){
   destination.ondragover=ev=>ev.preventDefault();
   destination.ondrop=ev=>{ev.preventDefault();if(drag&&drag.dataset.origen===destination.dataset.destino)drag.click();drag=null}
  }
  message(practiceMode?'Tu diseño sigue guardado. El ejemplo no suma puntos.':trial.cerrado?'Ya completaste este reto.':Object.keys(trial.a).length&&r.mensaje?r.mensaje:'Cada cambio se comprueba solo. Cuando aciertes, aparecerá una estrella.');
  el('premio').innerHTML='';el('fiesta').innerHTML='';
  el('traza').textContent='';el('paso').hidden=true;
  el('pausa').textContent='Pausa';el('previa').disabled=false;el('pausa').disabled=true;
  return r
 }catch(err){m.textContent='No se pudo leer el montaje. Prueba Reiniciar o vuelve a la lista.';message('Tu progreso anterior sigue disponible.');console.error(err)}
}
function prepare(r=model(current,practiceMode?current.solucion:trial.a)){
 r.pasos=(r.pasos||[]).slice(0,512);
 if(!r.pasos.length)r.pasos=[r.mensaje||'Comprueba las piezas'];
 if(!practiceMode&&!trial.cerrado&&Object.keys(trial.a).length&&trial.variantes.length<2){
  const v=json(trial.a);
  if(!trial.variantes.includes(v)){trial.variantes.push(v);if(!r.ok)save()}
 }
 result=r;el('paso').max=r.pasos.length;el('paso').hidden=false;showStep(0)
}
function showStep(n){
 const r=result;
 if(!r)return;
 if(r.cuadros?.[n]&&el('vistaPaso'))el('vistaPaso').innerHTML=r.cuadros[n];
 el('paso').value=n;
 el('traza').textContent=n+' / '+r.pasos.length+'　'+(n?r.pasos[n-1]:'Inicio');
 if(n===r.pasos.length)message(practiceMode?current.explica:r.mensaje||'Compara el resultado con la meta.')
}
function manualStep(index){
 stopPlayback();if(!result)prepare();
 result.pausa=true;
 el('previa').disabled=false;el('pausa').disabled=false;el('pausa').textContent='Continuar';
 showStep(index??(+el('paso').value+1)%(result.pasos.length+1))
}
function pause(){
 stopPlayback();if(!result)return;
 el('pausa').textContent='Continuar';el('previa').disabled=false;
 if(result.pausa){result.pausa=false;playAudio();return}
 result.pausa=true;message('En pausa. Pulsa Continuar o cambia el diseño.')
}
function playAudio(){
 const g=generation,r=result;
 if(+el('paso').value===r.pasos.length)showStep(0);
 el('pausa').disabled=false;el('pausa').textContent='Pausa';el('previa').disabled=true;
 function tick(){
  if(g!==generation||r!==result)return;
  let n=Math.min(+el('paso').value+1,r.pasos.length);
  showStep(n);
  if(n<r.pasos.length)timer=setTimeout(tick,Math.min(speed,6000/r.pasos.length));
  else{el('previa').disabled=false;el('pausa').disabled=true}
 }
 timer=setTimeout(tick,Math.min(speed,300))
}
function rehearse(){
 if(!current)return;
 stopPlayback();prepare();playAudio()
}
function celebrate(){
 const palette=['#ffe689','#fa8365','#6be5d3','#d9bcff','#fdf3e5'];
 el('fiesta').innerHTML='<div class="confeti">'+series(45).map(i=>'<i style="left:'+(i*37%100)+'%;background:'+palette[i%5]+';animation-delay:'+(i*83%410)+'ms;--h:'+(i*31%180-90)+'px"></i>').join('')+'</div>';
}
function markComplete(trialRun){
 if(!current||practiceMode||trial.cerrado||!trialRun.ok)return;
 stopPlayback();prepare(trialRun);showStep(result.pasos.length);
 const before=summary(player),id=current.id,k=id.slice(0,3),b=scriptData.juegos[k];
 solve(player,id,trial);save();
 parent.logActivity?.('El cielo de bolsillo','reto',id,'Resolviste «'+current.nombre+'».');
 const r=summary(player),m=b.misiones.find(m=>m.escenarios.includes(id));
 visibleSteps(true);el('leer').hidden=false;
 const newItems=r.puntos-before.puntos;
 if(newItems){celebrate();if(parent.effect)parent.effect('logro');else sound(4)}
 el('fase').textContent=newItems?'★ ¡Reto resuelto! +'+newItems+' puntos':'★ ¡Lo lograste otra vez!';
 message(equal(trial.a,current.solucion)?current.explica:'También funciona tu solución. '+trialRun.mensaje);
 let rewardsNewItems=rewards.filter(p=>r.logros.includes(p.id)&&!before.logros.includes(p.id)).map(p=>p.nombre);
 const newItemMission=r.cerradas.includes(m.id)&&!before.cerradas.includes(m.id);
 const newItemModuleData=r.modulos.length>before.modulos.length;
 const takes=[];
 if(newItemMission)takes.push(m.escena_de_cierre);
 if(newItemModuleData)takes.push(letterWon(r.modulos.length));
 el('premio').innerHTML=(r.piezas.includes(k)&&!before.piezas.includes(k)?`<p>★ ${b.pieza} · ${b.cierre}</p>`:'')+
  (newItemModuleData?`<p>Pieza del proyector · ${scriptData.salas[k[0]].modulo}</p>`:'')+
  (rewardsNewItems.length?'<b>★ '+rewardsNewItems.join(' · ')+'</b>':'');
 if(takes.length){
  el('lecturaPremio').innerHTML=narrativeSky(takes,'repetirPremio',newItemModuleData?hintLetter(r.modulos.length):'','Recuerdo de la fila · '+testPocketSky(m));
  el('lecturaPremio').hidden=false;
  narrate(takes)
 }
 el('nota').scrollIntoView({block:'nearest'})
}
