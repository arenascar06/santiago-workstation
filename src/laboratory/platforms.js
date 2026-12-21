
// Use the same units and 1/120 s steps as movement.rs. The workshop must
// also run on devices that block WebAssembly.
function jumpsLocales(){
 let x,y,vy,floor,margin,jump,platforms;
 return {
  reiniciar(px,py){x=px;y=py;vy=0;floor=0;margin=10;jump=0;platforms=[]},
  plataforma(leftEdge,rightEdge,height){if(platforms.length<12&&leftEdge<rightEdge)platforms.push([leftEdge,rightEdge,height])},
  paso(direction,jumpNow){
   if(jumpNow)jump=14;
   if(jump>0&&margin>0){vy=-735;jump=margin=0}
   x=Math.max(40,Math.min(1326,x+Math.sign(direction)*2.8));
   vy=Math.min(900,vy+15);
   let localNext=y+vy/120;
   floor=-1;
   if(vy>=0)for(let i=0;i<platforms.length;i++){
    const [leftEdge,rightEdge,h]=platforms[i];
    if(y<=h&&h<=localNext&&x>=leftEdge-10&&x<=rightEdge+10){
     localNext=h;vy=0;floor=i
    }
   }
   y=localNext;margin=floor>=0?10:Math.max(0,margin-1);jump=Math.max(0,jump-1)
  },
  pos_x:()=>x,pos_y:()=>y,suelo:()=>floor
 }
}
const engineJumps=(()=>{
 if(typeof WebAssembly!=='undefined'){
  try{
   const bytes=Uint8Array.from(atob('@@MOTOR@@'),c=>c.charCodeAt(0));
   return new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports
  }catch{/* The browser can block compilation even if the API is available. */}
 }
 return jumpsLocales()
})();
const zone2=$('zona2');
let caseData=-1;
const savedHub=readSession('central.v1',null);
const record=savedHub&&typeof savedHub==='object'&&!Array.isArray(savedHub)?savedHub:{};
record.casos=Array.isArray(record.casos)?[...new Set(record.casos.filter(i=>Number.isInteger(i)&&mysteries[i]))]:[];
if(!record.pistas||typeof record.pistas!=='object')record.pistas={};
for(const i of mysteries.keys()){
 const cues=record.pistas[i];
 record.pistas[i]=Array.isArray(cues)?[...new Set(cues.filter(n=>[0,1,2].includes(n)))]:[];
}
const jobsFair=['Libera la estrella de papel','Calcula las ruedas del taller móvil','Repara el indicador de calor','Traza la ruta del mensajero','Equilibra la plataforma','Calcula el combustible','Recupera los colores de la feria','Pon en marcha los engranajes','Descifra las luces de Amanda','Organiza las cargas del avión','Ordena el desfile','Ilumina la ventana de Carmen'];
function cases(){
 muteVoice();
 const total=record.casos.length;
 dialogue(`<h2>Enciende las luces de la feria</h2>
 <div class="vistaFeria">${modelFair(record.casos)}</div>
 <div class="guiaFeria"><span><b>1</b> Usa tu invento</span><span><b>2</b> Resuelve el acertijo</span><span><b>3</b> Enciende una luz</span></div>
 <p class="metaFeria">${total?total+' de 12 luces encendidas.':'¡Se fue la luz! Elige un misterio para reparar la feria.'} ${total<3?'Con 3 verás un cometa.':total<6?'Con 6 llega el correo volador.':total<12?'Con 12 verás el espectáculo final.':'¡La feria ya está lista!'}</p>
 <div class="listaCasos">${mysteries.map((m,i)=>`<button class="paso" onclick="enterCaseData(${i})"><span>${i+1}. ${m.titulo}</span><b>${record.casos.includes(i)?'★':record.pistas[i].length===3?'Panel':modelCaseData(i)?record.pistas[i].length+'/3':workshopsCaseData[tools[i][0]]}</b></button>`).join('')}</div>
 ${total?'<button class="encender" onclick="seeFair()">Ver las luces en el laboratorio</button>':''}`)
}
let artworkCaseData,testCaseData,stepCaseData,caseTime;
function enterCaseData(i){
 cancelRunning();clearTimeout(caseTime);muteVoice();closePanel();
 caseData=i;lab.classList.add('investigando');zone2.hidden=false;
 const [j,name,place,action]=tools[i];
 $('casoTitulo').textContent=(i+1)+' · '+mysteries[i].titulo;
 $('lugarCaso').textContent=place;
 $('fondoCaso').style.backgroundPosition=(i%3*50)+'% '+Math.floor(i/3)*100/3+'%';
 drawSantiago(121,0,false,1);$('santiago').style.left='57px';
 $('inventoCaso').className='';$('inventoCaso').style.translate='';$('relato').className='';
 artworkCaseData=modelCaseData(i);
 drawInvention(j,artworkCaseData);
 $('descripcionCaso').textContent=action;
 $('nombreObra').textContent=name+(artworkCaseData&&j===6?' · '+artworkCaseData.path.length+' piezas':'');
 if(record.pendiente===i&&artworkCaseData){delete record.pendiente;saveSession('central.v1',record)}
 refreshHints();
 if(record.pistas[i].length===3){showFinalCaseData();noteCaseData();return}
 if(!artworkCaseData){
  const that=j===7?'Arma el aparato «'+name+'» y supera la prueba.':j===6?'Arma una máquina y completa el recorrido con los ratones.':j===0?'Construye un auto y gana una carrera de misión.':'Construye un avión y completa un vuelo de misión.';
  $('instrumento').innerHTML=`<small>ANTES DE INVESTIGAR</small><h2>Necesitas tu invento</h2><p>${that}</p><button id="fabricar" class="encender" onclick="goToBuild()">Abrir ${workshopsCaseData[j]} →</button>`;
  $('relato').textContent='Al terminar, vuelve al laboratorio y elige «Retomar caso '+(i+1)+'» en Misterios. Tu diseño aparecerá aquí.';
  return
 }
 prepareTest()
}
function refreshHints(){
 const cues=record.pistas[caseData];
 $('libretaCaso').textContent=cues.length===3?'Abrir panel →':'Pistas '+cues.length+' / 3';
 $('libretaCaso').classList.toggle('encender',cues.length===3);
 $('medallasCaso').innerHTML=[0,1,2].map(k=>`<span class="${cues.includes(k)?'lista':''}">${cues.includes(k)?'★':k+1}</span>`).join('');
}
function prepareTest(){
 stepCaseData=[0,1,2].find(k=>!record.pistas[caseData].includes(k));
 testCaseData=newInstrument(caseData,stepCaseData,artworkCaseData);
 paintTest()
}
function paintTest(){
 const {titulo:title,panel,controles:controls,ayuda:localHelp,aviso:notice}=testCaseData;
 $('descripcionCaso').textContent=mysteries[caseData].pruebas[stepCaseData];
 $('instrumento').innerHTML=`<small>PRUEBA ${stepCaseData+1} DE 3</small><h2>${title}</h2><div class="visorCaso">${panel}</div><div class="mandoCaso">${controls}</div>`;
 $('relato').textContent=notice||localHelp;
 $('relato').className=notice?'revisar':'';
 const invention=$('inventoCaso'),v=testCaseData.valor;
 if(caseData===2)invention.classList.toggle('frio',v<40);
 if(caseData===3){
  const car=$('instrumento').querySelector('canvas');
  car.getContext('2d').drawImage(invention.firstChild,0,0,car.width,car.height)
 }
 if(caseData===5)invention.style.translate='0 '+(4-v)*17+'px';
 if(caseData===6){
  const filters=$('instrumento').querySelectorAll('.mandoCaso i');
  invention.querySelector('.bombillaCaso').setAttribute('fill',filters.length===1?getComputedStyle(filters[0]).backgroundColor:'#fff1a4')
 }
}
function showFinalCaseData(){
 $('descripcionCaso').textContent=mysteries[caseData].relato;
 $('instrumento').innerHTML='<h2>¡Ya tienes las tres pistas!</h2><button class="encender" onclick="noteCaseData()">Abrir panel →</button><button onclick="repeatTests()">Volver a investigar</button>';
 $('relato').textContent='Usa lo que descubriste para encender la luz de la feria.';
}
function repeatTests(){
 if(!artworkCaseData){goToBuild();return}
 record.pistas[caseData]=[];saveSession('central.v1',record);refreshHints();prepareTest()
}
$('instrumento').addEventListener('click',e=>{
 const b=e.target.closest('[data-operar]');
 if(caseData<0||!b||b.disabled||!artworkCaseData||panel.open||testCaseData.gana)return;
 const action=b.dataset.operar;
 testCaseData=instrument(caseData,stepCaseData,artworkCaseData,testCaseData,action);
 const {gana:wins,sonido:sound,aviso:notice}=testCaseData;
 effect(notice&&!wins?'error':sound);
 const invention=$('inventoCaso'),j=tools[caseData][0];
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const boost=caseData===3?['translateX(-28px)','translateY(-27px)','translateX(46px)','translateY(18px)'][+action]:
   j===5?'translate(55px,-12px) rotate(-4deg)':j===0?'translateX(45px)':j===7?'rotate(-5deg)':'translateY(-8px)';
  invention.animate([{transform:'none'},{transform:boost},{transform:'none'}],{duration:420})
 }
 paintTest();
 if(!wins){
  const options=[...$('instrumento').querySelectorAll('button:enabled')];
  (options.find(c=>c.dataset.operar===action)||options[0])?.focus({preventScroll:true});return
 }
 record.pistas[caseData].push(stepCaseData);saveSession('central.v1',record);
 refreshHints();effect('pista');
 const m=mysteries[caseData],achievement=caseData===6?hintLamp(stepCaseData,true):`<p>${m.pistas[stepCaseData]}</p>`;
 $('relato').className='hallazgo';
 $('relato').textContent=record.pistas[caseData].length===3?'¡Ya tienes las tres pistas! Ahora úsalas para encender una luz de la feria.':
  'Guardé esta pista en el panel. En la siguiente prueba podrás descubrir otra.';
 $('instrumento').innerHTML=`<div class="premioCaso">★</div><h2>Pista ${stepCaseData+1} de 3${caseData===6?' · Lámpara '+(stepCaseData+1):''}</h2>${achievement}`+
 (record.pistas[caseData].length<3?'<button class="encender" onclick="prepareTest()">Siguiente prueba →</button>':'');
 if(record.pistas[caseData].length===3)caseTime=setTimeout(()=>{
  showFinalCaseData();if(!panel.open)noteCaseData()
 },1150);
});
function mapMessenger(stepList){
 const boxes=['A2','C1','B3'],visited=['A1'];
 let x=0,y=1,error='',crash='';
 for(const [i,keyPress] of stepList.entries()){
  const [dx,dy]={'↑':[0,1],'↓':[0,-1],'←':[-1,0],'→':[1,0]}[keyPress];
  x+=dx;y+=dy;
  const point='ABC'[x]+y;
  if(x<0||x>2||y<1||y>3)error='fuera del mapa';
  else if(boxes.includes(point)){error='caja en '+point;crash=point}
  if(error){error='Paso '+(i+1)+', '+error+'. Pulsa Deshacer.';break}
  visited.push(point)
 }
 const here=visited.at(-1);
 const cells=['A3','B3','C3','A2','B2','C2','A1','B1','C1'].map(p=>{
  const itemBox=boxes.includes(p),current=p===here;
  const className=p===crash?'choque':itemBox?'caja':current?'actual':visited.includes(p)?'huella':'';
  const marker=current?'●':itemBox?'✕':p==='C3'?'★':visited.includes(p)?'•':'';
  return `<span class="${className}" data-casilla="${p}"><b>${p}</b><i aria-hidden="true">${marker}</i></span>`
 }).join('');
 return {error,html:`<div class="cuadriculaCaso">${cells}</div><strong role="status">${error||'● En '+here+' · ★ Meta C3'}</strong>`}
}
function noteCaseData(){
 const m=mysteries[caseData],notes=record.pistas[caseData];
 codeValue=[];
 dialogue(`<h2>${jobsFair[caseData]}</h2><p>${m.relato}</p>
 <div class="anotadas">${caseData===3&&notes.length===3?'<div id="rutaMensajero"></div>':''}${m.pistas.map((v,i)=>{
  if(caseData===6&&notes.includes(i))return `<div class="filaLampara" data-lampara="${i}">Lámpara ${i+1}${hintLamp(i,false)}</div>`;
  return `<p><b>${i+1}</b>　${notes.includes(i)?v:'Resuelve la prueba con tu invento.'}</p>`
 }).join('')}</div>`+
 (notes.length===3?`<b>Completa las casillas en orden para encender la luz ${caseData+1}.</b>
 <div id="secuencia"></div>
 <div class="botonera">${m.teclas.map((k,j)=>`<button data-tecla="${j}" onclick="mark(${j})">${caseData===10?iconParade(k):''}${caseData===6?lensCaseData(j):k}</button>`).join('')}</div>
 <p id="codigo" aria-live="polite">Usa las tres pistas. Puedes cambiar tus respuestas.</p>
 <button onclick="codeValue.pop();paintSequence()">Deshacer</button> <button onclick="noteCaseData()">Borrar</button> <button onclick="helpCaseData()">Ayuda de Howard</button>`:`<button onclick="closePanel()">Seguir buscando</button>`));
 if(notes.length===3)paintSequence()
}
let codeValue=[];
function paintSequence(){
 const m=mysteries[caseData];
 const map=caseData===3?mapMessenger(codeValue):null;
 if(map)$('rutaMensajero').innerHTML=map.html;
 $('secuencia').innerHTML=m.casillas.map((title,i)=>`<span class="${codeValue[i]?'lleno':i===codeValue.length?'actual':''}"><small>${title}</small>${codeValue[i]||'?'}</span>`).join('');
 if(caseData===6)for(const row of $('diario').querySelectorAll('.filaLampara')){
  const i=Number(row.dataset.lampara);
  row.classList.toggle('actual',i===codeValue.length);
  row.querySelector('.vidrioCaso:last-child>span').innerHTML=codeValue[i]?lensCaseData(m.teclas.indexOf(codeValue[i])):'?'
 }
 $('codigo').textContent=map?.error?'Revisa tus flechas antes de seguir.':codeValue.length===m.casillas.length?'Revisando tus respuestas…':
  'Elige la respuesta para «'+m.casillas[codeValue.length]+'» ('+(codeValue.length+1)+' de '+m.casillas.length+').'
}
function helpCaseData(){const t=mysteries[caseData].ayuda;$('codigo').textContent=t;howardHint('pista-'+caseData)}
function mark(j){
 const m=mysteries[caseData];if(codeValue.length>=m.respuesta.length)codeValue=[];
 codeValue.push(m.teclas[j]);paintSequence();
 if(codeValue.length===m.respuesta.length)checkCaseData()
}
function checkCaseData(){
 const m=mysteries[caseData];
 const error=codeValue.findIndex((k,i)=>k!==m.respuesta[i]);
 if(error!==-1){effect('error');
  $('secuencia').children[error].classList.add('incorrecta');
  $('codigo').textContent='Revisa la casilla '+(error+1)+'. '+(caseData===6?'El '+codeValue[error].toLowerCase()+' no está en ambos filtros. Usa Deshacer y busca el color repetido.':m.ayuda);
  return
 }
 effect('logro');
 const newEntry=!record.casos.includes(caseData);
 if(newEntry)record.casos.push(caseData);
 if(typeof logActivity==='function')logActivity('Misterios','caso',caseData,'Resolviste «'+m.titulo+'».');
 const saved=saveSession('central.v1',record);
 const localNext=mysteries.findIndex((_,j)=>!record.casos.includes(j));
 dialogue(`<h2>${newEntry?'¡Encendiste la luz '+(caseData+1)+'!':'¡Lo resolviste otra vez!'}</h2>
 <div class="vistaFeria">${modelFair(record.casos,caseData)}</div>
 <p>${m.final}</p>${caseData===6?'<p class="resultadoLuces">Cada filtro dejó pasar el mismo color que su pareja. '+codeValue.map((c,i)=>(i+1)+' '+lensCaseData(m.teclas.indexOf(c))).join('　')+'</p>':''}<p>${record.casos.length} de 12 luces encendidas. ${saved?'':'El avance es temporal.'}</p>
 <button class="encender" onclick="seeFair()">Ver las luces en el laboratorio</button>
 ${localNext>=0?`<button id="siguienteCaso" onclick="enterCaseData(${localNext})">Siguiente caso</button>`:''}`);
 howardHint('final-'+caseData)
}
function exitCaseData(){
 clearTimeout(caseTime);caseData=-1;closePanel();muteVoice();lab.classList.remove('investigando');zone2.hidden=true;
 $('inventoCaso').innerHTML='';$('inventoCaso').className='';$('instrumento').innerHTML='';refreshLab()
}
window.addEventListener('keydown',e=>{
 if(map||panel.open||lab.hidden||cur!==-1||!$('intro').hidden)return;
 if(caseData<0){if(!e.repeat&&e.code==='Space'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();jumpLab()}return}
 if(e.key==='Escape'){exitCaseData();return}
 if(e.key==='Enter'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();noteCaseData()}
});
