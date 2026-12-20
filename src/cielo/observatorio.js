function observatorio(e,a){
 const d=e.datos,b=e.id.slice(0,3),modo=d.modo,keys=Object.keys,vs=Object.values,entries=Object.entries;
 let html='',pasos=[],ok=false;
 const lista=x=>Array.isArray(x)?x:[],unicos=v=>[...new Set(v)],misma=(x,y)=>igual([...lista(x)].sort(),[...y].sort())&&Array.isArray(x);
 const rotulo=x=>Array.isArray(x)?x.join(' · '):entries(x).map(([k,v])=>k+' '+v).join(' · ');
 const franja=(n,max)=>max?'<span class="barraI"><i style="width:'+Math.min(100,100*n/max)+'%"></i></span> '+n+' de '+max:'Sin pruebas';
 const etiqueta=(x,cl='')=>'<span class="datoI '+cl+'">'+esc(x)+'</span>';
 function tarjeta(v){
  if(b==='I03'&&typeof v==='object')return entries(v).map(([x,n])=>etiqueta(x+' '+n,n===1?'existe':'')).join('');
  if(b==='I04')return etiqueta(v[0],'existe')+' '+esc(v[1]+' · '+v[2]);
  if(b==='I05'&&Array.isArray(v))return etiqueta(v[0]+' puntos')+etiqueta(v[1]?'★ Sí':'☆ No',v[1]?'existe':'');
  if(b==='I06'){
   if(d.modelos)return entries(v).map(([x,[n,total]])=>'<div class="infoCielo">'+esc(x)+' '+franja(n,total)+'</div>').join('');
   return Array.isArray(v)?franja(...v):franja(v,d['meta por grupo']);
  }
  if(b==='I07')return v.split(' ').map(x=>etiqueta(x,x===d.palabra?'existe':'')).join(' → ');
  if(b==='I08'&&Array.isArray(v))return v.map(x=>etiqueta(x)).join(' + ');
  if(b==='I10'&&typeof v==='object')return '<b>'+esc(v.tipo)+'</b> '+(v.usos.length?v.usos.map(x=>etiqueta(x,x===d.uso?'existe':'')).join(''):etiqueta('Sin permiso','avisoI'))+
   (v.revisada==null?'':etiqueta(v.revisada?'✓ Revisada':'Falta revisar',v.revisada?'existe':'avisoI'));
  return esc(typeof v==='object'?rotulo(v):v);
 }
 const tabla=x=>'<div class="fila casosI">'+entries(x).map(([k,v])=>'<span class="ficha"><b>'+esc(k)+'</b> '+tarjeta(v)+'</span>').join('')+'</div>';
 function seleccion(k,op,titulo=k){
  const v=lista(a[k]);
  html+='<div class="fila"><b>'+esc(titulo)+'</b>'+op.map(x=>boton(x,{...a,[k]:v.includes(x)?v.filter(y=>x!==y):[...v,x]},v.includes(x)?'activo':'')).join('')+'</div>'
 }
 function control(k,op,i=null,titulo=i??k){
  html+=mando(titulo,i===null?[k]:[k,i],i===null?a[k]:a[k]?.[i],-99,999,op)
 }
 if(b==='I02'){
  const ej={...d.ejemplos};
  html+='<b>Consulta ('+d.consulta+') · '+d.k+' vecinos</b>'+tabla(ej);
  if(d.reserva){
   html+='Reserva'+tabla(d.reserva);control('alta',keys(d.reserva),null,'Añade');
   if(d.reserva[a.alta])ej[a.alta]=d.reserva[a.alta]
  }
  const cx=d.consulta[0],cy=d.consulta[1],pts=[...vs(ej),d.consulta];
  const minX=Math.min(...pts.map(p=>p[0])),maxX=Math.max(...pts.map(p=>p[0]));
  const minY=Math.min(...pts.map(p=>p[1])),maxY=Math.max(...pts.map(p=>p[1]));
  const x=u=>30+(u-minX)*30,y=v=>30+(maxY-v)*30;
  const mapa=serie(maxX-minX+1).map(i=>'<path d="M'+x(i+minX)+' 20V'+(y(minY)+10)+'" stroke="#a4bfb9"/>').join('')+
   serie(maxY-minY+1).map(i=>'<path d="M20 '+y(i+minY)+'H'+(x(maxX)+10)+'" stroke="#a4bfb9"/>').join('')+
   entries(ej).map(([k,[u,v]])=>lista(a.grupo).includes(k)?'<path d="M'+x(cx)+' '+y(cy)+'H'+x(u)+'V'+y(v)+'" fill="none" stroke="#ca642a" stroke-width="4"/>':'').join('')+
   [...entries(ej),['+',d.consulta]].map(([k,[u,v]])=>'<circle cx="'+x(u)+'" cy="'+y(v)+'" r="13" fill="'+(k==='+'?'#ffbc53':lista(a.grupo).includes(k)?'#71d4c1':'#f4ffed')+'" stroke="#176262"/><text x="'+x(u)+'" y="'+(y(v)+5)+'" text-anchor="middle" font-weight="bold" fill="#153949">'+esc(k)+'</text>').join('');
  const mapaLado='<div class="mapaCielo"><svg role="img" aria-label="Vecinos alrededor de la cruz" width="'+(x(maxX)+30)+'" viewBox="0 0 '+(x(maxX)+30)+' '+(y(minY)+30)+'">'+mapa+'</svg><div>Desde la cruz, elige vecinos para dibujar tus pasos.</div></div>';
  seleccion('grupo',keys(ej),'Vecinos');control('voto',['ala','ola','consultar'],null,'Voto');
  html='<div class="panelVecinos">'+mapaLado+'<div>'+html+'</div></div>';
  const dist=k=>Math.abs(d.consulta[0]-ej[k][0])+Math.abs(d.consulta[1]-ej[k][1]),cercanos=keys(ej).sort((x,y)=>dist(x)-dist(y)),grupo=cercanos.filter(k=>dist(k)<=dist(cercanos[d.k-1]));
  const votos=grupo.filter(k=>ej[k][2]==='ala').length*2-grupo.length;
  pasos=cercanos.map(k=>k+' · distancia '+dist(k));ok=misma(a.grupo,grupo)&&a.voto===(votos===0?'consultar':votos>0?'ala':'ola')&&(!d.reserva||!!d.reserva[a.alta]&&a.voto===d.meta)
 }
 if(b==='I03'){
  const q=d.preguntas||a.preguntas||[],hojas={...d.hojas,...(modo==='reparar'?a.reemplazo:a.hojas)},rutas=serie(2**d.pisos).map(x=>x.toString(2).padStart(d.pisos,'0'));
  html+=tabla(d.ejemplos||d.visitas);
  if(d.preguntas)html+='<p>Árbol · '+q.join(' → ')+'</p>';else serie(d.pisos).forEach(i=>control('preguntas',d.rasgos,i,'Piso '+(i+1)));
  if(d.hojas)html+=tabla(d.hojas);else rutas.forEach(r=>control('hojas',d.rótulos,r));
  if(modo==='reparar')html+='<div class="fila">'+rutas.map(k=>boton('Invertir '+k,{reemplazo:{[k]:d.rótulos.find(x=>x!==d.hojas[k])}},a.reemplazo?.[k]?'activo':'')).join('')+'</div>';
  ok=unicos(q).length===d.pisos&&q.every(r=>d.rasgos.includes(r));
  for(const [k,v] of entries(d.ejemplos||d.visitas)){
   let r=q.map(x=>v[x]).join('');pasos.push(k+' → '+r+' → '+(hojas[r]||'…'));
   if(d.visitas){
    html+=mando('Ruta '+k,['recorridos',k,0],a.recorridos?.[k]?.[0],0,1,rutas)+mando('Acción '+k,['recorridos',k,1],a.recorridos?.[k]?.[1],0,1,d.rótulos);
    ok=ok&&igual(a.recorridos?.[k],[r,hojas[r]])
   }else ok=ok&&hojas[r]===v.acción
  }
  if(modo==='reparar')ok=ok&&keys(a.reemplazo||{}).length===1
 }
 if(b==='I04'){
  const p=d.postales,ids=keys(p),grupo=k=>p[k][0],tipo=k=>p[k][1];
  html+=tabla(p);
  if(d.reservar)html+='Números reservados · '+d.reservar;
  if(d.entrenamiento)html+='Entrenamiento '+d.entrenamiento+' · Prueba '+d.prueba;
  seleccion(d.muestra?'grupo':d.entrenamiento?'retirar':'prueba',d.prueba||ids);
  const elegidas=lista(a.prueba).filter(k=>p[k]),familias=unicos(elegidas.map(grupo));
  pasos=unicos(ids.map(grupo)).map(g=>g+' → '+ids.filter(k=>grupo(k)===g).join(' '));
  if(d.muestra)ok=misma(a.grupo,ids.filter(k=>grupo(k)===grupo(d.muestra)));
  if(d.reservar)ok=misma(a.prueba,ids.filter(k=>d.reservar.includes(grupo(k))));
  if(d.entrenamiento)ok=misma(a.retirar,d.prueba.filter(k=>d.entrenamiento.map(grupo).includes(grupo(k))));
  if(modo==='examen')ok=elegidas.length===d['tamaño de prueba']&&familias.length===2&&unicos(elegidas.map(tipo)).length===2&&misma(a.prueba,ids.filter(k=>familias.includes(grupo(k))))
 }
 if(b==='I05'){
  const u=d.umbral??a.umbral;
  html+='<b>Puntos de la señal · ¿Hay estrella de verdad?</b>'+tabla(d.pasadas);
  if(d.opciones){html+=tabla(d.coste);control('umbral',d.opciones,null,'Umbral');control('coste',null,null,modo==='ajustar'?'Cantidad de errores':'Costo en fichas')}else html+='Umbral '+u+'　';
  const etiqueta=([s,r])=>Number(s>=u)===r?'acierto':r?'omisión':'falsa alarma',grupos=vs(d.pasadas).map(etiqueta);
  pasos=entries(d.pasadas).map(([k,p])=>k+' → '+etiqueta(p));
  if(modo==='marcar'){keys(d.pasadas).forEach(k=>control('marcas',d.bandejas,k));ok=entries(d.pasadas).every(([k,p])=>a.marcas?.[k]===etiqueta(p))}
  else if(modo==='contar'){d.bandejas.forEach(k=>control('totales',null,k));ok=d.bandejas.every(k=>a.totales?.[k]===grupos.filter(x=>x===k).length)}
  else ok=d.opciones.includes(u)&&a.coste===e.solucion.coste&&a.coste===grupos.reduce((sum,k)=>sum+(d.coste[k]||0),0)
 }
 if(b==='I06'){
  const x=d.resultados||d.muestras||d.modelos;
  html+=tabla(x);
  if(d.muestras){
   html+='Meta por grupo '+d['meta por grupo']+'　';keys(x).forEach(k=>control('agregar',null,k));
   pasos=entries(x).map(([k,n])=>k+' · '+(n+(a.agregar?.[k]||0)));ok=entries(x).every(([k,n])=>a.agregar?.[k]===d['meta por grupo']-n)
  }else if(d.modelos){
   const min=k=>Math.min(...vs(x[k]).map(t=>t[0]));control('modelo',keys(x));
   pasos=keys(x).map(k=>k+' · mínimo '+min(k));ok=!!x[a.modelo]&&min(a.modelo)===Math.max(...keys(x).map(min))
  }else{
   pasos=entries(x).map(([k,[v,n]])=>k+' · '+(n?v+' de '+n:'sin pruebas'));
   if(modo==='comparar'){control('revisar',[...keys(x),'igual']);let [[p,q],[r,s]]=vs(x);ok=a.revisar===(p*s===r*q?'igual':keys(x)[p*s<r*q?0:1])}
   else{
    html+='Mínimo de 10 · '+d['mínimo de 10'];seleccion('sin prueba',keys(x));seleccion('bajo la meta',keys(x));
    ok=['sin prueba','bajo la meta'].every(k=>misma(a[k]||[],keys(x).filter(t=>k==='sin prueba'?!x[t][1]:x[t][0]*10<x[t][1]*d['mínimo de 10'])))&&keys(a).length>0
   }
  }
 }
 if(b==='I07'){
  html+=tabla(d.archivo);
  const pares=d.archivo.flatMap(f=>{const s=f.split(' ');return s.map((w,i)=>w+' '+(s[i+1]||'FIN'))});
  if(d.opciones){
   const n=w=>pares.filter(p=>p===d.palabra+' '+w).length;
   html+='Después de «'+d.palabra+'»　';pasos=d.opciones.map(k=>k+' · '+n(k));
   if(modo==='contar'){d.opciones.forEach(k=>control('cuentas',null,k));ok=d.opciones.every(k=>a.cuentas?.[k]===n(k))}
   else{control('siguiente',d.opciones);ok=d.opciones.includes(a.siguiente)&&n(a.siguiente)===Math.max(...d.opciones.map(n))}
  }else{
   const n=d.largo||d.borrador.length,v=a.verso||[];
   if(d.borrador)html+='Borrador · '+d.borrador.join(' ')+'<br>';
   serie(n).forEach(i=>control('verso',d.fichas,i,'Ficha '+(i+1)));
   pasos=serie(n).map(i=>(v[i]||'…')+' '+(i===n-1?'FIN':v[i+1]||'…'));
   ok=pasos.every(p=>pares.includes(p))&&(d.borrador?d.borrador.filter((x,i)=>x!==v[i]).length===1:v[0]===d.inicio&&v.includes(d.incluir)&&!d.archivo.includes(v.join(' ')))
  }
 }
 if(b==='I08'){
  const p={...d.perfil},t=d.pistas,c=keys(t);
  html+=tabla(p)+tabla(t);
  for(let [accion,k] of d.acciones||[]){html+=accion+' '+k+'　';for(let x of t[k])p[x]+=accion==='más'?1:-1}
  const valor=k=>p[t[k][0]]+p[t[k][1]];
  pasos=c.map(k=>k+' · '+valor(k));
  if(modo==='puntuar'){c.forEach(k=>control('puntos',null,k));ok=c.every(k=>a.puntos?.[k]===valor(k))}
  else if(d.acciones){keys(p).forEach(k=>control('perfil',null,k));seleccion('primera',c);ok=keys(p).every(k=>a.perfil?.[k]===p[k])&&misma(a.primera,c.filter(k=>valor(k)===Math.max(...c.map(valor))))}
  else{
   const mezcla=unicos(lista(a.mezcla)),libres=c.filter(k=>!d['ya sonaron'].includes(k));
   html+='Ya sonaron '+d['ya sonaron']+' · Incluye '+d.exigir;seleccion('mezcla',libres);control('puntos');
   ok=mezcla.length===d.cupos&&mezcla.every(k=>libres.includes(k))&&d.exigir.every(x=>mezcla.some(k=>t[k].includes(x)))&&mezcla.reduce((v,k)=>v+valor(k),0)===a.puntos&&a.puntos===e.solucion.puntos
  }
 }
 if(b==='I09'){
  const fuente=keys(d.actas).sort((x,y)=>d.actas[y].edición-d.actas[x].edición)[0],acta=d.actas[fuente].datos;
  for(const [k,v] of entries(d.actas))html+='<p class="ficha">'+k+' · Edición '+v.edición+' · '+esc(rotulo(v.datos))+'</p>';
  if(d.borrador)html+=tabla(d.borrador);
  pasos=['Edición vigente · '+fuente,rotulo(acta)];
  if(d.sellos){
   keys(d.borrador).forEach(k=>control('dictamen',d.sellos,k));
   ok=entries(d.borrador).every(([k,[x,v]])=>a.dictamen?.[k]===(!(x in acta)?'sin dato':acta[x]===v?'respaldo':'contradicción'))
  }else{
   control('fuente',keys(d.actas));
   let xs=d.preguntas||keys(acta),k=d.preguntas?'respuesta':'cartel';
   xs.forEach(x=>control(k,unicos([...d.fichas,'sin dato']),x));
   ok=a.fuente===fuente&&xs.every(x=>a[k]?.[x]===(acta[x]??'sin dato'))
  }
 }
 if(b==='I10'){
  const t=d.fichas,permitida=k=>t[k]?.usos?.includes(d.uso)&&!d.retiros?.some(([x,u])=>x===k&&u===d.uso);
  html+=tabla(t);
  if(d.retiros)html+='Permisos cancelados · '+d.retiros.map(x=>x.join(' ')).join(' · ');
  if(d.bandeja)html+=' Bandeja '+d.bandeja;
  pasos=keys(t).map(k=>k+' · '+(d.necesarios?d.necesarios.includes(t[k])?'necesario':'opcional':permitida(k)?'vigente':'sin permiso'));
  if(d.orden){d.orden.forEach(x=>control('montaje',keys(t),x));ok=d.orden.every(x=>{const k=a.montaje?.[x];return t[k]?.tipo===x&&t[k].revisada&&permitida(k)})}
  else{
   const k=d.bandeja?'quitar':'usar',posibles=d.bandeja||keys(t);
   seleccion(k,posibles);ok=misma(a[k],posibles.filter(x=>d.necesarios?d.necesarios.includes(t[x]):d.bandeja?!permitida(x):permitida(x)))
  }
 }
 return {html,ok:!!ok,mensaje:ok?'¡Tu selección respeta las reglas!':'Contrasta tus fichas con el registro. '+(pasos[0]||''),pasos}
}
