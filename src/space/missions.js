'use strict';
// Missions use the same instruments in every language. Data never comes from the player.
window.SpaceMissions=(()=>{
 const languages=['es-419','en-US','pt-BR'];
 const hints=[
  ['Usa las flechas para caminar. En cada señal, toca Escanear.','Walk with the arrows. At each marker, tap Scan.','Use as setas para andar. Em cada sinal, toque em Escanear.'],
  ['Busca la muestra que tenga la misma forma y el mismo color que el modelo.','Find the sample that matches the shape and color of the example.','Encontre a amostra com a mesma forma e a mesma cor do modelo.'],
  ['Mueve la imagen con las flechas. Ajusta el tamaño con más o menos y toma la foto.','Move the image with the arrows. Adjust its size with plus or minus, then take the photo.','Mova a imagem com as setas. Ajuste o tamanho com mais ou menos e tire a foto.'],
  ['Usa los botones para que la onda amarilla siga la línea punteada.','Use the buttons to make the yellow wave follow the dotted line.','Use os botões para que a onda amarela siga a linha pontilhada.'],
  ['Toca cada cable para girarlo. Lleva la energía de la batería hasta el aparato.','Tap the wires to turn them. Connect the battery to the device.','Toque nos fios para girar cada um. Leve a energia da bateria até o aparelho.']
 ];
 // Five original activities still have their own destination. Each other
 // slot has a planet-specific simulation, title and instruction.
 const instruments={
  'mars-0':['Ruta del cañón','Canyon trail','Trilha do cânion'],
  'mars-1':['Piedras del cañón','Canyon stones','Pedras do cânion'],
  'earth-2':['Foto de la isla','Photograph the island','Foto da ilha'],
  'mercury-3':['Señal del radar','Radar signal','Sinal do radar'],
  'venus-4':['Activa el enfriador','Power the cooler','Ligue o resfriador']
 };
 function describe(id,index,locale){
  const lang=Math.max(0,languages.indexOf(locale)),task=SpaceAdventures.get(id,index);
  if(task)return {title:task.title[lang],help:task.help[lang],adventure:task.slug};
  return {title:instruments[id+'-'+index][lang],help:hints[index][lang]};
 }

 const stars='<path d="M17 63h6m-3-3v6M71 15h4m-2-2v4M294 19h7m-3-3v6M241 52h5m-3-2v4M43 31h4m-2-2v4M113 39h5m-2-2v4M222 18h3m-2-2v4" stroke="#fff4c3" opacity=".67" stroke-width="1.6"/>';
 const svg=(body,view='0 0 320 140')=>'<svg aria-hidden="true" viewBox="'+view+'" fill="none" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
 const at=(x,y,body)=>'<g transform="translate('+x+' '+y+')">'+body+'</g>';
 const count=(value,total)=>'<b class="sm-count">'+value+' / '+total+'</b>';
 const button=(action,content,label,attrs='')=>'<button type="button" data-sm="'+action+'" aria-label="'+label+'" '+attrs+'>'+content+'</button>';
 const directions={left:'←',right:'→',up:'↑',down:'↓',in:'+',out:'−'};
 function arrows(t,keys){
  const names={left:t('Izquierda','Left','Esquerda'),right:t('Derecha','Right','Direita'),up:t('Arriba','Up','Cima'),down:t('Abajo','Down','Baixo'),in:t('Acercar','Zoom in','Aproximar'),out:t('Alejar','Zoom out','Afastar')};
  return keys.map(k=>button(k,directions[k],names[k],'class="sm-arrow"')).join('');
 }

 function subject(n){
  const art=[
   '<ellipse rx="29" ry="24" fill="#b5a392"/><ellipse cx="-1" cy="2" rx="22" ry="16" fill="#554e50"/><path d="M-20 9Q-2-11 20 3Q10 28-20 9" fill="#877e78"/><circle cx="3" cy="3" r="3" fill="#cec1a9"/>',
   '<path d="M-31 25-12-13Q0-20 11-13L31 25Z" fill="#ce6846"/><path d="M-9-12-16 5-6 3-5 16 7-10 15 5 10-13Z" fill="#ffde61"/><circle cy="-23" r="7" fill="#ffb250"/>',
   '<ellipse cy="12" rx="30" ry="13" fill="#55cadd"/><ellipse cy="10" rx="24" ry="9" fill="#ffdf9b"/><path d="M-2 10 2-13" stroke="#a46a37" stroke-width="5"/><path d="M2-13Q14-27 23-7Q9-12 16-3L2-10Q-15-15-18 0Q-18-23 2-13" fill="#65e6a0"/>',
   '<path d="M-30 6 Q-13-25 14-9L30 10 18 19-26 18Z" fill="#b84a39"/><path d="M-30 12 Q-8-14 12-4L30 11 10 21H-28" fill="#f68748"/><path d="M-30 18Q-5-6 30 18" fill="#ffc47c"/>',
   '<g transform="rotate(-12)"><ellipse rx="30" ry="21" fill="#ffdca8"/><ellipse rx="25" ry="17" fill="#e06e45"/><path d="M20 3 C1 30-41-8 0-12 C29-12 15 15-5 7Q-14-3 3-4" stroke="#ffb57d" stroke-width="3"/></g>',
   ring(-17,'#efc76e'),ring(-68,'#85e5eb'),
   '<ellipse rx="28" ry="20" fill="#478ed7"/><ellipse rx="21" ry="14" fill="#294d9a"/><path d="M24-9C18-19-13-16-12 0S18 8 9 0M-24 2Q-17 19 14 14" stroke="#e7f5fd" stroke-width="4"/>',
   solar(false),solar(true)
  ];
  return art[n];
  function ring(angle,color){return '<g transform="rotate('+angle+')"><circle r="19" fill="'+color+'"/><path d="M-17-7h33m-35 6h38m-33 9h30" stroke="#fff" opacity=".32" stroke-width="4"/><path d="M-20-6C-44-3-30 7 0 7S44-3 20-6" stroke="#ffe9c8" stroke-width="4"/></g>'}
  function solar(shadow){return '<circle r="28" fill="#e97445"/><circle cx="-3" cy="-2" r="24" fill="#ffac54"/><circle cx="-7" cy="-5" r="17" fill="#ffdc78"/>'+(shadow?'<circle cx="9" cy="8" r="7" fill="#111e39"/>':'')}
 }
 // A wide shot followed by a detail. The later expeditions also photograph
 // an orbiting object. The stellar scenes are illustrations, not measurements.
 function closeUp(n){
  const moon='<circle r="23" fill="#ccb8a3"/><path d="M-5-22Q29-2 0 23A23 23 0 0 0-5-22" fill="#907c79"/><g fill="#87716a"><circle cx="-8" cy="-6" r="6"/><circle cx="5" cy="9" r="5"/><circle cx="-6" cy="13" r="3"/></g>';
  const lens='<path d="M-24 9 11-15 22-1-13 23Z" fill="#e7faff" stroke="#4c88ab" stroke-width="3"/><path d="M-14 2-4 16M3-9 13 5" stroke="#ffbc57" stroke-width="6"/><ellipse transform="translate(15 -9) rotate(-36)" rx="6" ry="11" fill="#4e79ca" stroke="#8defe3" stroke-width="3"/>';
  return [
   ['<path d="M-27 12Q-15-19 18-17L27 0 3 17Z" fill="#ad9991"/><path d="M-27 12 18-17 3 17Z" fill="#eee2cc"/><path d="M-17 12 7-4" stroke="#c6aba4" stroke-width="3"/>'],
   ['<path d="M-26 6Q-15-2-9-15T2-5L26 8V19H-26Z" fill="#ae4943"/><path class="si-stream" d="M-5-14Q9-7-3 1T4 18" stroke="#ffdf6c" stroke-width="6" stroke-dasharray="8 3"/>'],
   ['<g fill="#55dead"><ellipse rx="15" ry="19"/><circle cy="-21" r="6"/><path d="M-12-11Q-28-21-26-1L-14 0M12-11Q28-21 26-1L14 0M-11 8-19 18-7 16M11 8 19 18 7 16"/></g><path d="M0-14 11-7V8L0 15-11 8V-7Z" fill="#328a73" stroke="#bdffbc" stroke-width="2"/>'],
   ['<path d="M-18 9-10-1H15L21 9M2-5V-18H14" stroke="#ecfaff" stroke-width="4"/><rect x="-20" y="-7" width="40" height="12" rx="3" fill="#ffb756"/><rect x="7" y="-23" width="14" height="10" rx="3" fill="#a6ffff"/><g stroke="#ffdb82" stroke-width="3" fill="#333752"><circle cx="-17" cy="13" r="7"/><circle cy="13" r="7"/><circle cx="17" cy="13" r="7"/></g>'],
   ['<g class="si-spin"><circle r="22" fill="#b94832"/><path d="M-18-8C15-46 46 23-3 19S-11-22 8-9S-4 7 1 0" stroke="#ffb76f" stroke-width="6"/></g>',moon],
   ['<path d="M-24 11-14-12 7-23 23 0 11 20-12 18Z" fill="#77cdda" stroke="#d6ffff" stroke-width="2"/><path d="M-14-12 7-23 4 5-24 11Z" fill="#fff"/><path d="M4 5 11 20 23 0Z" fill="#489db6"/>',moon],
   ['<g transform="rotate(-68)" stroke="#bcfff4"><ellipse rx="28" ry="10" stroke-width="3"/><ellipse rx="22" ry="7"/></g>',moon],
   ['<path d="M-28 10Q-28 1-17 0C-22-17 3-23 9-6Q27-8 27 11Z" fill="#d7f8ff"/><path class="si-stream" d="M-22 17H22" stroke="#83cbf9" stroke-width="3" stroke-dasharray="12 6"/>',moon],
   ['<path class="si-pulse" d="M-23 8Q4-51 15 8Q18-18-23 8" fill="#ffd67c" stroke="#f68a51" stroke-width="5"/><path d="M-26 19Q-5-5 26 14" stroke="#ffcf78" stroke-width="13"/>',lens],
   ['<circle r="27" fill="#ffc360"/><circle class="si-transit" r="9" fill="#0e2940"/>',lens]
  ][n];
 }
 function photograph({t,n,paint,stage,sound}){
  const views=[subject(n),...closeUp(n)];
  const names=[
   [t('Cráter','Crater','Cratera'),t('Roca','Rock','Rocha')],
   [t('Volcán','Volcano','Vulcão'),t('Lava','Lava','Lava')],
   [t('Isla','Island','Ilha'),t('Tortuga','Turtle','Tartaruga')],
   [t('Dunas','Dunes','Dunas'),t('Robot','Rover','Robô')],
   [t('Mancha Roja','Red Spot','Mancha Vermelha'),t('Remolino','Swirl','Redemoinho')],
   [t('Anillos','Rings','Anéis'),t('Hielo','Ice','Gelo')],
   [t('Urano','Uranus','Urano'),t('Anillos','Rings','Anéis')],
   [t('Tormenta','Storm','Tempestade'),t('Nube','Cloud','Nuvem')],
   [t('Estrella','Star','Estrela'),t('Llamarada','Flare','Erupção')],
   [t('Estrella','Star','Estrela'),t('Tránsito','Transit','Trânsito')]
  ][n];
  names.push(n<8?t('Luna','Moon','Lua'):t('Telescopio','Telescope','Telescópio'));
  const label=t('Foto','Photo','Foto');
  let shot=0,drag=null;
  let x=[2,-2,1,-2,2,-3,2,3,-3,3][n],y=[1,-1,-2,1,-1,-2,2,-2,2,2][n],zoom=[-1,1,1,-1,2,-2,-1,2,1,-2][n];
  const clamp=(v,max)=>Math.min(max,Math.max(-max,v));
  const place=(a,b)=>'translate('+(160+a*29)+' '+(72+b*15)+')';
  function snap(action){
   if(action)drag=null;
   x=clamp(x+(action==='left'?-1:action==='right'?1:0),3);
   y=clamp(y+(action==='up'?-1:action==='down'?1:0),2);
   zoom=clamp(zoom+(action==='out'?-1:action==='in'?1:0),2);
   const caught=action==='shutter'&&!x&&!y&&!zoom;
   if(caught){
    if(++shot===views.length){sound('camara');return 'done'}
    x=(n+shot)%2?2:-2;y=(n+shot)%3?1:-2;zoom=shot===1?-2:1
   }
   const aligned=!x&&!y,ready=aligned&&!zoom;
   const aim=ready?'#77f5c0':'#fff1cf';
   const film=views.map((img,i)=>at(19+i*29,16,
    '<rect x="-13" y="-11" width="26" height="22" rx="4" stroke="'+(i===shot?'#ffd775':'#448295')+'" fill="#092435"/>'+
    (i<shot?'<g transform="scale(.33)">'+img+'</g>':'<circle r="4" fill="'+(i===shot?'#ffd775':'#448295')+'"/>'))).join('');
   const art=`<g class="si-lens" transform="${place(x,y)}"><g transform="scale(${1+zoom*.2})">${views[shot]}<circle r="32" stroke="#ffd775" stroke-width="2" stroke-dasharray="3 4"/></g></g>`;
   const reticle=at(160,72,'<path d="M-15-33H-33V-15M15-33H33V-15M-15 33H-33V15M15 33H33V15M-54 0h10M44 0h10M0-54v10M0 44v10" stroke="'+aim+'" stroke-width="3"/><circle r="32" stroke="'+aim+'" opacity=".7"/>');
   const monitor=svg(stars+'<path d="M0 72H320M160 0V144" opacity=".35" stroke="#80d9eb" stroke-dasharray="3 7"/>'+art+reticle+film+
    (caught?'<rect class="si-shutter" width="320" height="144" fill="#fff4ca"/>':''),'0 0 320 144');
   const hint=!aligned?t('Arrastra al centro','Drag to center','Arraste ao centro')+' '+(x>0?'←':x<0?'→':y>0?'↑':'↓'):
    zoom>0?t('Aleja con −','Zoom out with −','Afaste com −'):zoom<0?t('Acerca con +','Zoom in with +','Aproxime com +'):t('¡Toma la foto!','Take the photo!','Tire a foto!');
   const shoot=button('shutter','◉ '+label,label,'class="sm-primary" data-sonido="manual"');
   paint(monitor+'<div class="sm-row sm-photo">'+arrows(t,['left','right','up','down','out','in'])+shoot+'</div>',
    count(shot+1,views.length)+' '+names[shot]+' · '+hint,
    `data-x="${x}" data-y="${y}" data-zoom="${zoom}" data-shots="${views.length}" data-shot="${shot}"`);
   return caught?'camara':action==='shutter'?'miss':'tap';
  }
  // Keep the instrument mounted while dragging. Use its actual SVG transform,
  // including letterboxing and the scaling applied by the tablet shell.
  function pan(e){
   if(e.type==='pointerdown'){
    if(!e.isPrimary||e.button!==0||!e.target.matches('svg')||stage.closest('.sm-complete'))return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,scale:e.target.getScreenCTM().a,lens:e.target.querySelector('.si-lens')};
    stage.setPointerCapture(e.pointerId);
    return
   }
   if(drag?.id!==e.pointerId)return;
   const a=clamp(x+(e.clientX-drag.x)/drag.scale/29,3);
   const b=clamp(y+(e.clientY-drag.y)/drag.scale/15,2);
   if(e.type==='pointermove'){drag.lens.setAttribute('transform',place(a,b));return}
   drag=null;
   if(e.type==='pointerup'){
    x=Math.round(a);y=Math.round(b);sound('tap')
   }
   snap()
  }
  const events=['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'];
  events.forEach(key=>stage.addEventListener(key,pan));
  snap.dispose=()=>events.forEach(key=>stage.removeEventListener(key,pan));
  return snap
 }

 // A locked dial restores one slice of the transmission. The pattern changes
 // between instruments; the incoming trace always uses the same coordinates.
 function tune({n,paint,t}){
  const goal=[[2,3,1],[4,1,3],[2,4,2],[1,3,4],[3,2,1],[4,4,3],[1,2,2],[3,4,1],[4,2,4],[2,1,4]][n];
  const dial=goal.map((v,i)=>(v+(n+i)%3)%4+1);
  const labels=[t('Altura','Height','Altura'),t('Ondas','Waves','Ondas'),t('Posición','Position','Posição')];
  const forms=[0,1,0,2,1,0,2,1,0,2];
  const voice=['pista','subida','curva','enlace','portal','tubo','helio','bajada','pista','enlace'][n];
  function signal([height,waves,offset],ink,dash){
   let d='';
   for(let i=0;i<=144;i++){
    const v=Math.sin(i/144*waves*2*Math.PI+offset*Math.PI/2);
    const y=forms[n]===1?Math.asin(v)*2/Math.PI:forms[n]===2?Math.tanh(3*v):v;
    d+=(i?' L':'M')+(12+1.6*i).toFixed(1)+' '+(70-height*12*y).toFixed(1)
   }
   return '<path d="'+d+'" stroke="'+ink+'" stroke-width="'+(dash?'5':'3.3')+'" '+(dash?'stroke-dasharray="6 8"':'')+'/>';
  }
  const echo=at(282,70,'<g transform="scale(.83)">'+subject(n)+'</g>');
  return (action,i)=>{
   if(action)dial[i]=Math.max(1,Math.min(4,dial[i]+(action==='more'?1:-1)));
   const matches=dial.map((v,k)=>v===goal[k]);
   const locks=matches.filter(Boolean).length;
   const grid='<path d="M12 22H242M12 46H242M12 94H242M12 118H242M12 70H242M12 14V126M242 14V126M127 14V126M69 14V126M185 14V126" stroke="#345c77"/>';
   const scan='<g class="si-radar"><rect x="6" y="12" width="13" height="116" fill="#98ffff" opacity=".1"/><path d="M19 12V128" stroke="#9beeff" opacity=".6"/></g>';
   const reveal=matches.map((ok,j)=>ok?'':at(252,40+j*20,'<rect width="60" height="20" fill="#15334b" opacity=".94"/><path class="si-static" d="M4 6H56M4 13H56" stroke="#518295" stroke-width="3" stroke-dasharray="4 7 11 5"/>')).join('');
   const receiver='<rect x="251" y="39" width="62" height="62" rx="9" fill="#081932" stroke="#509ab3"/>'+echo+reveal+
    matches.map((ok,j)=>at(254+20*j,110,'<rect width="16" height="6" rx="3" fill="'+(ok?'#74eeca':'#4382a0')+'"/>')).join('');
   const monitor=svg(grid+signal(goal,'#83efcf',true)+signal(dial,'#ffcc57',false)+scan+receiver);
   const controls=labels.map((name,k)=>{
    const key=(action,icon)=>button(action,icon,icon+' '+name,'data-sonido="manual" data-id="'+k+'"'+(matches[k]?' disabled':''));
    return '<div class="sm-dial'+(matches[k]?' sm-ok':'')+'"><span>'+name+'</span><div>'+key('less','−')+'<strong>'+(matches[k]?'✓':dial[k])+'</strong>'+key('more','+')+'</div></div>';
   }).join('');
   const k=Math.max(0,matches.indexOf(false));
   const hint=[t('Compara la altura de los picos.','Compare the height of the peaks.','Compare a altura dos picos.'),t('Cuenta los picos de cada línea.','Count the peaks of each line.','Conte os picos de cada linha.'),t('Alinea los picos de las dos ondas.','Line up the peaks of both waves.','Alinhe os picos das duas ondas.')][k];
   const nudge=action&&!matches[i]?(labels[i]+' '+(goal[i]>dial[i]?'+':'−')):hint;
   paint(monitor+'<div class="sm-knobs">'+controls+'</div>',count(locks,3)+' '+nudge,'data-wave="'+dial.join(',')+'" data-reference="'+goal.join(',')+'"');
   if(locks===3)return 'done';
   return action&&matches[i]?voice:action==='more'?'subida':'bajada';
  };
 }

 function circuit({n,paint,t}){
  // A battery on the left feeds the path. No wire can branch or create energy.
  const path=['01258','03678','01458','03478','01478','03458','0125478','0367458','012543678','036741258'][n].split('').map(Number);
  const ports=['25 0','50 25','25 50','0 25'];
  const wires=Array.from({length:9},()=>null);
  const direction=delta=>[-3,1,3,-1].indexOf(delta);
  path.forEach((cell,i)=>{
   const offset=i<n%2+1&&n<4?0:1+(n+i)%3;
   const a=i?direction(path[i-1]-cell):3,b=i<path.length-1?direction(path[i+1]-cell):1;
   wires[cell]=[(a+offset)%4,(b+offset)%4];
  });
  const battery=svg('<rect x="10" y="13" width="25" height="36" rx="5" fill="#77ebbf"/><path d="M18 9h9" stroke="#77ebbf" stroke-width="6"/><path d="M24 19 15 32h7l-1 11 10-15h-8Z" fill="#0b374c"/><path d="M34 30H60" stroke="#77ebbf" stroke-width="5"/>','0 0 60 60');
  const tool=['M24 20Q22 42 43 42ZM33 30l10-10M27 45h19M33 44v-5','M34 30Q18 28 25 16T34 30Q48 18 50 31T34 30Q42 45 28 44T34 30','M27 44 31 22H39L43 44ZM27 18 35 11 43 18ZM33 27h4M22 23h4m18 0h4','M22 29h25v10H22zM29 29V15h12v5h-9M26 44h3m10 0h3','M34 42V21M25 46h19M28 17Q21 24 28 31M41 17Q48 24 41 31','M21 31l23-14 5 9-23 14ZM35 36l-8 12m8-12 8 12','M26 31h17v11H26zM34 31V19M28 23l6-6 6 6M20 36h3m23 0h3','M24 39a15 15 0 1 1 22 0M35 32l6-9M30 39h10','M30 20h10v20H30ZM19 24h6v12H19ZM45 24h6v12H45Z','M26 46 34 19 42 46M31 31l9 10h-9M28 15q6-5 12 0M23 10q11-9 22 0'][n];
  const lock=svg('<rect x="10" y="8" width="30" height="34" rx="6" fill="#193752" stroke="#406076" stroke-width="2"/><path d="M12 24 25 11M16 36 37 15M28 39 38 29" stroke="#456c81" stroke-width="5"/>','0 0 50 50');
  const receiver=svg('<path d="M0 30H16'+tool+'" stroke="#ffce71" stroke-width="3.6"/>','0 0 60 60');
  return (action,i)=>{
   if(action==='pipe')wires[i]=wires[i].map(d=>(d+1)%4);
   let entry=3,cell=0,connected=false;
   const lit=new Map();
   let interrupted=-1;
   while(wires[cell]?.includes(entry)&&!lit.has(cell)){
    const exit=wires[cell].find(d=>d!==entry);
    lit.set(cell,[entry,exit]);
    if(cell===8&&exit===1){connected=lit.size===path.length;break}
    if(exit===1&&cell%3===2||exit===3&&cell%3===0){interrupted=cell;break}
    entry=(exit+2)%4;
    const next=cell+[-3,1,3,-1][exit];
    if(!wires[next]||lit.has(next)){interrupted=cell;break}
    cell=next;
   }
   const tiles=wires.map((wire,k)=>{
    if(!wire)return '<div class="sm-plug" aria-hidden="true">'+lock+'</div>';
    const [from,to]=lit.get(k)||wire;
    const d='M'+ports[from]+' L25 25 '+ports[to];
    const current=lit.has(k)?'<path class="si-current" d="'+d+'" stroke="#043840" stroke-width="4" stroke-dasharray="2 10"/>':'';
    const cable=svg('<path d="'+d+'" stroke="#0c233a" stroke-width="18"/><path d="'+d+'" stroke="currentColor" stroke-width="10"/><circle cx="25" cy="25" r="8" fill="currentColor" stroke="#0c233a" stroke-width="2"/>'+current,'0 0 50 50');
    const state=(lit.has(k)?' sm-on':'')+(i===k?' si-turn':'')+(k===interrupted?' si-interrupted':'');
    return button('pipe',cable,t('Girar cable ','Rotate wire ','Girar fio ')+(k+1),'data-id="'+k+'" data-ports="'+wire.join('')+'" data-sonido="manual" class="'+state+'"');
   }).join('');
   const hint=lit.size===path.length?t('Conecta la salida a la derecha.','Connect the outlet on the right.','Conecte a saída à direita.'):
    interrupted>=0?t('Gira el cable de la casilla naranja.','Turn the wire in the orange tile.','Gire o fio da casa laranja.'):
    !lit.size?t('Primero conecta la batería.','Connect the battery first.','Primeiro ligue a bateria.'):
    t('Ilumina todos los cables.','Light up every wire.','Acenda todos os fios.');
   paint('<div class="sm-board">'+battery+'<div class="sm-grid">'+tiles+'</div>'+receiver+'</div>',count(lit.size,path.length)+' '+hint);
   return connected?'done':lit.has(i)?'enlace':'tap';
  };
 }

 function mount(root,{id,index,locale,avatar,sound,done}){
  const lang=Math.max(0,languages.indexOf(locale)),t=(...text)=>text[lang];
  const task=SpaceAdventures.get(id,index);
  if(task)return SpaceAdventures.mount(root,task,{t,help:task.help[lang],sound,done});
  if(index<2)return SpaceField.mount(root,{id,index,locale,avatar,sound,done,tip:hints[index][lang]});
  const n=SpaceRoutes.worlds.findIndex(w=>w.id===id);
  const panel=document.createElement('section');
  panel.className='sm-panel sm-mode-'+index;
  panel.tabIndex=-1;
  panel.innerHTML='<p class="sm-tip">'+describe(id,index,locale).help+'</p><div class="sm-stage"></div><div class="sm-result" role="status"></div>';
  root.append(panel);
  const stage=panel.children[1],result=panel.children[2];
  let ended=false;
  function paint(html,status,attrs=''){
   const focus=stage.contains(document.activeElement)?Array.from(stage.querySelectorAll('button')).indexOf(document.activeElement):-1;
   stage.innerHTML='<div class="sm-content" '+attrs+'>'+html+'</div>';
   result.innerHTML=status;
   if(focus>=0){
    const next=stage.querySelectorAll('button')[focus];
    (next&&!next.disabled?next:panel).focus({preventScroll:true});
   }
  }
  const act=[photograph,tune,circuit][index-2]({n,t,paint,stage,sound});
  function interact(action,value){
   if(ended)return;
   const state=act(action,value);
   if(state==='done'){
    ended=true;
    panel.classList.add('sm-complete');
    result.textContent=t('¡Misión cumplida!','Mission complete!','Missão cumprida!');
    sound('good');
    done();
   }else sound(state);
  }
  const click=event=>{
   const key=event.target.closest('button[data-sm]');
   if(key&&stage.contains(key)&&!key.disabled)interact(key.dataset.sm,Number(key.dataset.id));
  };
  const keyboard=event=>{
   if(ended||event.altKey||event.ctrlKey||event.metaKey)return;
   const keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'in','=':'in','-':'out'};
   let action=keys[event.key];
   if((event.key==='Enter'||event.key===' ')&&event.target===panel)action=index===2?'shutter':null;
   if(action&&stage.querySelector('button[data-sm="'+action+'"]')){
    event.preventDefault();event.stopPropagation();interact(action);
   }
  };
  stage.addEventListener('click',click);
  panel.addEventListener('keydown',keyboard);
  act();
  panel.focus({preventScroll:true});
  return ()=>{
   ended=true;
   act.dispose?.();
   stage.removeEventListener('click',click);
   panel.removeEventListener('keydown',keyboard);
   panel.remove();
  };
 }
 return {describe,mount};
})();
