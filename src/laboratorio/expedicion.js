// Expedición usa las mismas carreras y lecturas del garaje, con un registro separado de las misiones clásicas.
function expedicionGaraje(){
 const ruta=(nombre,zonas,reglas,pista,distintos=false)=>({
  nombre,pista,distintos,tramos:zonas.map((zona,i)=>({zona,...(Array.isArray(reglas)?reglas[i]:reglas)}))
 });
 const rutas=[
  ruta('Primer embarque',[1],{kmh:100},'Prueba el auto que tienes. El velocímetro recuerda tu máxima.'),
  ruta('Guardabosques',[2],{plazas:2,seg:32},'Prueba la cabina doble y ruedas para tierra.'),
  ruta('Chispa viajera',[3],{kmh:200},'Un auto ligero con V6 y marchas largas puede ganar velocidad tras la subida.'),
  ruta('Gotas contadas',[1],{litros:.20,seg:30},'Busca el motor ecológico y aligera la carga.'),
  ruta('Paseo de las familias',[5],{plazas:5,carga:1,seg:34},'El maletero añade tres plazas. Elige una cabina para otras dos personas.'),
  ruta('Correo de invierno',[4],{kmh:130,seg:25},'Los dos ejes necesitan agarre en el hielo. Prueba ruedas todoterreno.'),
  ruta('Dos mensajeros',[1,1],{kmh:185,seg:25},'Usa un auto rápido. Después cambia de cabina o de depósito y repite.',true),
  ruta('La patrulla del faro',[2,5],{extra:3,seg:32},'Busca la baliza en Accesorios y monta ruedas mixtas para los dos paisajes.'),
  ruta('Taller de rescate',[4,6],{carga:2,extra:3,seg:32},'La grúa pesa mucho. Combina camión, turbodiésel y dos pares de ruedas todoterreno.'),
  ruta('Festival del jugo',[5,3],{carga:3,kmh:120,litros:2.1},'Con una cisterna necesitas chasis de camión. Prueba marchas equilibradas.'),
  ruta('La feria en marcha',[1,2],{carga:5,plazas:3,seg:55},'La dulcería y la cabina triple caben en el camión. Revisa cuánto resisten los dos ejes.'),
  ruta('Gigantes en la roca',[4,6],{carga:4,extra:2,seg:82},'Prueba un minero con motor industrial, ruedas de cantera y marchas de fuerza.'),
  ruta('Relevo de la costa',[1,2,3],{kmh:170,litros:.65},'Cambia una pieza en cada tramo. Ahorrar peso ayuda con el consumo.',true),
  ruta('Radio de montaña',[2,4,6],{seg:25,kg:1650},'Combina chasis deportivo, V6 y ruedas todoterreno. Mira el peso en el elevador.'),
  ruta('Seis amigos',[1,2,3,5],{plazas:6,kmh:175,seg:39},'Busca tres plazas delante y tres detrás. Prueba chasis familiar, alerón y V6.'),
  ruta('Cuadrilla de reparto',[2,4,5,1],[
   {carga:1,plazas:5,seg:26},{carga:2,extra:3,seg:30},{carga:3,seg:44},{carga:5,seg:47}
  ],'Empieza con equipaje. Guarda el camión en Mis autos antes de cambiar de carga.',true),
  ruta('Una llave para todo',[1,2,4,6,5,3],{plazas:5,kmh:140,seg:40},'Prueba un familiar con ruedas mixtas y marchas equilibradas. Conserva cada pieza.'),
  ruta('La gran caravana',[1,2,3,4,5,6],[
   {kmh:240,seg:21},{plazas:6,seg:24},{carga:5,plazas:3,seg:88},{carga:2,extra:3,seg:30},{carga:3,kmh:130,seg:43},{carga:4,extra:2,litros:21}
  ],'Empieza con un deportivo veloz. Luego prepara un familiar, tres camiones y al final un minero.',true)
 ];
 const codigo=i=>'ruta-'+String(i+1).padStart(2,'0');
 function condiciones(t){
  const c=[];
  if(t.carga!=null)c.push(catalogo.carga[t.carga][0]);
  if(t.extra!=null)c.push(catalogo.extra[t.extra][0]);
  if(t.plazas)c.push(t.plazas+' plazas o más');
  if(t.kmh)c.push('alcanzar '+t.kmh+' km/h');
  if(t.seg)c.push('hasta '+t.seg+' s');
  if(t.litros)c.push('gastar hasta '+t.litros.toFixed(2).replace('.',',')+' L');
  if(t.kg)c.push('hasta '+num(t.kg)+' kg');
  return c.join(' · ');
 }
 function restaurar(raw){
  const completadas=[],registros=[];
  for(const [i,r] of rutas.entries()){
   if(Array.isArray(raw?.completadas)&&raw.completadas.includes(codigo(i)))completadas.push(codigo(i));
   const vistos=raw?.registros?.[i],validos=[];
   if(Array.isArray(vistos)&&vistos.length<r.tramos.length){
    for(const sig of vistos){
     if(typeof sig!=='string'||!/^\d(?:\.\d){8}$/.test(sig)||sig.split('.').some((x,j)=>+x>=catalogo[claves[j]].length))break;
     if(validos.length&&(r.distintos?validos.includes(sig):sig!==validos[0]))break;
     validos.push(sig);
    }
   }
   registros.push(validos);
  }
  return {completadas,registros};
 }
 function revisar(i,vistos,r){
  const ruta=rutas[i],t=ruta.tramos[vistos.length],sig=firma(r.a);
  if(!r.fin||r.fallo||r.x<r.meta||r.v.problema)return r.fallo||'Falta llegar a la meta.';
  if(r.n!==t.zona)return 'Corre en la zona '+t.zona+' · '+listaZonas[t.zona-1].nombre+'.';
  if(vistos.length&&ruta.distintos&&vistos.includes(sig))return 'Usa un diseño nuevo. Cambia una pieza, además de la pintura.';
  if(vistos.length&&!ruta.distintos&&sig!==vistos[0])return 'Recupera el diseño del primer tramo o reinicia esta ruta.';
  if(t.carga!=null&&r.a.carga!==t.carga)return 'Elige '+catalogo.carga[t.carga][0]+' en Carga.';
  if(t.extra!=null&&r.a.extra!==t.extra)return 'Añade '+catalogo.extra[t.extra][0]+' en Accesorios.';
  if(t.plazas&&r.v.plazas<t.plazas)return 'Necesitas '+t.plazas+' plazas. Revisa la cabina y la carga.';
  if(t.kg&&r.v.kg>t.kg)return 'Aligera el auto hasta '+num(t.kg)+' kg o menos.';
  if(t.kmh&&r.pico<t.kmh-.0001)return 'Busca una velocidad máxima de al menos '+t.kmh+' km/h.';
  if(t.seg&&r.t>t.seg)return 'El tiempo máximo es de '+t.seg+' segundos.';
  if(t.litros&&r.v.litros-r.litros>t.litros+1e-9)return 'Gastaste demasiado. Prueba un auto más ligero o un motor menor.';
  return '';
 }
 function registrar(p,i,r){
  const pasos=p.registros[i],error=revisar(i,pasos,r);
  if(error)return {error};
  pasos.push(firma(r.a));
  if(pasos.length<rutas[i].tramos.length)return {siguiente:pasos.length+1};
  p.registros[i]=[];
  const premio=codigo(i),nuevo=!p.completadas.includes(premio);
  if(nuevo)p.completadas.push(premio);
  return {completa:true,premio:nuevo?premio:null};
 }
 return {rutas,codigo,condiciones,restaurar,revisar,registrar};
}

