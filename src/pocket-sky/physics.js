// Motion boards. Check choices against the scenario's physical quantities.
function physics(e,a){
 const d=e.datos, game=e.id.slice(0,3), stepList=[];
 const sea='#127d82',coral='#cf542c',ink='#143846',sun='#ffc850',pale='#d5efed';
 const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
 const span=(min,max)=>Array.from({length:max-min+1},(_,i)=>i+min);
 const array=x=>Array.isArray(x)?x:[];
 const attr=x=>JSON.stringify(x).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll("'",'&#39;');
 const click=(state)=>`onclick="edit(${attr(state)})"`;
 const fmt=n=>Number(n.toFixed(2)).toLocaleString('es');
 let panel='',controls='',message='',ok=false,ready=true;
 const line=(x,y,X,Y,color=ink,w=3)=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
 const rect=(x,y,w,h,c=sea,r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const disc=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const text=(x,y,s,c=ink,size=16)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${c}">${esc(String(s))}</text>`;
 const select=(label,key,opts,format=String,index=null)=>{
  const list=array(a[key]),value=index===null?a[key]:list[index];
  const next=opts.map(v=>{
   if(index===null)return {...a,[key]:v};
   const copy=list.slice();copy[index]=v;return {...a,[key]:copy};
  });
  const chosen=opts.find(p=>eq(value,p));
  if(chosen===undefined)ready=false;
  controls+=`<label>${esc(label)} <select aria-label="${esc(label)}" onchange="edit(${attr(next)}[this.selectedIndex-1])"><option value="" disabled ${chosen===undefined?'selected':''}>Elegir</option>${opts.map((v,i)=>`<option value="${i}" ${eq(v,value)?'selected':''}>${esc(String(format(v)))}</option>`).join('')}</select></label>`;
  return chosen??opts[0];
 };
 const button=(title,state,on,disabled=false)=>`<button ${disabled?'disabled':click(state)} aria-pressed="${!!on}" class="${on?'activo':''}">${esc(title)}</button>`;
 if(game==='F02'){
  const weights=d.pesas_hueco_N;
  const pivot=d.apoyo??select('Apoyo','apoyo',span(weights[0][0]+1,weights[1][0]-1));
  let left=0,right=0,bar=rect(37,95,686,13,ink);
  for(const i of span(0,16))bar+=disc(60+40*i,101,4,'white')+text(60+40*i,85,i);
  for(const [pos,force] of weights){
   const x=pos??select('Hueco','hueco',span(pivot+1,d.huecos[1]));
   const f=force??select('Peso','peso',d.pesos_disponibles_N,n=>n+' N');
   const torque=Math.abs(x-pivot)*f;
   if(x<pivot)left+=torque;else right+=torque;
   bar+=line(60+40*x,108,60+40*x,128)+rect(36+40*x,125,48,32,sea)+text(60+40*x,147,f+' N','white');
   stepList.push(`Hueco ${x} · ${f} N × ${Math.abs(x-pivot)} marcas = ${torque}.`);
  }
  const x=60+40*pivot,tilt=ready?Math.sign(right-left)*4:0;
  panel=`<path d="M${x} 103l-25 68h50Z" fill="${sun}"/><g transform="rotate(${tilt} ${x} 101)">${bar}</g>`+
   text(185,24,`Izquierda · ${left}`)+text(575,24,`Derecha · ${right}`)+rect(376-300*left/Math.max(1,left,right),201,300*left/Math.max(1,left,right),10,coral)+rect(384,201,300*right/Math.max(1,left,right),10,sea);
  ok=left===right;message=ok?'¡Los giros se equilibran!':`Baja la ${left>right?'izquierda':'derecha'}. Compara la fuerza por la distancia.`;
 }
 if(game==='F03'){
  const n=d.mando.includes('montaje')?select('Tramos','tramos',d.montajes):d.montajes[0];
  const f=d.mando==='fuerza'?select('Fuerza','fuerza',span(1,d.maximo_N),n=>n+' N'):d.peso_N/n;
  const l=d.mando.includes('longitud')?select('Cuerda','longitud',span(1,d.carrete_cm),n=>n+' cm'):d.altura_cm*n;
  const pull=(d.mando!=='fuerza'||f*n===d.peso_N)&&d.maximo_N*n>=d.peso_N;
  const h=pull?Math.min(d.carrete_cm,l)/n:0;
  const y=168-110*h/Math.max(h,d.altura_cm),target=168-110*d.altura_cm/Math.max(h,d.altura_cm);
  panel=rect(120,13,245,13,ink)+line(80,target,393,target,coral,2)+text(51,target+4,d.altura_cm+' cm');
  for(let i=0;i<n;i++){
   const x=240+(i-(n-1)/2)*48;
   panel+=line(x,30,x,y,sun,6)+disc(x,27,12,ink)+disc(x,27,5,'white');
  }
  panel+=rect(132,y,215,43,sea)+text(240,y+28,d.peso_N+' N','white',21)+text(548,54,`${n} tramos · ${fmt(f)} N por tramo`)+text(548,93,`Motor de hasta ${d.maximo_N} N`)+text(548,132,`Cuerda · ${l} de ${d.carrete_cm} cm`)+text(548,171,`Subida · ${fmt(h)} cm`);
  stepList.push(`Cada tramo debe sostener ${d.peso_N} ÷ ${n} N.`,`Para subir ${d.altura_cm} cm hacen falta ${n} × ${d.altura_cm} cm de cuerda.`);
  ok=pull&&l<=d.carrete_cm&&l===n*d.altura_cm;
  message=!pull?'Revisa la fuerza que soporta cada tramo.':l>d.carrete_cm?'Se terminó el carrete.':ok?'¡La carga llegó a la marca!':`La carga subió ${fmt(h)} cm. Ajusta la longitud.`;
 }
 if(game==='F04'){
  const bridge=d.puentes??select('Puente','puente',d.opciones_puente,b=>b.length?b[0]+' dientes':'Sin puente');
  const out=d.salida_dientes??select('Salida','dientes',d.piezas,n=>n+' dientes');
  const direction=d.predecir==='sentido'?select('Sentido','sentido',['horario','antihorario']):d.meta_sentido;
  const turns=d.predecir==='vueltas'?select('Vueltas','vueltas',span(1,16)):d.meta_vueltas;
  const gears=[d.entrada_dientes,...bridge,out],product=d.entrada_vueltas*d.entrada_dientes;
  let cw=d.sentido_entrada==='horario';
  const scale=Math.min(75/Math.max(...gears),315/gears.reduce((x,y)=>x+y,0));
  let x=380-gears.reduce((x,y)=>x+y,0)*scale;
  gears.forEach((n,i)=>{
   if(i)cw=!cw;
   const r=n*scale;x+=r;
   const color=i===gears.length-1?coral:sea;
   for(let j=0;j<n;j++)panel+=`<g transform="rotate(${j*360/n} ${x} 100)">${rect(x-3,95-r,6,11,color,1)}</g>`;
   panel+=disc(x,100,r-2,color)+text(x,106,n,'white',18)+line(x,100-r,x,114-r,sun);
   const hide=!ready&&i===gears.length-1;
   panel+=text(x,199,hide?'?':(cw?'↻ ':'↺ ')+fmt(product/n));
   stepList.push(`Rueda ${i+1} · ${n} dientes, ${fmt(product/n)} vueltas en sentido ${cw?'horario':'antihorario'}.`);
   x+=r;
  });
  const sense=cw?'horario':'antihorario';
  ok=(!direction||direction===sense)&&(!turns||turns*out===product);
  message=`Salida de ${fmt(product/out)} vueltas en sentido ${sense}. Cada contacto invierte el giro.`;
 }
 if(game==='F05'){
  let energy=d.inicio??select('Energía inicial','inicio',span(1,d.maximo));
  const expected=d.meta==='aparcar'?0:select('Fichas al final','quedan',span(0,d.maximo));
  const entries=Object.entries(d.texturas),checks=new Map(d.lecturas);
  let free=0,stopped=false,error='',position=35;
  const w=690/d.costes.length;
  panel=text(380,25,`Energía de salida · ${energy} fichas`);
  d.costes.forEach((fixed,i)=>{
   const cost=fixed??select('Baldosa '+(i+1),'costes_libres',Object.values(d.texturas),c=>entries.find(p=>p[1]===c)[0]+' −'+c,free++);
   const x=35+w*i;
   panel+=rect(x,104,w-4,58,[null,sea,'#406184','#994321'][cost])+text(x+w/2,139,entries.find(p=>p[1]===cost)[0]+' −'+cost,'white');
   if(checks.has(i+1))panel+=text(x+w/2,213,'Meta '+checks.get(i+1));
   if(stopped)return;
   if(energy<cost){
    position=x+w*energy/cost;stopped=true;
    error=error||`Se detiene en la baldosa ${i+1}, tras recorrer ${energy}/${cost} del tramo.`;
    stepList.push(error);return;
   }
   stepList.push(`Baldosa ${i+1} · ${energy} − ${cost} = ${energy-cost} fichas.`);
   energy-=cost;position=x+w;
   if(checks.has(i+1)&&checks.get(i+1)!==energy)error=error||`La lectura en la baldosa ${i+1} debía dar ${checks.get(i+1)}.`;
   panel+=text(x+w/2,186,'Quedan '+energy);
  });
  panel+=disc(position-14,95,8,ink)+disc(position+14,95,8,ink)+rect(position-25,73,50,15,sun)+rect(position-8,54,16,20,coral);
  ok=!error&&energy===expected&&array(a.costes_libres).length===free;
  message=error||`Quedan ${energy} fichas tras la última baldosa.`;
 }
 if(game==='F06'){
  const freq=d.frecuencia_Hz??select('Frecuencia','Hz',d.frecuencias_Hz,n=>n+' Hz');
  const ms=d.ventana_ms??select('Ventana','ms',d.duraciones_ms,n=>n+' ms');
  const amp=d.amplitud??select('Amplitud','amplitud',d.amplitudes),cycles=freq*ms/1000;
  panel=rect(34,12,694,188,ink);
  for(let i=-5;i<=5;i++)panel+=line(52,106+16*i,711,106+16*i,i===0?'#f7fbff':'#49737e',1)+text(19,111+16*i,-i,ink,13);
  for(let i=0;i<=8;i++)panel+=line(52+82*i,18,52+82*i,193,'#49737e',1);
  const wave=(n,h,color)=>`<polyline fill="none" stroke="${color}" stroke-width="3" points="${span(0,420).map(i=>((52+i*656/420).toFixed(1))+','+(106-16*h*Math.sin(2*Math.PI*i*n/420)).toFixed(1)).join(' ')}"/>`;
  panel+=wave(d.ciclos_objetivo??cycles,d.extremos?.[1]??amp,'#9ed2da')+wave(cycles,amp,sun)+text(380,220,`${freq} Hz · ${ms} ms · Amplitud ${amp} · Guía celeste y señal amarilla`);
  stepList.push(`${freq} × ${ms} ÷ 1000 = ${fmt(cycles)} ciclos.`,`Picos de −${amp} a +${amp} marcas.`);
  ok=(!d.ciclos_objetivo||freq*ms===1000*d.ciclos_objetivo)&&(!d.extremos||eq(d.extremos,[-amp,amp]));
  message=`Ves ${fmt(cycles)} ciclos. Cada cresta sube ${amp} marcas desde el centro.`;
 }
 if(game==='F07'){
  const start=d.cerrados_iniciales,now=Array.isArray(a.cerradas)?a.cerradas:start;
  const changed=d.palancas.filter(p=>now.includes(p)!==start.includes(p));
  ready=Array.isArray(a.cerradas)&&now.every(p=>d.palancas.includes(p))&&now.length===new Set(now).size&&!changed.some(p=>d.bloqueadas.includes(p));
  for(const p of d.palancas){
   const on=now.includes(p),frozen=d.bloqueadas.includes(p);
   controls+=button(p+(on?' · cerrado':' · abierto')+(frozen?' (fijo)':''),{cerradas:on?now.filter(v=>v!==p):[...now,p]},on,frozen);
  }
  const houses=Object.entries(d.rutas),lit=[];
  houses.forEach(([house,paths],i)=>{
   const w=740/houses.length,x=10+i*w,y=95;
   const on=paths.some(path=>Array.from(path).every(p=>now.includes(p)));
   if(on)lit.push(house);
   panel+=text(x+w/2,19,house)+line(x+17,y,x+17,185)+line(x+17,185,x+w-22,185)+line(x+w-22,185,x+w-22,y)+rect(x+10,136,14,29,coral)+text(x+17,150,'+','white',14);
   paths.forEach((path,j)=>{
    const row=y+46*(j-(paths.length-1)/2),closed=Array.from(path).every(p=>now.includes(p));
    const color=closed?sea:ink,dx=(w-65)/path.length;
    panel+=line(x+17,y,x+17,row,color)+line(x+w-22,y,x+w-22,row,color);
    Array.from(path).forEach((p,k)=>{
     const mid=x+30+dx*(k+.5),shut=now.includes(p);
     panel+=line(mid-dx/2-1,row,mid-11,row,color)+line(mid-11,row,mid+11,row-(shut?0:12),shut?sea:coral,4)+line(mid+11,row,mid+dx/2+1,row,color)+text(mid,row-17,p);
    });
    panel+=line(x+17,row,x+30,row,color)+line(x+w-35,row,x+w-22,row,color);
   });
   panel+=disc(x+w-22,151,16,ink)+disc(x+w-22,151,12,on?sun:'#a7bdc2')+text(x+w/2,211,on?'Encendida':'Apagada',on?sea:ink);
   stepList.push(`${house} · ${paths.map(path=>Array.from(path).join(' + ')).join(' o ')} → ${on?'encendida':'apagada'}.`);
  });
  const excess=d.max_cambios!=null&&changed.length>d.max_cambios;
  controls+=`<span>Cambios · ${changed.length}${d.max_cambios==null?'':' de '+d.max_cambios}</span>`;
  ok=!excess&&eq(lit.sort(),d.meta_encendidas.slice().sort());
  message=excess?'Te sobran cambios respecto del inicio.':`Luces encendidas · ${lit.join(', ')||'ninguna'}. Busca un camino cerrado para cada casa.`;
 }
 if(game==='F08'){
  const mounts=Array.isArray(a.montaje)?a.montaje:(d.inicial||[]);
  const mirrors=mounts.filter(v=>Array.isArray(v)&&v.length===3&&['/',String.fromCharCode(92)].includes(v[2])&&d.soportes.some(p=>eq(p,v.slice(0,2))));
  const axis=span(1,7),edges=axis.flatMap(i=>[[i,0],[i,8],[0,i],[8,i]]);
  const goal=d.sensor_meta??select('Sensor (x, y)','sensor',edges,v=>v.join(', '));
  const turns=mirrors.filter(m=>!array(d.inicial).some(v=>eq(v,m))).length;
  if(d.sensor_meta)ready=Array.isArray(a.montaje)&&mirrors.length===mounts.length&&(!d.requerir_todos||mounts.length===d.soportes.length)&&new Set(mirrors.map(v=>v.slice(0,2).join())).size===mirrors.length;
  const lookup=(list,x,y)=>list.find(p=>p[0]===x&&p[1]===y);
  const X=x=>130+24*x,Y=y=>210-24*y;
  for(const i of axis){
   panel+=text(X(i),224,i,ink,12)+text(110,Y(i)+4,i,ink,12);
   for(const j of axis)panel+=rect(X(i)-11,Y(j)-11,22,22,lookup(d.topes,i,j)?ink:lookup(d.soportes,i,j)?'#ffe091':pale,2);
  }
  for(const [x,y] of d.soportes){
   const found=lookup(mirrors,x,y),dir=found?.[2],slash=String.fromCharCode(92);
   const next=dir==='/'?slash:dir===slash&&!d.inicial?null:'/';
   const cfg=mirrors.filter(m=>m!==found);
   if(next)cfg.push([x,y,next]);
   controls+=button(`(${x},${y}) ${dir||'·'}`,{montaje:cfg},!!found,!found&&cfg.length>d.max_espejos);
  }
  const all=[...d.fijos,...mirrors];
  for(const [x,y,m] of all){
   const slope=m==='/'?8:-8;
   panel+=line(X(x)-8,Y(y)+slope,X(x)+8,Y(y)-slope,ink,4);
  }
  let x=0,y=d.entrada_fila,dx=1,dy=0,hit=null;
  const seen=new Set();
  while(true){
   panel+=line(X(x),Y(y),X(x+dx),Y(y+dy),coral,2);
   x+=dx;y+=dy;
   if(x<1||x>7||y<1||y>7){hit=[x,y];break}
   const key=[x,y,dx,dy].join();
   if(seen.has(key)||lookup(d.topes,x,y))break;
   seen.add(key);
   const mirror=lookup(all,x,y);
   if(mirror){
    [dx,dy]=mirror[2]==='/'?[dy,dx]:[-dy,-dx];
    stepList.push(`En (${x},${y}) el espejo dirige la luz hacia ${dx>0?'la derecha':dx<0?'la izquierda':dy>0?'arriba':'abajo'}.`);
   }
  }
  panel+=disc(X(0),Y(d.entrada_fila),6,coral);
  if(d.sensor_meta||ready)panel+=disc(X(goal[0]),Y(goal[1]),8,sea)+disc(X(goal[0]),Y(goal[1]),4,sun);
  panel+=text(519,50,`Entrada · fila ${d.entrada_fila}`)+text(519,83,d.sensor_meta?'Meta · ('+goal.join(', ')+')':'Predice la salida')+
   text(519,116,d.max_giros!=null?`Giros · ${turns} de ${d.max_giros}`:`Espejos móviles · ${mounts.length} de ${d.max_espejos}`)+text(519,153,d.sensor_meta?'Pulsa cada par de coordenadas':'Cuenta desde abajo hacia arriba')+text(519,177,d.sensor_meta?'para cambiar su espejo.':'y desde la izquierda a la derecha.');
  const limit=mounts.length<=d.max_espejos&&(d.max_giros==null||turns===d.max_giros);
  ok=limit&&eq(hit,goal);
  message=!limit?'Revisa el número de espejos y de giros.':hit?'El rayo sale por ('+hit.join(', ')+').':'El rayo de luz se detuvo antes de llegar al sensor.';
  stepList.push(message);
 }
 if(game==='F09'){
  const h=d.alto_figura??select('Alto del cartón','alto',d.figuras_cm,n=>n+' cm');
  const pos=d.distancia_figura??select('Cartón en','figura_en',d.riel_cm.filter(n=>n<d.distancia_pantalla),n=>n+' cm');
  const screen=d.distancia_pantalla??select('Pantalla en','pantalla_en',d.riel_cm.filter(n=>n>pos),n=>n+' cm');
  const H=d.alto_meta??select('Predicción','sombra',span(...d.prediccion_cm),n=>n+' cm');
  const size=h*screen/pos,scale=85/Math.max(1,size,H);
  const X=n=>50+40*n,x=X(pos),y=X(screen);
  panel=rect(29,10,704,178,ink)+line(50,100,y,100,'#93aeac',1);
  for(const s of [1,-1])panel+=line(50,100,y,100+s*scale*size,sun,2);
  panel+=disc(50,100,9,sun)+rect(x-5,100-h*scale,10,h*2*scale,coral)+rect(y-6,100-size*scale,12,size*2*scale,pale)+line(y+15,100-H*scale,y+15,100+H*scale,sun,5);
  for(const i of span(0,16))panel+=line(X(i),187,X(i),194)+text(X(i),211,i,ink,14);
  controls+=`<span>Cartón · ${h} cm. Meta en amarillo.</span>`;
  stepList.push(`Fuente a cartón · ${pos} cm. Fuente a pantalla · ${screen} cm.`,`La sombra mide ${h} × ${screen} ÷ ${pos} cm.`);
  ok=pos>0&&pos<screen&&H*pos===h*screen;
  message=`Sombra de ${fmt(size)} cm. ${ok?'Las alturas coinciden.':size<H?'La sombra es más baja.':'La sombra es más alta.'}`;
 }
 if(game==='F10'){
  const levels=d.niveles,labels=['Rojo','Verde','Azul'];
  const lights=d.entrada??labels.map((label,i)=>select(label,'luces',levels,String,i));
  const filter=d.elegir_filtro?select('Filtro','filtro',Object.keys(d.filtros)):d.filtro_fijo;
  const mask=filter?d.filtros[filter]:[1,1,1];
  const output=lights.map((x,i)=>x*mask[i]);
  const target=d.meta??labels.map((label,i)=>select(label,'prediccion',levels,String,i));
  const total=lights.reduce((x,y)=>x+y,0),max=levels[levels.length-1];
  function sample(x,name,values){
   const color='rgb('+values.map(v=>Math.round(255*v/max)).join(',')+')';
   panel+=disc(x,90,57,ink)+disc(x,90,50,color)+text(x,174,name)+text(x,199,values.join(' · '));
  }
  sample(471,'Salida',output);sample(640,d.meta?'Meta':'Predicción',target);
  labels.forEach((label,i)=>{
   const y=49+52*i;
   panel+=text(43,y+5,label)+rect(89,y-10,92,20,pale)+rect(89,y-10,92*lights[i]/max,20,['#cd4738','#179747','#3476cb'][i])+
    text(274,y+5,`${lights[i]} × ${mask[i]} = ${output[i]}`)+text(364,y+5,output[i]===target[i]?'✓':output[i]>target[i]?'↑':'↓');
   stepList.push(`${label} · ${lights[i]} × ${mask[i]} = ${output[i]}.`);
  });
  panel+=text(211,207,`Filtro ${filter||'libre'} · Gasto ${total}${d.presupuesto!=null?' de '+d.presupuesto:''}`);
  if((!d.meta&&array(a.prediccion).length!==3)||(!d.entrada&&array(a.luces).length!==3))ready=false;
  const excess=d.presupuesto!=null&&total>d.presupuesto;
  ok=!excess&&eq(output,target);
  message=excess?'El gasto supera el presupuesto. Baja un foco bloqueado.':ok?'¡Las tres barras coinciden!':'Compara cada foco con el permiso de su filtro.';
 }
 const html=`<div class="ficha"><svg viewBox="0 0 760 230" style="width:100%;height:auto;max-height:235px;display:block" role="img" aria-label="Tablero de movimiento">${panel}</svg><div class="fila">${controls}</div></div>`;
 return {html,ok:ready&&ok,mensaje:ready?message:'Completa los mandos. El tablero muestra una vista previa.',pasos:ready?stepList:['Ajusta los mandos para comprobar tu idea.']};
}
