// Una pista por prueba. Cada control transforma el estado del instrumento.
// Nunca se compara la posición de un botón con una lista de soluciones.
function instrumento(i,n,obra,estado,accion){
 let {valor:v,lista:l}=estado;
 const boton=(k,t,clase='',apagado=false)=>`<button data-operar="${k}" class="${clase}" ${apagado?'disabled':''}>${t}</button>`;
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
  ayuda='Cada toque mueve el papel varios espacios. Puedes pasar la marca y regresar.';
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
  ayuda='La caldera empieza en 20 °C. Combina calor y frío hasta alcanzar la temperatura indicada.';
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
  controles=fila(pesos,(t,k)=>boton(k,t+' kg',l.includes(k)?'tomada':''));
  ayuda=avion?'El ala izquierda ya está cargada. Toca las cajas para sumar o quitar peso en la derecha.':'Elige pesas para igualar la carga de la izquierda. Vuelve a tocarlas para quitarlas.';
  gana=peso===meta;sonido=avion?'enlace':'ascensor';break
 }
 case 5:{
  const viento=[-1,2,-2][n],meta=[4,3,5][n],altura=v+viento;
  titulo='Cruza el aro a '+meta+'00 m';
  if(indice===2){gana=altura===meta;aviso=altura>meta?'Muy alto. Baja antes de volar.':'Falta altura. Sube antes de volar.'}
  if(indice===1)v++;if(indice===0)v--;
  panel=`<div class="altimetroCaso"><span style="bottom:${v*11}%">✈</span><strong>Viento ${signo(viento*100)} m</strong><span style="bottom:${meta*11}%">◎</span></div>`;
  controles=boton(0,'Bajar','',v===0)+`<strong>${v*100} m</strong>`+boton(1,'Subir','',v===8)+boton(2,'Volar','encender');
  ayuda='Ajusta la altura de salida. Al volar, el viento empujará tu avión hacia arriba o abajo.';
  sonido=indice===2?'motor':'salto';break
 }
 case 6:{
  const fichas=[[0,2],[1,2],[0,1],[0,1,2]];
  const filtros=[[0,1,3,2],[2,1,0,3],[0,1,3,2]][n].map(k=>fichas[k]);
  const color=['Rojo','Verde','Azul'],meta=[2,0,1][n];
  if(tocado)l=l.includes(indice)?l.filter(k=>k!==indice):[...l.slice(-1),indice];
  const salida=l.reduce((a,k)=>a.filter(c=>filtros[k].includes(c)),[0,1,2]);
  const lente=k=>'<i class="lenteCaso lente'+k+'">'+color[k]+'</i>';
  titulo='Deja pasar solo el color '+color[meta].toLowerCase();
  panel='<div class="juegoFiltros">'+fila(filtros,(a,k)=>boton(k,a.map(lente).join(''),l.includes(k)?'tomada':''))+'</div>';
  controles='Luz '+(l.length===0?'blanca':salida.map(lente).join(' '));
  ayuda='Elige dos filtros. Solo pasan los colores que ambos tienen en común. Toca uno para retirarlo.';
  gana=l.length===2&&salida.length===1&&salida[0]===meta;
  if(l.length===2&&!gana)aviso='Cambia un filtro. Busca dos que compartan solo el color '+color[meta].toLowerCase()+'.';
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
  ayuda='Toca un par para poner o quitar la correa. Con correa giran igual. Sin correa giran en sentidos opuestos.';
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
  ayuda='Lee de izquierda a derecha. Cada toque de la campana debe repetir el símbolo siguiente.';
  gana=l.length===clave.length;sonido=indice?'ascensor':'enlace';break
 }
 case 10:{
  const serieCarros=[['Luna','Tren','Banda'],['DJ','Cúpula','Luna','Faro'],['Luna','Tren','Banda','Faro']][n];
  titulo='Arma el desfile con tu auto';
  const orden=[[2,0,1],[2,1,3,0],[1,3,2,0]][n];
  if(tocado)l.push(indice);
  if(accion==='quitar')l.pop();
  panel=`<div class="carrosCaso">${serie(serieCarros.length,k=>`<span>${serieCarros[l[k]]||'?'}</span>`)}</div>`;
  controles=fila(orden,k=>boton(k,serieCarros[k],'',l.includes(k)))+boton('quitar','↶','',!l.length);
  ayuda=['La banda va al final. La luna sale antes del tren.','El faro cierra. La cúpula va justo después del DJ y antes de la luna.','El faro cierra. La banda sigue al tren. La luna va antes del tren.'][n];
  if(l.length===orden.length){gana=l.every((k,z)=>k===z);aviso='Revisa el carro '+(1+l.findIndex((k,z)=>k!==z))+'. Usa ↶ para soltar el último.'}
  sonido='enlace';break
 }
 case 11:{
  const cruz=k=>[k,k-3,k+3,k%3?k-1:-1,k%3<2?k+1:-1].reduce((a,z)=>z<0||z>=9?a:a|(1<<z),0);
  if(v===0&&!tocado&&estado.inicio)v=[ [4],[0,8],[1,3,8] ][n].reduce((a,k)=>a^cruz(k),511);
  if(tocado)v^=cruz(indice);
  titulo='Ilumina las nueve estrellas';
  panel=`<div class="estrellasCaso">${serie(9,k=>boton(k,v&(1<<k)?'★':'☆',v&(1<<k)?'dorada':''))}</div>`;
  ayuda='Toca una estrella. También cambiarán las que están justo arriba, abajo y a los lados. Otro toque deshace el cambio.';
  gana=v===511;sonido='pista';break
 }
 }
 return {titulo,panel,controles,ayuda,aviso:gana?"":aviso,gana,sonido,valor:v,lista:l}
}
function nuevoInstrumento(i,n,obra){
 const valor=({2:20,3:[0,1,7][n],5:2})[i]||0;
 return instrumento(i,n,obra,{valor,lista:[],inicio:true})
}
