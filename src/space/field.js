'use strict';
// The map, survey and collection missions share ONE astronaut on the actual landscape.
// Positions are cells on the ground plane, independent of screen size and rotation.
window.SpaceField=(()=>{
 const X=i=>i%9,Y=i=>Math.floor(i/9),limit=(v,max)=>Math.min(max,Math.max(0,v));
 const distance=(a,b)=>Math.abs(X(a)-X(b))+Math.abs(Y(a)-Y(b));
 const point=(el,i)=>{
  el.style.left=(10+X(i)*10)+'%';
  el.style.top=(Y(i)*50)+'%';
 };
 const keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'};
 const offsets={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
 // Each landing site has a different search pattern, from near to far.
 const trails=[
  [14,1,24],[16,19,5],[21,8,9],[19,6,26],[4,18,7,24],
  [17,2,23,0],[22,0,15,6],[11,26,4,18],[5,20,8,10],[15,3,26,1]
 ];
 const positions=[18,2,22,6,26];
 function mount(root,options){
  const {id,index,locale,avatar,sound,done,describe,mask=0,tip=''}=options;
  const t=(...s)=>s[['es-419','en-US','pt-BR'].indexOf(locale)];
  const n=SpaceRoutes.worlds.findIndex(w=>w.id===id);
  const map=index===-1,survey=index===0;
  const art=SpaceFieldArt,route=trails[n];
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el=document.createElement('section');
  el.className='sf-field '+(map?'sf-overview':'sm-panel sm-mode-'+index);
  el.tabIndex=-1;
  el.innerHTML=`<div class="sm-tip" hidden>${tip}</div>
   <div class="sm-stage"><div class="sm-content">
    <div class="sf-terrain">
     <div class="sf-grid"></div>
     <div class="sf-items ${map?'tasks':''}"></div>
     <div class="sf-destination" hidden></div>
     <div id="walker" aria-hidden="true"></div>
    </div>
    <div class="sf-hud"></div>
    <div class="sf-bottom"><div class="sm-result" role="status"></div><div class="sm-row"></div></div>
   </div></div>`;
  root.append(el);
  const find=s=>el.querySelector(s);
  const walker=find('#walker'),field=find('.sf-terrain'),items=find('.sf-items'),hud=find('.sf-hud');
  const dest=find('.sf-destination'),data=find('.sm-content').dataset,result=find('.sm-result');
  const dots=find('.sf-grid');
  let step=0,pos=map?12:13,goal=pos,facing=1,ended=false,walking=false,raf=0,arrival;
  const dotsByCell=Array.from({length:27},(_,i)=>{
   const dot=document.createElement('i');point(dot,i);dots.append(dot);return dot
  });
  const target=()=>route[step];
  const scan=t('Escanear','Scan','Escanear');
  const collect=t('Recoger','Collect','Coletar');
  const actLabel=map?t('Explorar','Explore','Explorar'):survey?scan:collect;
  const verbs=[t('Izquierda','Left','Esquerda'),t('Arriba','Up','Cima'),t('Abajo','Down','Baixo'),t('Derecha','Right','Direita')];
  const arrow=(code,symbol,i)=>`<button type="button" data-sm="${code}" aria-label="${verbs[i]}">${symbol}</button>`;
  const action=map?'explore':survey?'scan':'pick';
  find('.sm-row').innerHTML=arrow('left','←',0)+arrow('up','↑',1)+
   `<button type="button" class="sf-use gold" data-sm="${action}">${actLabel}</button>`+arrow('down','↓',2)+arrow('right','→',3);
  function pose(moving){
   walking=moving;
   walker.innerHTML=avatar(moving&&!still(),facing);
   walker.classList.toggle('sf-moving',moving);
  }
  function place(x,y){
   walker.style.left=(10+x*10)+'%';walker.style.top=(y*50)+'%';
   walker.style.setProperty('--depth',.83+y*.105);
  }
  function wave(cell,ok){
   const dot=dotsByCell[cell];dot.className=ok?'sf-found':'sf-ping';
   dot.addEventListener('animationend',()=>dot.className='',{once:true})
  }
  function walkTo(cell,after){
   if(ended)return;
   goal=cell;arrival=after;
   if(cell===pos&&!walking){after?.();return}
   if(raf)cancelAnimationFrame(raf);
   const x=+walker.dataset.x||0,y=+walker.dataset.y||0;
   const dx=X(cell)-x,dy=Y(cell)-y;
   const dir=dx?Math.sign(dx):facing;
   walker.style.setProperty('--offset','0%');
   if(!walking||dir!==facing){facing=dir;pose(true)}
   point(dest,cell);dest.hidden=false;
   const ms=still()?0:Math.min(1250,Math.max(160,Math.hypot(dx,dy)*198));
   const start=performance.now();
   let footprint=pos;
   function advance(now){
    if(ended)return;
    const p=ms?Math.min(1,Math.max(0,(now-start)/ms)):1;
    const u=x+p*dx,v=y+p*dy;
    place(u,v);walker.dataset.x=u;walker.dataset.y=v;
    const here=Math.round(u)+Math.round(v)*9;
    if(footprint!==here){
     wave(footprint,false);footprint=here
    }
    if(p<1){raf=requestAnimationFrame(advance);return}
    raf=0;pos=cell;dest.hidden=true;pose(false);
    data.cell=pos;
    refresh();
    const arrived=arrival;arrival=null;arrived?.()
   }
   if(ms)raf=requestAnimationFrame(advance);else advance(start)
  }
  function complete(){
   ended=true;
   el.classList.add('sm-complete');
   sound('good');done()
  }
  function item(cell,content,label){
   const b=document.createElement('button');
   b.type='button';b.className='sf-object';b.dataset.cell=cell;
   b.setAttribute('aria-label',label);b.innerHTML=content;
   point(b,cell);items.append(b);return b
  }
  function overview(){
   for(const [i,cell] of positions.entries()){
    const label=describe(i).title,won=mask&(1<<i);
    const b=item(cell,art.icon(id,i)+`<span>${won?'✓ ':''}${label}</span>`,label);
    b.dataset.act='task-'+i;b.classList.toggle('won',!!won);
   }
  }
  function surveyView(){
   const goal=target(),dx=X(goal)-X(pos),dy=Y(goal)-Y(pos);
   data.dx=dx;data.dy=dy;
   // The first beacon is visible. The rest emerge when the player gets close.
   let beacon=find('.sf-beacon');
   if(!beacon){
    beacon=item(goal,art.beacon(id,false),t('Señal','Beacon','Sinal'));
    beacon.classList.add('sf-beacon');beacon.dataset.sm='beacon'
   }
   point(beacon,goal);beacon.dataset.cell=goal;
   const near=distance(pos,goal)<=1;
   if(step>0&&!near&&document.activeElement===beacon)el.focus({preventScroll:true});
   beacon.hidden=step>0&&!near;
   const label=t('Señales','Beacons','Sinais');
   const direction=(dx?(dx<0?'← ':'→ ')+Math.abs(dx):'')+(dx&&dy?'　':'')+(dy?(dy<0?'↑ ':'↓ ')+Math.abs(dy):'');
   hud.innerHTML=`<div class="sf-radar"><i style="left:${50+dx*4.6}%;top:${50+dy*11}%"></i></div><div><small>${label} · ${step} / ${route.length}</small><b>${direction||'◎ '+scan}</b></div>`;
   result.textContent=goal===pos?t('¡Aquí! Toca Escanear.','Here! Tap Scan.','Aqui! Toque em Escanear.'):
    !step?t('Toca el radar del suelo para escanearlo.','Tap the radar on the ground to scan it.','Toque no radar no chão para escanear.'):
    near?t('¡La encontraste! Tócala para acercarte.','You found it! Tap it to get closer.','Você achou! Toque no sinal para chegar perto.'):
    t('¡Señal oculta! Sigue los pasos del radar.','Hidden beacon! Follow the steps on your radar.','Sinal escondido! Siga os passos do radar.');
   find('.sf-use').classList.toggle('sf-ready',goal===pos)
  }
  function readBeacon(){
   const d=distance(pos,target());
   wave(pos,!d);
   if(d){
    result.textContent=d>3?t('Señal débil. Usa el radar para acercarte.','Weak signal. Use your radar to get closer.','Sinal fraco. Use o radar para chegar perto.'):
     t('¡Muy cerca! Sigue las flechas del radar.','Very close! Follow the radar arrows.','Está perto! Siga as setas do radar.');
    sound('miss');return
   }
   const flag=document.createElement('div');flag.className='sf-flag';flag.innerHTML=art.beacon(id,true);
   point(flag,pos);items.append(flag);
   if(++step===route.length)return complete();
   sound('good');refresh()
  }
  const kinds=[
   [t('Roca ancha','Wide rock','Rocha larga'),t('Cristal','Crystal','Cristal'),t('Roca con agujeros','Rock with holes','Rocha com furos')],
   [t('Concha','Shell','Concha'),t('Estrella de mar','Starfish','Estrela-do-mar'),t('Perla','Pearl','Pérola')],
   [t('Frasco redondo','Round flask','Frasco redondo'),t('Frasco triangular','Triangular flask','Frasco triangular'),t('Tubo','Tube','Tubo')],
   [t('Cuatro puntas','Four points','Quatro pontas'),t('Sol','Sun','Sol'),t('Seis puntas','Six points','Seis pontas')]
  ][n<4?n===2?1:0:n<8?2:3];
  // On later stops a cloud or a glint hides one of each pair. Walking nearby
  // reveals it for the rest of the round, so the player can explore at their pace.
  const covered=n===3||n>=5;
  const concealment=n===3?'dust':n<8?'mist':'light';
  const model=()=>(n+step*(n%2?2:1))%3;
  function samples(){
   // Spread each pair between foreground and background, with a different layout at each stop.
   const cells=[
    [3,8,10,15,18,23],[1,6,12,17,18,23],[2,7,9,14,21,26],[2,5,10,16,21,25],
    [4,8,9,15,20,24],[2,6,9,14,19,26],[1,5,11,17,18,24],[3,7,9,15,20,26],
    [2,8,10,14,18,25],[4,7,9,16,20,23]
   ][n];
   cells.forEach((cell,i)=>{
    const kind=([0,1,2,1,2,0][i]+Math.floor(n/2))%3;
    const b=item(cell,art.sample(id,kind),kinds[kind]);
    if(covered&&i<3){
     b.dataset.cover=concealment;
     b.setAttribute('aria-label',t('Acércate para ver la muestra','Get closer to see the sample','Chegue perto para ver a amostra'))
    }
    b.dataset.sm='sample';b.dataset.id=i;b.dataset.kind=kind;
   })
  }
  function specimen(){
   return items.querySelector(`button[data-cell="${pos}"]:not(:disabled)`)
  }
  function sampleView(){
   for(const b of items.querySelectorAll('[data-cover]')){
    if(distance(pos,+b.dataset.cell)>1)continue;
    delete b.dataset.cover;
    b.setAttribute('aria-label',kinds[+b.dataset.kind]);
    wave(+b.dataset.cell,true)
   }
   const kind=model();
   data.target=kind;
   hud.innerHTML=`<div class="sm-model">${art.sample(id,kind)}</div><div>
    <small>${t('Busca','Find','Procure')} · ${step} / 3</small><b>${kinds[kind]}</b></div>`;
   const ready=!!specimen();
   find('.sf-use').classList.toggle('sf-ready',ready);
   result.textContent=ready?t('Toca Recoger para comparar.','Tap Collect to compare.','Toque em Coletar para comparar.'):
    items.querySelector('[data-cover]')?t('Acércate a los signos de pregunta para descubrir más muestras.','Walk up to the question marks to uncover more samples.','Chegue perto dos pontos de interrogação para revelar mais amostras.'):
    t('Toca una muestra para caminar hasta ella y recogerla.','Tap a sample to walk over and collect it.','Toque em uma amostra para ir até ela e coletar.')
  }
  function pick(){
   const sample=specimen();
   if(!sample){
    result.textContent=t('Aquí no hay muestras. Toca una en el suelo.','No samples here. Tap one on the ground.','Aqui não há amostras. Toque em uma no chão.');
    wave(pos,false);sound('miss');return
   }
   if(+sample.dataset.kind!==model()){
    result.textContent=t('Compara las dos formas. Busca otra muestra.','Compare both shapes. Try another sample.','Compare os dois formatos. Tente outra amostra.');
    sample.classList.add('sf-wrong');
    sample.onanimationend=()=>sample.classList.remove('sf-wrong');
    wave(pos,false);sound('miss');return
   }
   if(document.activeElement===sample)el.focus({preventScroll:true});
   sample.disabled=true;wave(pos,true);
   if(++step===3)return complete();
   sound('good');refresh()
  }
  function refresh(){
   walker.style.setProperty('--offset',specimen()?(X(pos)>=5?'-63%':'63%'):'0%');
   if(survey)surveyView();
   else if(!map)sampleView();
   else{
    const b=specimen();
    find('.sf-use').classList.toggle('sf-ready',!!b);
    result.textContent=b?b.getAttribute('aria-label'):t('Toca el suelo para caminar o elige un objeto para investigar.','Tap the ground to walk or pick an object to investigate.','Toque no chão para andar ou escolha um objeto para investigar.')
   }
  }
  function use(){
   if(survey)return readBeacon();
   if(!map)return pick();
   const i=positions.indexOf(pos);
   if(i!==-1)return done(i);
   result.textContent=t('Toca un objeto para iniciar su misión.','Tap an object to start its mission.','Toque em um objeto para iniciar a missão.');
   wave(pos,false);sound('tap')
  }
  function direction(code){
   const [x,y]=offsets[code];
   const cell=limit(X(goal)+x,8)+limit(Y(goal)+y,2)*9;
   if(cell===goal)return;
   walkTo(cell);sound('tap')
  }
  function click(e){
   if(ended)return;
   const b=e.target.closest('button');
   if(b){
    e.stopPropagation();
    if(b.disabled)return;
    const code=b.dataset.sm;
    if(b.dataset.cover&&distance(pos,+b.dataset.cell)>1){
     const cell=+b.dataset.cell;
     walkTo(cell,()=>{
      const kind=kinds[+b.dataset.kind];
      result.textContent=kind+' · '+t('¿Es la que buscas? Toca Recoger para comparar.','Is it a match? Tap Collect to compare.','É o que você procura? Toque em Coletar para comparar.');
      sound('tap')
     });return
    }
    if(offsets[code])direction(code);
    else walkTo(b.dataset.cell===undefined?goal:Number(b.dataset.cell),use);
    return
   }
   const rect=field.getBoundingClientRect();
   if(e.clientY<rect.top-32||e.clientY>rect.bottom+32||!rect.height)return;
   const x=limit(Math.round((e.clientX-rect.left)*10/rect.width)-1,8);
   const y=limit(Math.round((e.clientY-rect.top)*2/rect.height),2);
   walkTo(y*9+x);el.focus({preventScroll:true})
  }
  function keyboard(e){
   if(ended||e.altKey||e.ctrlKey||e.metaKey)return;
   if(keys[e.key]){
    e.preventDefault();e.stopPropagation();
    el.focus({preventScroll:true});direction(keys[e.key])
   }else if((e.key==='Enter'||e.key===' ')&&e.target===el){
    e.preventDefault();if(!e.repeat)walkTo(goal,use)
   }
  }
  if(map)overview();else if(!survey)samples();
  walker.dataset.x=X(pos);walker.dataset.y=Y(pos);data.cell=pos;
  pose(false);place(X(pos),Y(pos));refresh();
  el.addEventListener('click',click);
  el.addEventListener('keydown',keyboard);
  el.focus({preventScroll:true});
  function dispose(){
   ended=true;cancelAnimationFrame(raf);
   el.removeEventListener('click',click);
   el.removeEventListener('keydown',keyboard);
   el.remove()
  }
  dispose.travel=i=>walkTo(positions[i],use);
  return dispose
 }
 return {mount}
})();
