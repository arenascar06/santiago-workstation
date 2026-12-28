let run=null,paused=false,acc=false,brake=false,raf=0,prev=0,carry=0,partPending='',lastHint;
function stopPlayback(){cancelAnimationFrame(raf);raf=0;engineSound(-1);acc=brake=paused=false;markSwitches()}
function drawRoute(r){
 const c=$('road').getContext('2d'),z=r.n;
 const k=r.libre?1.02:.61,x=119+Math.min(1,r.x/r.meta)*145,end=r.libre?Infinity:x+673*k+6*(r.meta-r.x);
 paintZone(c,z,r.x*6-x,r.t*.45,end>1450?null:end);
 const rug=[0,.22,1.5,.63,.48,r.suelo==='Tierra'?1.2:.27,2.1][z];
 let offset=rug*Math.sin(r.x*.36)*Math.min(1,r.vel/6);
 if(z===5){
  let alpha=Math.max(0,.4*(1-r.t/120));c.fillStyle='rgba(12,25,75,'+alpha+')';c.fillRect(0,0,1280,430)
 }
 c.save();c.fillStyle='#1730385e';c.beginPath();c.ellipse(x+Math.round(352*k),365,Math.round(330*k),13,0,0,Math.PI*2);c.fill();
 if(r.vel>1&&rug>.27){
  for(let i=0;i<15;i++){let q=((r.x/56+i*.237)%1);c.fillStyle='rgba(246,227,195,'+(1-q)*.47+')';c.beginPath();c.arc(x+84-148*q,356-(13+Math.sin(i*4)*13)*q,3+q*12,0,Math.PI*2);c.fill()}
 }
 if(!withoutAnimation.matches&&r.vel>12){
  for(let j=0;j<5;j++){
   const u=(r.x*.019+j*.21)%1,y=275+j*15;
   c.strokeStyle='rgba(255,248,213,'+(Math.min(.68,r.vel/80)*(1-u))+')';
   c.lineCap='round';c.lineWidth=2.5;c.beginPath();
   c.moveTo(x-8-u*144,y);c.lineTo(x-8-u*144-Math.min(100,1.7*r.vel),y);c.stroke();
  }
 }
 c.translate(x,365-k*284+offset);c.scale(k,k);
 drawCar(c,r.a,r.t,r.x*6/(k*49),0,'',1,r.libre?r.fasePiloto:null);c.restore();
 if(z===5&&r.t<120){
  c.save();c.translate(x,365);c.scale(k/.61,k/.61);c.translate(-x,-365);
  const light=c.createRadialGradient(x+411,293,6,x+480,300,184);
  light.addColorStop(0,'#fff5ae98');light.addColorStop(1,'#ffebaa00');
  c.beginPath();c.moveTo(x+416,287);c.lineTo(x+665,244);c.lineTo(x+665,358);c.lineTo(x+416,304);c.fillStyle=light;c.fill();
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
  const pauseLabel=window.matchMedia?.('(any-pointer:coarse)').matches?'Pausa · Toca Continuar':'Pausa · Pulsa P para continuar';
  c.fillText(paused?pauseLabel:'Mantén ↑ o Acelerar para salir',px+243,py+40)
 }
 const marker=$('marcaPista');
 if(marker){
  const goal=targetGarage(id).meta,reading=markGarage(r,goal);
  marker.textContent=reading.dato;
  marker.classList.toggle('fuera',!reading.cumple&&!goal.kmh);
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
function output(n){openTrack(n,false)}
function openTrack(n,free){
 const r=startUp(car,n);
 if(free&&r.fin){select(r.v.foco);message(r.fallo);return}
 stopPlayback();dismiss();r.libre=free;
 if(free)r.fasePiloto=0;
 if(r.fin){back();message(r.fallo);return}
 run=r;if(!voice)parent.effect?.('motor');
 const driving=free||manual,targetValue=targetGarage(id);
 shown('cambiarPista',free);shown('track',!free);
 txt('metaPista',!free&&id?targetValue.texto:listZones[n-1].consejo);
 if(!free&&targetValue.meta)$('metaPista').insertAdjacentHTML('beforeend','<strong id="marcaPista"></strong>');
 txt('zname','Zona '+n+' · '+listZones[n-1].nombre+' · '+(driving?'Manual':'Automático'));txt('ztop',free?'Conducción libre':targetValue.titulo);
 txt('pause','Ⅱ Pausa');txt('pace','Ritmo ×'+rhythm);$('gas').disabled=!driving;txt('gas',driving?'↑ Acelerar':'Automático');shown('race',true);document.querySelector('#app>header').inert=true;$('work').inert=true;$('back').focus({preventScroll:true});
 prev=carry=0;drawRoute(r);beep(700);
 raf=requestAnimationFrame(cycle)
}
function cycle(now){
 if(!run||run.fin||paused||$('race').hidden)return;
 // The accelerator restarts the loop when the car is parked in free mode.
 if(run.libre&&!acc&&!run.vel){raf=prev=0;engineSound(-1);return}
 if(run.libre&&now-prev<30){raf=requestAnimationFrame(cycle);return}
 const dt=prev?Math.max(0,Math.min((now-prev)*.001,.16)):0;prev=now;
 const driving=run.libre||manual;
 if(!driving||acc||run.t>0){
  // The driver keeps the intro's four-second cycle at any speed.
  if(run.libre&&!withoutAnimation.matches)run.fasePiloto=(run.fasePiloto+dt/4)%1;
  carry+=dt*rhythm;
  if(carry<.05){raf=requestAnimationFrame(cycle);return}
  while(carry>=.05&&!run.fin){step(run,driving?(acc?1:0):1,brake);carry-=.05}
  engineSound(run.libre&&!run.vel?-1:run.vel);drawRoute(run)
 }
 if(run.fin){stopPlayback();if(!run.libre)results(run);return}
 raf=requestAnimationFrame(cycle)
}
function pauseNow(){
 if(!run||run.fin||$('race').hidden)return;
 paused=!paused;acc=brake=false;markSwitches();
 if(paused){cancelAnimationFrame(raf);engineSound(-1);drawRoute(run)}
 else{prev=0;drawRoute(run);raf=requestAnimationFrame(cycle)}
 txt('pause',paused?'▷ Continuar':'Ⅱ Pausa')
}
function summaryAut(a){return [piece(a,'chasis')[0],piece(a,'motor')[0],piece(a,'ruedas')[0],piece(a,'traseras')[0]].join(' · ')}
// Each iframe contains one extra mission. Replaying the track cannot duplicate the reward.
let savedAdditional=null;
async function saveAdditional(state){
 state.dataset.estado='pendiente';
 state.textContent='Guardando el logro adicional…';
 if(!savedAdditional){
  savedAdditional=Promise.resolve().then(()=>parent.misionesExtra.completar(id.adicional))
   .then(ok=>ok===true,()=>false);
 }
 const request=savedAdditional,ok=await request;
 if(!ok&&savedAdditional===request)savedAdditional=null;
 if(!state.isConnected)return;
 state.dataset.estado=ok?'guardado':'error';
 state.textContent=ok?'Misión adicional guardada.':'Ganaste, pero no se pudo guardar el logro. ';
 if(!ok){
  const b=document.createElement('button');
  b.className='minor';b.id='reintentarExtra';b.textContent='Reintentar guardado';
  b.onclick=()=>saveAdditional(state);state.append(b);
 }
}
function results(r){
 const v=evaluate(r,id,hashes),z=r.n,nextStep=signature(r.a);
 if(!r.fallo){marks[nextStep]=(marks[nextStep]||0)|(1<<(z-1))}
 if(id&&!id.adicional&&(v.ok||id===2&&v.parte==='zona'&&!r.fallo)){
  parent.saveSession?.('invento.garaje.v1',{...r.a});
  parent.effect?.('logro');
 }
 if(id&&v.ok&&!id.adicional)winMission(id);
 let btns=btn('Volver al garaje','volver','secondary')+btn('Repetir','repeat');
 if(v.parte&&v.parte!=='zona'){partPending=v.parte;btns+=btn('Revisar '+names[v.parte].toLowerCase(),'pista','primary')}
 else if(v.ok&&id?.adicional)btns+=btn('Volver al laboratorio','inicioExtra','primary');
 else if(v.ok&&id)btns+=btn('Más misiones','otra','primary');
 else btns+=btn(id===2?'Siguiente zona':'Otra zona','zonas','primary');
 const current={s:r.t,pico:r.pico,uso:r.v.litros-r.litros,kg:r.v.kg,a:r.a,manual};
 const old=notes[z-1];
 if(!r.fallo)notes[z-1]=current;
 recordAudio();
 const row=(et,a)=>'<tr><td>'+et+'</td><td>'+num(a.kg)+' kg</td><td>'+f(a.s,2)+' s</td><td>'+Math.floor(a.pico+.0001)+' km/h</td><td>'+f(a.uso,2)+' L</td></tr>';
 let com='';
 if(old&&old.a&&!r.fallo){
  let dif=keys.filter(k=>old.a[k]!==r.a[k]).map(k=>names[k].toLowerCase());
  let delta=r.t-old.s,savings=old.uso-current.uso;
  com='<div class="compare"><b>'+(dif.length?'Cambiaste '+dif.join(', '):'Mismas piezas')+'.</b> '+
  (Math.abs(delta)<.01?'Igualaste el tiempo.':f(Math.abs(delta),2)+' s '+(delta<0?'más rápido.':'más lento.'))+' '+
  (Math.abs(savings)<.01?'El consumo apenas cambió.':f(Math.abs(savings),2)+' L '+(savings>0?'menos.':'más.'))+
  (dif.length===1&&!old.manual&&!manual?'':' Para aislar el efecto, prueba en automático y cambia una sola pieza.')+'</div>'
 }
 lastHint={z,v,actual:current};
 sceneFrame(v.titulo,esc(v.texto),
 '<div class="informe"><canvas id="resultadoAuto" width="432" height="174"></canvas><div><small class="u">Zona '+z+' · '+listZones[z-1].nombre+' · '+Math.floor(r.x)+' m de '+r.meta+' m</small><strong>'+summaryAut(r.a)+'</strong></div></div>'+
 '<table><tr><th>Pasada</th><th>Peso</th><th>Tiempo</th><th>Máxima</th><th>Consumo</th></tr>'+
 row(r.fallo?'Incompleta':'Actual',current)+(old&&old.a?row('Anterior',old):'')+'</table>'+
 (com||'<div class="compare">Vuelve a esta zona con otra combinación para comparar resultados.</div>')+
 (v.ok&&id?.adicional?'<p role="status" id="guardadoExtra"></p>':''),btns,840);
 mini($('resultadoAuto'),r.a);
 if(v.ok&&id?.adicional)saveAdditional($('guardadoExtra'));
 beep(v.ok?830:330,.24);if(v.ok)setTimeout(()=>beep(1100,.28),160)
}
$('back').onclick=back;
$('pause').onclick=pauseNow;
globalThis.pauseForGuide=()=>{
 if(!run||paused||run.fin||$('race').hidden)return;
 const trip=run;
 pauseNow();
 return ()=>{if(run===trip&&paused&&!document.hidden)pauseNow()}
};
$('probarLibre').onclick=()=>openTrack(1,true);
$('cambiarPista').onclick=()=>openTrack(run.n%listZones.length+1,true);
$('rerun').onclick=()=>run.libre?openTrack(run.n,true):output(run.n);
$('pace').onclick=()=>{rhythm=rhythm===1?4:rhythm===4?8:1;txt('pace','Ritmo ×'+rhythm);recordAudio()};
function markSwitches(){$('gas').classList.toggle('down',acc);$('brake').classList.toggle('down',brake)}
function pedal(gas,b){
 if(pressedOff()&&b)return;
 if(gas)acc=b;else brake=b;
 markSwitches();
 if(gas&&b&&run.libre&&!raf)raf=requestAnimationFrame(cycle)
}
function pressedOff(){return $('race').hidden||paused||!run||run.fin}
for(let gas of [true,false]){
 let b=$(gas?'gas':'brake');b.onpointerdown=e=>{if(e.button!==0)return;b.setPointerCapture(e.pointerId);pedal(gas,true)};
 b.onpointerup=b.onlostpointercapture=b.onpointercancel=()=>pedal(gas,false);
 b.onkeydown=e=>{if(e.key===' '||e.key==='Enter')pedal(gas,true)};b.onkeyup=e=>{if(e.key===' '||e.key==='Enter')pedal(gas,false)};b.onblur=()=>pedal(gas,false);b.oncontextmenu=e=>e.preventDefault()
}
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();if(!$('shade').hidden)dismiss();else if(!$('race').hidden)back();else alStart();return}
 if($('race').hidden||!$('shade').hidden)return;
 if(e.key.toLowerCase()==='p'&&!e.repeat)pauseNow();
 if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();pedal(e.key==='ArrowUp',true)}
});
window.addEventListener('keyup',e=>{if(['ArrowUp','ArrowDown'].includes(e.key))pedal(e.key==='ArrowUp',false)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!pressedOff())pauseNow()});
window.addEventListener('blur',()=>{acc=brake=false;markSwitches()});
$('panel').addEventListener('keydown',e=>{if(e.key!=='Tab')return;let els=$('panel').querySelectorAll('button,input');let i=Array.from(els).indexOf(document.activeElement);if(e.shiftKey&&i===0){els[els.length-1].focus();e.preventDefault()}else if(!e.shiftKey&&i===els.length-1){els[0].focus();e.preventDefault()}});
recordAudio();view();
