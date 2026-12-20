// Las escenas usan el reloj del juego y la música local. No requieren un reproductor externo.
const prologo=historia==='tren'?[
 ['El cuento de los viernes','Cada viernes, Vanessa cuenta por la radio una aventura del tren de papel. Santiago la escucha desde el taller.'],
 ['La radio se queda en silencio','Hoy, justo antes de la última parada, Vanessa pasa la hoja. ¡Está en blanco! El tren frena y nadie sabe adónde va.'],
 ['Dos viajeros en el taller','El tren sale de la radio. Dos perros le entregan a Santiago un paquete que hace «ras, ras». ¿Qué lleva dentro?'],
 ['Santiago propone un plan','«Mamá, yo voy a descubrirlo y a inventar el final». Elige el primer sonido del programa. Tus decisiones se escucharán en Mi obra.']
]:[
 ['La calle de Gabriela','De niña, Gabriela pintó su barrio en la plaza. Cada tarde, dos perros de tinta recorrían la calle del mural.'],
 ['La noche de la tormenta','La lluvia borró los rieles y las casas. Los perros saltaron de la pared y dejaron un rastro de tinta hasta el taller.'],
 ['Una foto incompleta','Gabriela trajo una foto del mural. Le falta una esquina y la calle termina en el aire. Los perros no pueden volver.'],
 ['Santiago abre su cuaderno','«Voy a seguir sus huellas y dibujarles un camino a casa». Elige qué huella investigar primero.']
];
function explicarViaje(){
 const entrada=elem('vista').querySelector('.entradaHistoria');
 if(!entrada)return;
 const mapa=entrada.closest('.mapaLibro');
 const resumen=historia==='tren'?'Ayuda a Vanessa a terminar el cuento con tus sonidos y tus palabras.':'Dibuja el camino de regreso de los perros y completa el mural de Gabriela.';
 entrada.innerHTML='<button class="verResumen" onclick="presentarLibro()">▶ Ver historia</button><span>'+
  (mapa?'Aquí puedes practicar. Para seguir el cuento, vuelve a <b>Mi misión</b>.':resumen)+'</span>'
}
function artePrologo(toma){
 const tren=historia==='tren';
 const grupo=perfilLibro.invitados;
 const retrato=(nombre,puesto)=>`<figure>${parent.retratoInvitado(nombre)}<figcaption>${nombre}<small>${puesto}</small></figcaption></figure>`;
 const radio=`<svg class="radioPrologo" viewBox="0 0 220 200" fill="#ffc45b" stroke="#16273a" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
  <path d="M128 94 194 8M32 83V62q0-12 12-12h132q12 0 12 12v20" fill="none"/>
  <rect x="7" y="72" rx="19" width="204" height="119" fill="#e55e42"/><rect x="20" y="83" rx="13" width="180" height="95"/>
  <circle cx="72" cy="130" r="38" fill="#315c6c"/><path stroke="#9dcebd" d="M56 112h32m-40 12h48m-48 12h48m-40 12h32"/>
  <rect x="121" y="103" width="65" height="23" fill="#fcf7d3"/><path d="M144 105v18" stroke="#dd6a38"/>
  <circle cx="136" cy="151" r="12" fill="#366a72"/><circle cx="171" cy="151" r="12" fill="#366a72"/>
  <g class="ondasPrologo" fill="none" stroke="#ffe486"><path d="M46 30q22-17 43 0M32 17q32-26 69 0"/></g></svg>`;
 const lluvia='<svg class="lluviaPrologo" viewBox="0 0 880 390" stroke="#cef7ff" stroke-width="3">'+Array.from({length:71},(_,j)=>`<path transform="translate(${j*131%920} ${j*71%490-90})" d="m0 0-10 29"/>`).join('')+'</svg>';
 const papel=tren?'<svg class="hojaPrologo" viewBox="0 0 112 132"><path fill="#fff7d8" stroke="#422740" stroke-width="4" d="M3 3h80l26 26v100H3Z"/><path fill="#efa143" stroke="#422740" stroke-width="4" d="M83 3v26h26"/><text x="54" y="86" fill="#c14740" font-weight="bold" font-size="42" text-anchor="middle">?</text></svg>':'';
 const final=tren?['Dos golpes en la puerta','Una hoja de papel']:['Redonda','Con raya'];
 const huella=raya=>`<svg viewBox="0 0 80 72" width="54"><g fill="#673f44"><ellipse cx="40" cy="48" rx="24" ry="19"/>${[12,30,50,68].map(x=>`<ellipse cx="${x}" cy="${x<20||x>60?27:14}" rx="8" ry="11"/>`).join('')}</g>${raya?'<path d="M24 58 57 37" stroke="#fff6d5" stroke-width="6"/>':''}</svg>`;
 const perros=`<svg class="viajeros" viewBox="0 0 390 160">
 <ellipse cx="195" cy="134" rx="190" ry="14" fill="#111a2d88"/>
 <g transform="translate(14 81) scale(1.18)">${perro(0,0)}</g>
 <g transform="translate(375 81) scale(-1.18 1.18)">${perro(0,0,true)}</g>
 ${tren?`<g class="paqueteVivo" stroke="#4b2726" stroke-width="4"><rect x="147" y="56" width="94" height="79" rx="8" fill="#dd8944"/>
 <path d="M146 80h96M194 56v79" stroke="#ffeeb0" stroke-width="8"/>
 <path d="M186 42q-19-34-26-10t26 17m8-6q29-40 32-12t-32 18" fill="#f9814c"/>
 <path d="M201 83l32 9-10 32-34-11Z" fill="#fff3c5"/></g>`:''}</svg>`;
 const foto=`<div class="fotoGabriela">${paisaje('tinta')}</div>`;
 const capa=toma===0?retrato(grupo[2],tren?'Mamá de Santiago':'Pintora del mural')+(tren?radio:foto):
  toma===1?(tren?radio+papel:lluvia):
  toma===2?(tren?perros:foto+perros):
  final.map((t,j)=>'<strong>'+(tren?'':huella(j))+t+'</strong>').join('');
 return (toma===2||toma===0?'':paisaje(historia,0))+'<div class="capaPrologo" aria-hidden="true">'+capa+'</div>'
}
function presentarLibro(terminar){
 pararLibro();
 const d=document.createElement('dialog');
 d.id='prologo';d.setAttribute('aria-label',perfilLibro.titulo);
 d.innerHTML=`<header><b>${esc(perfilLibro.titulo)}</b><span id="toma"></span><button id="saltarPresentacion">${terminar?'Saltar presentación':'Cerrar'}</button></header>
 <div id="escenaPrologo"></div><article aria-live="polite"><h2 id="tituloPrologo"></h2><p id="textoPrologo"></p></article>
 <progress id="relojPrologo" max="32000" value="0"></progress>
 <footer><button id="antesPrologo">Anterior</button><button id="pausaPrologo">Pausar</button><button id="pasarPrologo" class="primario"></button></footer>`;
 document.body.append(d);
 const musica=new Audio('data:audio/mpeg;base64,'+grabaciones[historia==='tren'?'boleto':'semilla']);
 musica.volume=.22;musica.loop=true;
 const duracion=8000,reloj=elem('relojPrologo');
 let toma=-1,transcurrido=0,previo=performance.now(),pausa=false,timer;
 function sonar(){if(parent.readSession('efectos.v1',true)!==false)musica.play().catch(()=>{})}
 function cerrar(){
  if(!d.open)return;
  clearInterval(timer);musica.pause();musica.removeAttribute('src');d.close();d.remove();
  if(terminar){partida.presentacionVista=true;partida.prologoVisto=2;guardarHistoria();terminar()}
 }
 function mostrar(i){
  if(i>=prologo.length)return cerrar();
  toma=i;transcurrido=i*duracion;previo=performance.now();
  d.dataset.toma=i;elem('toma').textContent=(i+1)+' de 4';reloj.value=transcurrido;
  elem('escenaPrologo').innerHTML=artePrologo(i);
  elem('tituloPrologo').textContent=prologo[i][0];elem('textoPrologo').textContent=prologo[i][1];
  elem('antesPrologo').disabled=!i;
  elem('pasarPrologo').textContent=i<3?'Siguiente →':terminar?'Entrar al cuento →':'Volver'
 }
 function pausar(){
  pausa=!pausa;d.classList.toggle('pausa',pausa);previo=performance.now();
  elem('pausaPrologo').textContent=pausa?'Reanudar':'Pausar';
  if(pausa)musica.pause();else sonar()
 }
 elem('antesPrologo').onclick=()=>mostrar(toma-1);
 elem('pasarPrologo').onclick=()=>mostrar(toma+1);
 elem('pausaPrologo').onclick=pausar;elem('saltarPresentacion').onclick=cerrar;
 d.oncancel=e=>{e.preventDefault();cerrar()};
 d.showModal();mostrar(0);sonar();
 timer=setInterval(()=>{
  if(document.hidden&&!pausa)pausar();
  if(pausa)return;
  const ahora=performance.now();transcurrido+=ahora-previo;previo=ahora;
  reloj.value=transcurrido;
  if(transcurrido>=(toma+1)*duracion)mostrar(toma+1)
 },70)
}
