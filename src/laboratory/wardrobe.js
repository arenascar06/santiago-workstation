'use strict';
window.Wardrobe=(()=>{
 const art=window.WardrobeArt, rules=window.WardrobeProgress;
 const tabs=['outfit','hair','accessory'], key='wardrobe.v1', pageSize=12;
 const sourceKeys=new Set(['missions','misiones-garaje.v1','misiones-hangar.v1','central.v1','space.v1','cielo.v1','tren.v1','tinta.v1']);
 const t=(es,en,pt)=>window.workshopLocale==='en-US'?en:window.workshopLocale==='pt-BR'?pt:es;
 const title=type=>({
  outfit:t('Ropa','Clothes','Roupas'),hair:t('Peinados','Hair','Penteados'),accessory:t('Accesorios','Headwear','Acessórios')
 })[type];
 const itemName=(type,id)=>art.name(type,id,window.workshopLocale);
 const shapes={
  outfit:'M8 3 2 6l2 6 3-1v10h10V11l3 1 2-6-6-3a4 4 0 0 1-8 0Z',
  hair:'M4 15C-1 6 8 1 14 3l-1 2q6-1 8 3l-2 1q4 3 1 7l-4-5-3 3-1-3-5 3-1 3Zm2 2q6 9 13 0',
  accessory:'M3 14C2 1 18 1 19 13l3 3q-4 3-9-1H3Zm0 0 16-1M10 5q5 2 4 8',
  lock:'M6 10V7a6 6 0 0 1 12 0v3M4 10h16v11H4zM12 15v2',
  check:'M4 13l5 5L20 6',close:'M5 5l14 14M5 19 19 5',prev:'M15 4l-8 8 8 8',next:'M9 4l8 8-8 8'
 };
 const icon=id=>`<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${shapes[id]}"/></svg>`;
 const el=id=>$('wardrobe-'+id);
 const dialog=document.createElement('dialog'),reward=document.createElement('aside');
 dialog.id='wardrobe';dialog.setAttribute('aria-labelledby','wardrobe-title');
 reward.id='wardrobe-reward';reward.hidden=true;reward.setAttribute('role','status');
 dialog.translate=reward.translate=false;
 document.body.append(dialog,reward);

 // Keep milestones even if a story chapter is replayed. Existing saves start
 // with their earned items available, without replaying old notifications.
 const stored=readSession(key,null);
 let recorded=stored?.progress,progress=rules.combine(rules.read(),recorded);
 const available=(type,id)=>rules.unlocked(type,id,progress);
 function validLook(look){
  return Object.fromEntries(tabs.map(type=>{
   const id=look?.[type];
   return [type,available(type,id)?id:0]
  }))
 }
 let equipped=validLook(stored?.look);
 window.currentLook=()=>({...equipped});
 function sync(){
  const latest=readSession(key,null);
  if(!latest)return;
  recorded=latest.progress;
  progress=rules.combine(progress,recorded);
  if(latest.look){
   equipped=validLook(latest.look);
   head=''
  }
 }
 function save(apply=false){
  recorded=progress;
  return saveSession(key,apply?{look:equipped,progress}:{progress})
 }
 const prizes=[];
 let pending=false;
 function changed(k){
  if(!sourceKeys.has(k)||pending)return;
  pending=true;
  queueMicrotask(()=>{
   pending=false;
   sync();
   const before=progress;
   progress=rules.combine(rules.read(),before);
   // A legacy profile may already have earned prizes without a wardrobe save.
   if(progress.missions===(recorded?.missions??0)&&progress.stories.every((n,i)=>n===(recorded?.stories?.[i]??0)))return;
   for(const type of tabs)for(let id=3;id<100;id++){
    if(available(type,id)&&!rules.unlocked(type,id,before))prizes.push({type,id})
   }
   save();
   showPrize()
  })
 }

 function paint(canvas,look,part){
  const ctx=canvas.getContext('2d');
  const [left,top,w,h]=part==='outfit'?[19,82,126,121]:part?[9,0,146,103]:[0,0,164,204];
  const scale=Math.min(canvas.width/w,canvas.height/h);
  ctx.save();
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.translate((canvas.width-w*scale)/2-left*scale,(canvas.height-h*scale)/2-top*scale);
  ctx.scale(scale,scale);
  art.draw(ctx,look);
  ctx.restore()
 }
 function thumbnail(canvas,type,id,base=equipped){
  const look={...base,[type]:id};
  if(type==='hair')look.accessory=2;
  paint(canvas,look,type)
 }

 let prizeTimer,prizeEvents;
 function hidePrize(){
  clearTimeout(prizeTimer);
  prizeEvents?.abort();
  reward.hidden=true
 }
 // Keep the reward away from the current game's buttons, especially
 // "Back to my mission" on short screens. The game frame fills the viewport.
 function placePrize(){
  reward.style.top=reward.style.left='';
  if(game.hidden||!game.contentDocument)return;
  const w=reward.offsetWidth,h=reward.offsetHeight;
  const controls=[...game.contentDocument.querySelectorAll('button:enabled,select:enabled,input:enabled,[role="button"]')]
   .map(b=>b.getBoundingClientRect()).filter(b=>b.width&&b.height);
  // Pocket Sky keeps both Next and Back to my mission above the board,
  // even when the results below it scroll into view after the win.
  const bottom=innerHeight-h-12;
  let best=Infinity;
  for(const y of cur===8?[bottom]:[reward.offsetTop,bottom]){
   for(const x of [(innerWidth-w)/2,12,innerWidth-w-12]){
    const hits=controls.filter(b=>b.right>x-4&&b.left<x+w+4&&b.bottom>y-4&&b.top<y+h+4).length;
    if(hits>=best)continue;
    best=hits;
    reward.style.left=x+w/2+'px';
    reward.style.top=y+'px';
    if(!hits)return
   }
  }
 }
 function showPrize(){
  if(dialog.open||panel.open||!reward.hidden||!prizes.length)return;
  const {type,id}=prizes.shift();
  reward.innerHTML=`<div class="wr-burst"><canvas aria-hidden="true" width="188" height="170"></canvas></div>
   <div><strong>${t('¡Ganaste un premio!','You earned a reward!','Você ganhou um prêmio!')}</strong>
   <b>${itemName(type,id)}</b>
   <div class="wr-actions"><button id="wardrobe-view">${t('Ver en el vestidor','Try it on','Ver no guarda-roupa')}</button>
   <button id="wardrobe-later">${t('Más tarde','Later','Mais tarde')}</button></div></div>`;
  thumbnail(reward.querySelector('canvas'),type,id);
  reward.hidden=false;
  function dismiss(view){
   hidePrize();
   if(view)open({type,id});
   else showPrize()
  }
  // Once the player moves on, leave the next screen's controls unobstructed.
  prizeEvents=new AbortController();
  const options={capture:true,signal:prizeEvents.signal};
  placePrize();
  window.addEventListener('resize',placePrize,options);
  const resume=e=>{if(!reward.contains(e.target))dismiss(false)};
  document.addEventListener('pointerdown',resume,options);
  if(cur>=0)game.contentDocument?.addEventListener('pointerdown',resume,options);
  el('view').onclick=()=>dismiss(true);
  el('later').onclick=()=>dismiss(false);
  prizeTimer=setTimeout(()=>{
   if(!reward.matches(':focus-within'))dismiss(false)
  },12000)
 }
 panel.addEventListener('close',showPrize);

 let draft,tab,page,preview,items;
 const ids=Array.from({length:100},(_,i)=>i);
 function hint(type,id){
  const rule=rules.requirement(type,id);
  if(rule.type==='missions'){
   const goal=rule.value;
   return t(`Misiones completadas: ${progress.missions} de ${goal}`,`Missions completed: ${progress.missions} of ${goal}`,`Missões concluídas: ${progress.missions} de ${goal}`)
  }
  const i=['cielo','tren','tinta'].indexOf(rule.type);
  const story=['El cielo de bolsillo','El tren de papel','La ciudad de tinta'][i];
  const name=window.translateText?.(story)||story;
  const percent=rule.value+'%',current=progress.stories[i]+'%';
  return t(`Llega al ${percent} en ${name}. Llevas ${current}.`,`Reach ${percent} in ${name}. You're at ${current}.`,`Chegue a ${percent} em ${name}. Você já fez ${current}.`)
 }
 function showSelection(){
  const locked=!available(tab,preview);
  const choice={...draft,[tab]:preview};
  paint(el('person'),choice);
  el('name').textContent=itemName(tab,preview);
  el('hint').textContent=locked?hint(tab,preview):t('Toca un candado para ver cómo ganar esa pieza.','Tap a lock to see how to earn that item.','Toque no cadeado para ver como ganhar a peça.');
  el('name').classList.toggle('wr-locked',locked);
  el('apply').disabled=locked;
  for(const b of el('grid').children)b.setAttribute('aria-pressed',String(Number(b.dataset.wear)===preview))
 }
 function render(){
  const start=page*pageSize, end=Math.min(start+pageSize,100);
  for(const button of dialog.querySelectorAll('[data-closet-tab]')){
   const type=button.dataset.closetTab;
   button.setAttribute('aria-pressed',String(type===tab));
   const count=ids.filter(id=>available(type,id)).length;
   button.querySelector('small').textContent=count+'/100'
  }
  const grid=el('grid');
  grid.replaceChildren();
  for(const id of items.slice(start,end)){
   const b=document.createElement('button');
   b.dataset.wear=id;
   const locked=!available(tab,id);
   const name=itemName(tab,id);
   b.title=locked?name+' · '+hint(tab,id):name;
   b.setAttribute('aria-label',b.title);
   if(locked)b.dataset.locked='';
   b.innerHTML=`<canvas aria-hidden="true" width="210" height="168"></canvas><span>${icon(locked?'lock':'check')}</span>`;
   thumbnail(b.firstChild,tab,id,draft);
   b.onclick=()=>{
    preview=locked&&preview===id?draft[tab]:id;
    if(!locked)draft[tab]=id;
    showSelection()
   };
   grid.append(b)
  }
  el('prev').disabled=page===0;
  el('next').disabled=end===100;
  el('range').textContent=`${start+1} – ${end} / 100`;
  showSelection()
 }
 function choose(type,id){
  tab=type;
  preview=id;
  // Prizes from a story belong next to the other wearable items, even early on.
  items=[...ids.filter(n=>available(tab,n)),...ids.filter(n=>!available(tab,n))];
  page=Math.floor(items.indexOf(id)/pageSize);
  render()
 }
 function open(prize){
  if(dialog.open)return;
  hidePrize();
  if(!lab.hidden&&pathway){
   // Don't enter a door automatically while the wardrobe is open.
   entryLab=false;
   destinationLab=null
  }
  sync();
  draft={...equipped};
  if(prize)draft[prize.type]=prize.id;
  dialog.innerHTML=`<header><h2 id="wardrobe-title">${t('Vestidor','Wardrobe','Guarda-roupa')}</h2>
   <button id="wardrobe-close" aria-label="${t('Cerrar sin guardar','Close without saving','Fechar sem salvar')}">${icon('close')}</button></header>
   <div class="wr-body">
    <div class="wr-preview">
     <div class="wr-stage"><canvas id="wardrobe-person" width="328" height="408" aria-label="Santiago"></canvas></div>
     <div class="wr-detail" aria-live="polite"><strong id="wardrobe-name"></strong><p id="wardrobe-hint"></p></div>
     <button id="wardrobe-apply">${icon('check')} ${t('Guardar y volver','Save and return','Salvar e voltar')}</button>
    </div>
    <div class="wr-collection">
     <div class="wr-tabs">${tabs.map(type=>`<button data-closet-tab="${type}">${icon(type)}<b>${title(type)}</b><small></small></button>`).join('')}</div>
     <div id="wardrobe-grid"></div>
     <div class="wr-pages">
      <button id="wardrobe-prev" aria-label="${t('Página anterior','Previous page','Página anterior')}">${icon('prev')}</button>
      <strong id="wardrobe-range" aria-live="polite"></strong>
      <button id="wardrobe-next" aria-label="${t('Página siguiente','Next page','Próxima página')}">${icon('next')}</button>
     </div>
    </div>
   </div>`;
  for(const b of dialog.querySelectorAll('[data-closet-tab]')){
   b.onclick=()=>choose(b.dataset.closetTab,draft[b.dataset.closetTab])
  }
  for(const [id,delta] of [['prev',-1],['next',1]]){
   el(id).onclick=()=>{page+=delta;preview=draft[tab];render()}
  }
  el('close').onclick=()=>dialog.close();
  el('apply').onclick=()=>{
   equipped={...draft};
   head='';
   save(true);
   if(!lab.hidden)repaintSantiago();
   if(cur>=0)game.contentWindow?.dispatchEvent(new Event('wardrobechange'));
   dialog.close()
  };
  choose(prize?.type||'outfit',prize?.id??draft.outfit);
  dialog.showModal()
 }
 // The current game and undo stack stay mounted, even when opened from a prize.
 dialog.addEventListener('close',()=>{
  if(cur>=0)game.contentWindow?.focus();
  showPrize()
 });
 window.addEventListener('keydown',e=>{
  if(!dialog.open)return;
  if(e.key==='Escape'&&dialog.querySelector('#howard-guide:not([hidden]):not(.howard-preview)'))return;
  e.stopImmediatePropagation();
  if(e.key==='Escape'){e.preventDefault();dialog.close()}
 },true);
 el('open').onclick=()=>open();

 // The spacecraft uses an SVG helmet. Reuse the same art behind its visor.
 let head='';
 function headImage(){
  if(!equipped.hair&&!equipped.accessory)return '';
  if(!head){
   const can=document.createElement('canvas');
   can.width=280;can.height=200;
   const c=can.getContext('2d');
   c.scale(2,2);c.translate(70,0);
   art.drawHeadGear(c,equipped);
   head=can.toDataURL()
  }
  return head
 }
 return Object.freeze({changed,headImage});
})();
