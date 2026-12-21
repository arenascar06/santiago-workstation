// Expedition uses the garage races and measurements but stores progress separately from classic missions.
function expeditionGarage(){
 const route=(name,zones,rules,localHint,distinct=false)=>({
  nombre:name,pista:localHint,distintos:distinct,tramos:zones.map((zone,i)=>({zona:zone,...(Array.isArray(rules)?rules[i]:rules)}))
 });
 const routes=[
  route('Primer embarque',[1],{kmh:100},'Prueba el auto que tienes. El velocímetro recuerda tu máxima.'),
  route('Guardabosques',[2],{plazas:2,seg:32},'Prueba la cabina doble y ruedas para tierra.'),
  route('Chispa viajera',[3],{kmh:200},'Un auto ligero con V6 y marchas largas puede ganar velocidad tras la subida.'),
  route('Gotas contadas',[1],{litros:.20,seg:30},'Busca el motor ecológico y aligera la carga.'),
  route('Paseo de las familias',[5],{plazas:5,carga:1,seg:34},'El maletero añade tres plazas. Elige una cabina para otras dos personas.'),
  route('Correo de invierno',[4],{kmh:130,seg:25},'Los dos ejes necesitan agarre en el hielo. Prueba ruedas todoterreno.'),
  route('Dos mensajeros',[1,1],{kmh:185,seg:25},'Usa un auto rápido. Después cambia de cabina o de depósito y repite.',true),
  route('La patrulla del faro',[2,5],{extra:3,seg:32},'Busca la baliza en Accesorios y monta ruedas mixtas para los dos paisajes.'),
  route('Taller de rescate',[4,6],{carga:2,extra:3,seg:32},'La grúa pesa mucho. Combina camión, turbodiésel y dos pares de ruedas todoterreno.'),
  route('Festival del jugo',[5,3],{carga:3,kmh:120,litros:2.1},'Con una cisterna necesitas chasis de camión. Prueba marchas equilibradas.'),
  route('La feria en marcha',[1,2],{carga:5,plazas:3,seg:55},'La dulcería y la cabina triple caben en el camión. Revisa cuánto resisten los dos ejes.'),
  route('Gigantes en la roca',[4,6],{carga:4,extra:2,seg:82},'Prueba un minero con motor industrial, ruedas de cantera y marchas de fuerza.'),
  route('Relevo de la costa',[1,2,3],{kmh:170,litros:.65},'Cambia una pieza en cada tramo. Ahorrar peso ayuda con el consumo.',true),
  route('Radio de montaña',[2,4,6],{seg:25,kg:1650},'Combina chasis deportivo, V6 y ruedas todoterreno. Mira el peso en el elevador.'),
  route('Seis amigos',[1,2,3,5],{plazas:6,kmh:175,seg:39},'Busca tres plazas delante y tres detrás. Prueba chasis familiar, alerón y V6.'),
  route('Cuadrilla de reparto',[2,4,5,1],[
   {carga:1,plazas:5,seg:26},{carga:2,extra:3,seg:30},{carga:3,seg:44},{carga:5,seg:47}
  ],'Empieza con equipaje. Guarda el camión en Mis autos antes de cambiar de carga.',true),
  route('Una llave para todo',[1,2,4,6,5,3],{plazas:5,kmh:140,seg:40},'Prueba un familiar con ruedas mixtas y marchas equilibradas. Conserva cada pieza.'),
  route('La gran caravana',[1,2,3,4,5,6],[
   {kmh:240,seg:21},{plazas:6,seg:24},{carga:5,plazas:3,seg:88},{carga:2,extra:3,seg:30},{carga:3,kmh:130,seg:43},{carga:4,extra:2,litros:21}
  ],'Empieza con un deportivo veloz. Luego prepara un familiar, tres camiones y al final un minero.',true)
 ];
 const codeValue=i=>'ruta-'+String(i+1).padStart(2,'0');
 function conditions(t){
  const c=[];
  if(t.carga!=null)c.push(catalog.carga[t.carga][0]);
  if(t.extra!=null)c.push(catalog.extra[t.extra][0]);
  if(t.plazas)c.push(t.plazas+' plazas o más');
  if(t.kmh)c.push('alcanzar '+t.kmh+' km/h');
  if(t.seg)c.push('hasta '+t.seg+' s');
  if(t.litros)c.push('gastar hasta '+t.litros.toFixed(2).replace('.',',')+' L');
  if(t.kg)c.push('hasta '+num(t.kg)+' kg');
  return c.join(' · ');
 }
 function restore(raw){
  const completedEntriesList=[],records=[];
  for(const [i,r] of routes.entries()){
   if(Array.isArray(raw?.completadas)&&raw.completadas.includes(codeValue(i)))completedEntriesList.push(codeValue(i));
   const seen=raw?.registros?.[i],validItems=[];
   if(Array.isArray(seen)&&seen.length<r.tramos.length){
    for(const nextStep of seen){
     if(typeof nextStep!=='string'||!/^\d(?:\.\d){8}$/.test(nextStep)||nextStep.split('.').some((x,j)=>+x>=catalog[keys[j]].length))break;
     if(validItems.length&&(r.distintos?validItems.includes(nextStep):nextStep!==validItems[0]))break;
     validItems.push(nextStep);
    }
   }
   records.push(validItems);
  }
  return {completadas:completedEntriesList,registros:records};
 }
 function review(i,seen,r){
  const route=routes[i],t=route.tramos[seen.length],nextStep=signature(r.a);
  if(!r.fin||r.fallo||r.x<r.meta||r.v.problema)return r.fallo||'Falta llegar a la meta.';
  if(r.n!==t.zona)return 'Corre en la zona '+t.zona+' · '+listZones[t.zona-1].nombre+'.';
  if(seen.length&&route.distintos&&seen.includes(nextStep))return 'Usa un diseño nuevo. Cambia una pieza, además de la pintura.';
  if(seen.length&&!route.distintos&&nextStep!==seen[0])return 'Recupera el diseño del primer tramo o reinicia esta ruta.';
  if(t.carga!=null&&r.a.carga!==t.carga)return 'Elige '+catalog.carga[t.carga][0]+' en Carga.';
  if(t.extra!=null&&r.a.extra!==t.extra)return 'Añade '+catalog.extra[t.extra][0]+' en Accesorios.';
  if(t.plazas&&r.v.plazas<t.plazas)return 'Necesitas '+t.plazas+' plazas. Revisa la cabina y la carga.';
  if(t.kg&&r.v.kg>t.kg)return 'Aligera el auto hasta '+num(t.kg)+' kg o menos.';
  if(t.kmh&&r.pico<t.kmh-.0001)return 'Busca una velocidad máxima de al menos '+t.kmh+' km/h.';
  if(t.seg&&r.t>t.seg)return 'El tiempo máximo es de '+t.seg+' segundos.';
  if(t.litros&&r.v.litros-r.litros>t.litros+1e-9)return 'Gastaste demasiado. Prueba un auto más ligero o un motor menor.';
  return '';
 }
 function register(p,i,r){
  const stepList=p.registros[i],error=review(i,stepList,r);
  if(error)return {error};
  stepList.push(signature(r.a));
  if(stepList.length<routes[i].tramos.length)return {siguiente:stepList.length+1};
  p.registros[i]=[];
  const reward=codeValue(i),newValue=!p.completadas.includes(reward);
  if(newValue)p.completadas.push(reward);
  return {completa:true,premio:newValue?reward:null};
 }
 return {rutas:routes,codigo:codeValue,condiciones:conditions,restaurar:restore,revisar:review,registrar:register};
}

