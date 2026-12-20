const discos=[
 ['boleto','Boleto al viento','Marcha','Sol mayor',108,4,'Escucha el silbido del tren. Marca cuatro pasos por vuelta.','#ffb349'],
 ['semilla','Una semilla despierta','Vals','Re menor',96,3,'Cuenta uno, dos, tres. El primer golpe suena más fuerte.','#74e0b3'],
 ['anden','El andén florece','Final','Do mayor',112,4,'Las notas entran entre los golpes. ¡Conserva el pulso mientras suenan las palmas!','#fea39e']
];
const tocadiscos=elem('tocadiscos'),pistaDisco=elem('pistaDisco');
let discoActual=-1,animacionDisco=0,ultimoGolpe=-1,aciertosPulso=0;
function canciones(){
 pararLibro();
 if(discoActual<0)elegirDisco(0);
 tocadiscos.showModal()
}
function elegirDisco(i){
 const [id,nombre,tipo,tono,bpm,pulsos,pista,color]=discos[i];
 discoActual=i;ultimoGolpe=-1;aciertosPulso=0;
 pistaDisco.pause();pistaDisco.src='data:audio/mpeg;base64,'+grabaciones[id];
 tocadiscos.style.setProperty('--sello',color);
 elem('nombreDisco').textContent=nombre;
 elem('tipoDisco').textContent=`${tipo} · ${tono} · ${bpm} pulsos por minuto`;
 elem('retoPulso').textContent=pista;
 elem('cuentaDisco').innerHTML=Array.from({length:pulsos},(_,n)=>`<span>${n+1}</span>`).join('');
 elem('pulsosBien').textContent='Pulsa Reproducir. Toca el tambor 8 veces, una cada vez que cambie la luz.';
 elem('listaDiscos').innerHTML=discos.map((d,n)=>`<button class="${partida.discos?.[d[0]]?'completo':''}" aria-pressed="${i===n}" onclick="elegirDisco(${n})">${n+1}. ${d[1]}</button>`).join('');
 actualizarDisco()
}
function actualizarDisco(){
 const t=pistaDisco.currentTime;
 const [,,,,bpm,pulsos]=discos[discoActual];
 const pulso=Math.floor(t*bpm/60);
 elem('vinilo').style.transform=`rotate(${t*155}deg)`;
 const luces=elem('cuentaDisco').children;
 for(let n=0;n<pulsos;n++)luces[n].classList.toggle('destello',n===pulso%pulsos);
 const progreso=elem('avanceDisco');
 progreso.max=pistaDisco.duration||1;progreso.value=t;
 elem('tiempoDisco').textContent=Math.floor(t)+' s / '+Math.round(pistaDisco.duration||0)+' s';
 cancelAnimationFrame(animacionDisco);
 if(!pistaDisco.paused)animacionDisco=requestAnimationFrame(actualizarDisco)
}
function tocarTambor(){
 if(pistaDisco.paused){elem('pulsosBien').textContent='Primero pulsa Reproducir.';return}
 if(window.AudioContext){
  trAudio??=new AudioContext();
  if(trAudio.state==='suspended')trAudio.resume().catch(()=>{});
  trSonido('poc',160)
 }
 const tiempo=pistaDisco.currentTime*discos[discoActual][4]/60;
 const n=Math.round(tiempo);
 if(n===ultimoGolpe)return;
 if(tiempo-n>.45||tiempo-n<-.24){elem('pulsosBien').textContent='Intenta tocar justo cuando cambie la luz.';return}
 ultimoGolpe=n;aciertosPulso++;
 if(aciertosPulso===8){
  partida.discos??={};
  partida.discos[discos[discoActual][0]]=true;
  guardarHistoria();
  elem('listaDiscos').children[discoActual].classList.add('completo')
 }
 elem('pulsosBien').textContent=aciertosPulso>=8?'¡Lo lograste! Marcaste '+aciertosPulso+' pulsos.':`¡Bien! ${aciertosPulso} de 8 pulsos.`;
}
async function reproducirDisco(){
 if(!pistaDisco.paused)return pistaDisco.pause();
 try{await pistaDisco.play()}catch(e){if(e.name!=='AbortError')elem('pulsosBien').textContent='No se pudo escuchar esta canción. Elige otra o vuelve a intentarlo.'}
}
function pararMusica(){
 pistaDisco.pause();cancelAnimationFrame(animacionDisco);
 if(tocadiscos.open)tocadiscos.close()
}
pistaDisco.volume=.8;
pistaDisco.onplay=()=>{elem('tocarDisco').textContent='Pausa';actualizarDisco()};
pistaDisco.onpause=()=>{elem('tocarDisco').textContent='Reproducir';actualizarDisco()};
pistaDisco.onloadedmetadata=actualizarDisco;
tocadiscos.onclose=()=>pistaDisco.pause();
document.addEventListener('visibilitychange',()=>{if(document.hidden)pistaDisco.pause()});
window.addEventListener('pagehide',pararMusica);
