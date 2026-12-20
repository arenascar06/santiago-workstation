function zonaRecomendada(){
 const objetivo=objetivoGaraje(id);
 const posibles=objetivo.zonas.length?objetivo.zonas:[1,2,3,4,5,6];
 const marcasAuto=(id===2?huellas:marcas)[firma(auto)]||0;
 return posibles.find(n=>!(marcasAuto&(1<<(n-1))))||posibles[0];
}
// Una sugerencia de montaje. La prueba real admite cualquier combinación que cumpla la misión.
function propuesta(t){
 if(t.ejemplo)return t.ejemplo;
 const carga=t.carga??(t.plazas>=4?1:0);
 const cabina=t.rescate?3:Math.max(0,(t.plazas||1)-(carga===1?3:0)-1);
 const chasis=carga===4?3:carga>=2?2:carga===1?1:0;
 const ruedas=chasis>=1?chasis:t.nieve?2:t.extra===3?1:0;
 const motor=chasis>=2?chasis:t.litros<.3?0:1;
 const cambio=chasis===3?0:t.kmh>=240?2:1;
 return {...baseAuto,chasis,cabina,motor,ruedas,traseras:ruedas,carga,cambio,tanque:chasis===3?2:t.litros<.3?0:1,extra:t.extra??(motor===1?1:0)};
}
const metasGaraje=[{},{carga:1,plazas:5,kmh:165},{rescate:true,carga:2,extra:3},{carga:3},{carga:4,extra:2},{carga:5,plazas:3},...misiones.slice(6)];
function propuestaLibre(){
 const p=propuesta({carga:Math.max(0,auto.carga)});
 if(auto.carga<=1&&auto.chasis>=2){
  p.chasis=auto.chasis;p.motor=p.ruedas=p.traseras=p.chasis;
 }
 return p;
}
function sugerencia(s,checks,ruta){
 const encargo=ruta?.meta||(id?.adicional?id:metasGaraje[id]);
 if(ruta?.restaurar)return {recuperar:true,razon:'Este tramo se corre con las mismas piezas. Toca aquí para recuperarlas.'};
 let falta=checks.find(c=>!c[0])?.[2];
 const p=ruta?.modelo||(id?.adicional&&!encargo.ejemplo?
  {...baseAuto,...encargo.condiciones,traseras:encargo.condiciones.ruedas}:id?propuesta(encargo):propuestaLibre());
 const orden=['chasis','cabina','carga','ruedas','traseras','motor','extra','cambio','tanque'];
 const revisar=()=>orden.find(k=>auto[k]!==p[k]);
 if(s.problema&&(!falta||p[s.foco]!==auto[s.foco]))falta=s.foco;
 if(!falta){
  if(ruta){if(!ruta.ajustar)return {}}
  else if(!id)return {};
  else{
   const zonas=id===2?misiones[2].zonas:[zonaRecomendada()];
   if(zonas.every(n=>{
    const v=evaluar(simular(auto,n),id,{...huellas});
    return v.ok||v.parte==='zona';
   }))return {};
   // Si basta un cambio, evita rehacer piezas que ya funcionan.
   if(encargo.meta)falta=orden.find(k=>{
    if(p[k]===auto[k])return false;
    const cambio=k==='ruedas'||k==='traseras'?{ruedas:p.ruedas,traseras:p.traseras}:{[k]:p[k]};
    return evaluar(simular({...auto,...cambio},zonas[0]),id,{}).ok;
   });
  }
 }
 if(!falta||p[falta]===auto[falta])falta=revisar();
 if(!falta)return {};
 const k=falta==='traseras'?'ruedas':falta,i=p[falta];
 const razon={
  chasis:['Menos peso permite ganar velocidad.','Da una base estable para viajar en familia.','Soporta hasta 38.000 kg de peso total.','Soporta el peso del volquete y sus rocas.'][p.chasis],
  cabina:['Viaja un solo conductor.','Suma dos plazas en la cabina.','Suma tres plazas en la cabina.','Su puerta permite salir por la derecha.'][p.cabina],
  ruedas:['Son ligeras y se agarran bien al asfalto.','Se adaptan al asfalto y a la tierra.','Se agarran bien incluso en la nieve.','Pueden rodar con hasta 400.000 kg.'][p.ruedas],
  carga:['Sin carga, el auto pesa menos.','Añade tres plazas y espacio para maletas.','Su gancho permite remolcar otro auto.','Mantiene fríos los 4.000 L de jugo.','Lleva las rocas sin que se caigan.','Transporta los 20.000 kg de caramelos.'][p.carga],
  extra:['Al quitar el accesorio ahorras peso.','Reduce la resistencia del aire.','Protege el frente de los golpes.','Da una señal visible de emergencia.'][p.extra],
  motor:['Es ligero y consume poco combustible.','Aporta 195 kW para ganar velocidad.','Su fuerza ayuda a mover la carga.','Sus 3.400 kW mueven cargas enormes.'][p.motor],
  tanque:['Ahorra peso en rutas cortas.','Tiene 60 L y pesa menos que el grande.','Lleva 230 L para que no falte combustible.'][p.tanque],
  cambio:['Da más empuje para subir pendientes.','Equilibra la fuerza y la velocidad.','Permite alcanzar más velocidad en rectas.'][p.cambio]
 }[k];
 return {k,i,razon:ruta?.duplicado?'Esta ruta pide un diseño distinto. Cambiar el color no cuenta.':razon};
}
function orientarGaraje(ruta){
 const s=comprobar(auto),zona=ruta?.meta.zona||zonaRecomendada(),objetivo=listaZonas[zona-1].nombre;
 const paso=sugerencia(s,ruta?[]:requisitos(auto,id),ruta);
 const {k,i,razon,recuperar}=paso;
 const abrir=k&&(sel!==k||k==='ruedas'&&ejes!=='ambos');
 const tip=$('tip'),tocar=k&&(abrir?'Abre '+nombres[k]:'Elige '+catalogo[k][i][0]);
 const libre=!ruta&&!id;
 const texto=recuperar?'Recupera tu auto':k?tocar:'Pulsa Elegir zona';
 const motivo=razon||((libre?'Compara tu tiempo en ':'Busca la bandera en ')+objetivo+' (zona '+zona+'). '+(manual?'Mantén ↑ para salir.':'El auto acelera solo.'));
 tip.removeAttribute('title');tip.className=(s.problema?'warn':k||recuperar?'paso':'listo');
 tip.innerHTML='<small>'+(recuperar?'Pista de Howard':k?'Prueba este cambio':libre?'Prueba con reloj':'Listo para salir')+'</small><strong>'+texto+'</strong><span>'+motivo+'</span>';
 const clave=recuperar?'ap-mismo':ruta?.duplicado?'ap-distinto':s.problema?'ap-ajuste':k?'ap-elegir':'ap-zona';
 $('howard').onclick=()=>{
  const frase=parent.pistaHoward?.(clave);
  if(frase)txt('observacion',frase);
 };
 tip.onclick=()=>recuperar?ruta.restaurar():k?abrir?select(k):elegir(i):$('test').click();
 document.querySelectorAll('[data-paso]').forEach(b=>b.removeAttribute('data-paso'));
 const blanco=recuperar?tip:k?document.querySelector(abrir?'.tab[data-familia="'+k+'"]':'.item[data-indice="'+i+'"]'):$('test');
 if(blanco)blanco.dataset.paso='1';
 txt('test',s.problema?'Revisar auto':ruta?'Elegir zona '+zona:'Elegir zona');
 if(s.problema&&!recuperar)txt('observacion',s.foco===k||k==='ruedas'&&s.foco==='traseras'?s.problema:'Antes de salir, hay que ajustar el peso del auto. Sigue el paso amarillo.');
 return clave;
}
function vista(montaje=false){
 const s=comprobar(auto),m=objetivoGaraje(id),checks=requisitos(auto,id);
 dibujar(montaje);ponerLista();
 $('stats').innerHTML=[['Peso actual',num(s.kg)+' kg'],['Potencia',num(s.kw)+' kW'],['Límite',s.tope?num(s.tope)+' km/h':'—'],['Plazas',s.plazas],['Depósito',s.litros+' L']].map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('');
 $('undo').disabled=!historial.length;
 $('free').classList.toggle('active',id===0);$('missions').classList.toggle('active',id!==0);
 txt('count',totalMisiones()+' / '+(misiones.length-1));txt('angle',apart?'Juntar piezas':'Separar piezas');
 txt('mode',id?.adicional?'Misión adicional':id?'Misión '+id+' de '+(misiones.length-1)+(superada(id)?'  ✓':''):'Taller libre');
 txt('switch',id?'Cambiar misión':'Ver misiones');
 txt('title',id?m.titulo:marcas[firma(auto)]?'Tu propio diseño':'Tu primer viaje');txt('mission',id?(m.meta?listaZonas[m.zonas[0]-1].nombre+' · ':'')+m.texto:'Toca una pieza para cambiarla. Pulsa Conducir libre para manejar sin misión.');
 $('info').classList.toggle('libre',!id);
 $('info').classList.remove('viaje');
 let parte=$('requirements');parte.innerHTML='';
 for(let [ok,k,foco] of checks){
  const b=document.createElement('button');b.className='require'+(ok?' yes':'');b.innerHTML='<i>'+(ok?'✓':'›')+'</i>'+k;
  b.onclick=()=>select(foco);b.title='Ver '+nombres[foco].toLowerCase();parte.append(b)
 }
 if(id===2||!id){
  const q=id?huellas[firma(auto)]:marcas[firma(auto)];
  parte.insertAdjacentHTML('beforeend','<div class="stamp">'+(id?'Grúa':'Tus zonas')+' '+listaZonas.map((z,j)=>'<i class="'+((q>>j)&1?'yes':'')+'">'+z.n+'</i>').join('')+'</div>');
 }
 txt('observacion',guia[sel]);
 orientarGaraje();
}
$('test').onclick=()=>{
 if(!comprobar(auto).problema)return zonas();
 const b=document.querySelector('[data-paso]');
 if(b?.classList.contains('tab'))b.click();
 document.querySelector('[data-paso]')?.focus();
};
let focoPrevio=null;
function cerrar(){
 parent.callar?.();
 shown('shade',false);$('panel').innerHTML='';
 const enPista=!$('race').hidden;
 document.querySelector('#app>header').inert=enPista;$('work').inert=enPista;$('race').inert=false;
 if(focoPrevio?.isConnected&&!focoPrevio.closest('[inert]'))focoPrevio.focus({preventScroll:true});focoPrevio=null
}
function cuadro(tit,p,body,botones='',width=1050){
 parent.callar?.();cancelarArrastre();if($('shade').hidden)focoPrevio=document.activeElement;
 document.querySelector('#app>header').inert=true;$('work').inert=true;$('race').inert=true;
 const panel=$('panel');panel.style.width=width+'px';
 panel.innerHTML='<div class="mhead" style="color:var(--ink)"><h2 id="dt">'+tit+'</h2><button class="minor close" data-act="close">Cerrar</button></div>'+(p?'<p>'+p+'</p>':'')+body+(botones?'<div class="ft">'+botones+'</div>':'');
 shown('shade',true);panel.scrollTop=0;panel.querySelector('.close').focus({preventScroll:true})
}
const btn=(t,a,cl='minor')=>'<button class="'+cl+'" data-act="'+a+'">'+t+'</button>';
const presets=metasGaraje.map(propuesta);
const seriesGaraje=['Clásicas','Pasajeros','Auxilio','Récords','Equipos','Cargas','Retos finos','Ahorro','Doble meta','Maestros'];
const claveMisionesGaraje='misiones-garaje.v1';
const registroGaraje=id?.adicional?[]:parent.readSession?.(claveMisionesGaraje,[]);
const misionesNuevas=new Set(Array.isArray(registroGaraje)?registroGaraje.filter(i=>Number.isInteger(i)&&i>=6&&i<misiones.length):[]);
const superada=i=>i<=5?!!victorias[i-1]:misionesNuevas.has(i);
const totalMisiones=()=>victorias.filter(Boolean).length+misionesNuevas.size;
function ganarMision(i){
 if(id?.adicional||i?.adicional)return;
 if(i<=5){
  victorias[i-1]=true;
  if(activo())parent.award(0,i-1);
 }else{
  misionesNuevas.add(i);
  parent.anotarActividad?.('Garaje','misión',i,'Completaste la misión '+i+'.');
  if(parent.saveSession?.(claveMisionesGaraje,[...misionesNuevas])===false)mensaje('El avance solo durará en esta sesión.');
 }
}
function mostrarMisiones(grupo=Math.max(0,Math.floor((id-1)/5))){
 const menu=seriesGaraje.map((serie,i)=>{
  const inicio=i*5+1,hechas=misiones.slice(inicio,inicio+5).filter((_,j)=>superada(inicio+j)).length;
  return '<button class="serie" aria-pressed="'+(grupo===i)+'" data-act="grupo'+i+'"><small>'+inicio+' – '+(inicio+4)+'</small>'+serie+'<span>'+hechas+'/5</span></button>';
 }).join('');
 const indices=[1,2,3,4,5].map(j=>j+grupo*5).concat(0);
 const cards=indices.map(j=>{
  const m=misiones[j],hecha=superada(j),zona=m.zonas.length===1?listaZonas[m.zonas[0]-1].nombre:j===2?'Seis zonas':'Zona a elección';
  return '<button data-act="reto'+j+'" data-sonido="pieza" class="mline '+(id===j?'on ':'')+(hecha?'hecha':'')+'"'+(id===j?' aria-current="true"':'')+'>'+
   '<canvas width="310" height="125" class="thumb" aria-hidden="true"></canvas><div>'+
   '<small>'+zona+(hecha?' · ✓ Cumplida':'')+(id===j?' · En uso':'')+'</small>'+
   '<h3>'+(j?j+'. ':'')+m.titulo+'</h3><p>'+m.texto+'</p></div></button>';
 }).join('');
 cuadro('Elige tu misión <span class="totalGaraje">'+totalMisiones()+' / '+(misiones.length-1)+'</span>','Puedes empezar por cualquiera. Conservas tu auto y puedes cambiar las piezas en el taller.',
  '<div class="seriesGaraje" role="group" aria-label="Grupos de misiones">'+menu+'</div><div class="mlist misionesGaraje">'+cards+'</div>','',1170);
 $('panel').querySelectorAll('.thumb').forEach((c,i)=>{
  const j=indices[i];
  mini(c,j?{...presets[j],color:pinturas[[2,1,4,1,5,3,2,1,0,4,3,2,0,5,1,0,4,1,2,3][j-1]??j%pinturas.length]}:auto);
 });
}
function cambiarMision(i){if(id?.adicional)return;id=i;cerrar();grabar();vista();bip(820)}
$('switch').onclick=$('missions').onclick=()=>mostrarMisiones();
$('free').onclick=()=>cambiarMision(0);
$('inicio').onclick=alInicio;
$('sprint').onclick=()=>{grabar();if(activo())parent.openGame(4)};
function ayuda(){
 if(id?.adicional){
  cuadro('Cómo superar la misión adicional',esc(id.titulo)+' · '+id.texto,
   '<ol class="tutorial"><li>En la lista de piezas pulsa una condición para abrir su bandeja. Elige el modelo marcado. Las ruedas deben coincidir en los dos ejes.</li>'+
   '<li>Usa «Conducir libre» para practicar sin límite. Para completar la misión pulsa «Elegir zona» y busca la bandera. Compara el tiempo y el consumo de tus intentos.</li>'+
   '<li>El auto de este reto solo se usa aquí. Tus diseños del garaje y las 400 misiones se conservan por separado.</li></ol>',
   btn('Volver al garaje','close','primary'),790);
  return;
 }
 cuadro('Cómo armar tu auto','Prueba el primer viaje en tres pasos. Puedes cambiar cualquier pieza antes de salir.',
 '<div class="escuela">'+
 ['Escoge tu reto','Cambia una pieza','Sal a la pista'].map((nombre,j)=>'<button class="leccion" data-act="leccion'+j+'"><small>Paso '+(j+1)+'</small><canvas width="480" height="161"></canvas><strong>'+nombre+'</strong><span>'+['Prueba las 50 misiones o sigue tu propio plan en el taller libre.','Pulsa una pieza o arrástrala al elevador. El borde amarillo marca una sugerencia.','Elige la zona de la bandera. En automático no tienes que acelerar.'][j]+'</span><b>'+['Ver misiones','Ir a la bandeja','Probar mi auto'][j]+'</b></button>').join('')+
 '</div>',btn('Más consejos','consejos')+btn('Volver al garaje','close','secondary'),1010);
 const [m,p,z]=$('panel').querySelectorAll('canvas');
 mini(m,{...presets[3],color:pinturas[1]});
 vistaPieza('motor',1,p);
 const c=z.getContext('2d');c.scale(480/1280,161/430);pintarZona(c,1,160,4,null);c.translate(220,191);c.scale(.61,.61);pintarAuto(c,baseAuto);
}
function consejos(){
 cuadro('Cómo inventar tu auto','',`<ol class="tutorial"><li><b>Elige una misión o arma libremente.</b> Prueba con el auto inicial o pulsa Desmontar. Toca la pieza que quieras cambiar o arrástrala desde la bandeja. Usa Deshacer para volver atrás.</li>
 <li><b>Ajusta el diseño.</b> Las ruedas se montan por pares. Cada eje puede tener un modelo distinto. Prueba qué pasa al añadir carga y cambiar el motor.</li>
 <li><b>Guarda un modelo.</b> Hay seis plazas en Mis autos. Recupera un diseño y cambia una sola pieza para comparar su tiempo con el anterior.</li>
 <li><b>Conducir libre.</b> Mantén ↑ para acelerar o ↓ para frenar. Puedes cambiar de pista sin perder tu diseño ni la misión que elegiste.</li>
 <li><b>Elige zona.</b> En automático el auto acelera solo. En manual mantén pulsada la flecha ↑ o el botón Acelerar. Frena con ↓. Usa P para pausar.</li>
 <li><b>Rescate.</b> Completa las seis zonas con las mismas piezas. Si cambias una, cada diseño conserva sus propias marcas. La pintura no altera la prueba.</li></ol>`+(!local?'<b>El navegador no permite guardar. Tus diseños se conservarán mientras estés en el garaje.</b>':''),btn('¡A construir!','close','primary'),840)
}
$('help').onclick=ayuda;
function libreta(){
 let tarjetas=fotos.map((foto,j)=>'<div class="slot"><strong>'+(j+1)+' · '+(foto?esc(foto.nombre):'Plaza libre')+'</strong><canvas width="330" height="132"></canvas><div class="actions">'+(foto?btn('Abrir','leer'+j,'secondary')+btn('Reemplazar','escribir'+j):btn('Guardar aquí','escribir'+j,'secondary'))+'</div></div>').join('');
 cuadro('Mis autos',local?'Guarda hasta seis diseños. Si abres uno por error, Deshacer recupera el anterior.':'Solo se conservarán los diseños de esta sesión.','<div class="slots">'+tarjetas+'</div>',btn('Volver al garaje','close','secondary'));
 $('panel').querySelectorAll('canvas').forEach((c,j)=>{if(fotos[j])mini(c,fotos[j].auto);else{let ct=c.getContext('2d');ct.fillStyle='#97713c';ct.textAlign='center';ct.font='bold 66px sans-serif';ct.fillText('+',165,87)}})
}
$('book').onclick=$('save').onclick=libreta;
function guardar(i){
 const old=fotos[i];cuadro(old?'Reemplazar diseño':'Guardar diseño',old?'Al guardar, el nuevo auto ocupará el lugar de «'+esc(old.nombre)+'».':'Dale un nombre a tu invento.',
 '<label for="design">Nombre del auto</label><input id="design" maxlength="25" autocomplete="off" value="'+esc(old?.nombre||'Invento '+(i+1))+'">',
 btn('Cancelar','book')+btn(old?'Reemplazar':'Guardar','commit'+i,'primary'),530);
 $('design').focus();$('design').select();
 $('design').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)confirmar(i)}
}
function confirmar(i){let name=$('design').value.trim()||'Invento '+(i+1);fotos[i]={nombre:name,auto:{...auto}};grabar();cerrar();mensaje(local?'Guardado en Mis autos · '+name:'Guardado solo para esta sesión.')}
const capturas={};
function zonas(){
 const destino=zonaRecomendada();
 const z=listaZonas.map((a,j)=>{
  let saved=(id===2?huellas:marcas)[firma(auto)]||0,ya=(saved>>j)&1;
  let rec=destino===a.n;
  return '<button class="zone '+(rec?'target':'')+'" data-act="ir'+a.n+'"><canvas width="480" height="161"></canvas>'+
   (ya||rec?'<b>'+(rec?'⚑ '+(id?'Objetivo':'Prueba aquí'):'✓ Superada')+'</b>':'')+'<strong>'+a.n+' · '+a.nombre+'</strong><p>'+a.suelo+' · '+num(a.m)+' m</p></button>'
 }).join('');
 cuadro('Seis zonas de prueba',id?.adicional?esc(id.titulo)+' · '+id.texto:id?'Misión '+id+' · '+misiones[id].texto:'Elige un paisaje. Compara qué le cuesta más a tu auto, subir pendientes o alcanzar velocidad.','<div class="zlist">'+z+'</div>',
 '<span style="margin-right:auto">'+(manual?'Mantén ↑ para acelerar y ↓ para frenar.':'El auto acelera solo. Puedes frenar o cambiar el ritmo.')+'</span>'+btn('Automático','auto',manual?'minor':'secondary')+btn('Manual','manual',manual?'secondary':'minor'));
 $('panel').querySelectorAll('canvas').forEach((c,i)=>{
  let ctx=c.getContext('2d');
  if(capturas[i]){ctx.drawImage(capturas[i],0,0);return}
  ctx.scale(480/1280,161/430);pintarZona(ctx,i+1,[160,100,0,140,150,10][i],4,null);capturas[i]=c
 })
}
function volver(){detener();shown('race',false);cerrar();apart=false;vista();$(run?.libre?'probarLibre':'test').focus({preventScroll:true})}
const acciones={leccion0:mostrarMisiones,leccion1:()=>{cerrar();(document.querySelector('.tab[data-paso],.item[data-paso]')||document.querySelector('.tab.active')).focus()},leccion2:()=>{cerrar();$('test').click()},consejos,book:libreta,close:cerrar,auto:()=>{manual=false;grabar();zonas()},manual:()=>{manual=true;grabar();zonas()},volver,zonas:()=>{volver();zonas()},otra:()=>{volver();mostrarMisiones()},repeat:()=>salida(run.n),pista:()=>{const k=partePendiente;volver();select(k)}};
$('panel').onclick=e=>{
 let b=e.target.closest('[data-act]');if(!b)return;
 if(b.dataset.act==='inicioExtra'&&id?.adicional)return alInicio();
 const a=b.dataset.act;if(acciones[a])return acciones[a]();
 const j=+a.match(/\d+$/)?.[0];
 if(a.startsWith('reto'))cambiarMision(j);
 else if(a.startsWith('grupo')){mostrarMisiones(j);$('panel').querySelector('.serie[aria-pressed="true"]').focus({preventScroll:true})}
 else if(a.startsWith('escribir'))guardar(j);
 else if(a.startsWith('leer')){actualizar(fotos[j].auto);cerrar();vista()}
 else if(a.startsWith('commit'))confirmar(j);
 else if(a.startsWith('ir'))salida(j)
};
$('shade').onclick=e=>{if(e.target===$('shade'))cerrar()};
