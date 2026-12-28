'use strict';
// Keep the guide in the parent, so the same steps work in scaled games,
// tablet layouts and native dialogs. The player can still use the lit control.
(()=>{
 const tours=window.howardTours,seen=new Set();
 const lang=()=>['es-419','en-US','pt-BR'].indexOf(window.workshopLocale);
 const t=(...labels)=>labels[lang()]||labels[0];
 const face='data:image/png;base64,'+howardFaces[0];
 const wardrobe=$('wardrobe');
 const layer=document.createElement('aside');
 layer.id='howard-guide';
 layer.translate=false;
 layer.hidden=true;
 layer.innerHTML=`<div id="howard-highlight" aria-hidden="true"></div>
  <div id="howard-card"><img src="${face}" alt="">
   <div class="howard-copy"><strong>Howard</strong> <small></small>
    <div id="howard-line" role="status"></div></div>
   <button id="howard-dismiss" type="button">×</button>
   <div id="howard-controls"><button type="button" id="howard-back">←</button>
    <button type="button" id="howard-next"></button></div>
  </div>`;
 const card=layer.querySelector('#howard-card'),marker=layer.firstElementChild;
 const back=layer.querySelector('#howard-back'),next=layer.querySelector('#howard-next');
 const close=layer.querySelector('#howard-dismiss');
 let current,step=0,previewTimer,scheduled,observer,frameDoc;
 // The player is shared with Howard's lab tour, actors and mission hints.
 // Only stop a clip we started, even when another character took over.
 function greetingEnded(){layer.classList.remove('howard-speaking')}
 function stopGreeting(){
  if(alFinish===greetingEnded)muteVoice();
  greetingEnded()
 }
 function greet(){
  if(!current||!activeVoice||!recording.paused||alFinish||stepGuide>=0)return;
  const key=current.key;
  const cue=howardHints['guide-'+key.toLowerCase()];
  if(cue&&current.steps[0]===tours[key][0]&&playHoward(cue[1],'',greetingEnded)){
   layer.classList.add('howard-speaking')
  }
 }
 function hide(){
  stopGreeting();
  clearTimeout(previewTimer);
  current?.button.setAttribute('aria-expanded','false');
  if(current?.resume&&current.root===game.contentDocument&&!game.hidden)current.resume();
  current=null;layer.hidden=true
 }
 function stop(){
  const origin=current?.button;
  hide();
  origin?.focus({preventScroll:true})
 }
 function move(delta){
  if(!current)return;
  if(step+delta>=current.steps.length)return stop();
  stopGreeting();
  step=Math.max(0,step+delta);
  render();
  if(step===0)greet()
 }
 back.onclick=()=>move(-1);
 next.onclick=()=>move(1);
 close.onclick=stop;

 function visible(node){
  if(!node||node.closest('[hidden], [inert]'))return false;
  const box=node.getBoundingClientRect();
  return box.width>0&&box.height>0&&node.ownerDocument.defaultView.getComputedStyle(node).visibility!=='hidden'
 }
 function target(selector,root){
  return [...root.querySelectorAll(selector)].find(visible)
 }
 function position(){
  if(!current)return;
  const {steps,root,button,preview}=current;
  const anchor=preview?button:target(steps[step][0],root);
  if(!visible(button)||!anchor)return hide();
  const rect=anchor.getBoundingClientRect();
  const width=innerWidth,height=innerHeight;
  const left=Math.max(5,rect.left-5),right=Math.min(width-5,rect.right+5);
  const top=Math.max(5,rect.top-5),bottom=Math.min(height-5,rect.bottom+5);
  marker.hidden=right<=left||bottom<=top;
  Object.assign(marker.style,{left:left+'px',top:top+'px',width:Math.max(0,right-left)+'px',height:Math.max(0,bottom-top)+'px'});
  const w=card.offsetWidth,h=card.offsetHeight;
  const middle=(a,b,size,max)=>Math.max(8,Math.min(max-size-8,(a+b-size)/2));
  let x=middle(left,right,w,width),y=middle(top,bottom,h,height);
  // A tall tablet has room beside the choices. Leave all of them tappable.
  const dialog=root.tagName==='DIALOG'?root.getBoundingClientRect():null;
  if(dialog&&height-dialog.bottom>=h+20)y=dialog.bottom+12;
  else if(dialog&&dialog.top>=h+20)y=dialog.top-h-12;
  else if(height-bottom>=h+20)y=bottom+12;
  else if(top>=h+20)y=top-h-12;
  else if(left>=w+20)x=left-w-12;
  else if(width-right>=w+20)x=right+12;
  else y=top>height-bottom?8:height-h-8;
  card.style.left=x+'px';card.style.top=y+'px'
 }
 function render(){
  const {preview,steps,root}=current;
  layer.classList.toggle('howard-preview',preview);
  card.querySelector('small').textContent=preview?t('Toca mi retrato para ver los pasos','Tap my picture for the steps','Toque no meu retrato para ver os passos'):`${step+1} / ${steps.length}`;
  close.setAttribute('aria-label',t('Cerrar guía','Close guide','Fechar guia'));
  back.setAttribute('aria-label',t('Paso anterior','Previous step','Passo anterior'));
  back.disabled=step===0;
  next.textContent=step===steps.length-1?t('¡Listo!','Got it!','Pronto!'):t('Siguiente →','Next →','Próximo →');
  card.querySelector('#howard-line').textContent=steps[step][lang()+1]||steps[step][1];
  if(!preview)target(steps[step][0],root)?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  position()
 }
 function show(button,key,root,preview){
  // The lab itself also carries the active story ID. Only highlight choices inside its dialog.
  root=button.closest('#diario[open],#wardrobe[open]')||root;
  const steps=tours[key]?.filter(([selector])=>target(selector,root));
  if(!steps?.length||!visible(button))return;
  hide();
  current={button,key,root,steps,preview};
  if(!preview&&['pilot','drive','track'].includes(key))current.resume=root.defaultView.pauseForGuide();
  step=0;
  const host=document.querySelector('#wardrobe[open],#diario[open]')||document.body;
  host.append(layer);
  layer.hidden=false;
  button.setAttribute('aria-expanded','true');
  render();
  greet();
  if(preview)previewTimer=setTimeout(hide,9000);
  else next.focus({preventScroll:true})
 }

 function launcher(doc){
  const b=doc.createElement('button');
  b.type='button';b.id='howard-tour-button';b.translate=false;
  b.innerHTML=`<img src="${face}" alt="">`;
  b.setAttribute('aria-expanded','false');
  b.onclick=e=>{
   e.stopPropagation();
   if(current?.button===b&&!current.preview)return hide();
   const key=b.dataset.tour;
   show(b,key,doc,false)
  };
  return b
 }
 const labButton=launcher(document);
 let frameButton;
 function present(b,host,key,id){
  if(!key||!host||!tours[key]){
   if(current?.button===b)hide();
   b.remove();return
  }
  if(b.parentElement!==host)host.append(b);
  if(current?.button===b&&current.key!==key)hide();
  b.dataset.tour=key;
  b.title=t('Cómo jugar con Howard','How to play with Howard','Como jogar com Howard');
  b.setAttribute('aria-label',b.title);
  if(!current&&id&&!seen.has(id)&&visible(b)&&$('intro').hidden&&$('wardrobe-reward').hidden){
   show(b,key,b.ownerDocument,true);
   if(current)seen.add(id)
  }
 }

 function panelKey(){
  const sections=[
   ['.elegirViaje','stories'],['.modoTaller','station'],['#recorridoRegalo','gift'],
   ['.guiaPlan','fair'],['.listaCasos','cases'],['.anotadas','clues'],
   ['[onclick="requestRecover()"]','copy']
  ];
  return sections.find(([selector])=>panel.querySelector(selector))?.[1]
 }
 function refresh(){
  scheduled=0;
  if(wardrobe.open)return present(labButton,wardrobe.querySelector('header'),'wardrobe','wardrobe');
  if(panel.open){
   const key=panelKey();
   return present(labButton,panel,key,key)
  }
  if(cur===-1){
   if(map)return present(labButton,$('listaJuegos').querySelector('header'),'games','games');
   if(caseData>=0){
    const key=$('fabricar')?'buildFirst':'investigate';
    return present(labButton,lab.querySelector('.casoBar'),key,key)
   }
  }
  if(current?.button===labButton)hide();
  labButton.remove();
  if(cur<0||game.hidden||!frameDoc?.body||frameDoc!==game.contentDocument||frameButton?.ownerDocument!==frameDoc){
   if(current)hide();
   return
  }
  const modal=frameDoc.querySelector('dialog[open],#shade:not([hidden]) #panel');
  let key=String(cur);
  if(cur===9)key=window.howardControlKey(frameDoc);
  else if([8,11,12].includes(cur))key=window.howardStoryKey(cur,frameDoc,activeBook());
  else if(cur===0&&modal){
   key=modal.querySelector('.seriesGaraje')?'vehicleMissions':modal.querySelector('.slots')?'carSlots':
    modal.querySelector('.zlist')?'zones':null
  }
  else if(cur===0&&frameDoc.querySelector('#race:not([hidden])')){
   key=frameDoc.querySelector('#cambiarPista').hidden?'track':'drive'
  }
  else if(cur===5&&modal){
   key=({missionBox:'vehicleMissions',fleet:'planeSlots',contractsDialog:'contracts',dataBox:'flightData'})[modal.id]
  }
  else if(cur===5&&frameDoc.querySelector('#piloto:not([hidden])'))key='pilot';
  else if(modal)key=null;
  const header=frameDoc.querySelector(cur===9?'.rail header h1':cur===0?'header:not([inert])':'header');
  const host=modal?(modal.querySelector(':scope > .between,.mhead,header,h2,h3')||modal):header;
  const auto=modal?null:cur===9||key==='drive'||key==='pilot'?key:cur===11?activeBook():String(cur);
  present(frameButton,host,key,auto)
 }
 function schedule(){
  if(!scheduled)scheduled=requestAnimationFrame(refresh)
 }
 function listen(doc){
  const win=doc.defaultView;
  win.addEventListener('keydown',e=>{
   if(!current)return;
   if(e.key==='Escape'&&!current.preview){
    e.stopImmediatePropagation();e.preventDefault();stop()
   }else if(!layer.contains(e.target)&&e.target!==current.button)hide()
  },true);
  const away=e=>{
   if(current&&!layer.contains(e.target)&&!current.button.contains(e.target))hide()
  };
  doc.addEventListener('pointerdown',away,true);
  doc.addEventListener('click',e=>{away(e);schedule()},true);
  doc.addEventListener('change',schedule,true);
  doc.addEventListener('scroll',position,true)
 }
 listen(document);
 window.addEventListener('resize',position);
 const watch=new MutationObserver(schedule);
 for(const node of [lab,workshop,game,$('zona2'),panel,wardrobe]){
  watch.observe(node,{attributes:true,attributeFilter:['hidden','open']})
 }
 watch.observe($('contenido'),{childList:true});
 watch.observe($('instrumento'),{childList:true});
 game.addEventListener('load',()=>{
  hide();observer?.disconnect();
  // Returning home also loads an empty frame. A click may schedule refresh
  // before the next game has finished loading its own document and button.
  frameDoc=frameButton=null;
  const doc=game.contentDocument;
  if(cur<0||!doc?.body)return;
  frameDoc=doc;
  frameButton=launcher(frameDoc);
  frameDoc.head.append($('howard-theme').cloneNode(true));
  listen(frameDoc);
  observer=new MutationObserver(schedule);
  observer.observe(frameDoc.body,{subtree:true,attributes:true,attributeFilter:['open','data-page','aria-busy','data-fase','inert']});
  if(cur===0||cur===5){
   for(const node of frameDoc.querySelectorAll('#race,#shade,#piloto')){
    observer.observe(node,{attributes:true,attributeFilter:['hidden','inert']})
   }
  }
  for(const id of ['vista','escena','page','screen']){
   const main=frameDoc.getElementById(id);
   if(main)observer.observe(main,{childList:true})
  }
  schedule()
 })
})();
