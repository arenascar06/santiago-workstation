function matematica(e,a){
 const d=e.datos,b=e.id.slice(0,3),modo=d.modo;
 let html='',pasos=[],ok=false,mensaje='';
 const suma=l=>l.reduce((n,x)=>n+x,0),rango=(x,min,max)=>Number.isInteger(x)&&min<=x&&x<=max;
 const numero=(k,n,min=0,max=999)=>mando(n,[k],a[k],min,max);
 const lista=(k,n,t,min=0,max=99)=>serie(n).map(i=>mando(t+' '+(i+1),[k,i],a[k]?.[i],min,max)).join(' ');
 const barras=(valores,etiquetas=valores)=>grafico(valores.map((x,i)=>'<rect x="'+(30+i*670/valores.length)+'" y="'+(100-x*83/Math.max(...valores,1))+'" width="'+Math.min(60,630/valores.length)+'" height="'+x*83/Math.max(...valores,1)+'" fill="#117c77" rx="4"/><text x="'+(30+i*670/valores.length)+'" y="125">'+(etiquetas[i]??'?')+'</text>').join(''));
 function marcas(k,items){
  let v=a[k]||[];
  return items.map(x=>boton(x,{...a,[k]:v.includes(x)?v.filter(y=>x!==y):[...v,x]},v.includes(x)?'activo':'')).join(' ')
 }
 if(b==='M02'){
  const usar=d.metas.map((_,i)=>a.poner?.[i]||[]),disp=[...d.bandeja],base=[...d.instaladas];
  const fr=x=>{let [p,q=1]=x.split('/').map(Number);return 360*p/q};
  if(modo==='reparar'){
   html+='Retirar '+base.map(x=>boton(x,{...a,retirar:x},a.retirar===x?'activo':'')).join(' ');
   if(base.includes(a.retirar))base.splice(base.indexOf(a.retirar),1);
  }
  let valido=true;
  for(let x of usar.flat()){const j=disp.indexOf(x);if(j<0)valido=false;else disp.splice(j,1)}
  const arcos=usar.map((l,i)=>{
   const partes=[...(i?[]:base),...l],g=suma(partes.map(fr));
   pasos.push('Disco '+(i+1)+' · '+g+'° de '+fr(d.metas[i])+'°');
   html+='<div class="fila"><div class="rueda" style="--g:'+g+'deg"></div><b>Meta '+d.metas[i]+'</b>'+(!i&&base.length?'Base '+base.join(' + '):'')+l.map((x,j)=>boton(x+' ×',{...a,poner:usar.with(i,l.filter((_,k)=>k!==j))},'activo')).join('')+'<span>Añadir</span>'+disp.map(x=>boton(x,{...a,poner:usar.with(i,[...l,x])})).join('')+'</div>';
   return Math.abs(g-fr(d.metas[i]))<1e-8
  });
  ok=valido&&arcos.every(Boolean)&&(modo!=='repartir'||disp.length===0)&&(modo!=='reparar'||(base.length===d.instaladas.length-1&&usar.flat().length===1))
 }
 if(b==='M03'){
  const n=d.copias?[d.copias]:a.copias||[],p=d.pedido||d.stock||a.depositos||[];
  html=d.moldes.map(([r,s],i)=>'<div class="ficha">Molde '+(i+1)+'　'+'● '.repeat(r)+'★ '.repeat(s)+'</div>').join('')+'<p>'+(d.copias?d.copias+' copias':(d.stock?'Reserva ':'Pedido ')+p.join(' ● y ')+' ★')+'</p>';
  html+=d.copias?mando('Redondas',['depositos',0],p[0])+mando('Con puntas',['depositos',1],p[1]):lista('copias',d.moldes.length,'Copias del molde');
  if(d.moldes.every((_,i)=>rango(n[i],0,999))){
   const producido=[0,1].map(i=>suma(d.moldes.map((m,j)=>m[i]*n[j])));
   pasos.push('Resultado · '+producido.join(' ● y ')+' ★');
   ok=!!d.stock?producido.every((v,i)=>v<=p[i])&&producido.some((v,i)=>v+d.moldes[0][i]>p[i]):igual(p,producido)&&n.every(x=>x>0)
  }
 }
 if(b==='M04'){
  const vs=a.clavijas||[],q=d.puntos||d.saltos||[[d.columna,d.altura]],n=q.length;
  const l=Math.max(6,...q.flat().map(Math.abs),...e.solucion.clavijas.flat().map(Math.abs));
  let p=d.inicio,targets=q.map(([x,y])=>d.puntos?d.eje==='vertical'?[-x,y]:[x,-y]:p?(p=[p[0]+x,p[1]+y]):[x,y]);
  const referencia=d.puntos?'Refleja en el eje '+d.eje+' los puntos '+d.puntos.map((p,i)=>String.fromCharCode(65+i)+' ('+p+')').join(' → '):d.saltos?'Desde ('+d.inicio+'), salta '+d.saltos.map(p=>'('+p+')').join(' → '):'Columna '+d.columna+' · Altura '+d.altura;
  html='<b>'+referencia+'</b><div class="fila"><div class="mapa" style="grid-template-columns:repeat('+(l*2+1)+',22px)">'+serie((2*l+1)**2).map(i=>{
   const x=i%(l*2+1)-l,y=l-Math.floor(i/(l*2+1)),pos=[x,y],j=vs.findIndex(t=>igual(t,pos));
   const origen=d.puntos?.findIndex(t=>igual(t,pos))??-1;
   const marca=origen<0?'':String.fromCharCode(65+origen);
   const icono=marca|| (j>=0?j+1:igual(pos,d.inicio)?'●':x===0?y:y===0?x:'·');
   return boton(icono,{clavijas:[...vs.slice(0,n-1),pos]},j>=0?'activo':marca?'originalMapa':x*y===0?'eje':'','title="'+pos+'" aria-label="'+marca+' columna '+x+', altura '+y+'"')
  }).join('')+'</div><div><p>→ columna · ↑ altura</p>Clavijas '+vs.length+' / '+n+'<p>'+vs.map(p=>'('+p+')').join(' → ')+'</p>'+boton('Retirar última',{clavijas:vs.slice(0,-1)})+'</div></div>';
  ok=igual(vs,targets);pasos=vs.map((t,i)=>'Parada '+(i+1)+' ('+t+')'+(igual(t,targets[i])?' ✓':' · revisa el punto'))
 }
 if(b==='M05'){
  const w=d.ancho??a.ancho,h=d.alto??a.alto,u=d.hueco;
  html=d.ancho?(modo!=='rodear'?numero('cm2','Cartón en cm²'):'')+(modo!=='cubrir'?numero('cm','Cinta en cm'):''):numero('ancho','Ancho',1,12)+numero('alto','Alto',1,12);
  if(w&&h){
   const area=w*h-(u?u.ancho*u.alto:0),c=2*(w+h+(u?u.ancho+u.alto:0));
   let k=180/Math.max(w,h);
   html=grafico('<rect x="40" y="12" width="'+w*k+'" height="'+h*k+'" fill="#e8b865" stroke="#184b54" stroke-width="4"/>'+(u?'<rect x="'+(40+u.esquina[0]*k)+'" y="'+(12+u.esquina[1]*k)+'" width="'+u.ancho*k+'" height="'+u.alto*k+'" fill="white" stroke="#184b54" stroke-width="3"/>':'')+'<text x="260" y="75">'+w+' × '+h+' cm '+(u?' · hueco '+u.ancho+' × '+u.alto:'')+'</text>',600,204)+html;
   pasos=['Exterior de '+w+' por '+h, 'Cartón '+area+' cm² · Cinta '+c+' cm'];
   ok=d.ancho?(modo==='rodear'||a.cm2===area)&&(modo==='cubrir'||a.cm===c):rango(w,1,12)&&rango(h,1,12)&&area===d.meta_cm2&&c===d.meta_cm
  }
 }
 if(b==='M06'){
  let ang=d.origen;for(const x of d.giros||[]){ang=(ang+x+360)%360;pasos.push('Giro '+x+'° → '+ang+'°')}
  const k=d.marcas?'paso':d.destino!=null?'giro':'posicion',v=a[k];
  const referencia=d.giros?'Giros '+d.giros.map(x=>(x>0?'+':'')+x+'°').join(' → '):d.marcas?d.marcas+' marcas en una vuelta':'Destino '+d.destino+'°';
  const aguja=v==null?d.origen:k==='giro'?d.origen+v:v;
  html='<b>Inicio '+d.origen+'° · '+referencia+'</b><p>↻ Suma hacia la derecha. ↺ Resta hacia la izquierda. Una vuelta son 360°.</p><div class="fila"><div class="brujula" style="transform:rotate('+aguja+'deg)">↑</div>'+numero(k,k==='posicion'?'Posición (°)':k==='giro'?'Giro con signo (°)':'Paso (°)',k==='giro'?-180:0,k==='giro'?180:360)+'</div>';
  ok=k==='paso'?v*d.marcas===360:k==='giro'?rango(v,-180,180)&&(d.origen+v+360)%360===d.destino:rango(v,0,359)&&ang===v;
  if(v!=null)pasos.push('Mando en '+v+'°')
 }
 if(b==='M07'){
  let x=d.x??(d.propuesta!=null?d.propuesta+a.cambio:a.x),der=d.derecha||a.derecha||[],iz=d.izquierda;
  const peso=p=>p[0]*x+p[1];
  html='<div class="fila">'+[iz,der].map(p=>'<div class="ficha">'+(p[0]??'?')+' cajas + '+(p[1]??'?')+' sueltos</div>').join(' = ')+'</div>';
  html+=d.x!=null?mando('Cajas',['derecha',0],der[0],0,d.tope_cajas)+mando('Sueltos',['derecha',1],der[1],0,d.tope_sueltos):d.propuesta!=null?numero('cambio','Cambio',-20,20):numero('x','Valor de la caja',0,20);
  if(Number.isFinite(peso(der))){html+=barras([peso(iz),peso(der)]);pasos=['Izquierda '+peso(iz),'Derecha '+peso(der)]}
  ok=rango(x,0,20)&&peso(iz)===peso(der)&&(!d.x||der[0]!==iz[0]&&rango(der[0],0,d.tope_cajas)&&rango(der[1],0,d.tope_sueltos))
 }
 if(b==='M08'){
  const puestos=d.A?['A','B']:[''],valores=puestos.map(k=>{let [v,p]=k?d[k]:[d.original??a.fichas,d.descuento_pct];return v*(100-p)/100});
  if(d.A)html+='<div class="fila">'+puestos.map(k=>'<div class="ficha"><b>Puesto '+k+'</b> · '+d[k][0]+' fichas · '+d[k][1]+' % de descuento</div>').join('')+'</div><p>Marca cada puesto que cobre menos y escribe el precio final.</p>'+marcas('puestos',puestos)+' ';
  html+=numero('fichas','Fichas',0,9999);
  if(valores.every(Number.isFinite)){html+=barras(valores);pasos=valores.map((v,i)=>'Pago '+puestos[i]+' · '+v)}
  const mejor=Math.min(...valores);
  ok=d.A?a.fichas===mejor&&igual([...(a.puestos||[])].sort(),puestos.filter((_,i)=>valores[i]===mejor)):modo==='original'?mejor===d.pago:a.fichas===(modo==='ahorro'?d.original-mejor:mejor)
 }
 if(b==='M09'){
  const vs=d.pruebas.map(x=>x??a.faltante),ord=vs.slice().sort((a,b)=>a-b),n=vs.length,unicos=[...new Set(ord)],cant=unicos.map(x=>ord.filter(y=>x===y).length);
  html=(modo==='completar'?'<p>Pruebas '+d.pruebas.map(x=>x??'?').join(' · ')+' · Promedio que buscas '+d.media_objetivo+'</p>':'')+barras(vs.map(x=>x??0),vs)+(modo==='moda'?marcas('marcas',unicos):modo==='completar'?numero('faltante','Prueba oculta'):numero('valor','Valor'));
  if(vs.every(Number.isFinite)){
   const media=suma(vs)/n,mediana=(ord[Math.floor(n/2)]+ord[Math.floor((n-1)/2)])/2;
   pasos=['Orden · '+ord.join(' · '),'Suma '+suma(vs)+' en '+n+' pruebas'];
   ok=modo==='moda'?igual([...(a.marcas||[])].sort((x,y)=>x-y),unicos.filter((_,i)=>cant[i]===Math.max(...cant))):modo==='completar'?media===d.media_objetivo:a.valor===(modo==='media'?media:mediana)
  }
 }
 if(b==='M10'){
  const p=d.planta.map((row,i)=>row.map((x,j)=>x??a.planta?.[i]?.[j]));
  html='<div class="fila"><div class="ficha">'+p.map((r,i)=>'<div class="fila">'+r.map((x,j)=>d.planta[i][j]==null?mando('',['planta',i,j],x,0,5).replace('aria-label=""','placeholder="?" aria-label="Fila '+(i+1)+', columna '+(j+1)+'"'):'<b class="cubo" style="height:'+(24+x*7)+'px">'+x+'</b>').join('')+'</div>').join('')+'</div>';
  html+=(modo==='volumen'?numero('cubos','Volumen'):modo==='alzados'?'<div>'+lista('frente',p[0].length,'Frente',0,5)+'<p>'+lista('lado',p.length,'Lado',0,5)+'</p></div>':'Frente '+d.frente+' · Lado '+d.lado+' · '+d.cubos+' cubos')+'</div>';
  if(p.flat().every(x=>rango(x,0,5))){
   const f=p[0].map((_,j)=>Math.max(...p.map(r=>r[j]))),l=p.map(r=>Math.max(...r)),v=suma(p.flat());
   pasos=['Frente '+f,'Lado '+l,'Volumen '+v];
   ok=modo==='volumen'?v===a.cubos:modo==='alzados'?igual(f,a.frente)&&igual(l,a.lado):igual(f,d.frente)&&igual(l,d.lado)&&v===d.cubos
  }
 }
 mensaje=ok?'¡Las medidas coinciden!':(pasos.at(-1)||'Completa las casillas.')+' Revisa la meta.';
 return {html,ok,mensaje,pasos}
}