if(typeof document!=='undefined'&&!globalThis.parent?.misionesExtra?.activa?.())(()=>{
 const {rutas,codigo,condiciones,restaurar,registrar,revisar}=expedicionGaraje();
 const llaveRuta='expedicion.v1';
 const datos=restaurar(parent.readSession?.(llaveRuta,{}));
 const boton=document.createElement('button');
 boton.id='expedicion';boton.textContent='Expedición';boton.style.background='#116e60';
 document.querySelector('#bay .tools').append(boton);
 let elegida=-1;
 const vigente=()=>rutas[elegida];
 const vistos=()=>datos.registros[elegida];
 const tramo=()=>vigente().tramos[vistos().length];
 const zona=t=>'Zona '+t.zona+' · '+listaZonas[t.zona-1].nombre;
 function indicar(clave,destino){
  const texto=parent.pistaHoward?.(clave);
  if(texto)txt(destino,texto);
 }
 function meta(){
  const r=vigente(),t=tramo();
  const modo=r.tramos.length===1?'':r.distintos?' Usa un diseño distinto en cada tramo.':' Usa el mismo auto en todos los tramos.';
  return zona(t)+' · '+condiciones(t)+'.'+modo;
 }
 function guardarRuta(){
  if(parent.saveSession?.(llaveRuta,datos)===false)mensaje('El avance solo durará en esta sesión.');
 }
 function entrar(i){
  elegida=i;cerrar();vista();
 }
 function salir(){
  elegida=-1;cerrar();vista();boton.focus();
 }
 function abrir(){
  if(!$('race').hidden)volver();
  const instrucciones='Santiago, elige una ruta. Ajusta el auto y pulsa Elegir zona. Busca la bandera. En las rutas de varios tramos puedes volver otro día. La pintura no cambia el diseño.';
  const mapa=rutas.map((r,i)=>{
   const hecha=datos.completadas.includes(codigo(i));
   const camino=r.tramos.map((t,j)=>j<datos.registros[i].length?'✓':t.zona).join(' → ');
   return '<button class="mline '+(elegida===i?'on':'')+'" style="min-height:65px;padding:8px 12px;gap:10px" data-sonido="enlace" data-ruta="'+(i+1)+'">'+
    (parent.selloEntrega?.(false,i)||'')+
    '<b style="color:#fff;background:'+(hecha?'#16776b':'#185364')+';padding:8px;min-width:39px;border-radius:10px;text-align:center">'+(hecha?'✓':i+1)+'</b>'+
    '<div><b>'+r.nombre+'</b><p>'+(r.tramos.length===1?zona(r.tramos[0]):'Zonas '+camino)+'</p></div></button>';
  }).join('');
  cuadro('Expedición · '+datos.completadas.length+' de 18 rutas',instrucciones,
   '<div class="mlist" style="grid-template-columns:repeat(3,1fr);gap:9px">'+mapa+'</div>',
   '<span id="ecoMapa" role="status" style="margin-right:auto"></span><button id="narrarMapa" class="secondary">Oír a Howard</button>'+(vigente()?'<button id="dejarMapa" class="minor">Salir de Expedición</button>':''),1180);
  $('narrarMapa').onclick=()=>indicar('ap-ruta','ecoMapa');
  if(vigente())$('dejarMapa').onclick=salir;
  $('panel').querySelectorAll('[data-ruta]').forEach(b=>b.onclick=()=>entrar(Number(b.dataset.ruta)-1));
 }
 window.abrirExpedicion=boton.onclick=abrir;
 let sugerida;
 function planRuta(restaurar,duplicado){
  const r=vigente(),t=tramo(),key=elegida+'|'+vistos().join(',')+'|'+firma(auto);
  if(restaurar){
   return {meta:t,restaurar:()=>actualizar(Object.fromEntries(claves.map((k,j)=>[k,Number(vistos()[0].split('.')[j])])))};
  }
  if(sugerida?.key===key)return sugerida;
  // Si debe conservarse el diseño, verifica también las metas de los tramos restantes.
  const valida=a=>{
   const pasos=vistos().slice();
   for(const etapa of r.distintos?[t]:r.tramos.slice(pasos.length)){
    if(revisar(elegida,pasos,simular(a,etapa.zona)))return false;
    pasos.push(firma(a));
   }
   return true;
  };
  const ajustar=!valida(auto),modelo=propuesta({...t,nieve:t.zona===4||(!r.distintos&&r.tramos.some(e=>e.zona===4))});
  const opciones=[modelo];
  if(r.distintos){
   for(const k of ['tanque','cabina','extra','cambio']){
    for(let i=0;i<catalogo[k].length;i++)opciones.push({...modelo,[k]:i});
   }
  }
  sugerida={key,meta:t,ajustar,duplicado,modelo:ajustar?opciones.find(valida)||modelo:auto};
  return sugerida;
 }
 const anterior={vista,cambiarMision,zonas,salida,resultados,boton:$('switch').onclick};
 $('switch').onclick=()=>vigente()?abrir():anterior.boton();
 cambiarMision=i=>{elegida=-1;anterior.cambiarMision(i);};
 vista=(montaje=false)=>{
  anterior.vista(montaje);
  const r=vigente();if(!r)return;
  $('free').classList.remove('active');$('missions').classList.remove('active');
  $('info').classList.toggle('viaje',true);$('info').classList.remove('libre');
  txt('mode','Ruta '+(elegida+1)+' · Tramo '+(vistos().length+1)+'/'+r.tramos.length);
  txt('switch','Ver rutas');txt('title',r.nombre);txt('mission',meta());
  const recobrar=!r.distintos&&vistos().length&&firma(auto)!==vistos()[0];
  const duplicado=r.distintos&&vistos().includes(firma(auto));
  let pista=recobrar?'ap-mismo':duplicado?'ap-distinto':comprobar(auto).problema?'ap-ajuste':'ap-zona';
  let consejo=recobrar?'Pulsa aquí para recuperar el diseño del primer tramo. Puedes usar Deshacer.':duplicado?'Ya usaste ese auto. Cambia alguna pieza. La pintura no cuenta.':r.pista;
  if(recobrar||!comprobar(auto).problema){
   txt('tip','Howard · '+consejo);
   $('tip').onclick=()=>recobrar?actualizar(Object.fromEntries(claves.map((k,j)=>[k,Number(vistos()[0].split('.')[j])]))):indicar(pista,'ecoRuta');
  }
  $('requirements').innerHTML='<div class="row" style="gap:6px"><button id="oirRuta" class="minor">Oír a Howard</button>'+
   (vistos().length?'<button id="reiniciarRuta" class="minor">Reiniciar</button>':'')+
   '<button id="dejarExpedicion" class="minor">Volver al garaje</button></div><span id="ecoRuta" role="status" style="font-size:16px"></span>';
  if(typeof orientarGaraje==='function'){
   pista=orientarGaraje(planRuta(recobrar,duplicado));
   if(!comprobar(auto).problema)txt('observacion',r.pista);
   $('tip').title=r.pista;
  }
  $('oirRuta').onclick=()=>indicar(pista,'ecoRuta');
  $('dejarExpedicion').onclick=salir;
  if(vistos().length)$('reiniciarRuta').onclick=()=>{
   cuadro('Volver al primer tramo','Se borrarán solo las marcas parciales de esta ruta. Conservas tus victorias y tus diseños.','',
    btn('Conservar','close')+'<button id="confirmarRuta" class="primary">Reiniciar ruta</button>',600);
   $('confirmarRuta').onclick=()=>{datos.registros[elegida]=[];guardarRuta();cerrar();vista();};
  };
  if(!comprobar(auto).problema)txt('test','Elegir zona '+tramo().zona);
 };
 zonas=()=>{
  anterior.zonas();if(!vigente())return;
  txt('dt',vigente().nombre);$('panel').querySelector('p').textContent=meta();
  $('panel').querySelectorAll('.zone').forEach((b,j)=>{
   const destino=j+1===tramo().zona;
   b.classList.toggle('target',destino);b.querySelector('b')?.remove();
   if(destino)b.insertAdjacentHTML('beforeend','<b>⚑ Objetivo</b>');
  });
 };
 salida=n=>{
  anterior.salida(n);
  if(vigente()){txt('ztop',vigente().nombre);txt('metaPista',meta())}
 };
 resultados=r=>{
  if(!vigente())return anterior.resultados(r);
  // Conserva el comparador y las notas sin acreditar una misión clásica durante la expedición.
  const previa=id;
  try{id=0;anterior.resultados(r);}finally{id=previa;grabar();}
  const resultado=registrar(datos,elegida,r);
  if(!resultado.error){
   guardarRuta();
   parent.saveSession?.('invento.garaje.v1',{...r.a});
   parent.efecto?.('logro');
  }
  if(resultado.premio)parent.avanceExtra?.('garaje',resultado.premio);
  const final=resultado.completa;
  txt('dt',resultado.error?'Revisa tu expedición':final?'¡Ruta completada!':'¡Tramo superado!');
  const detalle=resultado.error|| (final?vigente().nombre+' · '+datos.completadas.length+' de 18 rutas.':'Siguiente tramo. '+meta());
  $('panel').querySelector('p').textContent=detalle;
  const pie=$('panel').querySelector('.ft');
  pie.innerHTML=btn('Volver al garaje','volver','secondary')+'<button class="minor" id="oirResultado">Oír a Howard</button>'+
   (resultado.error?btn('Repetir','repeat'):'')+'<button class="primary" id="continuarRuta">'+(final?'Ver rutas':'Preparar auto')+'</button>';
  $('oirResultado').onclick=()=>{
   const texto=parent.pistaHoward?.(resultado.error?'ap-ajuste':final?'ap-bien':'ap-zona');
   if(texto)$('panel').querySelector('p').textContent=detalle+' '+texto;
  };
  $('continuarRuta').onclick=()=>{volver();if(final)abrir();};
 };
})();

