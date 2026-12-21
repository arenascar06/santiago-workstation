function math(e,a){
 const d=e.datos,b=e.id.slice(0,3),mode=d.modo;
 let html='',stepList=[],ok=false,message='';
 const sum=l=>l.reduce((n,x)=>n+x,0),range=(x,min,max)=>Number.isInteger(x)&&min<=x&&x<=max;
 const number=(k,n,min=0,max=999)=>control(n,[k],a[k],min,max);
 const itemList=(k,n,t,min=0,max=99)=>series(n).map(i=>control(t+' '+(i+1),[k,i],a[k]?.[i],min,max)).join(' ');
 const bars=(values,labels=values)=>chart(values.map((x,i)=>'<rect x="'+(30+i*670/values.length)+'" y="'+(100-x*83/Math.max(...values,1))+'" width="'+Math.min(60,630/values.length)+'" height="'+x*83/Math.max(...values,1)+'" fill="#117c77" rx="4"/><text x="'+(30+i*670/values.length)+'" y="125">'+(labels[i]??'?')+'</text>').join(''));
 function marks(k,items){
  let v=a[k]||[];
  return items.map(x=>button(x,{...a,[k]:v.includes(x)?v.filter(y=>x!==y):[...v,x]},v.includes(x)?'activo':'')).join(' ')
 }
 if(b==='M02'){
  const use=d.metas.map((_,i)=>a.poner?.[i]||[]),disp=[...d.bandeja],base=[...d.instaladas];
  const fr=x=>{let [p,q=1]=x.split('/').map(Number);return 360*p/q};
  if(mode==='reparar'){
   html+='Retirar '+base.map(x=>button(x,{...a,retirar:x},a.retirar===x?'activo':'')).join(' ');
   if(base.includes(a.retirar))base.splice(base.indexOf(a.retirar),1);
  }
  let valid=true;
  for(let x of use.flat()){const j=disp.indexOf(x);if(j<0)valid=false;else disp.splice(j,1)}
  const arcs=use.map((l,i)=>{
   const parts=[...(i?[]:base),...l],g=sum(parts.map(fr));
   stepList.push('Disco '+(i+1)+' · '+g+'° de '+fr(d.metas[i])+'°');
   html+='<div class="fila"><div class="rueda" style="--g:'+g+'deg"></div><b>Meta '+d.metas[i]+'</b>'+(!i&&base.length?'Base '+base.join(' + '):'')+l.map((x,j)=>button(x+' ×',{...a,poner:use.with(i,l.filter((_,k)=>k!==j))},'activo')).join('')+'<span>Añadir</span>'+disp.map(x=>button(x,{...a,poner:use.with(i,[...l,x])})).join('')+'</div>';
   return Math.abs(g-fr(d.metas[i]))<1e-8
  });
  ok=valid&&arcs.every(Boolean)&&(mode!=='repartir'||disp.length===0)&&(mode!=='reparar'||(base.length===d.instaladas.length-1&&use.flat().length===1))
 }
 if(b==='M03'){
  const n=d.copias?[d.copias]:a.copias||[],p=d.pedido||d.stock||a.depositos||[];
  html=d.moldes.map(([r,s],i)=>'<div class="ficha">Molde '+(i+1)+'　'+'● '.repeat(r)+'★ '.repeat(s)+'</div>').join('')+'<p>'+(d.copias?d.copias+' copias':(d.stock?'Reserva ':'Pedido ')+p.join(' ● y ')+' ★')+'</p>';
  html+=d.copias?control('Redondas',['depositos',0],p[0])+control('Con puntas',['depositos',1],p[1]):itemList('copias',d.moldes.length,'Copias del molde');
  if(d.moldes.every((_,i)=>range(n[i],0,999))){
   const produced=[0,1].map(i=>sum(d.moldes.map((m,j)=>m[i]*n[j])));
   stepList.push('Resultado · '+produced.join(' ● y ')+' ★');
   ok=!!d.stock?produced.every((v,i)=>v<=p[i])&&produced.some((v,i)=>v+d.moldes[0][i]>p[i]):equal(p,produced)&&n.every(x=>x>0)
  }
 }
 if(b==='M04'){
  const vs=a.clavijas||[],q=d.puntos||d.saltos||[[d.columna,d.altura]],n=q.length;
  const l=Math.max(6,...q.flat().map(Math.abs),...e.solucion.clavijas.flat().map(Math.abs));
  let p=d.inicio,targets=q.map(([x,y])=>d.puntos?d.eje==='vertical'?[-x,y]:[x,-y]:p?(p=[p[0]+x,p[1]+y]):[x,y]);
  const reference=d.puntos?'Refleja en el eje '+d.eje+' los puntos '+d.puntos.map((p,i)=>String.fromCharCode(65+i)+' ('+p+')').join(' → '):d.saltos?'Desde ('+d.inicio+'), salta '+d.saltos.map(p=>'('+p+')').join(' → '):'Columna '+d.columna+' · Altura '+d.altura;
  html='<b>'+reference+'</b><div class="fila"><div class="mapa" style="grid-template-columns:repeat('+(l*2+1)+',22px)">'+series((2*l+1)**2).map(i=>{
   const x=i%(l*2+1)-l,y=l-Math.floor(i/(l*2+1)),pos=[x,y],j=vs.findIndex(t=>equal(t,pos));
   const sourceOrigin=d.puntos?.findIndex(t=>equal(t,pos))??-1;
   const marker=sourceOrigin<0?'':String.fromCharCode(65+sourceOrigin);
   const iconName=marker|| (j>=0?j+1:equal(pos,d.inicio)?'●':x===0?y:y===0?x:'·');
   return button(iconName,{clavijas:[...vs.slice(0,n-1),pos]},j>=0?'activo':marker?'originalMapa':x*y===0?'eje':'','title="'+pos+'" aria-label="'+marker+' columna '+x+', altura '+y+'"')
  }).join('')+'</div><div><p>→ columna · ↑ altura</p>Clavijas '+vs.length+' / '+n+'<p>'+vs.map(p=>'('+p+')').join(' → ')+'</p>'+button('Retirar última',{clavijas:vs.slice(0,-1)})+'</div></div>';
  ok=equal(vs,targets);stepList=vs.map((t,i)=>'Parada '+(i+1)+' ('+t+')'+(equal(t,targets[i])?' ✓':' · revisa el punto'))
 }
 if(b==='M05'){
  const w=d.ancho??a.ancho,h=d.alto??a.alto,u=d.hueco;
  html=d.ancho?(mode!=='rodear'?number('cm2','Cartón en cm²'):'')+(mode!=='cubrir'?number('cm','Cinta en cm'):''):number('ancho','Ancho',1,12)+number('alto','Alto',1,12);
  if(w&&h){
   const area=w*h-(u?u.ancho*u.alto:0),c=2*(w+h+(u?u.ancho+u.alto:0));
   let k=180/Math.max(w,h);
   html=chart('<rect x="40" y="12" width="'+w*k+'" height="'+h*k+'" fill="#e8b865" stroke="#184b54" stroke-width="4"/>'+(u?'<rect x="'+(40+u.esquina[0]*k)+'" y="'+(12+u.esquina[1]*k)+'" width="'+u.ancho*k+'" height="'+u.alto*k+'" fill="white" stroke="#184b54" stroke-width="3"/>':'')+'<text x="260" y="75">'+w+' × '+h+' cm '+(u?' · hueco '+u.ancho+' × '+u.alto:'')+'</text>',600,204)+html;
   stepList=['Exterior de '+w+' por '+h, 'Cartón '+area+' cm² · Cinta '+c+' cm'];
   ok=d.ancho?(mode==='rodear'||a.cm2===area)&&(mode==='cubrir'||a.cm===c):range(w,1,12)&&range(h,1,12)&&area===d.meta_cm2&&c===d.meta_cm
  }
 }
 if(b==='M06'){
  let ang=d.origen;for(const x of d.giros||[]){ang=(ang+x+360)%360;stepList.push('Giro '+x+'° → '+ang+'°')}
  const k=d.marcas?'paso':d.destino!=null?'giro':'posicion',v=a[k];
  const reference=d.giros?'Giros '+d.giros.map(x=>(x>0?'+':'')+x+'°').join(' → '):d.marcas?d.marcas+' marcas en una vuelta':'Destino '+d.destino+'°';
  const needle=v==null?d.origen:k==='giro'?d.origen+v:v;
  html='<b>Inicio '+d.origen+'° · '+reference+'</b><p>↻ Suma hacia la derecha. ↺ Resta hacia la izquierda. Una vuelta son 360°.</p><div class="fila"><div class="brujula" style="transform:rotate('+needle+'deg)">↑</div>'+number(k,k==='posicion'?'Posición (°)':k==='giro'?'Giro con signo (°)':'Paso (°)',k==='giro'?-180:0,k==='giro'?180:360)+'</div>';
  ok=k==='paso'?v*d.marcas===360:k==='giro'?range(v,-180,180)&&(d.origen+v+360)%360===d.destino:range(v,0,359)&&ang===v;
  if(v!=null)stepList.push('Mando en '+v+'°')
 }
 if(b==='M07'){
  let x=d.x??(d.propuesta!=null?d.propuesta+a.cambio:a.x),rightEdge=d.derecha||a.derecha||[],iz=d.izquierda;
  const weight=p=>p[0]*x+p[1];
  html='<div class="fila">'+[iz,rightEdge].map(p=>'<div class="ficha">'+(p[0]??'?')+' cajas + '+(p[1]??'?')+' sueltos</div>').join(' = ')+'</div>';
  html+=d.x!=null?control('Cajas',['derecha',0],rightEdge[0],0,d.tope_cajas)+control('Sueltos',['derecha',1],rightEdge[1],0,d.tope_sueltos):d.propuesta!=null?number('cambio','Cambio',-20,20):number('x','Valor de la caja',0,20);
  if(Number.isFinite(weight(rightEdge))){html+=bars([weight(iz),weight(rightEdge)]);stepList=['Izquierda '+weight(iz),'Derecha '+weight(rightEdge)]}
  ok=range(x,0,20)&&weight(iz)===weight(rightEdge)&&(!d.x||rightEdge[0]!==iz[0]&&range(rightEdge[0],0,d.tope_cajas)&&range(rightEdge[1],0,d.tope_sueltos))
 }
 if(b==='M08'){
  const positions=d.A?['A','B']:[''],values=positions.map(k=>{let [v,p]=k?d[k]:[d.original??a.fichas,d.descuento_pct];return v*(100-p)/100});
  if(d.A)html+='<div class="fila">'+positions.map(k=>'<div class="ficha"><b>Puesto '+k+'</b> · '+d[k][0]+' fichas · '+d[k][1]+' % de descuento</div>').join('')+'</div><p>Marca cada puesto que cobre menos y escribe el precio final.</p>'+marks('puestos',positions)+' ';
  html+=number('fichas','Fichas',0,9999);
  if(values.every(Number.isFinite)){html+=bars(values);stepList=values.map((v,i)=>'Pago '+positions[i]+' · '+v)}
  const best=Math.min(...values);
  ok=d.A?a.fichas===best&&equal([...(a.puestos||[])].sort(),positions.filter((_,i)=>values[i]===best)):mode==='original'?best===d.pago:a.fichas===(mode==='ahorro'?d.original-best:best)
 }
 if(b==='M09'){
  const vs=d.pruebas.map(x=>x??a.faltante),ord=vs.slice().sort((a,b)=>a-b),n=vs.length,unique=[...new Set(ord)],qty=unique.map(x=>ord.filter(y=>x===y).length);
  html=(mode==='completar'?'<p>Pruebas '+d.pruebas.map(x=>x??'?').join(' · ')+' · Promedio que buscas '+d.media_objetivo+'</p>':'')+bars(vs.map(x=>x??0),vs)+(mode==='moda'?marks('marcas',unique):mode==='completar'?number('faltante','Prueba oculta'):number('valor','Valor'));
  if(vs.every(Number.isFinite)){
   const average=sum(vs)/n,median=(ord[Math.floor(n/2)]+ord[Math.floor((n-1)/2)])/2;
   stepList=['Orden · '+ord.join(' · '),'Suma '+sum(vs)+' en '+n+' pruebas'];
   ok=mode==='moda'?equal([...(a.marcas||[])].sort((x,y)=>x-y),unique.filter((_,i)=>qty[i]===Math.max(...qty))):mode==='completar'?average===d.media_objetivo:a.valor===(mode==='media'?average:median)
  }
 }
 if(b==='M10'){
  const p=d.planta.map((row,i)=>row.map((x,j)=>x??a.planta?.[i]?.[j]));
  html='<div class="fila"><div class="ficha">'+p.map((r,i)=>'<div class="fila">'+r.map((x,j)=>d.planta[i][j]==null?control('',['planta',i,j],x,0,5).replace('aria-label=""','placeholder="?" aria-label="Fila '+(i+1)+', columna '+(j+1)+'"'):'<b class="cubo" style="height:'+(24+x*7)+'px">'+x+'</b>').join('')+'</div>').join('')+'</div>';
  html+=(mode==='volumen'?number('cubos','Volumen'):mode==='alzados'?'<div>'+itemList('frente',p[0].length,'Frente',0,5)+'<p>'+itemList('lado',p.length,'Lado',0,5)+'</p></div>':'Frente '+d.frente+' · Lado '+d.lado+' · '+d.cubos+' cubos')+'</div>';
  if(p.flat().every(x=>range(x,0,5))){
   const f=p[0].map((_,j)=>Math.max(...p.map(r=>r[j]))),l=p.map(r=>Math.max(...r)),v=sum(p.flat());
   stepList=['Frente '+f,'Lado '+l,'Volumen '+v];
   ok=mode==='volumen'?v===a.cubos:mode==='alzados'?equal(f,a.frente)&&equal(l,a.lado):equal(f,d.frente)&&equal(l,d.lado)&&v===d.cubos
  }
 }
 message=ok?'¡Las medidas coinciden!':(stepList.at(-1)||'Completa las casillas.')+' Revisa la meta.';
 return {html,ok,mensaje:message,pasos:stepList}
}
