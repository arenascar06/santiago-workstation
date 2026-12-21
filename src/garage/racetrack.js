const $=id=>document.getElementById(id);
const localActive=()=>window.parent!==window&&typeof parent.progress==='function';
const alStart=()=>{if(localActive())parent.home();else location.href='../Inicio.html'};
const txt=(id,v)=>$(id).textContent=v;
const shown=(id,b)=>$(id).hidden=!b;
const f=(x,d=1)=>Number(x).toFixed(d).replace('.',',');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const lookupKey='TallerRemake.garaje.v1';
let local=true;
function read(){
 try{
 const s=localStorage.getItem(lookupKey);if(!s)return {};
 try{const o=JSON.parse(s);if(o&&typeof o==='object'&&!Array.isArray(o))return o}catch(e){}
 localStorage.setItem(lookupKey+'.respaldo.'+Date.now(),s);return {};
 }catch(e){local=false;return {}}
}
function organized(a){
 const r={...baseCar};if(!a)return r;
 for(let k of keys)if(Number.isInteger(a[k])&&a[k]>=-1&&a[k]<catalog[k].length)r[k]=a[k];
 if(paintings.includes(a.color))r.color=a.color;return r;
}
const additional=parent.misionesExtra?.activa?.();
// Even leer() can write to storage when it repairs old data by creating a backup.
const raw=additional?{}:read();
let car=organized(raw.auto),id=additional?prepareAdditional(additional):Number.isInteger(raw.id)&&missions[raw.id]?raw.id:0,sel='chasis',localAxes='ambos',subsection=false,voice=false;
if(additional){
 $('app').dataset.extra=additional.id;
 for(const control of ['free','missions','book','sprint','foto','switch','save'])shown(control,false);
}
const wins=Array.from({length:5},(_,i)=>!!raw.victorias?.[i]||!!(!additional&&localActive()&&parent.progress(0)[i]));
const notes=Array.isArray(raw.notas)?raw.notas.slice(0,6).map(o=>o&&o.a&&[o.s,o.pico,o.uso,o.kg].every(Number.isFinite)?{...o,a:organized(o.a)}:null):[];
function dictionary(o){return !o||typeof o!=='object'||Array.isArray(o)?{}:Object.fromEntries(Object.entries(o).filter(([k,v])=>/^[0-5](?:\.[0-5]){8}$/.test(k)&&Number.isInteger(v)&&v>0&&v<=63))}
const photos=Array.from({length:6},(_,i)=>raw.fotos?.[i]?.auto?{nombre:String(raw.fotos[i].nombre).slice(0,25),auto:organized(raw.fotos[i].auto)}:null);
const hashes=dictionary(raw.huellas);
const marks=dictionary(raw.marcas);
let manual=!!raw.manual,rhythm=[1,4,8].includes(raw.ritmo)?raw.ritmo:4;
function recordAudio(){
 if(additional||!local)return;
 try{localStorage.setItem(lookupKey,JSON.stringify({auto:car,id,victorias:wins,huellas:hashes,marcas:marks,fotos:photos,notas:notes,manual,ritmo:rhythm}));local=true}catch(e){local=false}
}
let timer;
function message(t){clearTimeout(timer);txt('toast',t);shown('toast',true);timer=setTimeout(()=>shown('toast',false),3400)}
function adjust(){$('app').style.transform='translate(-50%,-50%) scale('+Math.min(innerWidth/1366,innerHeight/768)+')'}
window.addEventListener('resize',adjust);adjust();
let aud,osc,gain;
function audio(){
 if(!voice||!window.AudioContext)return;
 try{if(!aud)aud=new AudioContext();if(aud.state==='suspended')aud.resume()}catch(e){voice=false}
}
function beep(n=520,d=.1,vol=.085){
 audio();if(!voice||!aud)return;
 const s=aud.createOscillator(),g=aud.createGain();s.type='sine';s.frequency.value=n;s.connect(g);g.connect(aud.destination);
 g.gain.setValueAtTime(vol,aud.currentTime);g.gain.exponentialRampToValueAtTime(.0001,aud.currentTime+d);s.start();s.stop(aud.currentTime+d)
}
function engineSound(vel){
 if(!voice||vel<0){if(osc){osc.stop();osc=null}return}
 audio();if(!aud)return;
 if(!osc){osc=aud.createOscillator();gain=aud.createGain();osc.type='triangle';osc.connect(gain);gain.connect(aud.destination);gain.gain.value=.037;osc.start()}
 osc.frequency.setTargetAtTime(44+(vel*2.8)%85,aud.currentTime,.09)
}
$('sound').onclick=$('audio').onclick=()=>{voice=!voice;txt('sound','Oír motor · '+(voice?'Sí':'No'));txt('audio',$('sound').textContent);engineSound(-1);beep(660)};
const historyLog=[];
function update(patch){
 const prevValue=JSON.stringify(car),newValue={...car,...patch};if(prevValue===JSON.stringify(newValue))return;
 const before=check(car),after=check(newValue);
 historyLog.push({...car});if(historyLog.length>36)historyLog.shift();car=newValue;
 if(parent.effect)parent.effect('pieza');else beep();
 recordAudio();view(true);
 const attributes=[['kg','kg'],['kw','kW'],['tope','km/h'],['plazas','plazas'],['litros','L']];
 const changes=[];
 attributes.forEach(([k,unit],i)=>{
  if(before[k]===after[k])return;
  $('stats').children[i].classList.add('distinta');
  if(k==='tope'&&(!before.tope||!after.tope))return;
  const difference=Math.round(after[k])-Math.round(before[k]);
  if(difference)changes.push((difference>0?'+':'')+num(difference)+' '+(unit==='plazas'&&Math.abs(difference)===1?'plaza':unit));
 });
 if(!after.problema){
  const name=sel==='color'?palette[paintings.indexOf(car.color)]:piece(car,sel==='ruedas'&&localAxes==='traseras'?'traseras':sel)?.[0];
  txt('observacion',(Object.keys(patch).length>2?'Nuevo diseño':name||'Pieza retirada')+' · '+(changes.join('   ·   ')||guide[sel]));
 }
}
$('undo').onclick=()=>{if(historyLog.length){car=historyLog.pop();recordAudio();view()}};
$('clear').onclick=()=>{let a={};for(let k of keys)a[k]=['carga','extra'].includes(k)?0:['tanque','cambio'].includes(k)?1:-1;sel='chasis';subsection=false;update(a);view();message('Empieza por un chasis. Puedes deshacer el cambio.')};
$('angle').onclick=()=>{subsection=!subsection;txt('angle',subsection?'Juntar piezas':'Separar piezas');txt('observacion',subsection?'Toca una etiqueta para cambiar esa parte del auto.':guide[sel]);draw()};
const guide={
chasis:'El chasis sostiene todas las piezas. Compara su límite con el peso del auto.',
cabina:'¿Cuántas personas viajan delante? La cabina de rescate tiene una puerta especial.',
motor:'Un motor más potente sube mejor. Un motor grande también añade peso y consume más.',
ruedas:'Elige ambos ejes o cambia solo el delantero o el trasero. Los dos deben soportar todo el peso.',
carga:'Elige qué llevar. Mira cómo cambia el peso y si el chasis aguanta.',
extra:'El escudo protege en la cantera. El alerón reduce la resistencia del aire.',
tanque:'Más litros permiten ir más lejos, pero el depósito también pesa.',
cambio:'Usa fuerza para arrancar en cuestas o velocidad para sacar partido a una recta.',
color:'Prueba tu color favorito. La pintura no cambia los resultados.'
};
function mini(canvas,a,x=0,y=0,w=720,h=290){
 const c=canvas.getContext('2d'),k=Math.min(canvas.width/w,canvas.height/h);
 c.clearRect(0,0,canvas.width,canvas.height);c.save();c.translate((canvas.width-w*k)/2-x*k,(canvas.height-h*k)/2-y*k);c.scale(k,k);
 drawCar(c,a,1,.3,0);c.restore()
}
function viewPiece(k,i,canvas){
 let a={...baseCar,cabina:-1,carga:-1,chasis:-1,motor:-1,ruedas:-1,traseras:-1,extra:-1,color:car.color};
 a[k]=i;let box=[0,0,720,290];
 if(k==='cabina')box=[290,10,256,207];
 if(k==='carga'&&i!==0)box=[-22,-5,380,235];
 if(k==='motor')box=[465,50,250,181];
 if(k==='ruedas')box=[471,151,221,151];
 if(k==='chasis'){a.ruedas=1;a.traseras=1;box=[0,115,720,184]}
 if(k==='extra'){a.cabina=1;a.chasis=0;a.motor=1;a.carga=1}
 if((k==='carga'||k==='extra')&&i===0){a.chasis=1;a.ruedas=a.traseras=1;a.cabina=0;a.motor=0}
 mini(canvas,a,...box)
}
const palette=['Rojo','Naranja','Verde','Azul','Violeta','Rosa','Marfil','Grafito'];
function iconName(k,i){
 if(k==='color')return '<div class="swatch" style="background:'+paintings[i]+'"></div>';
 if(k==='cambio')return '<svg viewBox="0 0 130 74">'+[0,1].map((j)=>{
 let r=j===0?19+i*5:29-i*5;
 return '<g transform="translate('+(j?91:38)+' 37)" stroke="#163c45" stroke-width="2.4" fill="'+(j?'#ffb746':'#93c5bd')+'">'+Array.from({length:12},(_,n)=>'<rect x="-4" y="'+(-r-4)+'" width="8" height="9" rx="1" transform="rotate('+n*30+')"/>').join('')+'<circle r="'+r+'"/><circle r="'+(r*.58)+'" fill="#fdf4d7"/><circle r="6" fill="#365a60"/></g>'}).join('')+'</svg>';
 if(k==='tanque')return '<svg viewBox="0 0 130 74"><g stroke="#133d46" stroke-width="3" transform="translate('+(20-i*8)+' 0)"><rect x="13" y="7" width="26" height="9" rx="2" fill="#b86428"/><rect x="6" y="15" width="'+(72+16*i)+'" height="52" rx="11" fill="#298678"/><path d="M15 26h49" stroke="#94d8c6" stroke-linecap="round"/><rect x="20" y="33" width="'+(44+16*i)+'" height="25" fill="#fae8bd" rx="3"/><text x="'+(42+8*i)+'" y="51" text-anchor="middle" stroke="none" fill="#163844" font-size="17" font-weight="bold">'+catalog.tanque[i][3]+' L</text></g></svg>';
 return '<canvas width="334" height="152"></canvas>'
}
function choose(i){
 if(!Number.isInteger(i)||i < (sel==='color'?0:-1)||i>=(sel==='color'?paintings.length:catalog[sel].length))return;
 if(sel==='ruedas')update(localAxes==='ambos'?{ruedas:i,traseras:i}:{[localAxes]:i});
 else update({[sel]:sel==='color'?paintings[i]:i});
}
function select(k){if(k==='traseras'||k==='ruedas'){localAxes=k==='traseras'?'traseras':'ambos';k='ruedas'}sel=k;view()}
function badge(k){
 const stroke={
 chasis:'M2 14h20v3H2z M5 14V9h14v5 M7 17v2m10-2v2',
 cabina:'M3 18V6h11l7 8v4z M4 13h16 M11 6v7',
 motor:'M3 9h3l2-3h8l2 3h3v9H7l-2-3H3z M9 3h6 M12 3v3 M13 9l-3 4h4l-2 3',
 ruedas:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 carga:'M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10 M8 5l9 4v4',
 extra:'M4 20l9-9a6 6 0 0 1 7-8l-4 4 2 2 4-4a6 6 0 0 1-7 8L6 22z',
 tanque:'M4 20V4h11v16z M5 11h9 M15 14h3v3q3 3 3-1V9l-3-3',
 cambio:'M4 5v14 M12 5v14 M20 5v7H4',
 color:'M12 2Q5 11 5 15a7 7 0 0 0 14 0q0-4-7-13z M9 15l2 3'
 }[k];
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="'+stroke+'"/></svg>';
}
function placeList(){
 cancelDrag();
 let tabs=$('tabs'),itemList=$('items');tabs.innerHTML='';itemList.innerHTML='';
 for(let k of Object.keys(names)){
  if(k==='traseras')continue;
  const b=document.createElement('button');b.dataset.familia=k;b.className='tab'+(sel===k?' active':'');b.setAttribute('aria-pressed',sel===k);
  b.innerHTML=badge(k)+names[k]+(car[k]===-1||k==='ruedas'&&car.traseras===-1?' <b>!</b>':'');b.onclick=e=>{
   select(k);
   if(e?.detail===0)$('tabs').querySelector('[data-familia="'+k+'"]').focus()
  };tabs.append(b)
 }
 if(!['color','tanque','cambio'].includes(sel)){
  let b=document.createElement('button');b.id='remove';b.textContent='Quitar pieza';b.onclick=()=>choose(['carga','extra'].includes(sel)?0:-1);tabs.append(b)
 }
 if(sel==='ruedas'){
  let axes=document.createElement('div');axes.id='axes';
  for(let [key,label] of [['ambos','Ambos ejes'],['ruedas','Delantero'],['traseras','Trasero']]){
   const b=document.createElement('button');b.className='ax'+(localAxes===key?' on':'');b.textContent=label;b.onclick=e=>{localAxes=key;view();if(e?.detail===0)$('axes').querySelector('.on').focus()};axes.append(b)
  }itemList.append(axes)
 }
 const cat=sel==='color'?palette.map(v=>[v,'']):catalog[sel];
 cat.forEach(([title,detail],i)=>{
  const b=document.createElement('button');
  let on=sel==='color'?car.color===paintings[i]:sel==='ruedas'?(localAxes==='ambos'?car.ruedas===i&&car.traseras===i:car[localAxes]===i):car[sel]===i;
  b.dataset.indice=i;b.className='item'+(on?' on':'');b.setAttribute('aria-pressed',on);b.innerHTML=iconName(sel,i)+'<b>'+title+'</b><span>'+detail+'</span>';
  if(b.querySelector('canvas'))viewPiece(sel,i,b.querySelector('canvas'));
  b.onclick=e=>{
   if(dragged)return;
   choose(i);
   if(e?.detail===0)$('items').querySelector('[data-indice="'+i+'"]')?.focus()
  };
  b.onpointerdown=e=>{if(e.button!==0)return;dragged=false;if(drag)return;drag={sel,ejes:localAxes,i,title,x:e.clientX,y:e.clientY,pid:e.pointerId};if(b.hasPointerCapture?.(e.pointerId)===false&&e.isTrusted)b.setPointerCapture(e.pointerId)};b.onlostpointercapture=()=>{if(drag)cancelDrag()};
  itemList.append(b)
 })
}
let drag=null,dragged=false;
function cancelDrag(){drag=null;dragged=false;shown('drag',false);$('bay').classList.remove('drop')}
window.addEventListener('blur',cancelDrag);
function inside(e){let b=$('vehicle').getBoundingClientRect();return e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<b.bottom}
window.addEventListener('pointermove',e=>{
 if(!drag||drag.pid!==e.pointerId)return;
 if(!dragged&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<8)return;
 const g=$('drag');
 if(!dragged){g.innerHTML=iconName(sel,drag.i)+esc(drag.title);if(g.querySelector('canvas'))viewPiece(sel,drag.i,g.querySelector('canvas'));dragged=true;shown('drag',true)}
 g.style.transform='translate('+(e.clientX+7)+'px,'+(e.clientY-29)+'px)';$('bay').classList.toggle('drop',inside(e))
});
function release(e){
 if(!drag||e.pointerId!==drag.pid)return;
 if(drag.sel!==sel||drag.ejes!==localAxes){cancelDrag();return}
 const i=drag.i;drag=null;shown('drag',false);$('bay').classList.remove('drop');
 if(dragged&&e.type==='pointerup'&&inside(e))choose(i);setTimeout(()=>dragged=false,0)
}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
$('vehicle').onclick=e=>{
 const b=$('vehicle').getBoundingClientRect(),u=884*(e.clientX-b.left)/b.width,v=346*(e.clientY-b.top)/b.height;
 if(subsection){
  const label=captions().find(([,x,y])=>Math.abs(x-u)<82&&Math.abs(y-v)<16);
  if(label)return select(label[0]);
 }
 const scale=.88-.22*opening,x=(u-442)/scale+360,y=(v-44-52*opening)/scale;
 if(car.extra===1&&x<160&&y<135||car.extra===2&&x>670||car.extra===3&&x>395&&x<485&&y<70)return select('extra');
 if(y>193&&(x<263||x>471)){sel='ruedas';localAxes=x<263?'traseras':'ruedas';view()}
 else select(y>178?'chasis':x<320?'carga':x<500?'cabina':x<649?'motor':'extra')
};
const withoutAnimation=matchMedia('(prefers-reduced-motion: reduce)');
let opening=0,animationBench=0;
function captions(){
 return [
  ['carga',200,82,259,151],['cabina',420,82,493,162],['motor',660,82,646,136],
  ['traseras',177,265,253,257],['chasis',443,270,447,226],['ruedas',706,265,636,257]
 ];
}
function draw(assembly=false){
 cancelAnimationFrame(animationBench);
 const c=$('vehicle').getContext('2d'),startPoint=performance.now(),sourceOrigin=opening,destination=subsection?1:0;
 function frameBench(now){
  const p=withoutAnimation.matches||(!assembly&&destination===sourceOrigin)?1:Math.min(1,Math.max(0,(now-startPoint)/420));
  opening=sourceOrigin+(destination-sourceOrigin)*(1-(1-p)**3);
  c.setTransform(1.5,0,0,1.5,0,0);c.clearRect(0,0,884,346);
  const a=opening;
  if(a>0){
   c.fillStyle='rgba(6,44,61,'+a*.85+')';c.fillRect(0,0,884,346);
   c.strokeStyle='rgba(143,227,229,'+a*.17+')';c.beginPath();c.lineWidth=1;
   for(let i=0;i<884;i+=24){c.moveTo(i,0);c.lineTo(i,346)}
   for(let i=0;i<346;i+=24){c.moveTo(0,i);c.lineTo(884,i)}
   c.stroke();
  }
  if(car.chasis!==-1||car.motor!==-1||car.cabina!==-1){
   c.fillStyle='#08202c65';c.beginPath();c.ellipse(441,294-a*15,312-a*74,11,0,0,Math.PI*2);c.fill();
  }
  const scale=.88-.22*a;
  c.save();c.translate(442-360*scale,44+52*a);c.scale(scale,scale);
  drawCar(c,car,p,.12,opening,assembly?sel:'',p);c.restore();
  if(a>.75){
   c.save();c.globalAlpha=(a-.75)*4;c.font='bold 16px Trebuchet MS';c.textAlign='center';
   for(const [k,x,y,endX,endY] of captions()){
    const isActive=k===sel||k==='traseras'&&sel==='ruedas';
    c.beginPath();c.moveTo(x,y);c.lineTo(endX,endY);
    c.strokeStyle='#153846';c.lineWidth=6;c.stroke();c.strokeStyle='#ffda74';c.lineWidth=2;c.stroke();
    c.beginPath();c.arc(endX,endY,5,0,Math.PI*2);c.fillStyle='#ffda74';c.fill();
    c.beginPath();c.roundRect(x-82,y-15,164,30,11);c.fillStyle=isActive?'#ffda74':'#fff6dd';c.fill();
    c.strokeStyle='#113944';c.lineWidth=2;c.stroke();c.fillStyle='#113944';c.fillText(names[k],x,y+5);
   }
   c.restore();
  }else if(car.chasis<0&&car.motor<0&&car.cabina<0&&car.ruedas<0&&car.traseras<0&&car.carga<=0){
   c.fillStyle='#082f3adf';c.beginPath();c.roundRect(226,140,432,67,12);c.fill();c.fillStyle='#fff4cd';
   c.font='bold 22px Trebuchet MS';c.textAlign='center';c.fillText('Elige una pieza o arrástrala aquí',442,181);
  }
  if(p<1)animationBench=requestAnimationFrame(frameBench);
 }
 frameBench(startPoint);
}
