function vista(){
 const s=comprobar(auto),m=misiones[id],checks=requisitos(auto,id);
 dibujar();ponerLista();
 $('stats').innerHTML=[['Peso actual',num(s.kg)+' kg'],['Potencia',num(s.kw)+' kW'],['Límite',s.tope?num(s.tope)+' km/h':'—'],['Plazas',s.plazas],['Depósito',s.litros+' L']].map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('');
 $('undo').disabled=!historial.length;
 $('free').classList.toggle('active',id===0);$('missions').classList.toggle('active',id!==0);
 txt('count',victorias.filter(Boolean).length+' / 5');txt('angle',apart?'Juntar piezas':'Separar piezas');
 txt('mode',id?'Misión '+id+' de 5'+(victorias[id-1]?'  ✓':''):'Diseño libre');
 txt('switch',id?'Cambiar misión':'Ver misiones →');
 txt('title',m.titulo);txt('mission',m.texto);
 let parte=$('requirements');parte.innerHTML='';
 for(let [ok,k,foco] of checks){
  const b=document.createElement('button');b.className='require'+(ok?' yes':'');b.innerHTML='<i>'+(ok?'✓':'›')+'</i>'+k;
  b.onclick=()=>select(foco);parte.append(b)
 }
 if(id===2||!id){
  const q=id?huellas[firma(auto)]:marcas[firma(auto)];
  parte.insertAdjacentHTML('beforeend','<div class="stamp">'+(id?'Grúa':'Zonas')+' '+listaZonas.map((z,j)=>'<i class="'+((q>>j)&1?'yes':'')+'">'+z.n+'</i>').join('')+'</div>');
  if(!id)parte.insertAdjacentHTML('beforeend','<p style="margin-top:13px;font-weight:bold;color:#13675f">Toca el auto o arrastra piezas al elevador.</p>')
 }
 const tip=$('tip');tip.classList.toggle('warn',!!s.problema);
 tip.innerHTML=s.problema?'<b>Ajuste pendiente · </b>'+s.problema:'<b>'+nombres[sel]+' · </b>'+guia[sel];
 tip.onclick=()=>s.problema?select(s.foco):ayuda();
 txt('test',s.problema?'Revisar auto →':'Elegir zona →');
}
$('test').onclick=()=>{let s=comprobar(auto);if(s.problema){select(s.foco);mensaje(s.problema)}else zonas()};
let focoPrevio=null;
function cerrar(){
 shown('shade',false);$('panel').innerHTML='';
 const enPista=!$('race').hidden;
 document.querySelector('#app>header').inert=enPista;$('work').inert=enPista;$('race').inert=false;
 if(focoPrevio?.isConnected&&!focoPrevio.closest('[inert]'))focoPrevio.focus({preventScroll:true});focoPrevio=null
}
function cuadro(tit,p,body,botones='',width=1050){
 cancelarArrastre();if($('shade').hidden)focoPrevio=document.activeElement;
 document.querySelector('#app>header').inert=true;$('work').inert=true;$('race').inert=true;
 const panel=$('panel');panel.style.width=width+'px';
 panel.innerHTML='<div class="mhead" style="color:var(--ink)"><h2 id="dt">'+tit+'</h2><button class="minor close" data-act="close">Cerrar ✕</button></div>'+(p?'<p>'+p+'</p>':'')+body+(botones?'<div class="ft">'+botones+'</div>':'');
 shown('shade',true);panel.scrollTop=0;panel.querySelector('.close').focus({preventScroll:true})
}
const btn=(t,a,cl='minor')=>'<button class="'+cl+'" data-act="'+a+'">'+t+'</button>';
const presets=[baseAuto,{chasis:1,cabina:1,carga:1},{cabina:3,carga:2,chasis:2,extra:3},{chasis:2,carga:3},{chasis:3,carga:4,extra:2,ruedas:3,traseras:3},{chasis:2,cabina:2,carga:5}];
function mostrarMisiones(){
 const cards=misiones.map((m,j)=>'<button data-act="reto'+j+'" class="mline '+(id===j?'on':'')+'"><canvas width="274" height="113" class="thumb"></canvas><div><h3>'+(j?j+'. ':'')+m.titulo+(victorias[j-1]?' ✓':'')+'</h3><p>'+m.texto+'</p></div></button>').join('');
 cuadro('Elige tu misión','Puedes conservar tu auto actual y modificarlo tantas veces como quieras. Las casillas verdes indican qué condiciones ya cumples.','<div class="mlist">'+cards+'</div>');
 $('panel').querySelectorAll('.thumb').forEach((c,j)=>mini(c,{...baseAuto,...presets[j],color:pinturas[[0,2,1,4,1,5][j]]}))
}
function cambiarMision(i){id=i;cerrar();grabar();vista();bip(820)}
$('switch').onclick=$('missions').onclick=mostrarMisiones;
$('free').onclick=()=>cambiarMision(0);
$('inicio').onclick=alInicio;
$('sprint').onclick=()=>{grabar();if(activo())parent.openGame(4)};
function ayuda(){
 cuadro('Cómo inventar tu auto','',`<ol class="tutorial"><li><b>Elige una misión o arma libremente.</b> Prueba con el auto inicial o pulsa Desmontar. Toca la pieza que quieras cambiar o arrástrala desde la bandeja. Usa Deshacer para volver atrás.</li>
 <li><b>Ajusta el diseño.</b> Las ruedas se montan por pares. Cada eje puede tener un modelo distinto. Prueba qué pasa al añadir carga y cambiar el motor.</li>
 <li><b>Guarda un modelo.</b> Hay seis plazas en Mis autos. Recupera un diseño y cambia una sola pieza para comparar su tiempo con el anterior.</li>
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
 const wanted=misiones[id].zonas;
 const z=listaZonas.map((a,j)=>{
  let saved=(id===2?huellas:marcas)[firma(auto)]||0,ya=(saved>>j)&1;
  let rec=wanted.includes(a.n)||id===5;
  return '<button class="zone '+(rec?'target':'')+'" data-act="ir'+a.n+'"><canvas width="480" height="161"></canvas>'+
   (ya||rec?'<b>'+(ya?'✓ Superada':'Objetivo')+'</b>':'')+'<strong>'+a.n+' · '+a.nombre+'</strong><p>'+a.suelo+' · '+num(a.m)+' m</p></button>'
 }).join('');
 cuadro('Seis zonas de prueba',id?'Misión '+id+' · '+misiones[id].texto:'Elige un paisaje. Compara qué le cuesta más a tu auto, subir pendientes o alcanzar velocidad.','<div class="zlist">'+z+'</div>',
 '<span style="margin-right:auto">'+(manual?'Mantén ↑ para acelerar y ↓ para frenar.':'El auto acelera solo. Puedes frenar o cambiar el ritmo.')+'</span>'+btn('Automático','auto',manual?'minor':'secondary')+btn('Manual','manual',manual?'secondary':'minor'));
 $('panel').querySelectorAll('canvas').forEach((c,i)=>{
  let ctx=c.getContext('2d');
  if(capturas[i]){ctx.drawImage(capturas[i],0,0);return}
  ctx.scale(480/1280,161/430);pintarZona(ctx,i+1,[160,100,0,140,150,10][i],4,null);capturas[i]=c
 })
}
function volver(){detener();shown('race',false);cerrar();apart=false;vista();$('test').focus({preventScroll:true})}
const acciones={book:libreta,close:cerrar,auto:()=>{manual=false;grabar();zonas()},manual:()=>{manual=true;grabar();zonas()},volver,zonas:()=>{volver();zonas()},otra:()=>{volver();mostrarMisiones()},repeat:()=>salida(run.n),pista:()=>{const k=partePendiente;volver();select(k)}};
$('panel').onclick=e=>{
 let b=e.target.closest('[data-act]');if(!b)return;
 const a=b.dataset.act;if(acciones[a])return acciones[a]();
 let j=+a.slice(-1);if(a.startsWith('reto'))cambiarMision(j);
 else if(a.startsWith('escribir'))guardar(j);
 else if(a.startsWith('leer')){actualizar(fotos[j].auto);cerrar();vista()}
 else if(a.startsWith('commit'))confirmar(j);
 else if(a.startsWith('ir'))salida(j)
};
$('shade').onclick=e=>{if(e.target===$('shade'))cerrar()};
