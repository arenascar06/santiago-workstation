
const motorSaltos=new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob('@@MOTOR@@'),c=>c.charCodeAt(0)))).exports;
const zona2=$('zona2'),piso2=$('pasarela'),keys2=new Set();
let caso=-1,simRaf=0,resto=0,ultimaVez=0,ultimaPintura=0,saltar=false,orientacion=1,plataformas=[],papeles=[],movil=false;
const guardadoCentral=readSession('central.v1',null);
const registro=guardadoCentral&&typeof guardadoCentral==='object'&&!Array.isArray(guardadoCentral)?guardadoCentral:{};
registro.casos=Array.isArray(registro.casos)?[...new Set(registro.casos.filter(i=>Number.isInteger(i)&&misterios[i]))]:[];
if(!registro.pistas||typeof registro.pistas!=='object')registro.pistas={};
for(const i of misterios.keys()){
 const pistas=registro.pistas[i];
 registro.pistas[i]=Array.isArray(pistas)?[...new Set(pistas.filter(n=>[0,1,2].includes(n)))]:[];
}
function escenario(i){
 const ruta=[[0,1366,662]];
 const inicio=170+i%3*20;
 for(let k=0;k<5;k++){
  const h= k===4?310+(i%2)*80:550-[0,101,198,300][k]+(k===1&&i%2?22:0);
  const izq=inicio+202*k;
  ruta.push([izq,izq+154-(i%4)*9,h])
 }
 if(i%2)for(let j=1;j<ruta.length;j++){
  let [a,b,y]=ruta[j];ruta[j]=[1366-b,1366-a,y]
 }
 return ruta
}
const trabajosFeria=['Libera la estrella de papel','Calcula las ruedas del taller móvil','Repara el indicador de calor','Traza la ruta del mensajero','Equilibra la plataforma','Calcula el combustible','Recupera los colores de la feria','Pon en marcha los engranajes','Descifra las luces de Amanda','Organiza las cargas del avión','Ordena el desfile','Ilumina la ventana de Carmen'];
function casos(){
 detenerSaltos();callar();
 const total=registro.casos.length;
 dialogo(`<h2>Enciende las luces de la feria</h2>
 <div class="vistaFeria">${maquetaFeria(registro.casos)}</div>
 <div class="guiaFeria"><span><b>1</b> Busca 3 sobres</span><span><b>2</b> Resuelve el acertijo</span><span><b>3</b> Enciende una luz</span></div>
 <p class="metaFeria">${total?total+' de 12 luces encendidas.':'¡Se fue la luz! Elige un misterio para reparar la feria.'} ${total<3?'Con 3 verás un cometa.':total<6?'Con 6 llega el correo volador.':total<12?'Con 12 verás el espectáculo final.':'¡La feria ya está lista!'}</p>
 <div class="listaCasos">${misterios.map((m,i)=>`<button class="paso" onclick="entrarCaso(${i})"><span>${i+1}. ${m.titulo}</span><b>${registro.casos.includes(i)?'★':registro.pistas[i].length===3?'Panel':registro.pistas[i].length+'/3'}</b></button>`).join('')}</div>
 ${total?'<button class="encender" onclick="verFeria()">Ver las luces en el taller</button>':''}`)
}
function entrarCaso(i){
 cancelarMarcha();detenerSaltos();callar();cerrarPanel();
 caso=i;const m=misterios[i];lab.classList.add('investigando');zona2.hidden=false;
 plataformas=escenario(i);const ids=i%3===0?[1,3,5]:i%3===1?[2,4,5]:[1,2,4];
 papeles=ids.map(j=>{let [a,b,y]=plataformas[j];return [(a+b)/2,y,j]});
 
 $('casoTitulo').textContent=(i+1)+' · '+m.titulo;
 $('relato').innerHTML='<b>Luz '+(i+1)+' · '+trabajosFeria[i]+'</b> Recoge 3 sobres para abrir el panel de la feria.';
 piso2.innerHTML=plataformas.slice(1).map(([a,b,y])=>`<i style="left:${a}px;top:${y}px;width:${b-a}px"></i>`).join('')+
  papeles.map(([x,y],n)=>`<b id="pista${n}" data-n="${n+1}" style="left:${x-20}px;top:${y-52}px">✉</b>`).join('');
 motorSaltos.reiniciar(i%2?1285:80,662);
 for(const piso of plataformas)motorSaltos.plataforma(...piso);
 orientacion=i%2?-1:1;
 refrescarPistas();mostrarJugador(0);if(registro.pistas[caso].length===3)notaCaso();else animar()
}
function refrescarPistas(){
 const encontradas=registro.pistas[caso]||[];
 for(let j=0;j<3;j++)$('pista'+j).hidden=encontradas.includes(j);
 $('libretaCaso').textContent=encontradas.length===3?'Abrir panel →':'Pistas '+encontradas.length+' / 3';
 $('libretaCaso').classList.toggle('encender',encontradas.length===3)
}
function mostrarJugador(t){
 const px=motorSaltos.pos_x(),py=motorSaltos.pos_y(),sprite=$('santiago');
 dibujarSantiago(px,t/64,movil,orientacion,motorSaltos.suelo()<0?.78:0);
 sprite.style.left=px-39+'px';sprite.style.bottom=768-py-5+'px'
}
function notaCaso(){
 detenerSaltos();const m=misterios[caso],notas=registro.pistas[caso];
 codigo=[];
 dialogo(`<h2>${trabajosFeria[caso]}</h2><p>${m.relato}</p>
 <div class="anotadas">${m.pistas.map((v,i)=>`<p><b>${i+1}</b>　${notas.includes(i)?v:'Busca otro sobre en la pasarela.'}</p>`).join('')}</div>`+
 (notas.length===3?`<b>Elige ${m.respuesta.length} respuestas en orden para encender la luz ${caso+1}.</b>
 <div id="secuencia"></div>
 <div class="botonera">${m.teclas.map((k,j)=>`<button data-tecla="${j}" onclick="marcar(${j})">${k}</button>`).join('')}</div>
 <p id="codigo" aria-live="polite">Usa las tres pistas. Puedes cambiar tus respuestas.</p>
 <button onclick="codigo.pop();pintarSecuencia()">Deshacer</button> <button onclick="notaCaso()">Borrar</button> <button onclick="ayudaCaso()">Ayuda de Howard</button>`:`<button onclick="cerrarPanel()">Seguir buscando</button>`));
 if(notas.length===3)pintarSecuencia()
}
let codigo=[];
function pintarSecuencia(){
 const m=misterios[caso];
 $('secuencia').innerHTML=m.respuesta.map((_,i)=>`<span class="${codigo[i]?'lleno':''}">${codigo[i]||i+1}</span>`).join('');
 $('codigo').textContent='Elige la respuesta '+(codigo.length+1)+' de '+m.respuesta.length+'.'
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
 if(error!==-1){
  $('secuencia').children[error].classList.add('incorrecta');
  $('codigo').textContent='Revisa la casilla '+(error+1)+'. '+m.ayuda;
  return
 }
 const nueva=!registro.casos.includes(caso);
 if(nueva)registro.casos.push(caso);
 const guardado=saveSession('central.v1',registro);
 const siguiente=misterios.findIndex((_,j)=>!registro.casos.includes(j));
 dialogo(`<h2>${nueva?'¡Encendiste la luz '+(caso+1)+'!':'¡Lo resolviste otra vez!'}</h2>
 <div class="vistaFeria">${maquetaFeria(registro.casos,caso)}</div>
 <p>${m.final}</p><p>${registro.casos.length} de 12 luces encendidas. ${guardado?'':'El avance es temporal.'}</p>
 <button class="encender" onclick="verFeria()">Ver las luces en el taller</button>
 ${siguiente>=0?`<button id="siguienteCaso" onclick="entrarCaso(${siguiente})">Siguiente caso</button>`:''}`);
 pistaHoward('final-'+caso)
}
function detenerSaltos(){
 cancelAnimationFrame(simRaf);simRaf=0;keys2.clear();saltar=false;movil=false;resto=0;ultimaVez=0
}
function animar(){
 if(simRaf||caso<0||panel.open||document.hidden)return;
 simRaf=requestAnimationFrame(ciclo2)
}
function ciclo2(t){
 simRaf=0;if(caso<0||panel.open||document.hidden)return;
 resto+=Math.min(80,t-(ultimaVez||t));ultimaVez=t;
 const dir=Number(keys2.has('ArrowRight'))-Number(keys2.has('ArrowLeft'));
 if(dir)orientacion=dir;
 movil=!!dir;
 while(resto>=1000/120){
  motorSaltos.paso(dir,Number(saltar));saltar=false;resto-=1000/120;
  for(let i=0;i<papeles.length;i++){
   let [px,,n]=papeles[i];
   if(motorSaltos.suelo()===n&&Math.abs(motorSaltos.pos_x()-px)<40&&!registro.pistas[caso].includes(i)){
    registro.pistas[caso].push(i);saveSession('central.v1',registro);refrescarPistas();
    $('relato').innerHTML='<b>Pista '+(i+1)+'</b> '+misterios[caso].pistas[i];
    if(registro.pistas[caso].length===3){mostrarJugador(t);notaCaso();return}
   }
  }
 }
 if(t-ultimaPintura>=31||!movil){mostrarJugador(t);ultimaPintura=t}
 if(movil||saltar||motorSaltos.suelo()<0)animar();else ultimaVez=0
}
function salirCaso(){
 detenerSaltos();caso=-1;cerrarPanel();callar();lab.classList.remove('investigando');zona2.hidden=true;
 $('santiago').style.bottom='';refrescarLab()
}
window.addEventListener('keydown',e=>{
 if(mapa||panel.open||lab.hidden||cur!==-1)return;
 if(caso<0){if(!e.repeat&&e.code==='Space'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();saltoLab()}return}
 if(e.key==='Escape'){salirCaso();return}
 if(e.key==='Enter'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();notaCaso();return}
 if(['ArrowLeft','ArrowRight','ArrowUp',' '].includes(e.key)){
  e.preventDefault();document.activeElement?.blur();
  if(e.key==='ArrowUp'||e.key===' '){if(!e.repeat)saltar=true}else keys2.add(e.key);
  animar()
 }
});
window.addEventListener('keyup',e=>keys2.delete(e.key));
window.addEventListener('blur',()=>keys2.clear());
document.addEventListener('visibilitychange',()=>document.hidden?detenerSaltos():animar());
panel.addEventListener('close',()=>{if(caso>=0)animar()});
for(const b of document.querySelectorAll('[data-mando]')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);const k=b.dataset.mando;if(k==='salto')saltar=true;else keys2.add(k);animar()};
 b.onlostpointercapture=()=>keys2.delete(b.dataset.mando)
}
