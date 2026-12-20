const $=id=>document.getElementById(id);
const activo=()=>window.parent!==window&&typeof parent.progress==='function';
const alInicio=()=>{if(activo())parent.home();else location.href='../Inicio.html'};
const txt=(id,v)=>$(id).textContent=v;
const shown=(id,b)=>$(id).hidden=!b;
const f=(x,d=1)=>Number(x).toFixed(d).replace('.',',');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const llave='TallerRemake.garaje.v1';
let local=true;
function leer(){
 try{
 const s=localStorage.getItem(llave);if(!s)return {};
 try{const o=JSON.parse(s);if(o&&typeof o==='object'&&!Array.isArray(o))return o}catch(e){}
 localStorage.setItem(llave+'.respaldo.'+Date.now(),s);return {};
 }catch(e){local=false;return {}}
}
function organizado(a){
 const r={...baseAuto};if(!a)return r;
 for(let k of claves)if(Number.isInteger(a[k])&&a[k]>=-1&&a[k]<catalogo[k].length)r[k]=a[k];
 if(pinturas.includes(a.color))r.color=a.color;return r;
}
const raw=leer();
let auto=organizado(raw.auto),id=Number.isInteger(raw.id)&&misiones[raw.id]?raw.id:0,sel='chasis',ejes='ambos',apart=false,voz=false;
const victorias=Array.from({length:5},(_,i)=>!!raw.victorias?.[i]||!!(activo()&&parent.progress(0)[i]));
const notas=Array.isArray(raw.notas)?raw.notas.slice(0,6).map(o=>o&&o.a&&[o.s,o.pico,o.uso,o.kg].every(Number.isFinite)?{...o,a:organizado(o.a)}:null):[];
function dic(o){return !o||typeof o!=='object'||Array.isArray(o)?{}:Object.fromEntries(Object.entries(o).filter(([k,v])=>/^[0-5](?:\.[0-5]){8}$/.test(k)&&Number.isInteger(v)&&v>0&&v<=63))}
const fotos=Array.from({length:6},(_,i)=>raw.fotos?.[i]?.auto?{nombre:String(raw.fotos[i].nombre).slice(0,25),auto:organizado(raw.fotos[i].auto)}:null);
const huellas=dic(raw.huellas);
const marcas=dic(raw.marcas);
let manual=!!raw.manual,ritmo=[1,4,8].includes(raw.ritmo)?raw.ritmo:4;
function grabar(){
 if(!local)return;
 try{localStorage.setItem(llave,JSON.stringify({auto,id,victorias,huellas,marcas,fotos,notas,manual,ritmo}));local=true}catch(e){local=false}
}
let temporizador;
function mensaje(t){clearTimeout(temporizador);txt('toast',t);shown('toast',true);temporizador=setTimeout(()=>shown('toast',false),3400)}
function ajustar(){$('app').style.transform='translate(-50%,-50%) scale('+Math.min(innerWidth/1366,innerHeight/768)+')'}
window.addEventListener('resize',ajustar);ajustar();
let aud,osc,gain;
function audio(){
 if(!voz||!window.AudioContext)return;
 try{if(!aud)aud=new AudioContext();if(aud.state==='suspended')aud.resume()}catch(e){voz=false}
}
function bip(n=520,d=.1,vol=.085){
 audio();if(!voz||!aud)return;
 const s=aud.createOscillator(),g=aud.createGain();s.type='sine';s.frequency.value=n;s.connect(g);g.connect(aud.destination);
 g.gain.setValueAtTime(vol,aud.currentTime);g.gain.exponentialRampToValueAtTime(.0001,aud.currentTime+d);s.start();s.stop(aud.currentTime+d)
}
function motorSonido(vel){
 if(!voz||vel<0){if(osc){osc.stop();osc=null}return}
 audio();if(!aud)return;
 if(!osc){osc=aud.createOscillator();gain=aud.createGain();osc.type='triangle';osc.connect(gain);gain.connect(aud.destination);gain.gain.value=.037;osc.start()}
 osc.frequency.setTargetAtTime(44+(vel*2.8)%85,aud.currentTime,.09)
}
$('sound').onclick=$('audio').onclick=()=>{voz=!voz;txt('sound','Sonido · '+(voz?'Sí':'No'));txt('audio',$('sound').textContent);motorSonido(-1);bip(660)};
const historial=[];
function actualizar(patch){
 const ant=JSON.stringify(auto),nuevo={...auto,...patch};if(ant===JSON.stringify(nuevo))return;
 historial.push({...auto});if(historial.length>36)historial.shift();auto=nuevo;bip();grabar();vista()
}
$('undo').onclick=()=>{if(historial.length){auto=historial.pop();grabar();vista()}};
$('clear').onclick=()=>{let a={};for(let k of claves)a[k]=['carga','extra'].includes(k)?0:['tanque','cambio'].includes(k)?1:-1;sel='chasis';apart=false;actualizar(a);vista();mensaje('Empieza por un chasis. Puedes deshacer el cambio.')};
$('angle').onclick=()=>{apart=!apart;txt('angle',apart?'Juntar piezas':'Separar piezas');dibujar()};
const guia={
chasis:'El chasis sostiene todas las piezas. Compara su límite con el peso del auto.',
cabina:'¿Cuántas personas viajan delante? La cabina de rescate tiene una puerta especial.',
motor:'Un motor más potente sube mejor. Un motor grande también añade peso y consume más.',
ruedas:'Cambia ambos pares juntos o elige un eje. Comprueba el peso en ambos. En los camiones los ejes traseros van juntos.',
carga:'Elige qué llevar. Mira cómo cambia el peso y si el chasis aguanta.',
extra:'El escudo protege en la cantera. El alerón reduce la resistencia del aire.',
tanque:'Más litros permiten ir más lejos, pero el depósito también pesa.',
cambio:'Usa fuerza para arrancar en cuestas o velocidad para sacar partido a una recta.',
color:'Prueba tu color favorito. La pintura no cambia los resultados.'
};
function mini(canvas,a,x=0,y=0,w=720,h=290){
 const c=canvas.getContext('2d'),k=Math.min(canvas.width/w,canvas.height/h);
 c.clearRect(0,0,canvas.width,canvas.height);c.save();c.translate((canvas.width-w*k)/2-x*k,(canvas.height-h*k)/2-y*k);c.scale(k,k);
 pintarAuto(c,a,1,.3,0);c.restore()
}
function vistaPieza(k,i,canvas){
 let a={...baseAuto,cabina:-1,carga:-1,chasis:-1,motor:-1,ruedas:-1,traseras:-1,extra:-1,color:auto.color};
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
const paleta=['Rojo','Naranja','Verde','Azul','Violeta','Rosa','Marfil','Grafito'];
function icono(k,i){
 if(k==='color')return '<div class="swatch" style="background:'+pinturas[i]+'"></div>';
 if(k==='cambio')return '<svg viewBox="0 0 130 74">'+[0,1].map((j)=>{
 let r=j===0?19+i*5:29-i*5;
 return '<g transform="translate('+(j?91:38)+' 37)" stroke="#163c45" stroke-width="2.4" fill="'+(j?'#ffb746':'#93c5bd')+'">'+Array.from({length:12},(_,n)=>'<rect x="-4" y="'+(-r-4)+'" width="8" height="9" rx="1" transform="rotate('+n*30+')"/>').join('')+'<circle r="'+r+'"/><circle r="'+(r*.58)+'" fill="#fdf4d7"/><circle r="6" fill="#365a60"/></g>'}).join('')+'</svg>';
 if(k==='tanque')return '<svg viewBox="0 0 130 74"><g stroke="#133d46" stroke-width="3" transform="translate('+(20-i*8)+' 0)"><rect x="13" y="7" width="26" height="9" rx="2" fill="#b86428"/><rect x="6" y="15" width="'+(72+16*i)+'" height="52" rx="11" fill="#298678"/><path d="M15 26h49" stroke="#94d8c6" stroke-linecap="round"/><rect x="20" y="33" width="'+(44+16*i)+'" height="25" fill="#fae8bd" rx="3"/><text x="'+(42+8*i)+'" y="51" text-anchor="middle" stroke="none" fill="#163844" font-size="17" font-weight="bold">'+catalogo.tanque[i][3]+' L</text></g></svg>';
 return '<canvas width="334" height="152"></canvas>'
}
function elegir(i){
 if(!Number.isInteger(i)||i < (sel==='color'?0:-1)||i>=(sel==='color'?pinturas.length:catalogo[sel].length))return;
 if(sel==='ruedas')actualizar(ejes==='ambos'?{ruedas:i,traseras:i}:{[ejes]:i});
 else actualizar({[sel]:sel==='color'?pinturas[i]:i});
}
function select(k){if(k==='traseras'||k==='ruedas'){ejes=k==='traseras'?'traseras':'ambos';k='ruedas'}sel=k;vista()}
function ponerLista(){
 cancelarArrastre();
 let tabs=$('tabs'),lista=$('items');tabs.innerHTML='';lista.innerHTML='';
 for(let k of Object.keys(nombres)){
  if(k==='traseras')continue;
  const b=document.createElement('button');b.className='tab'+(sel===k?' active':'');b.setAttribute('aria-pressed',sel===k);
  b.innerHTML=nombres[k]+(auto[k]===-1||k==='ruedas'&&auto.traseras===-1?' <b>!</b>':'');b.onclick=()=>select(k);tabs.append(b)
 }
 if(!['color','tanque','cambio'].includes(sel)){
  let b=document.createElement('button');b.id='remove';b.textContent='Quitar pieza';b.onclick=()=>elegir(['carga','extra'].includes(sel)?0:-1);tabs.append(b)
 }
 if(sel==='ruedas'){
  let axes=document.createElement('div');axes.id='axes';
  for(let [key,label] of [['ambos','Ambos ejes'],['ruedas','Delantero'],['traseras','Trasero']]){
   const b=document.createElement('button');b.className='ax'+(ejes===key?' on':'');b.textContent=label;b.onclick=()=>{ejes=key;ponerLista()};axes.append(b)
  }lista.append(axes)
 }
 const cat=sel==='color'?paleta.map(v=>[v,'']):catalogo[sel];
 cat.forEach(([title,detail],i)=>{
  const b=document.createElement('button');
  let on=sel==='color'?auto.color===pinturas[i]:sel==='ruedas'?(ejes==='ambos'?auto.ruedas===i&&auto.traseras===i:auto[ejes]===i):auto[sel]===i;
  b.className='item'+(on?' on':'');b.setAttribute('aria-pressed',on);b.innerHTML=icono(sel,i)+'<b>'+title+'</b><span>'+detail+'</span>';
  if(b.querySelector('canvas'))vistaPieza(sel,i,b.querySelector('canvas'));
  b.onclick=()=>{if(!dragged)elegir(i)};
  b.onpointerdown=e=>{if(e.button!==0)return;dragged=false;if(arrastre)return;arrastre={sel,ejes,i,title,x:e.clientX,y:e.clientY,pid:e.pointerId};if(b.hasPointerCapture?.(e.pointerId)===false&&e.isTrusted)b.setPointerCapture(e.pointerId)};b.onlostpointercapture=()=>{if(arrastre)cancelarArrastre()};
  lista.append(b)
 })
}
let arrastre=null,dragged=false;
function cancelarArrastre(){arrastre=null;dragged=false;shown('drag',false);$('bay').classList.remove('drop')}
window.addEventListener('blur',cancelarArrastre);
function dentro(e){let b=$('vehicle').getBoundingClientRect();return e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<b.bottom}
window.addEventListener('pointermove',e=>{
 if(!arrastre||arrastre.pid!==e.pointerId)return;
 if(!dragged&&Math.hypot(arrastre.x-e.clientX,arrastre.y-e.clientY)<8)return;
 const g=$('drag');
 if(!dragged){g.innerHTML=icono(sel,arrastre.i)+esc(arrastre.title);if(g.querySelector('canvas'))vistaPieza(sel,arrastre.i,g.querySelector('canvas'));dragged=true;shown('drag',true)}
 g.style.transform='translate('+(e.clientX+7)+'px,'+(e.clientY-29)+'px)';$('bay').classList.toggle('drop',dentro(e))
});
function soltar(e){
 if(!arrastre||e.pointerId!==arrastre.pid)return;
 if(arrastre.sel!==sel||arrastre.ejes!==ejes){cancelarArrastre();return}
 const i=arrastre.i;arrastre=null;shown('drag',false);$('bay').classList.remove('drop');
 if(dragged&&e.type==='pointerup'&&dentro(e))elegir(i);setTimeout(()=>dragged=false,0)
}
window.addEventListener('pointerup',soltar);window.addEventListener('pointercancel',soltar);
$('vehicle').onclick=e=>{
 const b=$('vehicle').getBoundingClientRect(),x=(884*(e.clientX-b.left)/b.width-125)/.88,y=(346*(e.clientY-b.top)/b.height-44)/.88;
 if(y>193&&(x<263||x>471)){sel='ruedas';ejes=x<263?'traseras':'ruedas';vista()}
 else select(y>178?'chasis':x<320?'carga':x<500?'cabina':x<649?'motor':'extra')
};
function dibujar(){
 let c=$('vehicle').getContext('2d');c.setTransform(1.5,0,0,1.5,0,0);c.clearRect(0,0,884,346);
 if(auto.chasis!==-1||auto.motor!==-1||auto.cabina!==-1){c.fillStyle='#08202c65';c.beginPath();c.ellipse(441,294,312,11,0,0,Math.PI*2);c.fill()}
 c.save();c.translate(125,44);c.scale(.88,.88);pintarAuto(c,auto,1,.12,apart?1:0);c.restore();
 if(auto.chasis<0&&auto.motor<0&&auto.cabina<0&&auto.ruedas<0&&auto.traseras<0&&auto.carga<=0){c.fillStyle='#082f3adf';c.beginPath();c.roundRect(226,140,432,67,12);c.fill();c.fillStyle='#fff4cd';c.font='bold 22px Trebuchet MS';c.textAlign='center';c.fillText('Elige una pieza o arrástrala aquí',442,181)}
}
