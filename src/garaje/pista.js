let run=null,paused=false,acc=false,brake=false,raf=0,prev=0,carry=0,partePendiente='',ultimaPista;
function detener(){cancelAnimationFrame(raf);raf=0;motorSonido(-1);acc=brake=paused=false;marcarPulsadores()}
function dibujarRuta(r){
 const c=$('road').getContext('2d'),z=r.n;
 const k=r.libre?1.02:.61,x=119+Math.min(1,r.x/r.meta)*145,fin=r.libre?Infinity:x+673*k+6*(r.meta-r.x);
 pintarZona(c,z,r.x*6-x,r.t*.45,fin>1450?null:fin);
 const rug=[0,.22,1.5,.63,.48,r.suelo==='Tierra'?1.2:.27,2.1][z];
 let offset=rug*Math.sin(r.x*.36)*Math.min(1,r.vel/6);
 if(z===5){
  let alpha=Math.max(0,.4*(1-r.t/120));c.fillStyle='rgba(12,25,75,'+alpha+')';c.fillRect(0,0,1280,430)
 }
 c.save();c.fillStyle='#1730385e';c.beginPath();c.ellipse(x+Math.round(352*k),365,Math.round(330*k),13,0,0,Math.PI*2);c.fill();
 if(r.vel>1&&rug>.27){
  for(let i=0;i<15;i++){let q=((r.x/56+i*.237)%1);c.fillStyle='rgba(246,227,195,'+(1-q)*.47+')';c.beginPath();c.arc(x+84-148*q,356-(13+Math.sin(i*4)*13)*q,3+q*12,0,Math.PI*2);c.fill()}
 }
 if(!sinAnimacion.matches&&r.vel>12){
  for(let j=0;j<5;j++){
   const u=(r.x*.019+j*.21)%1,y=275+j*15;
   c.strokeStyle='rgba(255,248,213,'+(Math.min(.68,r.vel/80)*(1-u))+')';
   c.lineCap='round';c.lineWidth=2.5;c.beginPath();
   c.moveTo(x-8-u*144,y);c.lineTo(x-8-u*144-Math.min(100,1.7*r.vel),y);c.stroke();
  }
 }
 c.translate(x,365-k*284+offset);c.scale(k,k);
 pintarAuto(c,r.a,r.t,r.x*6/(k*49),0,'',1,r.libre?r.fasePiloto:null);c.restore();
 if(z===5&&r.t<120){
  c.save();c.translate(x,365);c.scale(k/.61,k/.61);c.translate(-x,-365);
  const luz=c.createRadialGradient(x+411,293,6,x+480,300,184);
  luz.addColorStop(0,'#fff5ae98');luz.addColorStop(1,'#ffebaa00');
  c.beginPath();c.moveTo(x+416,287);c.lineTo(x+665,244);c.lineTo(x+665,358);c.lineTo(x+416,304);c.fillStyle=luz;c.fill();
  c.restore();
 }
 if(!r.libre&&z===6&&r.a.carga===4&&r.x/r.meta>.41&&r.x/r.meta<.63){
  let d=(r.x/r.meta-.54)*8,fX=x+408-d*88,fY=d<0?275+313*d:275-Math.sin(d*3.89)*104;
  c.fillStyle='#6d5350';c.strokeStyle='#3c3334';c.lineWidth=4;c.beginPath();
  for(let i=0;i<7;i++)c.lineTo(fX+Math.cos(i*.9+d)*32,fY+Math.sin(i*.9+d)*24);c.closePath();c.fill();c.stroke();
  if(r.impacto&&r.a.extra===2){c.beginPath();c.arc(x+363,295,82,-1.35,.75);c.lineWidth=7;c.strokeStyle='#bcffff';c.stroke();c.font='bold 25px Trebuchet MS';c.fillStyle='#163d46';c.fillText('¡Escudo activo!',x+385,114)}
 }
 if(paused||(r.libre||manual)&&r.t===0&&!r.fin){
  const px=r.libre?777:397,py=r.libre?10:113;
  c.fillStyle='#082934d9';c.beginPath();c.roundRect(px,py,486,62,15);c.fill();c.fillStyle='#fff2cb';c.textAlign='center';c.font='bold 24px Trebuchet MS';
  c.fillText(paused?'Pausa · Pulsa P para continuar':'Mantén ↑ o Acelerar para salir',px+243,py+40)
 }
 const marca=$('marcaPista');
 if(marca){
  const meta=objetivoGaraje(id).meta,lectura=marcaGaraje(r,meta);
  marca.textContent=lectura.dato;
  marca.classList.toggle('fuera',!lectura.cumple&&!meta.kmh);
 }
 txt('speed',Math.floor(r.vel*3.6+.0001)+' km/h');txt('distance',Math.floor(r.x)+(r.libre?'':' / '+r.meta)+' m');txt('time',f(r.t)+' s');
 txt('fuel',f(r.litros,2)+' L');txt('ground',r.suelo);$('ground').classList.toggle('patina',r.resbala);
 $('speed').style.setProperty('--vel',Math.min(100,360*r.vel/r.v.tope)+'%');$('litres').style.width=100*r.litros/r.v.litros+'%';
 if(r.libre){
  txt('message',r.resbala?'¡Las ruedas patinan! Prueba otro terreno o cambia las ruedas.':'Acelera con ↑ y frena con ↓. También puedes mantener presionado un pedal. El tanque se llena solo.');
  return
 }
 $('travel').style.width=100*r.x/r.meta+'%';
 txt('message',r.resbala?'Las ruedas patinan. Cambia el agarre o baja la potencia.':z===5&&r.a.carga===3?'Jugo '+(r.agitado>100?'agitado ✓':'en la cisterna')+' · Faltan '+Math.ceil(Math.max(0,120-r.t))+' s para amanecer.':(manual?'Mantén ↑ para acelerar. Pulsa ↓ para frenar.':'El auto acelera solo. Cambia el ritmo para ir más rápido.'))
}
function salida(n){abrirPista(n,false)}
function abrirPista(n,libre){
 const r=iniciar(auto,n);
 if(libre&&r.fin){select(r.v.foco);mensaje(r.fallo);return}
 detener();cerrar();r.libre=libre;
 if(libre)r.fasePiloto=0;
 if(r.fin){volver();mensaje(r.fallo);return}
 run=r;if(!voz)parent.efecto?.('motor');
 const conduces=libre||manual,objetivo=objetivoGaraje(id);
 shown('cambiarPista',libre);shown('track',!libre);
 txt('metaPista',!libre&&id?objetivo.texto:listaZonas[n-1].consejo);
 if(!libre&&objetivo.meta)$('metaPista').insertAdjacentHTML('beforeend','<strong id="marcaPista"></strong>');
 txt('zname','Zona '+n+' · '+listaZonas[n-1].nombre+' · '+(conduces?'Manual':'Automático'));txt('ztop',libre?'Conducción libre':objetivo.titulo);
 txt('pause','Ⅱ Pausa');txt('pace','Ritmo ×'+ritmo);$('gas').disabled=!conduces;txt('gas',conduces?'↑ Acelerar':'Automático');shown('race',true);document.querySelector('#app>header').inert=true;$('work').inert=true;$('back').focus({preventScroll:true});
 prev=carry=0;dibujarRuta(r);bip(700);
 raf=requestAnimationFrame(ciclo)
}
function ciclo(now){
 if(!run||run.fin||paused||$('race').hidden)return;
 // Con el auto libre estacionado, el acelerador vuelve a activar el bucle.
 if(run.libre&&!acc&&!run.vel){raf=prev=0;motorSonido(-1);return}
 if(run.libre&&now-prev<30){raf=requestAnimationFrame(ciclo);return}
 const dt=prev?Math.max(0,Math.min((now-prev)*.001,.16)):0;prev=now;
 const conduces=run.libre||manual;
 if(!conduces||acc||run.t>0){
  // El piloto mantiene el ciclo de cuatro segundos de la intro a cualquier ritmo.
  if(run.libre&&!sinAnimacion.matches)run.fasePiloto=(run.fasePiloto+dt/4)%1;
  carry+=dt*ritmo;
  if(carry<.05){raf=requestAnimationFrame(ciclo);return}
  while(carry>=.05&&!run.fin){paso(run,conduces?(acc?1:0):1,brake);carry-=.05}
  motorSonido(run.libre&&!run.vel?-1:run.vel);dibujarRuta(run)
 }
 if(run.fin){detener();if(!run.libre)resultados(run);return}
 raf=requestAnimationFrame(ciclo)
}
function pausar(){
 if(!run||run.fin||$('race').hidden)return;
 paused=!paused;acc=brake=false;marcarPulsadores();
 if(paused){cancelAnimationFrame(raf);motorSonido(-1);dibujarRuta(run)}
 else{prev=0;dibujarRuta(run);raf=requestAnimationFrame(ciclo)}
 txt('pause',paused?'▷ Continuar':'Ⅱ Pausa')
}
function resumenAut(a){return [pieza(a,'chasis')[0],pieza(a,'motor')[0],pieza(a,'ruedas')[0],pieza(a,'traseras')[0]].join(' · ')}
// Cada iframe contiene una sola misión adicional. Repetir la pista no duplica el premio.
let guardadoAdicional=null;
async function guardarAdicional(estado){
 estado.dataset.estado='pendiente';
 estado.textContent='Guardando el logro adicional…';
 if(!guardadoAdicional){
  guardadoAdicional=Promise.resolve().then(()=>parent.misionesExtra.completar(id.adicional))
   .then(ok=>ok===true,()=>false);
 }
 const solicitud=guardadoAdicional,ok=await solicitud;
 if(!ok&&guardadoAdicional===solicitud)guardadoAdicional=null;
 if(!estado.isConnected)return;
 estado.dataset.estado=ok?'guardado':'error';
 estado.textContent=ok?'Misión adicional guardada.':'Ganaste, pero no se pudo guardar el logro. ';
 if(!ok){
  const b=document.createElement('button');
  b.className='minor';b.id='reintentarExtra';b.textContent='Reintentar guardado';
  b.onclick=()=>guardarAdicional(estado);estado.append(b);
 }
}
function resultados(r){
 const v=evaluar(r,id,huellas),z=r.n,sig=firma(r.a);
 if(!r.fallo){marcas[sig]=(marcas[sig]||0)|(1<<(z-1))}
 if(id&&!id.adicional&&(v.ok||id===2&&v.parte==='zona'&&!r.fallo)){
  parent.saveSession?.('invento.garaje.v1',{...r.a});
  parent.efecto?.('logro');
 }
 if(id&&v.ok&&!id.adicional)ganarMision(id);
 let btns=btn('Volver al garaje','volver','secondary')+btn('Repetir','repeat');
 if(v.parte&&v.parte!=='zona'){partePendiente=v.parte;btns+=btn('Revisar '+nombres[v.parte].toLowerCase(),'pista','primary')}
 else if(v.ok&&id?.adicional)btns+=btn('Volver al laboratorio','inicioExtra','primary');
 else if(v.ok&&id)btns+=btn('Más misiones','otra','primary');
 else btns+=btn(id===2?'Siguiente zona':'Otra zona','zonas','primary');
 const actual={s:r.t,pico:r.pico,uso:r.v.litros-r.litros,kg:r.v.kg,a:r.a,manual};
 const old=notas[z-1];
 if(!r.fallo)notas[z-1]=actual;
 grabar();
 const fila=(et,a)=>'<tr><td>'+et+'</td><td>'+num(a.kg)+' kg</td><td>'+f(a.s,2)+' s</td><td>'+Math.floor(a.pico+.0001)+' km/h</td><td>'+f(a.uso,2)+' L</td></tr>';
 let com='';
 if(old&&old.a&&!r.fallo){
  let dif=claves.filter(k=>old.a[k]!==r.a[k]).map(k=>nombres[k].toLowerCase());
  let delta=r.t-old.s,ahorro=old.uso-actual.uso;
  com='<div class="compare"><b>'+(dif.length?'Cambiaste '+dif.join(', '):'Mismas piezas')+'.</b> '+
  (Math.abs(delta)<.01?'Igualaste el tiempo.':f(Math.abs(delta),2)+' s '+(delta<0?'más rápido.':'más lento.'))+' '+
  (Math.abs(ahorro)<.01?'El consumo apenas cambió.':f(Math.abs(ahorro),2)+' L '+(ahorro>0?'menos.':'más.'))+
  (dif.length===1&&!old.manual&&!manual?'':' Para aislar el efecto, prueba en automático y cambia una sola pieza.')+'</div>'
 }
 ultimaPista={z,v,actual};
 cuadro(v.titulo,esc(v.texto),
 '<div class="informe"><canvas id="resultadoAuto" width="432" height="174"></canvas><div><small class="u">Zona '+z+' · '+listaZonas[z-1].nombre+' · '+Math.floor(r.x)+' m de '+r.meta+' m</small><strong>'+resumenAut(r.a)+'</strong></div></div>'+
 '<table><tr><th>Pasada</th><th>Peso</th><th>Tiempo</th><th>Máxima</th><th>Consumo</th></tr>'+
 fila(r.fallo?'Incompleta':'Actual',actual)+(old&&old.a?fila('Anterior',old):'')+'</table>'+
 (com||'<div class="compare">Vuelve a esta zona con otra combinación para comparar resultados.</div>')+
 (v.ok&&id?.adicional?'<p role="status" id="guardadoExtra"></p>':''),btns,840);
 mini($('resultadoAuto'),r.a);
 if(v.ok&&id?.adicional)guardarAdicional($('guardadoExtra'));
 bip(v.ok?830:330,.24);if(v.ok)setTimeout(()=>bip(1100,.28),160)
}
$('back').onclick=volver;
$('pause').onclick=pausar;
$('probarLibre').onclick=()=>abrirPista(1,true);
$('cambiarPista').onclick=()=>abrirPista(run.n%listaZonas.length+1,true);
$('rerun').onclick=()=>run.libre?abrirPista(run.n,true):salida(run.n);
$('pace').onclick=()=>{ritmo=ritmo===1?4:ritmo===4?8:1;txt('pace','Ritmo ×'+ritmo);grabar()};
function marcarPulsadores(){$('gas').classList.toggle('down',acc);$('brake').classList.toggle('down',brake)}
function pedal(gas,b){
 if(pressedOff()&&b)return;
 if(gas)acc=b;else brake=b;
 marcarPulsadores();
 if(gas&&b&&run.libre&&!raf)raf=requestAnimationFrame(ciclo)
}
function pressedOff(){return $('race').hidden||paused||!run||run.fin}
for(let gas of [true,false]){
 let b=$(gas?'gas':'brake');b.onpointerdown=e=>{if(e.button!==0)return;b.setPointerCapture(e.pointerId);pedal(gas,true)};
 b.onpointerup=b.onlostpointercapture=b.onpointercancel=()=>pedal(gas,false);
 b.onkeydown=e=>{if(e.key===' '||e.key==='Enter')pedal(gas,true)};b.onkeyup=e=>{if(e.key===' '||e.key==='Enter')pedal(gas,false)};b.onblur=()=>pedal(gas,false);b.oncontextmenu=e=>e.preventDefault()
}
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();if(!$('shade').hidden)cerrar();else if(!$('race').hidden)volver();else alInicio();return}
 if($('race').hidden||!$('shade').hidden)return;
 if(e.key.toLowerCase()==='p'&&!e.repeat)pausar();
 if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();pedal(e.key==='ArrowUp',true)}
});
window.addEventListener('keyup',e=>{if(['ArrowUp','ArrowDown'].includes(e.key))pedal(e.key==='ArrowUp',false)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!pressedOff())pausar()});
window.addEventListener('blur',()=>{acc=brake=false;marcarPulsadores()});
$('panel').addEventListener('keydown',e=>{if(e.key!=='Tab')return;let els=$('panel').querySelectorAll('button,input');let i=Array.from(els).indexOf(document.activeElement);if(e.shiftKey&&i===0){els[els.length-1].focus();e.preventDefault()}else if(!e.shiftKey&&i===els.length-1){els[0].focus();e.preventDefault()}});
grabar();vista();
