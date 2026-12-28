function recommendedZone(){
 const targetValue=targetGarage(id);
 const possible=targetValue.zonas.length?targetValue.zonas:[1,2,3,4,5,6];
 const marksCar=(id===2?hashes:marks)[signature(car)]||0;
 return possible.find(n=>!(marksCar&(1<<(n-1))))||possible[0];
}
// Suggested assembly. The actual trial accepts any combination that satisfies the mission.
function proposal(t){
 if(t.ejemplo)return t.ejemplo;
 const cargo=t.carga??(t.plazas>=4?1:0);
 const cab=t.rescate?3:Math.max(0,(t.plazas||1)-(cargo===1?3:0)-1);
 const chassis=cargo===4?3:cargo>=2?2:cargo===1?1:0;
 const wheels=chassis>=1?chassis:t.nieve?2:t.extra===3?1:0;
 const engineModel=chassis>=2?chassis:t.litros<.3?0:1;
 const localChange=chassis===3?0:t.kmh>=240?2:1;
 return {...baseCar,chasis:chassis,cabina:cab,motor:engineModel,ruedas:wheels,traseras:wheels,carga:cargo,cambio:localChange,tanque:chassis===3?2:t.litros<.3?0:1,extra:t.extra??(engineModel===1?1:0)};
}
const goalsGarage=[{},{carga:1,plazas:5,kmh:165},{rescate:true,carga:2,extra:3},{carga:3},{carga:4,extra:2},{carga:5,plazas:3},...missions.slice(6)];
function proposalFree(){
 const p=proposal({carga:Math.max(0,car.carga)});
 if(car.carga<=1&&car.chasis>=2){
  p.chasis=car.chasis;p.motor=p.ruedas=p.traseras=p.chasis;
 }
 return p;
}
function suggestion(s,checks,route){
 const assignment=route?.meta||(id?.adicional?id:goalsGarage[id]);
 if(route?.restaurar)return {recuperar:true,razon:'Este tramo se corre con las mismas piezas. Toca aquí para recuperarlas.'};
 let missing=checks.find(c=>!c[0])?.[2];
 const p=route?.modelo||(id?.adicional&&!assignment.ejemplo?
  {...baseCar,...assignment.condiciones,traseras:assignment.condiciones.ruedas}:id?proposal(assignment):proposalFree());
 const order=['chasis','cabina','carga','ruedas','traseras','motor','extra','cambio','tanque'];
 const review=()=>order.find(k=>car[k]!==p[k]);
 if(s.problema&&(!missing||p[s.foco]!==car[s.foco]))missing=s.foco;
 if(!missing){
  if(route){if(!route.ajustar)return {}}
  else if(!id)return {};
  else{
   const zones=id===2?missions[2].zonas:[recommendedZone()];
   if(zones.every(n=>{
    const v=evaluate(simulate(car,n),id,{...hashes});
    return v.ok||v.parte==='zona';
   }))return {};
   // Prefer a single change when it can preserve the working parts.
   if(assignment.meta)missing=order.find(k=>{
    if(p[k]===car[k])return false;
    const localChange=k==='ruedas'||k==='traseras'?{ruedas:p.ruedas,traseras:p.traseras}:{[k]:p[k]};
    return evaluate(simulate({...car,...localChange},zones[0]),id,{}).ok;
   });
  }
 }
 if(!missing||p[missing]===car[missing])missing=review();
 if(!missing)return {};
 const k=missing==='traseras'?'ruedas':missing,i=p[missing];
 const reason={
  chasis:['Menos peso permite ganar velocidad.','Da una base estable para viajar en familia.','Soporta hasta 38.000 kg de peso total.','Soporta el peso del volquete y sus rocas.'][p.chasis],
  cabina:['Viaja un solo conductor.','Suma dos plazas en la cabina.','Suma tres plazas en la cabina.','Su puerta permite salir por la derecha.'][p.cabina],
  ruedas:['Son ligeras y se agarran bien al asfalto.','Se adaptan al asfalto y a la tierra.','Se agarran bien incluso en la nieve.','Pueden rodar con hasta 400.000 kg.'][p.ruedas],
  carga:['Sin carga, el auto pesa menos.','Añade tres plazas y espacio para maletas.','Su gancho permite remolcar otro auto.','Mantiene fríos los 4.000 L de jugo.','Lleva las rocas sin que se caigan.','Transporta los 20.000 kg de caramelos.'][p.carga],
  extra:['Al quitar el accesorio ahorras peso.','Reduce la resistencia del aire.','Protege el frente de los golpes.','Da una señal visible de emergencia.'][p.extra],
  motor:['Es ligero y consume poco combustible.','Aporta 195 kW para ganar velocidad.','Su fuerza ayuda a mover la carga.','Sus 3.400 kW mueven cargas enormes.'][p.motor],
  tanque:['Ahorra peso en rutas cortas.','Tiene 60 L y pesa menos que el grande.','Lleva 230 L para que no falte combustible.'][p.tanque],
  cambio:['Da más empuje para subir pendientes.','Equilibra la fuerza y la velocidad.','Permite alcanzar más velocidad en rectas.'][p.cambio]
 }[k];
 return {k,i,razon:route?.duplicado?'Esta ruta pide un diseño distinto. Cambiar el color no cuenta.':reason};
}
function orientGarage(route){
 const s=check(car),zone=route?.meta.zona||recommendedZone(),targetValue=listZones[zone-1].nombre;
 const step=suggestion(s,route?[]:requirements(car,id),route);
 const {k,i,razon:reason,recuperar:recover}=step;
 const openPanel=k&&(sel!==k||k==='ruedas'&&localAxes!=='ambos');
 const tip=$('tip'),tap=k&&(openPanel?'Abre '+names[k]:'Elige '+catalog[k][i][0]);
 const free=!route&&!id;
 const launch=$(free?'probarLibre':'test');
 $('probarLibre').className=free?'primary':'secondary';
 $('test').className=free?'secondary objetivo':'primary';
 const text=recover?'Recupera tu auto':k?tap:free?'Probar mi auto':'Pulsa Elegir zona';
 const motif=reason||(free?'Conduce con Santiago sin elegir una misión.':'Busca la bandera en '+targetValue+' (zona '+zone+'). '+(manual?'Mantén ↑ para salir.':'El auto acelera solo.'));
 tip.removeAttribute('title');tip.className=(s.problema?'warn':k||recover?'paso':'listo');
 tip.innerHTML='<small>'+(recover?'Pista de Howard':k?'Prueba este cambio':free?'Conducción libre':'Listo para salir')+'</small><strong>'+text+'</strong><span>'+motif+'</span>';
 const fieldKey=recover?'ap-mismo':route?.duplicado?'ap-distinto':s.problema?'ap-ajuste':k||free?'ap-elegir':'ap-zona';
 $('howard').onclick=()=>{
  const phrase=parent.howardHint?.(fieldKey);
  if(phrase)txt('observacion',phrase);
 };
 tip.onclick=()=>recover?route.restaurar():k?openPanel?select(k):choose(i):launch.click();
 document.querySelectorAll('[data-paso]').forEach(b=>b.removeAttribute('data-paso'));
 const white=recover?tip:k?document.querySelector(openPanel?'.tab[data-familia="'+k+'"]':'.item[data-indice="'+i+'"]'):launch;
 if(white)white.dataset.paso='1';
 txt('test',s.problema?'Revisar auto':route?'Elegir zona '+zone:'Elegir zona');
 if(s.problema&&!recover)txt('observacion',s.foco===k||k==='ruedas'&&s.foco==='traseras'?s.problema:'Antes de salir, hay que ajustar el peso del auto. Sigue el paso amarillo.');
 return fieldKey;
}
function view(assembly=false){
 const s=check(car),m=targetGarage(id),checks=requirements(car,id);
 draw(assembly);placeList();
 $('stats').innerHTML=[['Peso actual',num(s.kg)+' kg'],['Potencia',num(s.kw)+' kW'],['Límite',s.tope?num(s.tope)+' km/h':'—'],['Plazas',s.plazas],['Depósito',s.litros+' L']].map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('');
 $('undo').disabled=!historyLog.length;
 $('free').classList.toggle('active',id===0);$('missions').classList.toggle('active',id!==0);
 txt('count',totalMissions()+' / '+(missions.length-1));txt('angle',subsection?'Juntar piezas':'Separar piezas');
 txt('mode',id?.adicional?'Misión adicional':id?'Misión '+id+' de '+(missions.length-1)+(passed(id)?'  ✓':''):'Taller libre');
 txt('title',id?m.titulo:marks[signature(car)]?'Tu propio diseño':'Tu primer viaje');txt('mission',id?(m.meta?listZones[m.zonas[0]-1].nombre+' · ':'')+m.texto:'Toca una pieza para cambiarla.');
 $('info').classList.toggle('libre',!id);
 $('info').classList.remove('viaje');
 let part=$('requirements');part.innerHTML='';
 for(let [ok,k,focusArea] of checks){
  const b=document.createElement('button');b.className='require'+(ok?' yes':'');b.innerHTML='<i>'+(ok?'✓':'›')+'</i>'+k;
  b.onclick=()=>select(focusArea);b.title='Ver '+names[focusArea].toLowerCase();part.append(b)
 }
 if(id===2||!id){
  const q=id?hashes[signature(car)]:marks[signature(car)];
  part.insertAdjacentHTML('beforeend','<div class="stamp">'+(id?'Grúa':'Tus zonas')+' '+listZones.map((z,j)=>'<i class="'+((q>>j)&1?'yes':'')+'">'+z.n+'</i>').join('')+'</div>');
 }
 txt('observacion',guide[sel]);
 orientGarage();
}
$('test').onclick=()=>{
 if(!check(car).problema)return zones();
 const b=document.querySelector('[data-paso]');
 if(b?.classList.contains('tab'))b.click();
 document.querySelector('[data-paso]')?.focus();
};
let focusPrevious=null;
function dismiss(){
 parent.muteVoice?.();
 shown('shade',false);$('panel').innerHTML='';
 const enHint=!$('race').hidden;
 document.querySelector('#app>header').inert=enHint;$('work').inert=enHint;$('race').inert=false;
 if(focusPrevious?.isConnected&&!focusPrevious.closest('[inert]'))focusPrevious.focus({preventScroll:true});focusPrevious=null
}
function sceneFrame(tit,p,body,buttons='',width=1050){
 parent.muteVoice?.();cancelDrag();if($('shade').hidden)focusPrevious=document.activeElement;
 document.querySelector('#app>header').inert=true;$('work').inert=true;$('race').inert=true;
 const panel=$('panel');panel.style.width=width+'px';
 panel.innerHTML='<div class="mhead" style="color:var(--ink)"><h2 id="dt">'+tit+'</h2><button class="minor close" data-act="close">Cerrar</button></div>'+(p?'<p>'+p+'</p>':'')+body+(buttons?'<div class="ft">'+buttons+'</div>':'');
 shown('shade',true);panel.scrollTop=0;panel.querySelector('.close').focus({preventScroll:true})
}
const btn=(t,a,cl='minor')=>'<button class="'+cl+'" data-act="'+a+'">'+t+'</button>';
const presets=goalsGarage.map(proposal);
const seriesGarage=['Clásicas','Pasajeros','Auxilio','Récords','Equipos','Cargas','Retos finos','Ahorro','Doble meta','Maestros'];
const garageMissionKey='misiones-garaje.v1';
const recordGarage=id?.adicional?[]:parent.readSession?.(garageMissionKey,[]);
const missionsNewItems=new Set(Array.isArray(recordGarage)?recordGarage.filter(i=>Number.isInteger(i)&&i>=6&&i<missions.length):[]);
const passed=i=>i<=5?!!wins[i-1]:missionsNewItems.has(i);
const totalMissions=()=>wins.filter(Boolean).length+missionsNewItems.size;
function winMission(i){
 if(id?.adicional||i?.adicional)return;
 if(i<=5){
  wins[i-1]=true;
  if(localActive())parent.award(0,i-1);
 }else{
  missionsNewItems.add(i);
  parent.logActivity?.('Garaje','misión',i,'Completaste la misión '+i+'.');
  if(parent.saveSession?.(garageMissionKey,[...missionsNewItems])===false)message('El avance solo durará en esta sesión.');
 }
}
function showMissions(group=Math.max(0,Math.floor((id-1)/5))){
 const menu=seriesGarage.map((series,i)=>{
  const startPoint=i*5+1,completedEntries=missions.slice(startPoint,startPoint+5).filter((_,j)=>passed(startPoint+j)).length;
  return '<button class="serie" aria-pressed="'+(group===i)+'" data-act="grupo'+i+'"><small>'+startPoint+' – '+(startPoint+4)+'</small>'+series+'<span>'+completedEntries+'/5</span></button>';
 }).join('');
 const indices=[1,2,3,4,5].map(j=>j+group*5).concat(0);
 const cards=indices.map(j=>{
  const m=missions[j],isDone=passed(j),zone=m.zonas.length===1?listZones[m.zonas[0]-1].nombre:j===2?'Seis zonas':'Zona a elección';
  return '<button data-act="reto'+j+'" data-sonido="pieza" class="mline '+(id===j?'on ':'')+(isDone?'hecha':'')+'"'+(id===j?' aria-current="true"':'')+'>'+
   '<canvas width="310" height="125" class="thumb" aria-hidden="true"></canvas><div>'+
   '<small>'+zone+(isDone?' · ✓ Cumplida':'')+(id===j?' · En uso':'')+'</small>'+
   '<h3>'+(j?j+'. ':'')+m.titulo+'</h3><p>'+m.texto+'</p></div></button>';
 }).join('');
 sceneFrame('Elige tu misión <span class="totalGaraje">'+totalMissions()+' / '+(missions.length-1)+'</span>','Puedes empezar por cualquiera. Conservas tu auto y puedes cambiar las piezas en el taller.',
  '<div class="seriesGaraje" role="group" aria-label="Grupos de misiones">'+menu+'</div><div class="mlist misionesGaraje">'+cards+'</div>','',1170);
 $('panel').querySelectorAll('.thumb').forEach((c,i)=>{
  const j=indices[i];
  mini(c,j?{...presets[j],color:paintings[[2,1,4,1,5,3,2,1,0,4,3,2,0,5,1,0,4,1,2,3][j-1]??j%paintings.length]}:car);
 });
}
function changeMission(i){if(id?.adicional)return;id=i;dismiss();recordAudio();view();beep(820)}
$('missions').onclick=()=>showMissions();
$('free').onclick=()=>changeMission(0);
$('inicio').onclick=alStart;
$('sprint').onclick=()=>{recordAudio();if(localActive())parent.openGame(4)};
function localHelp(){
 if(id?.adicional){
  sceneFrame('Cómo superar la misión adicional',esc(id.titulo)+' · '+id.texto,
   '<ol class="tutorial"><li>En la lista de piezas pulsa una condición para abrir su bandeja. Elige el modelo marcado. Las ruedas deben coincidir en los dos ejes.</li>'+
   '<li>Usa «Probar mi auto» para practicar sin límite. Para completar la misión pulsa «Elegir zona» y busca la bandera. Compara el tiempo y el consumo de tus intentos.</li>'+
   '<li>El auto de este reto solo se usa aquí. Tus diseños del garaje y las 400 misiones se conservan por separado.</li></ol>',
   btn('Volver al garaje','close','primary'),790);
  return;
 }
 sceneFrame('Cómo armar tu auto','Prueba el primer viaje en tres pasos. Puedes cambiar cualquier pieza antes de salir.',
 '<div class="escuela">'+
 ['Escoge tu reto','Cambia una pieza','Sal a la pista'].map((name,j)=>'<button class="leccion" data-act="leccion'+j+'"><small>Paso '+(j+1)+'</small><canvas width="480" height="161"></canvas><strong>'+name+'</strong><span>'+['Prueba las 50 misiones o sigue tu propio plan en el taller libre.','Pulsa una pieza o arrástrala al elevador. El borde amarillo marca una sugerencia.','Conduce con Santiago sin elegir una misión.'][j]+'</span><b>'+['Ver misiones','Ir a la bandeja','Probar mi auto'][j]+'</b></button>').join('')+
 '</div>',btn('Más consejos','consejos')+btn('Volver al garaje','close','secondary'),1010);
 const [m,p,z]=$('panel').querySelectorAll('canvas');
 mini(m,{...presets[3],color:paintings[1]});
 viewPiece('motor',1,p);
 const c=z.getContext('2d');c.scale(480/1280,161/430);paintZone(c,1,160,4,null);c.translate(220,191);c.scale(.61,.61);drawCar(c,baseCar);
}
function localTips(){
 sceneFrame('Cómo inventar tu auto','',`<ol class="tutorial"><li><b>Elige una misión o arma libremente.</b> Prueba con el auto inicial o pulsa Desmontar. Toca la pieza que quieras cambiar o arrástrala desde la bandeja. Usa Deshacer para volver atrás.</li>
 <li><b>Ajusta el diseño.</b> Las ruedas se montan por pares. Cada eje puede tener un modelo distinto. Prueba qué pasa al añadir carga y cambiar el motor.</li>
 <li><b>Guarda un modelo.</b> Hay seis plazas en Mis autos. Recupera un diseño y cambia una sola pieza para comparar su tiempo con el anterior.</li>
 <li><b>Probar mi auto</b> Mantén ↑ para acelerar o ↓ para frenar. Puedes cambiar de pista sin perder tu diseño ni la misión que elegiste.</li>
 <li><b>Elige zona.</b> En automático el auto acelera solo. En manual mantén pulsada la flecha ↑ o el botón Acelerar. Frena con ↓. Usa P para pausar.</li>
 <li><b>Rescate.</b> Completa las seis zonas con las mismas piezas. Si cambias una, cada diseño conserva sus propias marcas. La pintura no altera la prueba.</li></ol>`+(!local?'<b>El navegador no permite guardar. Tus diseños se conservarán mientras estés en el garaje.</b>':''),btn('¡A construir!','close','primary'),840)
}
$('help').onclick=localHelp;
function notebook(){
 let cards=photos.map((photo,j)=>'<div class="slot"><strong>'+(j+1)+' · '+(photo?esc(photo.nombre):'Plaza libre')+'</strong><canvas width="330" height="132"></canvas><div class="actions">'+(photo?btn('Abrir','leer'+j,'secondary')+btn('Reemplazar','escribir'+j):btn('Guardar aquí','escribir'+j,'secondary'))+'</div></div>').join('');
 sceneFrame('Mis autos',local?'Guarda hasta seis diseños. Si abres uno por error, Deshacer recupera el anterior.':'Solo se conservarán los diseños de esta sesión.','<div class="slots">'+cards+'</div>',btn('Volver al garaje','close','secondary'));
 $('panel').querySelectorAll('canvas').forEach((c,j)=>{if(photos[j])mini(c,photos[j].auto);else{let ct=c.getContext('2d');ct.fillStyle='#97713c';ct.textAlign='center';ct.font='bold 66px sans-serif';ct.fillText('+',165,87)}})
}
$('book').onclick=notebook;
function save(i){
 const old=photos[i];sceneFrame(old?'Reemplazar diseño':'Guardar diseño',old?'Al guardar, el nuevo auto ocupará el lugar de «'+esc(old.nombre)+'».':'Dale un nombre a tu invento.',
 '<label for="design">Nombre del auto</label><input id="design" maxlength="25" autocomplete="off" value="'+esc(old?.nombre||'Invento '+(i+1))+'">',
 btn('Cancelar','book')+btn(old?'Reemplazar':'Guardar','commit'+i,'primary'),530);
 $('design').focus();$('design').select();
 $('design').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)confirmAction(i)}
}
function confirmAction(i){let name=$('design').value.trim()||'Invento '+(i+1);photos[i]={nombre:name,auto:{...car}};recordAudio();dismiss();message(local?'Guardado en Mis autos · '+name:'Guardado solo para esta sesión.')}
const captures={};
function zones(){
 const destination=recommendedZone();
 const z=listZones.map((a,j)=>{
  let saved=(id===2?hashes:marks)[signature(car)]||0,ya=(saved>>j)&1;
  let rec=destination===a.n;
  return '<button class="zone '+(rec?'target':'')+'" data-act="ir'+a.n+'"><canvas width="480" height="161"></canvas>'+
   (ya||rec?'<b>'+(rec?'⚑ '+(id?'Objetivo':'Prueba aquí'):'✓ Superada')+'</b>':'')+'<strong>'+a.n+' · '+a.nombre+'</strong><p>'+a.suelo+' · '+num(a.m)+' m</p></button>'
 }).join('');
 sceneFrame('Seis zonas de prueba',id?.adicional?esc(id.titulo)+' · '+id.texto:id?'Misión '+id+' · '+missions[id].texto:'Elige un paisaje. Compara qué le cuesta más a tu auto, subir pendientes o alcanzar velocidad.','<div class="zlist">'+z+'</div>',
 '<span style="margin-right:auto">'+(manual?'Mantén ↑ para acelerar y ↓ para frenar.':'El auto acelera solo. Puedes frenar o cambiar el ritmo.')+'</span>'+btn('Automático','auto',manual?'minor':'secondary')+btn('Manual','manual',manual?'secondary':'minor'));
 $('panel').querySelectorAll('canvas').forEach((c,i)=>{
  let ctx=c.getContext('2d');
  if(captures[i]){ctx.drawImage(captures[i],0,0);return}
  ctx.scale(480/1280,161/430);paintZone(ctx,i+1,[160,100,0,140,150,10][i],4,null);captures[i]=c
 })
}
function back(){stopPlayback();shown('race',false);dismiss();subsection=false;view();$(run?.libre?'probarLibre':'test').focus({preventScroll:true})}
const actions={leccion0:showMissions,leccion1:()=>{dismiss();(document.querySelector('.tab[data-paso],.item[data-paso]')||document.querySelector('.tab.active')).focus()},leccion2:()=>{dismiss();$('probarLibre').click()},consejos:localTips,book:notebook,close:dismiss,auto:()=>{manual=false;recordAudio();zones()},manual:()=>{manual=true;recordAudio();zones()},volver:back,zonas:()=>{back();zones()},otra:()=>{back();showMissions()},repeat:()=>output(run.n),pista:()=>{const k=partPending;back();select(k)}};
$('panel').onclick=e=>{
 let b=e.target.closest('[data-act]');if(!b)return;
 if(b.dataset.act==='inicioExtra'&&id?.adicional)return alStart();
 const a=b.dataset.act;if(actions[a])return actions[a]();
 const j=+a.match(/\d+$/)?.[0];
 if(a.startsWith('reto'))changeMission(j);
 else if(a.startsWith('grupo')){showMissions(j);$('panel').querySelector('.serie[aria-pressed="true"]').focus({preventScroll:true})}
 else if(a.startsWith('escribir'))save(j);
 else if(a.startsWith('leer')){update(photos[j].auto);dismiss();view()}
 else if(a.startsWith('commit'))confirmAction(j);
 else if(a.startsWith('ir'))output(j)
};
$('shade').onclick=e=>{if(e.target===$('shade'))dismiss()};
