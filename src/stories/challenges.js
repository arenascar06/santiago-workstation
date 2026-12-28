function currentChallenge(){return currentBook}
function currentGame(){return gameSave.borradores[currentBook.id]||{}}
function evaluateBook(a){return story==='tren'?boardTrain(currentBook,a):boardInk(currentBook,a)}
function challengeWords(e){return story==='tren'&&typeof trWordplay==='function'?trWordplay(e):null}
function playChallenge(id,review=false){
 const e=challengeCatalog.get(id);
 if(!e||!e.datos)return bookMap();
 currentBook=e;historyEdition=[];victory=false;exampleBook=false;
 if(!review||!hasDraftPending()){
  gameSave.ultimo=id;gameSave.vista='reto';saveStory()
 }
 const lesson=challengeWords(e),b=benchFor(id),cap=chaptersBook[Math.min(11,summaryBook().capitulos)];
 const slot=book.elecciones[cap.id].bancos.indexOf(b.id),task=slot<0||id!==challengeChapter(b.id)?'':routeBook[cap.id][2+slot];
 pageData(`<div class="retoLibro"><section class="papel"><div class="renglon"><span class="etiqueta">${stationFor(id).sitio}　·　${esc(b.nombre)}　·　${id}</span><button onclick="listChallenges('${b.id}')">Otros retos</button></div>
 <h2>${esc(e.nombre)}</h2><p class="consigna">${esc(lesson?.instruction||e.consigna)}</p>
 <div id="mesaHistoria"></div>
 <div id="controlesReto" class="linea">
 <button id="atrasLibro" data-sonido="pieza" onclick="undoEdition()">↶ Deshacer</button>
 <button id="limpiarLibro" data-sonido="pieza" onclick="setValue({})">Reiniciar</button>
 <button id="revisarLibro" onclick="orientChallenge()">¿Qué me falta?</button></div>
 </section>
 <aside class="panelLibro"><div id="guiaReto"><div id="arteReto"></div>${task?`<p class="encargoReto"><b>${story==='tren'?'Para la radio':'Para el mural'} · ${slot+1} de 2</b><br> ${esc(task)}</p>`:'' }<p class="accion">${esc(b.accion)}</p>
 <details><summary>Reglas y meta</summary><p>${esc(lesson?.rule||b.regla)}</p></details>
 <div class="corte"></div><button id="pistaReto" data-sonido="pista" onclick="requestHint()">Ver pista</button>
 <button id="muestraReto" data-sonido="enlace" onclick="toggleExample()">Ver un ejemplo</button>
 <p id="pistaTexto" aria-live="polite"></p></div>
 <div id="veredicto" role="status"></div>
 <button id="regresarCapitulo" onclick="chapterView()">Volver a mi misión</button>
 </aside></div>`);
 drawEdition()
}
function fieldsBook(){
 const fields=elem('mesaHistoria').querySelectorAll?.('button[aria-pressed],select,[role=button][aria-pressed],.tiSello,.trFicha,.trNota')||[];
 const caption=node=>node&&(window.sourceText?.(node)??node.textContent);
 return Array.from(fields,b=>[b,b.tagName==='SELECT'?caption(b.selectedOptions[0]):(b.getAttribute('aria-pressed')||'')+caption(b)])
}
function answerVisualBook(state,before){
 const area=elem('arteReto');
 if(!area||typeof thumbnailBook!=='function')return;
 const series=book.series.find(s=>s.retos.includes(currentBook.id));
 const caption=exampleBook?'Ejemplo':series.fase+' · '+(series.retos.indexOf(currentBook.id)+1)+'/5';
 const drawing=currentBook.id.startsWith('A02')&&typeof tiThumbnail==='function'?tiThumbnail(currentBook,state):thumbnailBook(currentBook,'mesa',state);
 area.innerHTML=drawing+'<div><span class="etiqueta">Cómo jugar</span><strong>'+esc(caption)+'</strong></div>';
 // Highlight the effect of the choice on the workbench without moving controls under the pen.
 if(!before.length)return;
 for(const [i,[b,value]] of fieldsBook().entries()){
  if(before[i]?.[1]!==value&&b.getAttribute('aria-pressed')!=='false')b.classList.add('edicionReciente')
 }
}
function drawEdition(){
 stopTrain();
 const a=exampleBook?currentBook.solucion:currentGame();
 let board;
 try{board=evaluateBook(a)}catch{
  elem('mesaHistoria').innerHTML='<p>Esta mesa no se pudo abrir. Puedes reiniciarla o elegir otro reto.</p>';return
 }
 const before=fieldsBook();
 elem('mesaHistoria').innerHTML=board.html;
 answerVisualBook(a,before);
 elem('mesaHistoria').inert=exampleBook;
 elem('atrasLibro').disabled=!historyEdition.length||exampleBook;
 elem('limpiarLibro').disabled=exampleBook;
 elem('revisarLibro').disabled=exampleBook;
 elem('veredicto').textContent='';
 return board
}
function setValue(a,saveUndo=true){
 if(!currentBook||victory||exampleBook)return;
 if(saveUndo){historyEdition.push(structuredClone(currentGame()));if(historyEdition.length>80)historyEdition.shift()}
 // A replay from the timeline must not replace an unfinished mission on resume.
 if(!hasDraftPending()||!gameSave.ganados.includes(currentBook.id))gameSave.ultimo=currentBook.id;
 gameSave.borradores[currentBook.id]=structuredClone(a);
 const board=drawEdition();
 if(board?.ok)celebrateChallenge();
 else saveStory()
}
function undoEdition(){if(historyEdition.length)setValue(historyEdition.pop(),false)}
function orientChallenge(){
 if(exampleBook||victory)return;
 const t=evaluateBook(currentGame());
 elem('veredicto').textContent=t.ok?'Prueba otra idea para practicar.':t.mensaje||currentBook.pista1
}
function requestHint(){
 const e=currentBook,n=gameSave.ayudas[e.id]===1?2:1;
 gameSave.ayudas[e.id]=n;
 const lesson=challengeWords(e);
 elem('pistaTexto').textContent=n===1?lesson?.hint||e.pista1:lesson?.hint2||e.pista2;
 elem('pistaReto').textContent=n===1?'Otra pista':'Primera pista';
 saveStory()
}
function toggleExample(){
 exampleBook=!exampleBook;
 elem('muestraReto').textContent=exampleBook?'Volver a mi intento':'Ver un ejemplo';
 elem('pistaTexto').textContent=exampleBook?challengeWords(currentBook)?.example?.(currentBook.solucion)||'Ejemplo de solución. '+currentBook.explica:'Tu intento sigue aquí.';
 elem('pistaReto').disabled=exampleBook;
 drawEdition()
}
function celebrateChallenge(){
 if(victory||exampleBook)return;
 if(typeof parent!=='undefined')parent.effect?.('logro');
 victory=true;
 const id=currentBook.id,b=benchFor(id),prior=summaryBook();
 if(typeof parent!=='undefined')parent.logActivity?.(bookProfile.titulo,'reto',id,'Resolviste «'+currentBook.nombre+'».');
 const repeated=gameSave.ganados.includes(id);
 if(!repeated)gameSave.ganados.push(id);
 else gameSave.repetido=true;
 if(gameSave.ayudas[id])gameSave.conPista=true;
 gameSave.creaciones[id]=structuredClone(currentGame());
 const changes=summaryBook(),rewards=[];
 const newEntries=changes.series.filter(k=>!prior.series.includes(k));
 for(const s of newEntries){
  const postcard=book.series.find(f=>f.id===s);
  rewards.push('Postal · '+postcard.voz+' dice «'+postcard.parlamento+'»')
 }
 if(changes.piezas.length>prior.piezas.length)rewards.push('Pieza · '+b.pieza);
 const others=b.escenarios.filter(e=>!gameSave.ganados.includes(e.id));
 const upcoming=others.find(e=>e.id>id)||others[0];
 const cap=chaptersBook[Math.min(11,changes.capitulos)],q=book.elecciones[cap.id];
 const pending=q.bancos.find(k=>!changes.conteo[k]),step=q.bancos.indexOf(b.id);
 const route=routeBook[cap.id],keepGoing=step<0?'':pending?route[2+q.bancos.indexOf(pending)]:route[1];
 const ending=changes.capitulos===12;
 const destination=step<0?'chapterView()':pending?`playChallenge('${challengeChapter(pending)}')`:'chapterView()';
 const action=step<0?(ending?'Ver el final':'Volver al cuento'):pending?goToWorkshop(pending):'Elegir qué pasa';
 if(!hasDraftPending())gameSave.vista='capitulo';
 const savedValue=saveStory();
 elem('guiaReto').hidden=true;
 elem('regresarCapitulo').hidden=step<0||!pending;
 elem('controlesReto').hidden=true;elem('mesaHistoria').inert=true;
 elem('veredicto').innerHTML=`<div class="ganaste"><h2>¡Lo lograste!</h2>
 ${step<0?'':`<p>${esc(id===challengeChapter(b.id)?route[4+step]:'Guardaste «'+currentBook.nombre+'».')}</p>${sampleCreation(id)}<b>${esc(keepGoing)}</b>`}
 <button class="primario" id="avanzarReto" data-sonido="enlace" onclick="${destination}">${action} →</button>
 <p>${repeated?(savedValue?'Ya habías ganado este reto. Tu nueva versión quedó guardada.':'Tu nueva versión solo durará esta sesión.'):'+'+(changes.puntos-prior.puntos)+' puntos'}</p>${rewards.map(p=>`<p>${esc(p)}</p>`).join('')}${newEntries.map(s=>`<button onclick="listenPostcard('${s}')">▷ Oír postal</button>`).join('')}
 ${upcoming?`<button onclick="playChallenge('${upcoming.id}')">Otro reto de este juego</button>`:''}
 <button onclick="playChallenge('${id}')">Probar otra idea</button></div>`;
 if(newEntries.length)listenPostcard(newEntries[0]);
 if(!repeated)confettiBook();
 elem('veredicto').scrollIntoView({block:'nearest'})
}