if(typeof document!=='undefined'&&!globalThis.parent?.misionesExtra?.activa?.())(()=>{
 const {rutas:routes,codigo:codeValue,condiciones:conditions,restaurar:restore,registrar:register,revisar:review}=expeditionGarage();
 const keyRoute='expedicion.v1';
 const data=restore(parent.readSession?.(keyRoute,{}));
 const button=document.createElement('button');
 button.id='expedicion';button.textContent='Expedición';button.style.background='#116e60';
 document.querySelector('#bay .tools').append(button);
 let chosenItem=-1;
 const currentVersion=()=>routes[chosenItem];
 const seen=()=>data.registros[chosenItem];
 const segment=()=>currentVersion().tramos[seen().length];
 const zone=t=>'Zona '+t.zona+' · '+listZones[t.zona-1].nombre;
 function indicate(fieldKey,destination){
  const text=parent.howardHint?.(fieldKey);
  if(text)txt(destination,text);
 }
 function goal(){
  const r=currentVersion(),t=segment();
  const mode=r.tramos.length===1?'':r.distintos?' Usa un diseño distinto en cada tramo.':' Usa el mismo auto en todos los tramos.';
  return zone(t)+' · '+conditions(t)+'.'+mode;
 }
 function saveRoute(){
  if(parent.saveSession?.(keyRoute,data)===false)message('El avance solo durará en esta sesión.');
 }
 function enter(i){
  chosenItem=i;dismiss();view();
 }
 function leave(){
  chosenItem=-1;dismiss();view();button.focus();
 }
 function openPanel(){
  if(!$('race').hidden)back();
  const instructions='Santiago, elige una ruta. Ajusta el auto y pulsa Elegir zona. Busca la bandera. En las rutas de varios tramos puedes volver otro día. La pintura no cambia el diseño.';
  const map=routes.map((r,i)=>{
   const isDone=data.completadas.includes(codeValue(i));
   const pathway=r.tramos.map((t,j)=>j<data.registros[i].length?'✓':t.zona).join(' → ');
   return '<button class="mline '+(chosenItem===i?'on':'')+'" style="min-height:65px;padding:8px 12px;gap:10px" data-sonido="enlace" data-ruta="'+(i+1)+'">'+
    (parent.stampDelivery?.(false,i)||'')+
    '<b style="color:#fff;background:'+(isDone?'#16776b':'#185364')+';padding:8px;min-width:39px;border-radius:10px;text-align:center">'+(isDone?'✓':i+1)+'</b>'+
    '<div><b>'+r.nombre+'</b><p>'+(r.tramos.length===1?zone(r.tramos[0]):'Zonas '+pathway)+'</p></div></button>';
  }).join('');
  sceneFrame('Expedición · '+data.completadas.length+' de 18 rutas',instructions,
   '<div class="mlist" style="grid-template-columns:repeat(3,1fr);gap:9px">'+map+'</div>',
   '<span id="ecoMapa" role="status" style="margin-right:auto"></span><button id="narrarMapa" class="secondary">Oír a Howard</button>'+(currentVersion()?'<button id="dejarMapa" class="minor">Salir de Expedición</button>':''),1180);
  $('narrarMapa').onclick=()=>indicate('ap-ruta','ecoMapa');
  if(currentVersion())$('dejarMapa').onclick=leave;
  $('panel').querySelectorAll('[data-ruta]').forEach(b=>b.onclick=()=>enter(Number(b.dataset.ruta)-1));
 }
 window.abrirExpedicion=button.onclick=openPanel;
 let suggestedChoice;
 function planRoute(restore,duplicate){
  const r=currentVersion(),t=segment(),key=chosenItem+'|'+seen().join(',')+'|'+signature(car);
  if(restore){
   return {meta:t,restaurar:()=>update(Object.fromEntries(keys.map((k,j)=>[k,Number(seen()[0].split('.')[j])])))};
  }
  if(suggestedChoice?.key===key)return suggestedChoice;
  // When the design must stay unchanged, also check the goals for the remaining legs.
  const isValid=a=>{
   const stepList=seen().slice();
   for(const stage of r.distintos?[t]:r.tramos.slice(stepList.length)){
    if(review(chosenItem,stepList,simulate(a,stage.zona)))return false;
    stepList.push(signature(a));
   }
   return true;
  };
  const adjust=!isValid(car),model=proposal({...t,nieve:t.zona===4||(!r.distintos&&r.tramos.some(e=>e.zona===4))});
  const options=[model];
  if(r.distintos){
   for(const k of ['tanque','cabina','extra','cambio']){
    for(let i=0;i<catalog[k].length;i++)options.push({...model,[k]:i});
   }
  }
  suggestedChoice={key,meta:t,ajustar:adjust,duplicado:duplicate,modelo:adjust?options.find(isValid)||model:car};
  return suggestedChoice;
 }
 const previous={vista:view,cambiarMision:changeMission,zonas:zones,salida:output,resultados:results,boton:$('switch').onclick};
 $('switch').onclick=()=>currentVersion()?openPanel():previous.boton();
 changeMission=i=>{chosenItem=-1;previous.cambiarMision(i);};
 view=(assembly=false)=>{
  previous.vista(assembly);
  const r=currentVersion();if(!r)return;
  $('free').classList.remove('active');$('missions').classList.remove('active');
  $('info').classList.toggle('viaje',true);$('info').classList.remove('libre');
  txt('mode','Ruta '+(chosenItem+1)+' · Tramo '+(seen().length+1)+'/'+r.tramos.length);
  txt('switch','Ver rutas');txt('title',r.nombre);txt('mission',goal());
  const restoreState=!r.distintos&&seen().length&&signature(car)!==seen()[0];
  const duplicate=r.distintos&&seen().includes(signature(car));
  let localHint=restoreState?'ap-mismo':duplicate?'ap-distinto':check(car).problema?'ap-ajuste':'ap-zona';
  let tip=restoreState?'Pulsa aquí para recuperar el diseño del primer tramo. Puedes usar Deshacer.':duplicate?'Ya usaste ese auto. Cambia alguna pieza. La pintura no cuenta.':r.pista;
  if(restoreState||!check(car).problema){
   txt('tip','Howard · '+tip);
   $('tip').onclick=()=>restoreState?update(Object.fromEntries(keys.map((k,j)=>[k,Number(seen()[0].split('.')[j])]))):indicate(localHint,'ecoRuta');
  }
  $('requirements').innerHTML='<div class="row" style="gap:6px"><button id="oirRuta" class="minor">Oír a Howard</button>'+
   (seen().length?'<button id="reiniciarRuta" class="minor">Reiniciar</button>':'')+
   '<button id="dejarExpedicion" class="minor">Volver al garaje</button></div><span id="ecoRuta" role="status" style="font-size:16px"></span>';
  if(typeof orientGarage==='function'){
   localHint=orientGarage(planRoute(restoreState,duplicate));
   if(!check(car).problema)txt('observacion',r.pista);
   $('tip').title=r.pista;
  }
  $('oirRuta').onclick=()=>indicate(localHint,'ecoRuta');
  $('dejarExpedicion').onclick=leave;
  if(seen().length)$('reiniciarRuta').onclick=()=>{
   sceneFrame('Volver al primer tramo','Se borrarán solo las marcas parciales de esta ruta. Conservas tus victorias y tus diseños.','',
    btn('Conservar','close')+'<button id="confirmarRuta" class="primary">Reiniciar ruta</button>',600);
   $('confirmarRuta').onclick=()=>{data.registros[chosenItem]=[];saveRoute();dismiss();view();};
  };
  if(!check(car).problema)txt('test','Elegir zona '+segment().zona);
 };
 zones=()=>{
  previous.zonas();if(!currentVersion())return;
  txt('dt',currentVersion().nombre);$('panel').querySelector('p').textContent=goal();
  $('panel').querySelectorAll('.zone').forEach((b,j)=>{
   const destination=j+1===segment().zona;
   b.classList.toggle('target',destination);b.querySelector('b')?.remove();
   if(destination)b.insertAdjacentHTML('beforeend','<b>⚑ Objetivo</b>');
  });
 };
 output=n=>{
  previous.salida(n);
  if(currentVersion()){txt('ztop',currentVersion().nombre);txt('metaPista',goal())}
 };
 results=r=>{
  if(!currentVersion())return previous.resultados(r);
  // Keep the comparison tool and notes without awarding a classic mission during an expedition.
  const preview=id;
  try{id=0;previous.resultados(r);}finally{id=preview;recordAudio();}
  const result=register(data,chosenItem,r);
  if(!result.error){
   saveRoute();
   parent.saveSession?.('invento.garaje.v1',{...r.a});
   parent.effect?.('logro');
  }
  if(result.premio)parent.extraProgress?.('garaje',result.premio);
  const final=result.completa;
  txt('dt',result.error?'Revisa tu expedición':final?'¡Ruta completada!':'¡Tramo superado!');
  const detail=result.error|| (final?currentVersion().nombre+' · '+data.completadas.length+' de 18 rutas.':'Siguiente tramo. '+goal());
  $('panel').querySelector('p').textContent=detail;
  const foot=$('panel').querySelector('.ft');
  foot.innerHTML=btn('Volver al garaje','volver','secondary')+'<button class="minor" id="oirResultado">Oír a Howard</button>'+
   (result.error?btn('Repetir','repeat'):'')+'<button class="primary" id="continuarRuta">'+(final?'Ver rutas':'Preparar auto')+'</button>';
  $('oirResultado').onclick=()=>{
   const text=parent.howardHint?.(result.error?'ap-ajuste':final?'ap-bien':'ap-zona');
   if(text)$('panel').querySelector('p').textContent=detail+' '+text;
  };
  $('continuarRuta').onclick=()=>{back();if(final)openPanel();};
 };
})();
