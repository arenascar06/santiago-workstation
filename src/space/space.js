'use strict';
(()=>{
 const $=id=>document.getElementById(id),screen=$('screen'),sky=$('sky');
 const {worlds,kinds,reach,capacity,check,restore,count}=SpaceRoutes;
 const locale=parent.workshopLocale||'es-419',lang=['es-419','en-US','pt-BR'].indexOf(locale);
 const t=(...s)=>s[lang],num=x=>x.toLocaleString(locale),name=w=>w.names[lang];
 const describe=i=>SpaceMissions.describe(world.id,i,locale);
 const state=restore(parent.readSession('space.v1',null)),parts=state.parts;
 let world=worlds.find(w=>w.id===state.id),tab=0,page='',mission=0,lastHint='',cleanup,flightTimer;
 const mask=()=>state.stamps[world.index],total=()=>state.stamps.reduce((sum,n)=>sum+count(n),0);
 const stars=()=>state.returned.filter(Boolean).length;
 const prefersStill=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const backLabel=t('Observatorio','Observatory','Observatório'),mapLabel=t('Mapa','Map','Mapa');
 const title=t('Puerto espacial','Spaceport','Porto espacial'),home=t('Base orbital','Orbital base','Base orbital');
 const zone=()=>[t('Superficie','Surface','Superfície'),t('Base flotante','Floating base','Base flutuante'),t('Estación orbital','Orbital station','Estação orbital')][world.zone];
 document.title=title;document.documentElement.lang=locale;
 const symbols={
  back:'M20 12H4m6-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',check:'m4 12 5 5L20 6',
  star:'m12 2 3.1 6.5 7.1 1-5.2 5 1.3 7-6.3-3.4-6.3 3.4 1.3-7-5.2-5 7.1-1Z',
  rocket:'M9 16 5 12C9 6 14 2 22 2c0 8-4 13-10 17Zm-4-4H2L5 7l5-1m2 13v3l5-3 1-5M7 18l-4 3m13-13h.1',
  sound:'M2 9h5l5-5v16l-5-5H2Zm14-1q4 4 0 8m3-11q6 7 0 14',
  mute:'M2 9h5l5-5v16l-5-5H2Zm14 0 6 6m0-6-6 6',
  bolt:'M14 2 4 14h7l-1 8 10-13h-7Z',flag:'M5 22V3q4-2 8 0t7 0v10q-4 2-7 0t-8 0',
  walk:'M14 5a1.5 1.5 0 1 0-.1 0M5 13l2-4 5-2 4 5h4M12 7l-2 7 5 3 1 5M10 14l-2 5-4 2',
  sample:'M8 3h8m-6 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
  photo:'M3 7h4l2-3h6l2 3h4v13H3Zm13 6a4 4 0 1 0-8 0 4 4 0 0 0 8 0',
  wave:'M2 12h4l3-9 5 18 3-9h5',tools:'M2 7h4v10H2m20 0h-4V7h4M6 12h12M12 7v10',
  sun:'M17 12a5 5 0 1 0-10 0 5 5 0 0 0 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  orbit:'M20 12a8 8 0 1 0-16 0 8 8 0 0 0 16 0M4 11Q-6 24 12 16T20 6',
  play:'m6 4 13 8-13 8Z',globe:'M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18',
  lock:'M6 10V8a6 6 0 0 1 12 0v2M4 10h16v11H4Z'
 };
 const icon=k=>`<svg viewBox="0 0 24 24" class="sign" aria-hidden="true"><path d="${symbols[k]}"/></svg>`;
 const btn=(key,label,cls='',attr='')=>`<button data-act="${key}" class="${cls}" ${attr}>${label}</button>`;
 const picture=(w,id)=>SpaceLandscapes.planet(w.id,id);
 const sound=kind=>parent.effect(({good:'pista',tap:'pieza',miss:'error'})[kind]||kind);
 const active=()=>parent.bookVoiceState();
 function voiceButton(){
  $('voice').innerHTML=icon(active()?'sound':'mute');
  $('voice').setAttribute('aria-label',t('Voz de Howard','Howard’s voice','Voz do Howard'));
  $('voice').setAttribute('aria-pressed',active())
 }
 function speak(){
  if(!active())parent.changeVoiceBook();
  voiceButton();parent.howardHint(/^(discovery|adventure)-/.test(lastHint)?lastHint:'space-'+lastHint)
 }
 function guide(id,auto=true){
  lastHint=id;
  $('advice').textContent=id.startsWith('task-')?describe(mission).help:SpaceGuide[id][lang];
  if(auto&&active())speak()
 }
 function save(){
  const ok=parent.saveSession('space.v1',JSON.parse(JSON.stringify(state)));
  if(ok){
   const latest=restore(parent.readSession('space.v1',state));
   state.stamps=latest.stamps;
   state.returned=latest.returned
  }
  $('save-note').textContent=ok?t('Guardado','Saved','Salvo'):t('Sin guardar. Mantén el juego abierto.','Not saved. Keep the game open.','Não foi salvo. Mantenha o jogo aberto.');
  $('save-note').classList.toggle('warning',!ok)
 }
 function stage(view,heading,back=backLabel){
  clearTimeout(flightTimer);cleanup?.();cleanup=null;
  if(!(page==='orbit'&&view==='surface'))parent.muteVoice();
  if(view!=='success')sky.replaceChildren();
  page=view;document.body.dataset.page=view;
  $('exit').innerHTML=icon('back')+back;
  $('title').textContent=heading;
  $('score').innerHTML=icon('star')+total()+' / 50';
  screen.className=view;sky.className='';screen.scrollTop=0
 }
 function progress(w){
  const m=state.stamps[w.index];
  return `<span class="stamps" aria-label="${count(m)} / 5">${[1,2,4,8,16].map(bit=>`<i class="${m&bit?'collected':''}"></i>`).join('')}</span>`
 }
 function facts(){
  const rows=world.zone===2?[
   [t('Radio estimado','Estimated radius','Raio estimado'),num(world.radius)+' × '+name(worlds[2])],
   [t('Duración del año','Length of year','Duração do ano'),num(world.period)+' '+t('días terrestres','Earth days','dias terrestres')],
   [t('Temperatura y gravedad','Temperature and gravity','Temperatura e gravidade'),t('Sin confirmar','Unconfirmed','A confirmar')]
  ]:[
   [t('Temperatura media','Mean temperature','Temperatura média'),num(world.temp)+' °C'],
   [t('Gravedad','Gravity','Gravidade'),num(world.gravity)+' m/s²'],
   [t('Diámetro','Diameter','Diâmetro'),num(world.diameter)+' km']
  ];
  return `<dl>${rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`
 }
 const caption=()=>[
  t('Descenso a la superficie. La base y los trajes son de ciencia ficción.','Surface landing. Our base and suits are science fiction.','Pouso na superfície. A base e os trajes são de ficção científica.'),
  t('Sin suelo firme. Aterrizamos en una plataforma. La temperatura es la del aire a 1 bar.','No solid ground. Land on a platform. Air temperature is measured at 1 bar.','Sem chão firme. Pousamos em uma plataforma. Temperatura do ar a 1 bar.'),
  t('Fuera del sistema solar. Su aspecto es imaginario. Nos acoplamos en órbita.','Beyond the Solar System. This view is imagined. Dock in orbit.','Fora do Sistema Solar. A vista é imaginária. Vamos atracar em órbita.')
 ][world.zone];
 function map(narration='welcome',auto=true){
  stage('map',title);
  const far=world.zone===2;
  const buttons=worlds.filter(w=>(w.zone===2)===far).map(w=>{
   const selected=world===w;
   return btn('planet-'+w.index,`<div class="orb">${picture(w,'map'+w.index)}</div>
    <strong>${state.returned[w.index]?icon('check'):''}${name(w)}</strong>${progress(w)}`,'world',`aria-pressed="${selected}"`)
  }).join('');
  screen.innerHTML=`<section class="atlas">
   <div class="tag">${icon('orbit')} ${t('Atlas de la Vía Láctea','Milky Way atlas','Atlas da Via Láctea')} · ${stars()} / 10</div>
   <div class="zones">${[t('Sistema solar','Solar System','Sistema Solar'),t('Otras estrellas','Other stars','Outras estrelas')].map((z,i)=>btn('zone-'+i,icon(i?'star':'sun')+z,'',`aria-pressed="${i===+far}"`)).join('')}</div>
   <div class="worlds ${far?'far':''}">${buttons}</div>
   <p class="prompt">${t('Elige un destino. Completa sus cinco misiones y regresa para ganar su insignia.','Choose a world. Complete all five missions and return to earn its badge.','Escolha o destino. Complete as cinco missões e volte para ganhar o emblema.')}</p>
  </section>
  <section class="glass dossier">
   <div class="tag">${icon('flag')} ${zone()}</div>
   <div class="portrait">${picture(world,'selected')}</div>
   <h2>${name(world)}</h2>
   ${mask()?btn('facts',icon('star')+discovered+' · '+count(mask())+'/5'):''}
   ${facts()}<p>${caption()}</p>
   ${btn('build',icon('rocket')+t('Preparar nave','Build your ship','Montar nave'),'gold')}
  </section>`;
  guide(narration,auto)
 }

 const labels=[t('Cabina','Cabin','Cabine'),t('Motor','Engine','Motor'),t('Tanque','Tank','Tanque'),t('Traje','Suit','Traje')];
 const options=[
  [t('Ligera','Light','Leve'),t('Blindada','Armored','Blindada'),t('De acoplamiento','Docking','De acoplagem')],
  [t('Lunar','Lunar','Lunar'),t('Solar','Solar','Solar'),t('Estelar','Stellar','Estelar')],
  [t('Compacto','Compact','Compacto'),t('Doble','Double','Duplo'),t('De exploración','Explorer','De exploração')],
  [t('Térmico','Thermal','Térmico'),t('Refrigerado','Cooled','Refrigerado'),t('Protegido','Shielded','Protegido')]
 ];
 const unit=t('de energía','energy units','de energia');
 const range=t('Alcance','Range','Alcance');
 const outbound=t('Ida','Out','Ida'),inbound=t('Vuelta','Return','Volta');
 const ship=(flying=false)=>SpaceArt.ship({...parts,flying,uid:'voyager'});
 const suit=(walking=false,facing=1)=>SpaceArt.astronaut({suit:parts.suit,walking,facing,uid:'explorer'});
 const readings=()=>check(world,parts);
 const energyBar=({out,back,energy})=>`<div class="fuel"><div>
  <span>${outbound} <b>${out}</b></span><span>${inbound} <b>${back}</b></span>
  <strong>${icon('bolt')}${energy} / ${out+back}</strong></div>
  <div class="gauge"><i style="width:${100*Math.min(energy,out)/24}%"></i><i style="width:${100*Math.max(0,Math.min(energy-out,back))/24}%"></i>
   <i style="width:${100*Math.max(0,energy-out-back)/24}%;background:#548bb1"></i>
   <em style="left:${100*(out+back)/24}%"></em></div></div>`;
 function build(intro=false){
  if(page!=='build'){
   stage('build',name(world),mapLabel);
   guide('build',intro)
  }
  const cost=readings(),key=kinds[tab],sum=cost.out+cost.back;
  const notes=[
   [t('Terreno rocoso','Rocky ground','Terreno rochoso'),t('Presión alta y nubes','High pressure and clouds','Alta pressão e nuvens'),t('Estación orbital','Orbital station','Estação orbital')],
   reach.map((r,i)=>range+' '+r+' · '+outbound+' '+(world.range+i)),
   capacity.map(c=>c+' '+unit),
   [t('Frío o clima templado','Cool or mild weather','Clima frio ou ameno'),t('Calor extremo','Extreme heat','Calor extremo'),t('Tormentas y radiación','Storms and radiation','Tempestades e radiação')]
  ];
  const needs=[
   world.hull===0?t('Vamos a aterrizar en suelo rocoso.','We’ll land on rocky ground.','Vamos pousar em solo rochoso.'):
   world.hull===1?t('La cabina debe resistir mucha presión.','The cabin must handle high pressure.','A cabine precisa resistir à alta pressão.'):
    t('Hay que conectar la nave a una estación orbital.','We need to dock with an orbital station.','Vamos conectar a nave a uma estação orbital.'),
   t('El motor debe alcanzar al menos ','The engine needs a range of at least ','O motor precisa de um alcance de pelo menos ')+world.range+'.',
   t('Reserva una unidad extra para la carga. Necesitas ','Bring one extra unit for cargo. You need ','Reserve uma unidade extra para a carga. Você precisa de ')+cost.out+' + '+cost.back+' = '+sum+'.',
   [t('El traje debe conservar el calor.','Keep Santiago warm.','O traje deve conservar o calor.'),
    t('Evita que Santiago sienta el calor extremo.','Keep Santiago cool in extreme heat.','Proteja Santiago do calor extremo.'),
    t('Protégete de las tormentas o la radiación.','Protect yourself from storms or radiation.','Proteja-se das tempestades ou da radiação.')][world.suit]
  ];
  const invalid=parts[key]!==-1&&!cost.valid[key];
  const missing=kinds.findIndex(k=>!cost.valid[k]);
  screen.innerHTML=`<section class="bench">
   <div class="tag">${icon('tools')} ${t('Tu nave','Your ship','Sua nave')} · ${range} ≥ ${world.range}</div>
   <div class="blueprint"><div class="model">${ship()}</div>${parts.suit>=0?`<div class="model-suit">${suit()}</div>`:''}</div>
   ${energyBar(cost)}
   <div class="tabs">${kinds.map((k,j)=>btn('part-'+j,`<span>${cost.valid[k]?icon('check'):parts[k]<0?j+1:'!'}</span>${labels[j]}`,cost.valid[k]?'valid':parts[k]>=0?'invalid':'',`aria-pressed="${j===tab}"`)).join('')}</div>
  </section>
  <section class="glass fitting">
   <h2>${tab+1} · ${labels[tab]}</h2>
   <p aria-live="polite" class="${invalid?'warning':''}">${invalid?t('Intenta otra opción. ','Try another one. ','Tente outra opção. '):''}${needs[tab]}</p>
   <div class="choices">${options[tab].map((opt,j)=>btn('choice-'+j,
     `<span class="partpic">${SpaceArt.part(key,j,'piece'+j)}</span><span>${opt}<small>${notes[tab][j]}</small></span>${parts[key]===j?icon(cost.valid[key]?'check':'back'):''}`,
     invalid&&parts[key]===j?'invalid':'',`aria-pressed="${parts[key]===j}"`)).join('')}</div>
   ${btn('launch',icon(cost.ready?'rocket':'lock')+(cost.ready?t('Despegar','Launch','Decolar'):t('Falta revisar','Check','Verifique')+' · '+labels[missing]),'gold',cost.ready?'':'disabled')}
  </section>`
 }
 function selectPart(i){
  const key=kinds[tab];
  parts[key]=i;
  const {valid,ready}=readings();
  if(valid[key]){
   sound('tap');
   if(!ready)tab=kinds.findIndex(k=>!valid[k])
  }else sound('miss');
  save();build();
  if(!ready)screen.querySelector(`[data-act="part-${tab}"]`).focus({preventScroll:true});
  else screen.querySelector('[data-act="launch"]').focus({preventScroll:true})
 }

 function station(){
  return `<svg viewBox="0 0 480 260" aria-hidden="true">
   <defs><pattern id="cells" width="16" height="10" patternUnits="userSpaceOnUse"><path fill="#205482" stroke="#75c6ef" d="M0 0h16v10H0z"/></pattern></defs>
   <g stroke="#10293e" stroke-width="5" stroke-linejoin="round">
    <path fill="#a3bfca" d="M18 112h444v20H18zM210 44h60v135h-60z"/>
    <path fill="url(#cells)" d="M12 51h141v60H12zM12 134h141v58H12zM327 51h141v60H327zM327 134h141v58H327z"/>
    <path fill="#ff9957" d="M196 63h88l14 107H182z"/>
    <ellipse cx="240" cy="150" rx="148" ry="54" fill="none" stroke="#315577" stroke-width="30"/>
    <ellipse cx="240" cy="144" rx="148" ry="54" fill="none" stroke="#e1f3eb" stroke-width="21"/>
    <ellipse cx="240" cy="147" rx="148" ry="54" fill="none" stroke="#25abc4" stroke-width="9" stroke-dasharray="12 10"/>
    <path fill="#fef8d8" d="M203 66V49a37 32 0 0 1 74 0v17zM206 184h68l-13 59h-42z"/>
    <circle fill="#65e8dc" cx="240" cy="42" r="13"/>
    <path stroke="#f98655" d="M209 211h62"/>
   </g></svg>`
 }
 const workshop=t('Montaje','Assembly','Montagem');
 const landLabel=()=>world.zone===2?t('Acoplar nave','Dock','Atracar'):t('Aterrizar','Land','Pousar');
 function flight(back){
  stage(back?'returning':'flight',back?home:name(world),back?home:workshop);
  sky.className='cosmos';
  const trail=Array.from({length:40},(_,i)=>`<i style="top:${(i*43)%100}%;animation-delay:-${(i%19)/19}s"></i>`).join('');
  const origin=back?name(world):home,dest=back?home:name(world);
  screen.innerHTML=`<div class="cinema ${back?'reverse':''}" aria-hidden="true">
    <div class="departure">${back?picture(world,'from'):station()}</div>
    <div class="streaks">${trail}</div>
    <div class="target">${back?station():picture(world,'to')}</div>
    <div class="pilot">${ship(true)}</div>
   </div>
   <div class="route"><b>${origin}</b><div><span>${icon('rocket')}</span></div><b>${dest}</b></div>
   <div class="subtitles">
    <strong>${t('¡Despegamos!','Liftoff!','Decolando!')}</strong>
    <strong>${world.zone===2?t('Salto entre estrellas','Interstellar jump','Salto entre estrelas'):t('Cruzando el sistema solar','Crossing the Solar System','Cruzando o Sistema Solar')}</strong>
    <strong>${t('En órbita','In orbit','Em órbita')} · ${dest}</strong>
   </div>
   ${btn('skip',t('Omitir','Skip','Pular')+icon('next'),'skip')}`;
  sound('motor');
  flightTimer=setTimeout(finishFlight,prefersStill()?250:6100)
 }
 function finishFlight(){
  clearTimeout(flightTimer);
  if(page==='returning'){
   state.docked=false;
   const full=mask()===31;
   if(full)state.returned[world.index]=true;
   save();stage('report',home);
   const all=stars()===worlds.length;
   screen.innerHTML=`<section class="glass receipt">
    <div class="tag">${icon('star')} ${stars()} / 10 · ${name(world)}</div>
    <div class="seal">${picture(world,'badge')}</div>
    <h2>${full?t('¡Insignia ganada!','Badge earned!','Você ganhou um emblema!'):t('¡De vuelta en casa!','Welcome home!','De volta à base!')}</h2>
    ${progress(world)}
    <p>${full?t('Santiago agregó sus descubrimientos al atlas.','Santiago added his discoveries to the atlas.','Santiago incluiu suas descobertas no atlas.'):
     t('Guardamos tu avance. Vuelve cuando quieras para completar las cinco misiones.','Progress saved. Come back anytime to finish the five missions.','Progresso salvo. Volte quando quiser para concluir as cinco missões.')}</p>
    ${btn('map',icon('orbit')+mapLabel,'gold')}
   </section>`;
   sound(full?'logro':'good');guide(all?'home':'welcome',all);return
  }
  if(page!=='flight')return;
  stage('orbit',name(world),workshop);
  screen.innerHTML=`<div class="approach"><div>${picture(world,'orbit')}</div><aside>${ship(true)}</aside></div>
   <section class="glass dossier">
    <div class="tag">${icon('orbit')} ${zone()}</div>
    <h2>${name(world)}</h2>${facts()}<p>${caption()}</p>
    <strong>${icon('bolt')} ${inbound} · ${readings().back} ${unit}</strong>
    ${btn('land',icon('flag')+landLabel(),'gold')}
   </section>`;
  guide(world.id)
 }
 const missionLabel=t('Misiones','Missions','Missões');
 const discovered=t('Descubrimientos','Discoveries','Descobertas');
 function location(arrival=false,field=false){
  sky.className='scene'+(arrival?' landing':'')+(field?' field-scene':'');
  sky.innerHTML=`<div class="horizon">${SpaceLandscapes.scene(world.id)}</div><div class="lander">${ship()}</div>
   ${field?'':`<div id="walker">${suit()}</div>`}`;
  if(field)sky.querySelector('.horizon svg').setAttribute('preserveAspectRatio','xMidYMax slice')
 }
 function surface(arrival=false,auto=false){
  stage('surface',name(world));
  location(arrival,true);
  const cost=readings();
  screen.innerHTML=`<div class="sf-heading">
   <div class="place"><b>${icon('flag')} ${zone()} · ${count(mask())}/5</b>
    ${world.zone===2?'':`<span>${num(world.temp)} °C · ${num(world.gravity)} m/s²</span>`}
   </div>
   ${btn('return',icon('rocket')+t('Volver a la base','Return to base','Voltar à base')+`<span>${icon('bolt')}${cost.energy-cost.out} / ${cost.back}</span>`,mask()===31?'gold':'')}
  </div><div id="terrain"></div>`;
  cleanup=SpaceField.mount($('terrain'),{id:world.id,index:-1,locale,mask:mask(),avatar:suit,describe,sound,done:play});
  guide(mask()===31?'complete':world.id,auto);
  if(arrival)sound('good')
 }
 function play(i){
  mission=i;
  stage('task',describe(i).title,missionLabel);
  const adventure=describe(i).adventure,field=!adventure&&i<2;
  location(false,field);
  screen.classList.toggle('on-field',field);
  screen.classList.toggle('sa-lab',!!adventure);
  screen.innerHTML=`${field?'':`<div class="place"><b>${icon('flag')} ${name(world)}</b></div>`}<div id="instrument"></div>`;
  if(adventure){
   lastHint='adventure-'+adventure;
   $('advice').textContent=describe(i).help;
   if(active())speak()
  }else guide('task-'+i);
  cleanup=SpaceMissions.mount($('instrument'),{id:world.id,index:i,locale,avatar:suit,sound,done:win})
 }
 function win(){
  if(page!=='task')return;
  const n=world.index*5+mission+1;
  state.stamps[world.index]|=1<<mission;
  save();parent.logActivity('Puerto espacial','misión',n,'Completaste la misión '+n+'.');
  if(prefersStill())reveal(mission);
  else flightTimer=setTimeout(()=>reveal(mission),450)
 }
 function reveal(i,review=false){
  const unlocked=[0,1,2,3,4].filter(j=>mask()&(1<<j));
  if(review&&i===undefined)i=unlocked[0];
  if(!unlocked.includes(i))return;
  stage(review?'review':'success',name(world),review?mapLabel:missionLabel);
  if(!review){sky.className='scene';sky.querySelector('#walker')?.remove()}
  const full=mask()===31,next=[0,1,2,3,4].find(j=>!(mask()&(1<<j)));
  const again=btn('map',icon('back')+mapLabel);
  const browse=unlocked.map(j=>btn('fact-'+j,SpaceFieldArt.icon(world.id,j),'',`aria-label="${describe(j).title}" aria-pressed="${i===j}"`)).join('');
  const more=btn(full?'return':'task-'+next,(full?t('Volver a la base','Return to base','Voltar à base'):t('Siguiente misión','Next mission','Próxima missão'))+icon('next'),'gold');
  const fact=SpaceDiscoveries[world.id][i][lang];
  screen.innerHTML=`<section class="glass receipt sf-receipt">
    <div class="tag">${icon('check')} ${review?discovered:t('¡Misión cumplida!','Mission complete!','Missão cumprida!')} · ${count(mask())}/5</div>
    ${review?`<nav>${browse}</nav>`:`<div class="sf-badge">${SpaceFieldArt.icon(world.id,i)}</div>`}
    <h2>${describe(i).title}</h2>
    <div class="sf-fact"><button data-act="listen" aria-label="${t('Escuchar a Howard','Listen to Howard','Ouvir o Howard')}"><img alt="" src="${$('guide-face').src}">${icon('play')}</button><p data-discovery role="status">${fact}</p></div>
    ${review?again:more+btn('done',icon('back')+missionLabel)}
   </section>`;
  if(!review)sound('logro');
  lastHint='discovery-'+world.id+'-'+i;
  $('advice').textContent=t('Toca mi retrato para escuchar el descubrimiento otra vez.','Tap my picture to hear the discovery again.','Toque na minha foto para ouvir a descoberta de novo.');
  if(active())speak()
 }

 function exit(){
  if(page==='build'||page==='report'||page==='review')map('welcome',false);
  else if(page==='task'||page==='success')surface();
  else if(page==='flight'||page==='orbit')build();
  else if(page==='returning')finishFlight();
  else parent.home()
 }
 function selectWorld(w){
  world=w;
  state.id=w.id;
  save();map('welcome',false);
  screen.querySelector(`[data-act="planet-${w.index}"]`).focus({preventScroll:true})
 }
 screen.addEventListener('click',e=>{
  const action=e.target.closest('button[data-act]')?.dataset.act;
  if(!action)return;
  const [key,index]=action.split('-'),i=Number(index);
  switch(key){
   case 'zone':selectWorld(i?worlds[8]:worlds[0]);break;
   case 'planet':selectWorld(worlds[i]);break;
   case 'build':tab=Math.max(0,kinds.findIndex(k=>!readings().valid[k]));build(true);break;
   case 'part':tab=i;build();break;
   case 'choice':selectPart(i);break;
   case 'launch':if(readings().ready)flight(false);break;
   case 'skip':finishFlight();break;
   case 'land':state.docked=true;save();surface(true);break;
   case 'task':surface();cleanup.travel(i);break;
   case 'listen':speak();break;
   case 'facts':reveal(undefined,true);break;
   case 'fact':reveal(i,true);break;
   case 'done':surface();break;
   case 'return':flight(true);break;
   case 'map':map('welcome',false);break
  }
 });
 $('exit').onclick=exit;
 $('guide-face').src=parent.document.querySelector('#guia img').src;
 $('replay').onclick=speak;
 $('voice').onclick=()=>{
  parent.changeVoiceBook();voiceButton();
  if(active()&&page!=='flight'&&page!=='returning')speak()
 };
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();exit()}
 });
 voiceButton();
 if(state.docked)surface(false,true);
 else map()
})();
