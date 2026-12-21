
// Mismas unidades y pasos de 1/120 s que movimiento.rs. Hay equipos que no
// permiten ejecutar WebAssembly. El resto del taller también funciona allí.
function saltosLocales(){
 let x,y,vy,piso,margen,salto,plataformas;
 return {
  reiniciar(px,py){x=px;y=py;vy=0;piso=0;margen=10;salto=0;plataformas=[]},
  plataforma(izq,der,alto){if(plataformas.length<12&&izq<der)plataformas.push([izq,der,alto])},
  paso(direccion,saltar){
   if(saltar)salto=14;
   if(salto>0&&margen>0){vy=-735;salto=margen=0}
   x=Math.max(40,Math.min(1326,x+Math.sign(direccion)*2.8));
   vy=Math.min(900,vy+15);
   let siguiente=y+vy/120;
   piso=-1;
   if(vy>=0)for(let i=0;i<plataformas.length;i++){
    const [izq,der,h]=plataformas[i];
    if(y<=h&&h<=siguiente&&x>=izq-10&&x<=der+10){
     siguiente=h;vy=0;piso=i
    }
   }
   y=siguiente;margen=piso>=0?10:Math.max(0,margen-1);salto=Math.max(0,salto-1)
  },
  pos_x:()=>x,pos_y:()=>y,suelo:()=>piso
 }
}
const motorSaltos=(()=>{
 if(typeof WebAssembly!=='undefined'){
  try{
   const bytes=Uint8Array.from(atob('@@MOTOR@@'),c=>c.charCodeAt(0));
   return new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports
  }catch{/* El navegador puede bloquear la compilación incluso con la API presente. */}
 }
 return saltosLocales()
})();
const zona2=$('zona2');
let caso=-1;
const guardadoCentral=readSession('central.v1',null);
const registro=guardadoCentral&&typeof guardadoCentral==='object'&&!Array.isArray(guardadoCentral)?guardadoCentral:{};
registro.casos=Array.isArray(registro.casos)?[...new Set(registro.casos.filter(i=>Number.isInteger(i)&&misterios[i]))]:[];
if(!registro.pistas||typeof registro.pistas!=='object')registro.pistas={};
for(const i of misterios.keys()){
 const pistas=registro.pistas[i];
 registro.pistas[i]=Array.isArray(pistas)?[...new Set(pistas.filter(n=>[0,1,2].includes(n)))]:[];
}
const trabajosFeria=['Libera la estrella de papel','Calcula las ruedas del taller móvil','Repara el indicador de calor','Traza la ruta del mensajero','Equilibra la plataforma','Calcula el combustible','Recupera los colores de la feria','Pon en marcha los engranajes','Descifra las luces de Amanda','Organiza las cargas del avión','Ordena el desfile','Ilumina la ventana de Carmen'];
function casos(){
 callar();
 const total=registro.casos.length;
 dialogo(`<h2>Enciende las luces de la feria</h2>
 <div class="vistaFeria">${maquetaFeria(registro.casos)}</div>
 <div class="guiaFeria"><span><b>1</b> Usa tu invento</span><span><b>2</b> Resuelve el acertijo</span><span><b>3</b> Enciende una luz</span></div>
 <p class="metaFeria">${total?total+' de 12 luces encendidas.':'¡Se fue la luz! Elige un misterio para reparar la feria.'} ${total<3?'Con 3 verás un cometa.':total<6?'Con 6 llega el correo volador.':total<12?'Con 12 verás el espectáculo final.':'¡La feria ya está lista!'}</p>
 <div class="listaCasos">${misterios.map((m,i)=>`<button class="paso" onclick="entrarCaso(${i})"><span>${i+1}. ${m.titulo}</span><b>${registro.casos.includes(i)?'★':registro.pistas[i].length===3?'Panel':modeloCaso(i)?registro.pistas[i].length+'/3':talleresCaso[herramientas[i][0]]}</b></button>`).join('')}</div>
 ${total?'<button class="encender" onclick="verFeria()">Ver las luces en el laboratorio</button>':''}`)
}
let obraCaso,pruebaCaso,pasoCaso,tiempoCaso;
function entrarCaso(i){
 cancelarMarcha();clearTimeout(tiempoCaso);callar();cerrarPanel();
 caso=i;lab.classList.add('investigando');zona2.hidden=false;
 const [j,nombre,lugar,accion]=herramientas[i];
 $('casoTitulo').textContent=(i+1)+' · '+misterios[i].titulo;
 $('lugarCaso').textContent=lugar;
 $('fondoCaso').style.backgroundPosition=(i%3*50)+'% '+Math.floor(i/3)*100/3+'%';
 dibujarSantiago(121,0,false,1);$('santiago').style.left='57px';
 $('inventoCaso').className='';$('inventoCaso').style.translate='';$('relato').className='';
 obraCaso=modeloCaso(i);
 dibujarInvento(j,obraCaso);
 $('descripcionCaso').textContent=accion;
 $('nombreObra').textContent=nombre+(obraCaso&&j===6?' · '+obraCaso.path.length+' piezas':'');
 if(registro.pendiente===i&&obraCaso){delete registro.pendiente;saveSession('central.v1',registro)}
 refrescarPistas();
 if(registro.pistas[i].length===3){mostrarFinalCaso();notaCaso();return}
 if(!obraCaso){
  const que=j===7?'Arma el aparato «'+nombre+'» y supera la prueba.':j===6?'Arma una máquina y completa el recorrido con los ratones.':j===0?'Construye un auto y gana una carrera de misión.':'Construye un avión y completa un vuelo de misión.';
  $('instrumento').innerHTML=`<small>ANTES DE INVESTIGAR</small><h2>Necesitas tu invento</h2><p>${que}</p><button id="fabricar" class="encender" onclick="irAConstruir()">Abrir ${talleresCaso[j]} →</button>`;
  $('relato').textContent='Al terminar, vuelve al laboratorio y elige «Retomar caso '+(i+1)+'» en Misterios. Tu diseño aparecerá aquí.';
  return
 }
 prepararPrueba()
}
function refrescarPistas(){
 const pistas=registro.pistas[caso];
 $('libretaCaso').textContent=pistas.length===3?'Abrir panel →':'Pistas '+pistas.length+' / 3';
 $('libretaCaso').classList.toggle('encender',pistas.length===3);
 $('medallasCaso').innerHTML=[0,1,2].map(k=>`<span class="${pistas.includes(k)?'lista':''}">${pistas.includes(k)?'★':k+1}</span>`).join('');
}
function prepararPrueba(){
 pasoCaso=[0,1,2].find(k=>!registro.pistas[caso].includes(k));
 pruebaCaso=nuevoInstrumento(caso,pasoCaso,obraCaso);
 pintarPrueba()
}
function pintarPrueba(){
 const {titulo,panel,controles,ayuda,aviso}=pruebaCaso;
 $('descripcionCaso').textContent=misterios[caso].pruebas[pasoCaso];
 $('instrumento').innerHTML=`<small>PRUEBA ${pasoCaso+1} DE 3</small><h2>${titulo}</h2><div class="visorCaso">${panel}</div><div class="mandoCaso">${controles}</div>`;
 $('relato').textContent=aviso||ayuda;
 $('relato').className=aviso?'revisar':'';
 const invento=$('inventoCaso'),v=pruebaCaso.valor;
 if(caso===2)invento.classList.toggle('frio',v<40);
 if(caso===3){
  const auto=$('instrumento').querySelector('canvas');
  auto.getContext('2d').drawImage(invento.firstChild,0,0,auto.width,auto.height)
 }
 if(caso===5)invento.style.translate='0 '+(4-v)*17+'px';
 if(caso===6){
  const filtros=$('instrumento').querySelectorAll('.mandoCaso i');
  invento.querySelector('.bombillaCaso').setAttribute('fill',filtros.length===1?getComputedStyle(filtros[0]).backgroundColor:'#fff1a4')
 }
}
function mostrarFinalCaso(){
 $('descripcionCaso').textContent=misterios[caso].relato;
 $('instrumento').innerHTML='<h2>¡Ya tienes las tres pistas!</h2><button class="encender" onclick="notaCaso()">Abrir panel →</button><button onclick="repetirPruebas()">Volver a investigar</button>';
 $('relato').textContent='Usa lo que descubriste para encender la luz de la feria.';
}
function repetirPruebas(){
 if(!obraCaso){irAConstruir();return}
 registro.pistas[caso]=[];saveSession('central.v1',registro);refrescarPistas();prepararPrueba()
}
$('instrumento').addEventListener('click',e=>{
 const b=e.target.closest('[data-operar]');
 if(caso<0||!b||b.disabled||!obraCaso||panel.open||pruebaCaso.gana)return;
 const accion=b.dataset.operar;
 pruebaCaso=instrumento(caso,pasoCaso,obraCaso,pruebaCaso,accion);
 const {gana,sonido,aviso}=pruebaCaso;
 efecto(aviso&&!gana?'error':sonido);
 const invento=$('inventoCaso'),j=herramientas[caso][0];
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const impulso=caso===3?['translateX(-28px)','translateY(-27px)','translateX(46px)','translateY(18px)'][+accion]:
   j===5?'translate(55px,-12px) rotate(-4deg)':j===0?'translateX(45px)':j===7?'rotate(-5deg)':'translateY(-8px)';
  invento.animate([{transform:'none'},{transform:impulso},{transform:'none'}],{duration:420})
 }
 pintarPrueba();
 if(!gana){
  const opciones=[...$('instrumento').querySelectorAll('button:enabled')];
  (opciones.find(c=>c.dataset.operar===accion)||opciones[0])?.focus({preventScroll:true});return
 }
 registro.pistas[caso].push(pasoCaso);saveSession('central.v1',registro);
 refrescarPistas();efecto('pista');
 const m=misterios[caso],logro=caso===6?pistaLampara(pasoCaso,true):`<p>${m.pistas[pasoCaso]}</p>`;
 $('relato').className='hallazgo';
 $('relato').textContent=registro.pistas[caso].length===3?'¡Ya tienes las tres pistas! Ahora úsalas para encender una luz de la feria.':
  'Guardé esta pista en el panel. En la siguiente prueba podrás descubrir otra.';
 $('instrumento').innerHTML=`<div class="premioCaso">★</div><h2>Pista ${pasoCaso+1} de 3${caso===6?' · Lámpara '+(pasoCaso+1):''}</h2>${logro}`+
 (registro.pistas[caso].length<3?'<button class="encender" onclick="prepararPrueba()">Siguiente prueba →</button>':'');
 if(registro.pistas[caso].length===3)tiempoCaso=setTimeout(()=>{
  mostrarFinalCaso();if(!panel.open)notaCaso()
 },1150);
});
function mapaMensajero(pasos){
 const cajas=['A2','C1','B3'],visitadas=['A1'];
 let x=0,y=1,error='',choque='';
 for(const [i,tecla] of pasos.entries()){
  const [dx,dy]={'↑':[0,1],'↓':[0,-1],'←':[-1,0],'→':[1,0]}[tecla];
  x+=dx;y+=dy;
  const punto='ABC'[x]+y;
  if(x<0||x>2||y<1||y>3)error='fuera del mapa';
  else if(cajas.includes(punto)){error='caja en '+punto;choque=punto}
  if(error){error='Paso '+(i+1)+', '+error+'. Pulsa Deshacer.';break}
  visitadas.push(punto)
 }
 const aqui=visitadas.at(-1);
 const celdas=['A3','B3','C3','A2','B2','C2','A1','B1','C1'].map(p=>{
  const caja=cajas.includes(p),actual=p===aqui;
  const clase=p===choque?'choque':caja?'caja':actual?'actual':visitadas.includes(p)?'huella':'';
  const marca=actual?'●':caja?'✕':p==='C3'?'★':visitadas.includes(p)?'•':'';
  return `<span class="${clase}" data-casilla="${p}"><b>${p}</b><i aria-hidden="true">${marca}</i></span>`
 }).join('');
 return {error,html:`<div class="cuadriculaCaso">${celdas}</div><strong role="status">${error||'● En '+aqui+' · ★ Meta C3'}</strong>`}
}
function notaCaso(){
 const m=misterios[caso],notas=registro.pistas[caso];
 codigo=[];
 dialogo(`<h2>${trabajosFeria[caso]}</h2><p>${m.relato}</p>
 <div class="anotadas">${caso===3&&notas.length===3?'<div id="rutaMensajero"></div>':''}${m.pistas.map((v,i)=>{
  if(caso===6&&notas.includes(i))return `<div class="filaLampara" data-lampara="${i}">Lámpara ${i+1}${pistaLampara(i,false)}</div>`;
  return `<p><b>${i+1}</b>　${notas.includes(i)?v:'Resuelve la prueba con tu invento.'}</p>`
 }).join('')}</div>`+
 (notas.length===3?`<b>Completa las casillas en orden para encender la luz ${caso+1}.</b>
 <div id="secuencia"></div>
 <div class="botonera">${m.teclas.map((k,j)=>`<button data-tecla="${j}" onclick="marcar(${j})">${caso===10?iconoDesfile(k):''}${caso===6?lenteCaso(j):k}</button>`).join('')}</div>
 <p id="codigo" aria-live="polite">Usa las tres pistas. Puedes cambiar tus respuestas.</p>
 <button onclick="codigo.pop();pintarSecuencia()">Deshacer</button> <button onclick="notaCaso()">Borrar</button> <button onclick="ayudaCaso()">Ayuda de Howard</button>`:`<button onclick="cerrarPanel()">Seguir buscando</button>`));
 if(notas.length===3)pintarSecuencia()
}
let codigo=[];
function pintarSecuencia(){
 const m=misterios[caso];
 const mapa=caso===3?mapaMensajero(codigo):null;
 if(mapa)$('rutaMensajero').innerHTML=mapa.html;
 $('secuencia').innerHTML=m.casillas.map((titulo,i)=>`<span class="${codigo[i]?'lleno':i===codigo.length?'actual':''}"><small>${titulo}</small>${codigo[i]||'?'}</span>`).join('');
 if(caso===6)for(const fila of $('diario').querySelectorAll('.filaLampara')){
  const i=Number(fila.dataset.lampara);
  fila.classList.toggle('actual',i===codigo.length);
  fila.querySelector('.vidrioCaso:last-child>span').innerHTML=codigo[i]?lenteCaso(m.teclas.indexOf(codigo[i])):'?'
 }
 $('codigo').textContent=mapa?.error?'Revisa tus flechas antes de seguir.':codigo.length===m.casillas.length?'Revisando tus respuestas…':
  'Elige la respuesta para «'+m.casillas[codigo.length]+'» ('+(codigo.length+1)+' de '+m.casillas.length+').'
}
function ayudaCaso(){const t=misterios[caso].ayuda;$('codigo').textContent=t;pistaHoward('pista-'+caso)}
function marcar(j){
 const m=misterios[caso];if(codigo.length>=m.respuesta.length)codigo=[];
 codigo.push(m.teclas[j]);pintarSecuencia();
 if(codigo.length===m.respuesta.length)comprobarCaso()
}
function comprobarCaso(){
 const m=misterios[caso];
 const error=codigo.findIndex((k,i)=>k!==m.respuesta[i]);
 if(error!==-1){efecto('error');
  $('secuencia').children[error].classList.add('incorrecta');
  $('codigo').textContent='Revisa la casilla '+(error+1)+'. '+(caso===6?'El '+codigo[error].toLowerCase()+' no está en ambos filtros. Usa Deshacer y busca el color repetido.':m.ayuda);
  return
 }
 efecto('logro');
 const nueva=!registro.casos.includes(caso);
 if(nueva)registro.casos.push(caso);
 if(typeof anotarActividad==='function')anotarActividad('Misterios','caso',caso,'Resolviste «'+m.titulo+'».');
 const guardado=saveSession('central.v1',registro);
 const siguiente=misterios.findIndex((_,j)=>!registro.casos.includes(j));
 dialogo(`<h2>${nueva?'¡Encendiste la luz '+(caso+1)+'!':'¡Lo resolviste otra vez!'}</h2>
 <div class="vistaFeria">${maquetaFeria(registro.casos,caso)}</div>
 <p>${m.final}</p>${caso===6?'<p class="resultadoLuces">Cada filtro dejó pasar el mismo color que su pareja. '+codigo.map((c,i)=>(i+1)+' '+lenteCaso(m.teclas.indexOf(c))).join('　')+'</p>':''}<p>${registro.casos.length} de 12 luces encendidas. ${guardado?'':'El avance es temporal.'}</p>
 <button class="encender" onclick="verFeria()">Ver las luces en el laboratorio</button>
 ${siguiente>=0?`<button id="siguienteCaso" onclick="entrarCaso(${siguiente})">Siguiente caso</button>`:''}`);
 pistaHoward('final-'+caso)
}
function salirCaso(){
 clearTimeout(tiempoCaso);caso=-1;cerrarPanel();callar();lab.classList.remove('investigando');zona2.hidden=true;
 $('inventoCaso').innerHTML='';$('inventoCaso').className='';$('instrumento').innerHTML='';refrescarLab()
}
window.addEventListener('keydown',e=>{
 if(mapa||panel.open||lab.hidden||cur!==-1||!$('intro').hidden)return;
 if(caso<0){if(!e.repeat&&e.code==='Space'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();saltoLab()}return}
 if(e.key==='Escape'){salirCaso();return}
 if(e.key==='Enter'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();notaCaso()}
});
