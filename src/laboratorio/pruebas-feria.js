// Los mismos filtros aparecen en la prueba, en el hallazgo y en la libreta.
const coloresFeria=['Rojo','Verde','Azul'];
function lamparaFeria(n){
 const vidrios=[[0,2],[1,2],[0,1],[0,1,2]];
 const filtros=[[0,1,3,2],[2,1,0,3],[0,1,3,2]][n].map(k=>vidrios[k]);
 const meta=[2,0,1][n];
 return {meta,filtros,pareja:filtros.filter(f=>f.length===2&&f.includes(meta))}
}
function lenteCaso(k){
 return '<i class="lenteCaso lente'+k+'">'+coloresFeria[k]+'</i>'
}
function compararFiltros(par,resultado=''){
 const vidrio=(v,n)=>'<span class="vidrioCaso"><small>Filtro '+n+'</small><span>'+
  (v?v.map(lenteCaso).join(' '):'¿Cuál?')+'</span></span>';
 return '<div class="compararFiltros">'+vidrio(par[0],1)+'<span aria-hidden="true">→</span>'+vidrio(par[1],2)+
  '<span aria-hidden="true">→</span><span class="vidrioCaso"><small>Sale</small><span>'+(resultado||'?')+'</span></span></div>'
}
function pistaLampara(n,mostrar){
 const {pareja,meta}=lamparaFeria(n);
 const tono=coloresFeria[meta].toLowerCase();
 return compararFiltros(pareja,mostrar?lenteCaso(meta):'')+
  (mostrar?'<p>Solo pasa el '+tono+' porque es el único color que dejan pasar los dos filtros.</p>':'')
}
// Una pista por prueba. Cada control transforma el estado del instrumento.
// Nunca se compara la posición de un botón con una lista de soluciones.
function instrumento(i,n,obra,estado,accion){
 let {valor:v,lista:l}=estado;
 const boton=(k,t,clase='',apagado=false,etiqueta='')=>`<button data-operar="${k}" class="${clase}" ${apagado?'disabled':''}${etiqueta?' aria-label="'+etiqueta+'"':''}>${t}</button>`;
 const fila=(a,f)=>a.map(f).join('');
 const serie=(cantidad,f)=>Array.from({length:cantidad},(_,k)=>f(k)).join('');
 const escala=(max,actual,meta)=>`<div class="escalaCaso">${serie(max+1,k=>`<span class="${k===actual?'aqui ':''}${k===meta?'meta':''}">${k}</span>`)}</div>`;
 const signo=x=>x>0?'+'+x:String(x);
 const indice=accion===undefined?-1:Number(accion);
 const tocado=Number.isInteger(indice)&&indice>=0;
 let titulo='',panel='',controles='',ayuda='',aviso='',gana=false,sonido='pieza';
 const sumar=lista=>lista.reduce((s,k)=>s+k,0);
 const ajuste=(pasos,max)=>{
  if(tocado)v+=pasos[indice];
  controles=fila(pasos,(p,k)=>boton(k,signo(p),'',v+p<0||v+p>max))
 };
 switch(i){
 case 0:{
  const extra=obra.m-1,meta=[4,7,5][n]+extra;
  const pasos=[[2,-1],[3,-2],[4,-3]][n];
  ajuste(pasos,11);
  titulo='Lleva la estrella a la marca '+meta;
  panel=escala(11,v,meta)+`<div class="papelCaso" style="--avance:${v/12*100}%">★</div>`;
  ayuda='El botón + avanza y el botón − retrocede. Lleva la estrella a la marca dorada. Puedes pasarla y volver.';
  gana=v===meta;sonido='cinta';break
 }
 case 1:{
  const paso=2+obra.ruedas,vueltas=[4,3,5][n],distancia=paso*vueltas;
  titulo='Sigue la huella de '+distancia+' metros';
  if(indice===1)v++;if(indice===0)v--;
  panel=`<div class="huellaCaso">${serie(v,()=>'<span>◉</span>')}</div>Tu rueda avanza ${paso} m por vuelta.`;
  controles=boton(0,'−','',v<=0)+`<strong>${v} vueltas</strong>`+boton(1,'+','',v>=7)+boton(2,'Rodar','encender');
  if(indice===2){gana=v===vueltas;aviso=`Recorriste ${v*paso} m. ${v<vueltas?'Falta distancia.':'Te pasaste.'}`}
  ayuda='Ajusta las vueltas y pulsa Rodar. Multiplica las vueltas por los metros de cada una.';
  sonido=indice===2?'motor':'pieza';break
 }
 case 2:{
  const meta=[35,45,40][n];
  ajuste([[10,-5],[15,-10],[15,-5]][n],60);
  titulo='Prueba la caldera a '+meta+' °C';
  panel=`<div class="termometro"><div style="width:${v/60*100}%"></div></div><strong>${v} °C　${v>=40?'☀ Luz encendida':'◯ Luz apagada'}</strong>`;
  ayuda='Empiezas en 20 °C. Usa + para calentar y − para enfriar. Mira si se enciende la bombilla al llegar a la meta.';
  gana=v===meta;break
 }
 case 3:{
  const bloqueos=[6,2,8],meta=[1,7,14][n],punto=k=>'ABCD'[k%4]+(Math.floor(k/4)+1);
  const pasos=[-1,4,1,-4],libre=k=>k>=0&&k<16&&!bloqueos.includes(k);
  if(tocado)v+=pasos[indice];
  titulo='Entrega en '+punto(meta);
  panel=`<div class="almacenCaso">${serie(16,z=>{
   const k=12-Math.floor(z/4)*4+z%4;
   return `<span class="${k===v?'aqui':k===meta?'meta':!libre(k)?'caja':''}">${k===v?'<canvas width="116" height="48" aria-label="Tu auto"></canvas>':!libre(k)?'▧':punto(k)}</span>`
  })}</div>`;
  controles=fila(['←','↑','→','↓'],(t,k)=>boton(k,t,'',!libre(v+pasos[k])||k===0&&v%4===0||k===2&&v%4===3));
  ayuda='Usa las flechas para mover tu auto. Rodea las cajas naranjas hasta la casilla dorada.';
  gana=v===meta;sonido='motor';break
 }
 case 4:case 9:{
  const avion=i===9,base=avion?obra[5]:obra.m-1;
  const pesos=[[1,2,4,6],[3,4,5,8],[2,4,5,9,10]][n].map(x=>x+base);
  const meta=[5,11,16][n]+base*(n===2?3:2);
  if(tocado)l=l.includes(indice)?l.filter(k=>k!==indice):[...l,indice];
  const peso=sumar(l.map(k=>pesos[k])),dif=Math.max(-15,Math.min(15,2*(peso-meta)));
  titulo=avion?'Equilibra las alas':'Equilibra la grúa';
  panel=`<svg viewBox="0 0 400 124" class="basculaCaso"><path fill="#e19b56" d="M160 118L200 44L240 118Z"/><g transform="rotate(${dif} 200 52)">
  <path d="M54 52H346" stroke="#ffc75c" stroke-width="12" stroke-linecap="round"/>
  ${avion?'<path d="M200 12l17 90-17-10-17 10Z" fill="#afe1de"/>':''}
  ${[meta,peso].map((w,k)=>`<g transform="translate(${k?344:56} 55)"><rect x="-48" y="-18" width="96" height="38" rx="10" fill="${k?'#bbf6d8':'#ffe5a3'}"/><text fill="#142f41" text-anchor="middle" y="8" font-size="22">${w} kg</text></g>`).join('')}</g></svg>`;
  const kilos=Math.abs(meta-peso),verbo=peso<meta?'Falta':'Sobra';
  panel+='<strong class="lecturaCaso" role="status">'+(kilos?verbo+(kilos===1?'':'n')+' '+kilos+' kg':'¡En equilibrio!')+'</strong>';
  controles=fila(pesos,(t,k)=>boton(k,t+' kg',l.includes(k)?'tomada':''));
  ayuda=avion?'El ala izquierda ya está cargada. Toca las cajas para sumar o quitar peso en la derecha.':'Elige pesas para igualar la carga de la izquierda. Vuelve a tocarlas para quitarlas.';
  gana=peso===meta;sonido=avion?'enlace':'ascensor';break
 }
 case 5:{
  const viento=[-1,2,-2][n],meta=[4,3,5][n];
  if(indice===1)v++;if(indice===0)v--;
  const altura=v+viento;
  titulo='Cruza el aro a '+meta+'00 m';
  if(indice===2){gana=altura===meta;aviso=altura>meta?'Muy alto. Baja antes de volar.':'Falta altura. Sube antes de volar.'}
  panel=`<div class="altimetroCaso"><span style="bottom:${v*11}%">✈</span><strong>Viento ${signo(viento*100)} m</strong><span style="bottom:${meta*11}%">◎</span></div>
  <strong class="lecturaCaso" role="status">Altura con viento · ${altura*100} m</strong>`;
  controles=boton(0,'Bajar','',v===0)+`<strong>${v*100} m</strong>`+boton(1,'Subir','',v===8)+boton(2,'Volar','encender');
  ayuda='Usa Subir o Bajar. Cuando la altura con viento sea igual a la del aro, pulsa Volar.';
  sonido=indice===2?'motor':'salto';break
 }
 case 6:{
  const {filtros,meta}=lamparaFeria(n);
  const tono=coloresFeria[meta].toLowerCase();
  if(tocado)l=l.includes(indice)?l.filter(k=>k!==indice):[...l.slice(-1),indice];
  const salida=l.reduce((a,k)=>a.filter(c=>filtros[k].includes(c)),[0,1,2]);
  titulo='Lámpara '+(n+1)+' · Deja pasar solo el '+tono;
  panel='<div class="juegoFiltros">'+fila(filtros,(a,k)=>boton(k,a.map(lenteCaso).join(''),l.includes(k)?'tomada':'',false,
   (l.includes(k)?'Quitar':'Elegir')+' filtro '+a.map(t=>coloresFeria[t]).join(' y ')))+'</div>'+
   compararFiltros(l.map(k=>filtros[k]),l.length===2?salida.map(lenteCaso).join(' '):'');
  controles='Luz actual '+(l.length===0?'blanca':salida.map(lenteCaso).join(' '));
  ayuda=!l.length?'Cada botón es un filtro. Elige dos que tengan el '+tono+' en común y ningún otro color.':
   filtros[l[0]].includes(meta)?'Elige otro filtro que deje pasar el '+tono+' y bloquee los demás colores del primero.':
   'Este filtro bloquea el '+tono+'. Tócalo para quitarlo y busca otro que sí tenga ese color.';
  gana=l.length===2&&salida.length===1&&salida[0]===meta;
  if(l.length===2&&!gana)aviso=salida.length>1?'Pasan dos colores. Quita el filtro de tres colores y prueba otro.':
   'Pasa el '+coloresFeria[salida[0]].toLowerCase()+'. Quita el filtro que no tiene '+tono+' y elige otro.';
  break
 }
 case 7:{
  const cantidad=3+n,necesarias=[1,1,2][n];
  if(tocado)l=l.includes(indice)?l.filter(k=>k!==indice):[...l,indice];
  const sentido=k=>(k-l.filter(z=>z<k).length)%2===0;
  const meta=[[true,true,false],[true,false,false,true],[true,false,false,false,true]][n];
  const giros=fila(meta,d=>d?' ↻ ':' ↺ ');
  titulo='Conecta las ruedas con '+necesarias+(necesarias===1?' correa':' correas');
  panel='<div>Meta　'+giros+'</div><div class="ruedasCaso">'+serie(cantidad,k=>
   (k&&l.includes(k-1)?'═':'')+'<div><span style="animation-direction:'+(sentido(k)?'normal':'reverse')+'">⚙</span>'+(sentido(k)?'↻':'↺')+'</div>')+'</div>';
  controles=serie(cantidad-1,k=>boton(k,(k+1)+' y '+(k+2),l.includes(k)?'tomada':''));
  ayuda='Compara las flechas con la meta. Toca un par para unirlo con correa si deben girar igual. Tócalo otra vez para quitarla.';
  gana=meta.every((d,k)=>sentido(k)===d);
  if(l.length>=necesarias&&!gana)aviso='Revisa la rueda '+(1+meta.findIndex((d,k)=>sentido(k)!==d))+'. Cambia la unión que está a su izquierda.';
  sonido='cinta';break
 }
 case 8:{
  const clave=[[0,1,0],[1,1,0,1],[0,1,1,0,0]][n];
  titulo='Repite los destellos de Amanda';
  if(tocado){
   if(indice===clave[l.length])l.push(indice);
   else{l=[];aviso='Se mezcló la señal. Prueba desde el primer destello.'}
  }
  panel=`<div class="senalCaso">${fila(clave,(k,z)=>`<span class="lente${k*2} ${l.length>z?'ok':''}" style="animation-delay:${z*.62}s">${l.length>z?'✓':k?'▲':'●'}</span>`)}</div>`;
  controles=boton(0,'● Roja','lente0')+boton(1,'▲ Azul','lente2');
  ayuda='Lee de izquierda a derecha. Toca Roja por cada círculo y Azul por cada triángulo. Si te equivocas, vuelve a empezar.';
  gana=l.length===clave.length;sonido=indice?'ascensor':'enlace';break
 }
 case 10:{
  const carros=[['Luna','Tren','Banda'],['DJ','Cúpula','Luna','Faro'],['Luna','Tren','Banda','Faro']][n];
  const orden=[[2,0,1],[2,1,3,0],[1,3,2,0]][n];
  titulo='Arma la fila del desfile';
  if(tocado&&!l.includes(indice))l.push(indice);
  if(accion==='quitar')l.pop();
  if(typeof accion==='string'&&accion.startsWith('soltar'))l.splice(Number(accion.slice(6)),1);
  const lugar=nombre=>l.indexOf(carros.indexOf(nombre));
  const rotulo={Faro:'El faro',Banda:'La banda',Luna:'La luna',Tren:'El tren','Cúpula':'La cúpula'};
  const ultimo=nombre=>[rotulo[nombre]+' va al final.',lugar(nombre),lugar(nombre)===carros.length-1];
  const antes=(a,b,juntos=false)=>{
   const x=lugar(a),y=lugar(b);
   const frase=rotulo[b]+' va '+(juntos?'justo ':'')+'después '+(a==='DJ'?'del DJ':a==='Tren'?'del tren':'de '+rotulo[a].toLowerCase())+'.';
   return [frase,y,x>=0&&(juntos?x+1===y:x<y)]
  };
  const reglas=[
   [ultimo('Banda'),antes('Luna','Tren')],
   [ultimo('Faro'),antes('DJ','Cúpula',true),antes('Cúpula','Luna')],
   [antes('Tren','Banda',true),ultimo('Faro'),antes('Luna','Tren')]
  ][n];
  const falla=reglas.find(([,pos,bien])=>pos>=0&&!bien);
  const listaReglas=fila(reglas,([frase,pos,bien])=>{
   const estado=pos<0?'pendiente':bien?'cumplida':'revisar';
   return `<div class="${estado}"><b>${pos<0?'○':bien?'✓':'!'}</b> ${frase}</div>`
  });
  const carro=k=>iconoDesfile(carros[k])+carros[k];
  const filaCarros=serie(carros.length,k=>{
   const libre=k>=l.length;
   const clase=libre?(k===l.length?'proximo':''):falla?.[1]===k?'incorrecta':'puesto';
   const pieza=libre?'<span>＋</span>':boton('soltar'+k,carro(l[k]),'enganchado');
   return `<div class="vagon ${clase}"><b>${k+1}</b>${pieza}</div>`
  });
  panel=`<div class="reglasDesfile">${listaReglas}</div><div class="carrosCaso">${filaCarros}</div>`;
  controles=fila(orden,k=>boton(k,carro(k),'elegirCarro',l.includes(k)))+boton('quitar','↶<br>Deshacer','deshacerCarro',!l.length);
  gana=l.length===carros.length&&reglas.every(([,pos,bien])=>pos>=0&&bien);
  ayuda='Elige un carro de abajo para agregarlo a la fila. Toca un carro de la fila para quitarlo.';
  if(falla)aviso=falla[0]+' Toca el carro marcado en el lugar '+(falla[1]+1)+' para quitarlo.';
  sonido='enlace';break
 }
 case 11:{
  const cruz=k=>[k,k-3,k+3,k%3?k-1:-1,k%3<2?k+1:-1].reduce((a,z)=>z<0||z>=9?a:a|(1<<z),0);
  if(v===0&&!tocado&&estado.inicio)v=[ [4],[0,8],[1,3,8] ][n].reduce((a,k)=>a^cruz(k),511);
  if(tocado)v^=cruz(indice);
  titulo='Ilumina las nueve estrellas';
  panel=`<div class="estrellasCaso"><span></span>${serie(3,k=>`<span aria-hidden="true">${k+1}</span>`)}
  ${serie(9,k=>(k%3===0?`<span aria-hidden="true">${k/3+1}</span>`:'')+boton(k,v&(1<<k)?'★':'☆',v&(1<<k)?'dorada':'',false,
   'Fila '+(1+Math.floor(k/3))+', columna '+(1+k%3)+', '+(v&(1<<k)?'encendida':'apagada')))}</div>`;
  ayuda='Toca una estrella para cambiarla de apagada a encendida o al revés. También cambian sus vecinas en cruz. Repite para deshacer.';
  gana=v===511;sonido='pista';break
 }
 }
 return {titulo,panel,controles,ayuda,aviso:gana?"":aviso,gana,sonido,valor:v,lista:l}
}
function nuevoInstrumento(i,n,obra){
 const valor=({2:20,3:[0,1,7][n],5:2})[i]||0;
 return instrumento(i,n,obra,{valor,lista:[],inicio:true})
}
function iconoDesfile(nombre){
 const figuras={
  Luna:'<path fill="#ffda62" d="M25 3a17 17 0 1 0 14 24A16 16 0 0 1 25 3Z"/><path fill="#fff6bf" d="m36 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>',
  Tren:'<path fill="#f38c55" d="M4 6h18v12h12V7h7v12l4 4v8H4Z"/><path fill="#aff5f2" d="M9 10h8v9H9Z"/><path stroke="#ffd564" stroke-width="4" d="M2 5h22M4 28h41"/><circle cx="13" cy="32" r="5" fill="#c0ecdf"/><circle cx="35" cy="32" r="5" fill="#c0ecdf"/>',
  Banda:'<ellipse fill="#db5741" cx="23" cy="30" rx="17" ry="6"/><path fill="#fa8662" d="M6 16v14l6-10 6 15 7-14 7 13 8-16V16Z"/><ellipse fill="#fff4cf" cx="23" cy="16" rx="17" ry="6"/><path stroke="#ffbf53" stroke-width="3" d="M6 2 21 16M42 2 29 15"/>',
  DJ:'<rect x="3" y="9" width="42" height="26" rx="5" fill="#9c84ef"/><circle cx="18" cy="22" r="11" fill="#214561"/><circle cx="18" cy="22" r="4.5" fill="#ffcb60"/><path stroke="#fff" d="M38 14h-5l-4 10M34 28h6"/>',
  'Cúpula':'<path fill="#81e6df" d="M6 27a18 18 0 0 1 36 0Z"/><path fill="none" d="M16 27Q16 9 24 9t8 18M24 9V2M8 20h32"/><path fill="#ffc258" d="M4 27h40v7H4Z"/><circle cx="24" cy="5" r="4" fill="#ffe689"/>',
  Faro:'<path fill="#ffe483" stroke="none" d="M1 4 22 11 1 18Zm46 0L26 11l21 7Z"/><path fill="#ff7057" d="M14 36l5-23h10l5 23Z"/><path fill="white" d="m16 27 15-6 1 7-17 6Z"/><path fill="#ffe663" d="M17 7h14v9H17Z"/><path fill="#fe655b" d="m14 8 10-7 10 7Z"/>'
 };
 return '<svg aria-hidden="true" viewBox="0 0 48 40" stroke="#112c3a" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+figuras[nombre]+'</svg>'
}
