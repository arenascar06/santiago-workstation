// Show the same filters during the trial, when revealing the clue and in the notebook.
const colorsFair=['Rojo','Verde','Azul'];
function lampFair(n){
 const glasses=[[0,2],[1,2],[0,1],[0,1,2]];
 const filters=[[0,1,3,2],[2,1,0,3],[0,1,3,2]][n].map(k=>glasses[k]);
 const goal=[2,0,1][n];
 return {meta:goal,filtros:filters,pareja:filters.filter(f=>f.length===2&&f.includes(goal))}
}
function lensCaseData(k){
 return '<i class="lenteCaso lente'+k+'">'+colorsFair[k]+'</i>'
}
function compareFilters(pair,result=''){
 const glass=(v,n)=>'<span class="vidrioCaso"><small>Filtro '+n+'</small><span>'+
  (v?v.map(lensCaseData).join(' '):'¿Cuál?')+'</span></span>';
 return '<div class="compararFiltros">'+glass(pair[0],1)+'<span aria-hidden="true">→</span>'+glass(pair[1],2)+
  '<span aria-hidden="true">→</span><span class="vidrioCaso"><small>Sale</small><span>'+(result||'?')+'</span></span></div>'
}
function hintLamp(n,show){
 const {pareja:matchPair,meta:goal}=lampFair(n);
 const tone=colorsFair[goal].toLowerCase();
 return compareFilters(matchPair,show?lensCaseData(goal):'')+
  (show?'<p>Solo pasa el '+tone+' porque es el único color que dejan pasar los dos filtros.</p>':'')
}
// One clue per trial. Each control updates the instrument state.
// Never compare a button position with a list of solutions.
function instrument(i,n,artwork,state,action){
 let {valor:v,lista:l}=state;
 const button=(k,t,className='',off=false,label='')=>`<button data-operar="${k}" class="${className}" ${off?'disabled':''}${label?' aria-label="'+label+'"':''}>${t}</button>`;
 const row=(a,f)=>a.map(f).join('');
 const series=(amount,f)=>Array.from({length:amount},(_,k)=>f(k)).join('');
 const scale=(max,current,goal)=>`<div class="escalaCaso">${series(max+1,k=>`<span class="${k===current?'aqui ':''}${k===goal?'meta':''}">${k}</span>`)}</div>`;
 const signMark=x=>x>0?'+'+x:String(x);
 const index=action===undefined?-1:Number(action);
 const touched=Number.isInteger(index)&&index>=0;
 let title='',panel='',controls='',localHelp='',notice='',wins=false,sound='pieza';
 const addUp=itemList=>itemList.reduce((s,k)=>s+k,0);
 const setting=(stepList,max)=>{
  if(touched)v+=stepList[index];
  controls=row(stepList,(p,k)=>button(k,signMark(p),'',v+p<0||v+p>max))
 };
 switch(i){
 case 0:{
  const extra=artwork.m-1,goal=[4,7,5][n]+extra;
  const stepList=[[2,-1],[3,-2],[4,-3]][n];
  setting(stepList,11);
  title='Lleva la estrella a la marca '+goal;
  panel=scale(11,v,goal)+`<div class="papelCaso" style="--avance:${v/12*100}%">★</div>`;
  localHelp='El botón + avanza y el botón − retrocede. Lleva la estrella a la marca dorada. Puedes pasarla y volver.';
  wins=v===goal;sound='cinta';break
 }
 case 1:{
  const step=2+artwork.ruedas,turns=[4,3,5][n],distance=step*turns;
  title='Sigue la huella de '+distance+' metros';
  if(index===1)v++;if(index===0)v--;
  panel=`<div class="huellaCaso">${series(v,()=>'<span>◉</span>')}</div>Tu rueda avanza ${step} m por vuelta.`;
  controls=button(0,'−','',v<=0)+`<strong>${v} vueltas</strong>`+button(1,'+','',v>=7)+button(2,'Rodar','encender');
  if(index===2){wins=v===turns;notice=`Recorriste ${v*step} m. ${v<turns?'Falta distancia.':'Te pasaste.'}`}
  localHelp='Ajusta las vueltas y pulsa Rodar. Multiplica las vueltas por los metros de cada una.';
  sound=index===2?'motor':'pieza';break
 }
 case 2:{
  const goal=[35,45,40][n];
  setting([[10,-5],[15,-10],[15,-5]][n],60);
  title='Prueba la caldera a '+goal+' °C';
  panel=`<div class="termometro"><div style="width:${v/60*100}%"></div></div><strong>${v} °C　${v>=40?'☀ Luz encendida':'◯ Luz apagada'}</strong>`;
  localHelp='Empiezas en 20 °C. Usa + para calentar y − para enfriar. Mira si se enciende la bombilla al llegar a la meta.';
  wins=v===goal;break
 }
 case 3:{
  const locks=[6,2,8],goal=[1,7,14][n],point=k=>'ABCD'[k%4]+(Math.floor(k/4)+1);
  const stepList=[-1,4,1,-4],free=k=>k>=0&&k<16&&!locks.includes(k);
  if(touched)v+=stepList[index];
  title='Entrega en '+point(goal);
  panel=`<div class="almacenCaso">${series(16,z=>{
   const k=12-Math.floor(z/4)*4+z%4;
   return `<span class="${k===v?'aqui':k===goal?'meta':!free(k)?'caja':''}">${k===v?'<canvas width="116" height="48" aria-label="Tu auto"></canvas>':!free(k)?'▧':point(k)}</span>`
  })}</div>`;
  controls=row(['←','↑','→','↓'],(t,k)=>button(k,t,'',!free(v+stepList[k])||k===0&&v%4===0||k===2&&v%4===3));
  localHelp='Usa las flechas para mover tu auto. Rodea las cajas naranjas hasta la casilla dorada.';
  wins=v===goal;sound='motor';break
 }
 case 4:case 9:{
  const localPlane=i===9,base=localPlane?artwork[5]:artwork.m-1;
  const weights=[[1,2,4,6],[3,4,5,8],[2,4,5,9,10]][n].map(x=>x+base);
  const goal=[5,11,16][n]+base*(n===2?3:2);
  if(touched)l=l.includes(index)?l.filter(k=>k!==index):[...l,index];
  const weight=addUp(l.map(k=>weights[k])),dif=Math.max(-15,Math.min(15,2*(weight-goal)));
  title=localPlane?'Equilibra las alas':'Equilibra la grúa';
  panel=`<svg viewBox="0 0 400 124" class="basculaCaso"><path fill="#e19b56" d="M160 118L200 44L240 118Z"/><g transform="rotate(${dif} 200 52)">
  <path d="M54 52H346" stroke="#ffc75c" stroke-width="12" stroke-linecap="round"/>
  ${localPlane?'<path d="M200 12l17 90-17-10-17 10Z" fill="#afe1de"/>':''}
  ${[goal,weight].map((w,k)=>`<g transform="translate(${k?344:56} 55)"><rect x="-48" y="-18" width="96" height="38" rx="10" fill="${k?'#bbf6d8':'#ffe5a3'}"/><text fill="#142f41" text-anchor="middle" y="8" font-size="22">${w} kg</text></g>`).join('')}</g></svg>`;
  const kilos=Math.abs(goal-weight),verb=weight<goal?'Falta':'Sobra';
  panel+='<strong class="lecturaCaso" role="status">'+(kilos?verb+(kilos===1?'':'n')+' '+kilos+' kg':'¡En equilibrio!')+'</strong>';
  controls=row(weights,(t,k)=>button(k,t+' kg',l.includes(k)?'tomada':''));
  localHelp=localPlane?'El ala izquierda ya está cargada. Toca las cajas para sumar o quitar peso en la derecha.':'Elige pesas para igualar la carga de la izquierda. Vuelve a tocarlas para quitarlas.';
  wins=weight===goal;sound=localPlane?'enlace':'ascensor';break
 }
 case 5:{
  const wind=[-1,2,-2][n],goal=[4,3,5][n];
  if(index===1)v++;if(index===0)v--;
  const altitude=v+wind;
  title='Cruza el aro a '+goal+'00 m';
  if(index===2){wins=altitude===goal;notice=altitude>goal?'Muy alto. Baja antes de volar.':'Falta altura. Sube antes de volar.'}
  panel=`<div class="altimetroCaso"><span style="bottom:${v*11}%">✈</span><strong>Viento ${signMark(wind*100)} m</strong><span style="bottom:${goal*11}%">◎</span></div>
  <strong class="lecturaCaso" role="status">Altura con viento · ${altitude*100} m</strong>`;
  controls=button(0,'Bajar','',v===0)+`<strong>${v*100} m</strong>`+button(1,'Subir','',v===8)+button(2,'Volar','encender');
  localHelp='Usa Subir o Bajar. Cuando la altura con viento sea igual a la del aro, pulsa Volar.';
  sound=index===2?'motor':'salto';break
 }
 case 6:{
  const {filtros:filters,meta:goal}=lampFair(n);
  const tone=colorsFair[goal].toLowerCase();
  if(touched)l=l.includes(index)?l.filter(k=>k!==index):[...l.slice(-1),index];
  const output=l.reduce((a,k)=>a.filter(c=>filters[k].includes(c)),[0,1,2]);
  title='Lámpara '+(n+1)+' · Deja pasar solo el '+tone;
  panel='<div class="juegoFiltros">'+row(filters,(a,k)=>button(k,a.map(lensCaseData).join(''),l.includes(k)?'tomada':'',false,
   (l.includes(k)?'Quitar':'Elegir')+' filtro '+a.map(t=>colorsFair[t]).join(' y ')))+'</div>'+
   compareFilters(l.map(k=>filters[k]),l.length===2?output.map(lensCaseData).join(' '):'');
  controls='Luz actual '+(l.length===0?'blanca':output.map(lensCaseData).join(' '));
  localHelp=!l.length?'Cada botón es un filtro. Elige dos que tengan el '+tone+' en común y ningún otro color.':
   filters[l[0]].includes(goal)?'Elige otro filtro que deje pasar el '+tone+' y bloquee los demás colores del primero.':
   'Este filtro bloquea el '+tone+'. Tócalo para quitarlo y busca otro que sí tenga ese color.';
  wins=l.length===2&&output.length===1&&output[0]===goal;
  if(l.length===2&&!wins)notice=output.length>1?'Pasan dos colores. Quita el filtro de tres colores y prueba otro.':
   'Pasa el '+colorsFair[output[0]].toLowerCase()+'. Quita el filtro que no tiene '+tone+' y elige otro.';
  break
 }
 case 7:{
  const amount=3+n,requiredItems=[1,1,2][n];
  if(touched)l=l.includes(index)?l.filter(k=>k!==index):[...l,index];
  const heading=k=>(k-l.filter(z=>z<k).length)%2===0;
  const goal=[[true,true,false],[true,false,false,true],[true,false,false,false,true]][n];
  const rotations=row(goal,d=>d?' ↻ ':' ↺ ');
  title='Conecta las ruedas con '+requiredItems+(requiredItems===1?' correa':' correas');
  panel='<div>Meta　'+rotations+'</div><div class="ruedasCaso">'+series(amount,k=>
   (k&&l.includes(k-1)?'═':'')+'<div><span style="animation-direction:'+(heading(k)?'normal':'reverse')+'">⚙</span>'+(heading(k)?'↻':'↺')+'</div>')+'</div>';
  controls=series(amount-1,k=>button(k,(k+1)+' y '+(k+2),l.includes(k)?'tomada':''));
  localHelp='Compara las flechas con la meta. Toca un par para unirlo con correa si deben girar igual. Tócalo otra vez para quitarla.';
  wins=goal.every((d,k)=>heading(k)===d);
  if(l.length>=requiredItems&&!wins)notice='Revisa la rueda '+(1+goal.findIndex((d,k)=>heading(k)!==d))+'. Cambia la unión que está a su izquierda.';
  sound='cinta';break
 }
 case 8:{
  const fieldKey=[[0,1,0],[1,1,0,1],[0,1,1,0,0]][n];
  title='Repite los destellos de Amanda';
  if(touched){
   if(index===fieldKey[l.length])l.push(index);
   else{l=[];notice='Se mezcló la señal. Prueba desde el primer destello.'}
  }
  panel=`<div class="senalCaso">${row(fieldKey,(k,z)=>`<span class="lente${k*2} ${l.length>z?'ok':''}" style="animation-delay:${z*.62}s">${l.length>z?'✓':k?'▲':'●'}</span>`)}</div>`;
  controls=button(0,'● Roja','lente0')+button(1,'▲ Azul','lente2');
  localHelp='Lee de izquierda a derecha. Toca Roja por cada círculo y Azul por cada triángulo. Si te equivocas, vuelve a empezar.';
  wins=l.length===fieldKey.length;sound=index?'ascensor':'enlace';break
 }
 case 10:{
  const cars=[['Luna','Tren','Banda'],['DJ','Cúpula','Luna','Faro'],['Luna','Tren','Banda','Faro']][n];
  const order=[[2,0,1],[2,1,3,0],[1,3,2,0]][n];
  title='Arma la fila del desfile';
  if(touched&&!l.includes(index))l.push(index);
  if(action==='quitar')l.pop();
  if(typeof action==='string'&&action.startsWith('soltar'))l.splice(Number(action.slice(6)),1);
  const place=name=>l.indexOf(cars.indexOf(name));
  const caption={Faro:'El faro',Banda:'La banda',Luna:'La luna',Tren:'El tren','Cúpula':'La cúpula'};
  const last=name=>[caption[name]+' va al final.',place(name),place(name)===cars.length-1];
  const before=(a,b,together=false)=>{
   const x=place(a),y=place(b);
   const phrase=caption[b]+' va '+(together?'justo ':'')+'después '+(a==='DJ'?'del DJ':a==='Tren'?'del tren':'de '+caption[a].toLowerCase())+'.';
   return [phrase,y,x>=0&&(together?x+1===y:x<y)]
  };
  const rules=[
   [last('Banda'),before('Luna','Tren')],
   [last('Faro'),before('DJ','Cúpula',true),before('Cúpula','Luna')],
   [before('Tren','Banda',true),last('Faro'),before('Luna','Tren')]
  ][n];
  const errorState=rules.find(([,pos,localOk])=>pos>=0&&!localOk);
  const listRules=row(rules,([phrase,pos,localOk])=>{
   const state=pos<0?'pendiente':localOk?'cumplida':'revisar';
   return `<div class="${state}"><b>${pos<0?'○':localOk?'✓':'!'}</b> ${phrase}</div>`
  });
  const cart=k=>iconParade(cars[k])+cars[k];
  const rowCars=series(cars.length,k=>{
   const free=k>=l.length;
   const className=free?(k===l.length?'proximo':''):errorState?.[1]===k?'incorrecta':'puesto';
   const piece=free?'<span>＋</span>':button('soltar'+k,cart(l[k]),'enganchado');
   return `<div class="vagon ${className}"><b>${k+1}</b>${piece}</div>`
  });
  panel=`<div class="reglasDesfile">${listRules}</div><div class="carrosCaso">${rowCars}</div>`;
  controls=row(order,k=>button(k,cart(k),'elegirCarro',l.includes(k)))+button('quitar','↶<br>Deshacer','deshacerCarro',!l.length);
  wins=l.length===cars.length&&rules.every(([,pos,localOk])=>pos>=0&&localOk);
  localHelp='Elige un carro de abajo para agregarlo a la fila. Toca un carro de la fila para quitarlo.';
  if(errorState)notice=errorState[0]+' Toca el carro marcado en el lugar '+(errorState[1]+1)+' para quitarlo.';
  sound='enlace';break
 }
 case 11:{
  const cross=k=>[k,k-3,k+3,k%3?k-1:-1,k%3<2?k+1:-1].reduce((a,z)=>z<0||z>=9?a:a|(1<<z),0);
  if(v===0&&!touched&&state.inicio)v=[ [4],[0,8],[1,3,8] ][n].reduce((a,k)=>a^cross(k),511);
  if(touched)v^=cross(index);
  title='Ilumina las nueve estrellas';
  panel=`<div class="estrellasCaso"><span></span>${series(3,k=>`<span aria-hidden="true">${k+1}</span>`)}
  ${series(9,k=>(k%3===0?`<span aria-hidden="true">${k/3+1}</span>`:'')+button(k,v&(1<<k)?'★':'☆',v&(1<<k)?'dorada':'',false,
   'Fila '+(1+Math.floor(k/3))+', columna '+(1+k%3)+', '+(v&(1<<k)?'encendida':'apagada')))}</div>`;
  localHelp='Toca una estrella para cambiarla de apagada a encendida o al revés. También cambian sus vecinas en cruz. Repite para deshacer.';
  wins=v===511;sound='pista';break
 }
 }
 return {titulo:title,panel,controles:controls,ayuda:localHelp,aviso:wins?"":notice,gana:wins,sonido:sound,valor:v,lista:l}
}
function newInstrument(i,n,artwork){
 const value=({2:20,3:[0,1,7][n],5:2})[i]||0;
 return instrument(i,n,artwork,{valor:value,lista:[],inicio:true})
}
function iconParade(name){
 const figures={
  Luna:'<path fill="#ffda62" d="M25 3a17 17 0 1 0 14 24A16 16 0 0 1 25 3Z"/><path fill="#fff6bf" d="m36 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>',
  Tren:'<path fill="#f38c55" d="M4 6h18v12h12V7h7v12l4 4v8H4Z"/><path fill="#aff5f2" d="M9 10h8v9H9Z"/><path stroke="#ffd564" stroke-width="4" d="M2 5h22M4 28h41"/><circle cx="13" cy="32" r="5" fill="#c0ecdf"/><circle cx="35" cy="32" r="5" fill="#c0ecdf"/>',
  Banda:'<ellipse fill="#db5741" cx="23" cy="30" rx="17" ry="6"/><path fill="#fa8662" d="M6 16v14l6-10 6 15 7-14 7 13 8-16V16Z"/><ellipse fill="#fff4cf" cx="23" cy="16" rx="17" ry="6"/><path stroke="#ffbf53" stroke-width="3" d="M6 2 21 16M42 2 29 15"/>',
  DJ:'<rect x="3" y="9" width="42" height="26" rx="5" fill="#9c84ef"/><circle cx="18" cy="22" r="11" fill="#214561"/><circle cx="18" cy="22" r="4.5" fill="#ffcb60"/><path stroke="#fff" d="M38 14h-5l-4 10M34 28h6"/>',
  'Cúpula':'<path fill="#81e6df" d="M6 27a18 18 0 0 1 36 0Z"/><path fill="none" d="M16 27Q16 9 24 9t8 18M24 9V2M8 20h32"/><path fill="#ffc258" d="M4 27h40v7H4Z"/><circle cx="24" cy="5" r="4" fill="#ffe689"/>',
  Faro:'<path fill="#ffe483" stroke="none" d="M1 4 22 11 1 18Zm46 0L26 11l21 7Z"/><path fill="#ff7057" d="M14 36l5-23h10l5 23Z"/><path fill="white" d="m16 27 15-6 1 7-17 6Z"/><path fill="#ffe663" d="M17 7h14v9H17Z"/><path fill="#fe655b" d="m14 8 10-7 10 7Z"/>'
 };
 return '<svg aria-hidden="true" viewBox="0 0 48 40" stroke="#112c3a" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+figures[name]+'</svg>'
}
