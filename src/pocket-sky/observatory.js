// Verse tiles are grammatical fragments. An isolated “guarda” means “keeps”
// here, even though the same word on a menu means “save”. Keep answer IDs intact.
// In I07-19, “hill keeps secrets safe” keeps the four tiles in English word order.
const verseTiles={
 'en-US':{
  luna:'moon',pinta:'paints',olas:'waves',nube:'cloud',luces:'lights',busca:'seeks',
  gato:'cat',sigue:'follows',mapas:'maps',zorro:'fox',dibuja:'draws',huellas:'tracks',
  viento:'wind',mueve:'moves',velas:'sails',lleva:'carries',hojas:'leaves',río:'river',
  bosque:'forest',guarda:'keeps',caminos:'paths',secretos:'secrets',monte:'hill',esconde:'hides',
  barco:'boat',descubre:'discovers',islas:'islands',faro:'lighthouse',puertos:'ports',ilumina:'lights',
  al:'at',amanecer:'dawn',azules:'safe',de:'of',papel:'paper',en:'in',verano:'summer',FIN:'END'
 },
 'pt-BR':{
  luna:'lua',pinta:'pinta',olas:'ondas',nube:'nuvem',luces:'luzes',busca:'procura',
  gato:'gato',sigue:'segue',mapas:'mapas',zorro:'raposa',dibuja:'desenha',huellas:'pegadas',
  viento:'vento',mueve:'move',velas:'velas',lleva:'leva',hojas:'folhas',río:'rio',
  bosque:'floresta',guarda:'guarda',caminos:'caminhos',secretos:'segredos',monte:'monte',esconde:'esconde',
  barco:'barco',descubre:'descobre',islas:'ilhas',faro:'farol',puertos:'portos',ilumina:'ilumina',
  al:'ao',amanecer:'amanhecer',azules:'azuis',de:'de',papel:'papel',en:'no',verano:'verão',FIN:'FIM'
 }
};
function observatory(e,a){
 const d=e.datos,b=e.id.slice(0,3),mode=d.modo,keys=Object.keys,vs=Object.values,entries=Object.entries;
 const locale=b==='I07'&&(globalThis.workshopLocale||globalThis.parent?.workshopLocale);
 const verse=verseTiles[locale];
 const tile=word=>verse?.[word]??word;
 let html='',stepList=[],ok=false;
 const itemList=x=>Array.isArray(x)?x:[],unique=v=>[...new Set(v)],sameItem=(x,y)=>equal([...itemList(x)].sort(),[...y].sort())&&Array.isArray(x);
 const caption=x=>Array.isArray(x)?x.join(' · '):entries(x).map(([k,v])=>k+' '+v).join(' · ');
 const stripe=(n,max)=>max?'<span class="barraI"><i style="width:'+Math.min(100,100*n/max)+'%"></i></span> '+n+' de '+max:'Sin pruebas';
 const label=(x,cl='')=>'<span class="datoI '+cl+'">'+esc(x)+'</span>';
 function card(v){
  if(b==='I03'&&typeof v==='object')return entries(v).map(([x,n])=>label(x+' '+n,n===1?'existe':'')).join('');
  if(b==='I04')return label(v[0],'existe')+' '+esc(v[1]+' · '+v[2]);
  if(b==='I05'&&Array.isArray(v))return label(v[0]+' puntos')+label(v[1]?'★ Sí':'☆ No',v[1]?'existe':'');
  if(b==='I06'){
   if(d.modelos)return entries(v).map(([x,[n,total]])=>'<div class="infoCielo">'+esc(x)+' '+stripe(n,total)+'</div>').join('');
   return Array.isArray(v)?stripe(...v):stripe(v,d['meta por grupo']);
  }
  if(b==='I07')return v.split(' ').map(x=>label(tile(x),x===d.palabra?'existe':'')).join(' → ');
  if(b==='I08'&&Array.isArray(v))return v.map(x=>label(x)).join(' + ');
  if(b==='I10'&&typeof v==='object')return '<b>'+esc(v.tipo)+'</b> '+(v.usos.length?v.usos.map(x=>label(x,x===d.uso?'existe':'')).join(''):label('Sin permiso','avisoI'))+
   (v.revisada==null?'':label(v.revisada?'✓ Revisada':'Falta revisar',v.revisada?'existe':'avisoI'));
  return esc(typeof v==='object'?caption(v):v);
 }
 const table=x=>'<div class="fila casosI">'+entries(x).map(([k,v])=>'<span class="ficha"><b>'+esc(k)+'</b> '+card(v)+'</span>').join('')+'</div>';
 function selection(k,op,title=k){
  const v=itemList(a[k]);
  html+='<div class="fila"><b>'+esc(title)+'</b>'+op.map(x=>button(x,{...a,[k]:v.includes(x)?v.filter(y=>x!==y):[...v,x]},v.includes(x)?'activo':'')).join('')+'</div>'
 }
 function addControl(k,op,i=null,title=i??k){
  html+=control(title,i===null?[k]:[k,i],i===null?a[k]:a[k]?.[i],-99,999,op,verse?tile:null)
 }
 if(b==='I02'){
  const ej={...d.ejemplos};
  html+='<b>Consulta ('+d.consulta+') · '+d.k+' vecinos</b>'+table(ej);
  if(d.reserva){
   html+='Reserva'+table(d.reserva);addControl('alta',keys(d.reserva),null,'Añade');
   if(d.reserva[a.alta])ej[a.alta]=d.reserva[a.alta]
  }
  const cx=d.consulta[0],cy=d.consulta[1],pts=[...vs(ej),d.consulta];
  const minX=Math.min(...pts.map(p=>p[0])),maxX=Math.max(...pts.map(p=>p[0]));
  const minY=Math.min(...pts.map(p=>p[1])),maxY=Math.max(...pts.map(p=>p[1]));
  const x=u=>30+(u-minX)*30,y=v=>30+(maxY-v)*30;
  const map=series(maxX-minX+1).map(i=>'<path d="M'+x(i+minX)+' 20V'+(y(minY)+10)+'" stroke="#a4bfb9"/>').join('')+
   series(maxY-minY+1).map(i=>'<path d="M20 '+y(i+minY)+'H'+(x(maxX)+10)+'" stroke="#a4bfb9"/>').join('')+
   entries(ej).map(([k,[u,v]])=>itemList(a.grupo).includes(k)?'<path d="M'+x(cx)+' '+y(cy)+'H'+x(u)+'V'+y(v)+'" fill="none" stroke="#ca642a" stroke-width="4"/>':'').join('')+
   [...entries(ej),['+',d.consulta]].map(([k,[u,v]])=>'<circle cx="'+x(u)+'" cy="'+y(v)+'" r="13" fill="'+(k==='+'?'#ffbc53':itemList(a.grupo).includes(k)?'#71d4c1':'#f4ffed')+'" stroke="#176262"/><text x="'+x(u)+'" y="'+(y(v)+5)+'" text-anchor="middle" font-weight="bold" fill="#153949">'+esc(k)+'</text>').join('');
  const mapSide='<div class="mapaCielo"><svg role="img" aria-label="Vecinos alrededor de la cruz" width="'+(x(maxX)+30)+'" viewBox="0 0 '+(x(maxX)+30)+' '+(y(minY)+30)+'">'+map+'</svg><div>Desde la cruz, elige vecinos para dibujar tus pasos.</div></div>';
  selection('grupo',keys(ej),'Vecinos');addControl('voto',['ala','ola','consultar'],null,'Voto');
  html='<div class="panelVecinos">'+mapSide+'<div>'+html+'</div></div>';
  const dist=k=>Math.abs(d.consulta[0]-ej[k][0])+Math.abs(d.consulta[1]-ej[k][1]),nearby=keys(ej).sort((x,y)=>dist(x)-dist(y)),group=nearby.filter(k=>dist(k)<=dist(nearby[d.k-1]));
  const votes=group.filter(k=>ej[k][2]==='ala').length*2-group.length;
  stepList=nearby.map(k=>k+' · distancia '+dist(k));ok=sameItem(a.grupo,group)&&a.voto===(votes===0?'consultar':votes>0?'ala':'ola')&&(!d.reserva||!!d.reserva[a.alta]&&a.voto===d.meta)
 }
 if(b==='I03'){
  const q=d.preguntas||a.preguntas||[],sheets={...d.hojas,...(mode==='reparar'?a.reemplazo:a.hojas)},routes=series(2**d.pisos).map(x=>x.toString(2).padStart(d.pisos,'0'));
  html+=table(d.ejemplos||d.visitas);
  if(d.preguntas)html+='<p>Árbol · '+q.join(' → ')+'</p>';else series(d.pisos).forEach(i=>addControl('preguntas',d.rasgos,i,'Piso '+(i+1)));
  if(d.hojas)html+=table(d.hojas);else routes.forEach(r=>addControl('hojas',d.rótulos,r));
  if(mode==='reparar')html+='<div class="fila">'+routes.map(k=>button('Invertir '+k,{reemplazo:{[k]:d.rótulos.find(x=>x!==d.hojas[k])}},a.reemplazo?.[k]?'activo':'')).join('')+'</div>';
  ok=unique(q).length===d.pisos&&q.every(r=>d.rasgos.includes(r));
  for(const [k,v] of entries(d.ejemplos||d.visitas)){
   let r=q.map(x=>v[x]).join('');stepList.push(k+' → '+r+' → '+(sheets[r]||'…'));
   if(d.visitas){
    html+=control('Ruta '+k,['recorridos',k,0],a.recorridos?.[k]?.[0],0,1,routes)+control('Acción '+k,['recorridos',k,1],a.recorridos?.[k]?.[1],0,1,d.rótulos);
    ok=ok&&equal(a.recorridos?.[k],[r,sheets[r]])
   }else ok=ok&&sheets[r]===v.acción
  }
  if(mode==='reparar')ok=ok&&keys(a.reemplazo||{}).length===1
 }
 if(b==='I04'){
  const p=d.postales,ids=keys(p),group=k=>p[k][0],type=k=>p[k][1];
  html+=table(p);
  if(d.reservar)html+='Números reservados · '+d.reservar;
  if(d.entrenamiento)html+='Entrenamiento '+d.entrenamiento+' · Prueba '+d.prueba;
  selection(d.muestra?'grupo':d.entrenamiento?'retirar':'prueba',d.prueba||ids);
  const selectedItems=itemList(a.prueba).filter(k=>p[k]),families=unique(selectedItems.map(group));
  stepList=unique(ids.map(group)).map(g=>g+' → '+ids.filter(k=>group(k)===g).join(' '));
  if(d.muestra)ok=sameItem(a.grupo,ids.filter(k=>group(k)===group(d.muestra)));
  if(d.reservar)ok=sameItem(a.prueba,ids.filter(k=>d.reservar.includes(group(k))));
  if(d.entrenamiento)ok=sameItem(a.retirar,d.prueba.filter(k=>d.entrenamiento.map(group).includes(group(k))));
  if(mode==='examen')ok=selectedItems.length===d['tamaño de prueba']&&families.length===2&&unique(selectedItems.map(type)).length===2&&sameItem(a.prueba,ids.filter(k=>families.includes(group(k))))
 }
 if(b==='I05'){
  const u=d.umbral??a.umbral;
  html+='<b>Puntos de la señal · ¿Hay estrella de verdad?</b>'+table(d.pasadas);
  if(d.opciones){html+=table(d.coste);addControl('umbral',d.opciones,null,'Umbral');addControl('coste',null,null,mode==='ajustar'?'Cantidad de errores':'Costo en fichas')}else html+='Umbral '+u+'　';
  const label=([s,r])=>Number(s>=u)===r?'acierto':r?'omisión':'falsa alarma',groups=vs(d.pasadas).map(label);
  stepList=entries(d.pasadas).map(([k,p])=>k+' → '+label(p));
  if(mode==='marcar'){keys(d.pasadas).forEach(k=>addControl('marcas',d.bandejas,k));ok=entries(d.pasadas).every(([k,p])=>a.marcas?.[k]===label(p))}
  else if(mode==='contar'){d.bandejas.forEach(k=>addControl('totales',null,k));ok=d.bandejas.every(k=>a.totales?.[k]===groups.filter(x=>x===k).length)}
  else ok=d.opciones.includes(u)&&a.coste===e.solucion.coste&&a.coste===groups.reduce((sum,k)=>sum+(d.coste[k]||0),0)
 }
 if(b==='I06'){
  const x=d.resultados||d.muestras||d.modelos;
  html+=table(x);
  if(d.muestras){
   html+='Meta por grupo '+d['meta por grupo']+'　';keys(x).forEach(k=>addControl('agregar',null,k));
   stepList=entries(x).map(([k,n])=>k+' · '+(n+(a.agregar?.[k]||0)));ok=entries(x).every(([k,n])=>a.agregar?.[k]===d['meta por grupo']-n)
  }else if(d.modelos){
   const min=k=>Math.min(...vs(x[k]).map(t=>t[0]));addControl('modelo',keys(x));
   stepList=keys(x).map(k=>k+' · mínimo '+min(k));ok=!!x[a.modelo]&&min(a.modelo)===Math.max(...keys(x).map(min))
  }else{
   stepList=entries(x).map(([k,[v,n]])=>k+' · '+(n?v+' de '+n:'sin pruebas'));
   if(mode==='comparar'){addControl('revisar',[...keys(x),'igual']);let [[p,q],[r,s]]=vs(x);ok=a.revisar===(p*s===r*q?'igual':keys(x)[p*s<r*q?0:1])}
   else{
    html+='Mínimo de 10 · '+d['mínimo de 10'];selection('sin prueba',keys(x));selection('bajo la meta',keys(x));
    ok=['sin prueba','bajo la meta'].every(k=>sameItem(a[k]||[],keys(x).filter(t=>k==='sin prueba'?!x[t][1]:x[t][0]*10<x[t][1]*d['mínimo de 10'])))&&keys(a).length>0
   }
  }
 }
 if(b==='I07'){
  html+=verse?'<div translate="no">'+table(d.archivo)+'</div>':table(d.archivo);
  const pairs=d.archivo.flatMap(f=>{const s=f.split(' ');return s.map((w,i)=>w+' '+(s[i+1]||'FIN'))});
  if(d.opciones){
   const n=w=>pairs.filter(p=>p===d.palabra+' '+w).length;
   html+=verse?(locale==='en-US'?'After “':'Depois de “')+tile(d.palabra)+'”　':'Después de «'+d.palabra+'»　';
   stepList=d.opciones.map(k=>tile(k)+' · '+n(k));
   if(mode==='contar'){d.opciones.forEach(k=>addControl('cuentas',null,k,tile(k)));ok=d.opciones.every(k=>a.cuentas?.[k]===n(k))}
   else{addControl('siguiente',d.opciones);ok=d.opciones.includes(a.siguiente)&&n(a.siguiente)===Math.max(...d.opciones.map(n))}
  }else{
   const n=d.largo||d.borrador.length,v=a.verso||[];
   if(d.borrador)html+=(verse?(locale==='en-US'?'Draft':'Rascunho'):'Borrador')+' · '+d.borrador.map(tile).join(' ')+'<br>';
   series(n).forEach(i=>addControl('verso',d.fichas,i,'Ficha '+(i+1)));
   stepList=series(n).map(i=>(v[i]||'…')+' '+(i===n-1?'FIN':v[i+1]||'…'));
   ok=stepList.every(p=>pairs.includes(p))&&(d.borrador?d.borrador.filter((x,i)=>x!==v[i]).length===1:v[0]===d.inicio&&v.includes(d.incluir)&&!d.archivo.includes(v.join(' ')))
   if(verse)stepList=stepList.map(pair=>pair.split(' ').map(tile).join(' '));
  }
 }
 if(b==='I08'){
  const p={...d.perfil},t=d.pistas,c=keys(t);
  html+=table(p)+table(t);
  for(let [action,k] of d.acciones||[]){html+=action+' '+k+'　';for(let x of t[k])p[x]+=action==='más'?1:-1}
  const value=k=>p[t[k][0]]+p[t[k][1]];
  stepList=c.map(k=>k+' · '+value(k));
  if(mode==='puntuar'){c.forEach(k=>addControl('puntos',null,k));ok=c.every(k=>a.puntos?.[k]===value(k))}
  else if(d.acciones){keys(p).forEach(k=>addControl('perfil',null,k));selection('primera',c);ok=keys(p).every(k=>a.perfil?.[k]===p[k])&&sameItem(a.primera,c.filter(k=>value(k)===Math.max(...c.map(value))))}
  else{
   const mix=unique(itemList(a.mezcla)),freeItems=c.filter(k=>!d['ya sonaron'].includes(k));
   html+='Ya sonaron '+d['ya sonaron']+' · Incluye '+d.exigir;selection('mezcla',freeItems);addControl('puntos');
   ok=mix.length===d.cupos&&mix.every(k=>freeItems.includes(k))&&d.exigir.every(x=>mix.some(k=>t[k].includes(x)))&&mix.reduce((v,k)=>v+value(k),0)===a.puntos&&a.puntos===e.solucion.puntos
  }
 }
 if(b==='I09'){
  const source=keys(d.actas).sort((x,y)=>d.actas[y].edición-d.actas[x].edición)[0],reportCard=d.actas[source].datos;
  for(const [k,v] of entries(d.actas))html+='<p class="ficha">'+k+' · Edición '+v.edición+' · '+esc(caption(v.datos))+'</p>';
  if(d.borrador)html+=table(d.borrador);
  stepList=['Edición vigente · '+source,caption(reportCard)];
  if(d.sellos){
   keys(d.borrador).forEach(k=>addControl('dictamen',d.sellos,k));
   ok=entries(d.borrador).every(([k,[x,v]])=>a.dictamen?.[k]===(!(x in reportCard)?'sin dato':reportCard[x]===v?'respaldo':'contradicción'))
  }else{
   addControl('fuente',keys(d.actas));
   let xs=d.preguntas||keys(reportCard),k=d.preguntas?'respuesta':'cartel';
   xs.forEach(x=>addControl(k,unique([...d.fichas,'sin dato']),x));
   ok=a.fuente===source&&xs.every(x=>a[k]?.[x]===(reportCard[x]??'sin dato'))
  }
 }
 if(b==='I10'){
  const t=d.fichas,allowed=k=>t[k]?.usos?.includes(d.uso)&&!d.retiros?.some(([x,u])=>x===k&&u===d.uso);
  html+=table(t);
  if(d.retiros)html+='Permisos cancelados · '+d.retiros.map(x=>x.join(' ')).join(' · ');
  if(d.bandeja)html+=' Bandeja '+d.bandeja;
  stepList=keys(t).map(k=>k+' · '+(d.necesarios?d.necesarios.includes(t[k])?'necesario':'opcional':allowed(k)?'vigente':'sin permiso'));
  if(d.orden){d.orden.forEach(x=>addControl('montaje',keys(t),x));ok=d.orden.every(x=>{const k=a.montaje?.[x];return t[k]?.tipo===x&&t[k].revisada&&allowed(k)})}
  else{
   const k=d.bandeja?'quitar':'usar',possible=d.bandeja||keys(t);
   selection(k,possible);ok=sameItem(a[k],possible.filter(x=>d.necesarios?d.necesarios.includes(t[x]):d.bandeja?!allowed(x):allowed(x)))
  }
 }
 return {html,ok:!!ok,mensaje:ok?'¡Tu selección respeta las reglas!':'Contrasta tus fichas con el registro. '+(stepList[0]||''),pasos:stepList}
}
