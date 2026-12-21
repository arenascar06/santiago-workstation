const disks=[
 ['boleto','Boleto al viento','Marcha','Sol mayor',108,4,'Escucha el silbido del tren. Marca cuatro pasos por vuelta.','#ffb349'],
 ['semilla','Una semilla despierta','Vals','Re menor',96,3,'Cuenta uno, dos, tres. El primer golpe suena más fuerte.','#74e0b3'],
 ['anden','El andén florece','Final','Do mayor',112,4,'Las notas entran entre los golpes. ¡Conserva el pulso mientras suenan las palmas!','#fea39e']
];
const turntable=elem('tocadiscos'),hintDisk=elem('pistaDisco');
let diskCurrent=-1,animationDisk=0,lastHit=-1,hitsPulse=0;
function songs(){
 stopBook();
 if(diskCurrent<0)chooseDisk(0);
 turntable.showModal()
}
function chooseDisk(i){
 const [id,name,type,tone,bpm,pulses,localHint,color]=disks[i];
 diskCurrent=i;lastHit=-1;hitsPulse=0;
 hintDisk.pause();hintDisk.src='data:audio/mpeg;base64,'+recordings[id];
 turntable.style.setProperty('--sello',color);
 elem('nombreDisco').textContent=name;
 elem('tipoDisco').textContent=`${type} · ${tone} · ${bpm} pulsos por minuto`;
 elem('retoPulso').textContent=localHint;
 elem('cuentaDisco').innerHTML=Array.from({length:pulses},(_,n)=>`<span>${n+1}</span>`).join('');
 elem('pulsosBien').textContent='Pulsa Reproducir. Toca el tambor 8 veces, una cada vez que cambie la luz.';
 elem('listaDiscos').innerHTML=disks.map((d,n)=>`<button class="${gameSave.discos?.[d[0]]?'completo':''}" aria-pressed="${i===n}" onclick="chooseDisk(${n})">${n+1}. ${d[1]}</button>`).join('');
 updateDisk()
}
function updateDisk(){
 const t=hintDisk.currentTime;
 const [,,,,bpm,pulses]=disks[diskCurrent];
 const pulse=Math.floor(t*bpm/60);
 elem('vinilo').style.transform=`rotate(${t*155}deg)`;
 const lights=elem('cuentaDisco').children;
 for(let n=0;n<pulses;n++)lights[n].classList.toggle('destello',n===pulse%pulses);
 const progress=elem('avanceDisco');
 progress.max=hintDisk.duration||1;progress.value=t;
 elem('tiempoDisco').textContent=Math.floor(t)+' s / '+Math.round(hintDisk.duration||0)+' s';
 cancelAnimationFrame(animationDisk);
 if(!hintDisk.paused)animationDisk=requestAnimationFrame(updateDisk)
}
function tapDrum(){
 if(hintDisk.paused){elem('pulsosBien').textContent='Primero pulsa Reproducir.';return}
 if(window.AudioContext){
  trAudio??=new AudioContext();
  if(trAudio.state==='suspended')trAudio.resume().catch(()=>{});
  trSound('poc',160)
 }
 const elapsedTime=hintDisk.currentTime*disks[diskCurrent][4]/60;
 const n=Math.round(elapsedTime);
 if(n===lastHit)return;
 if(elapsedTime-n>.45||elapsedTime-n<-.24){elem('pulsosBien').textContent='Intenta tocar justo cuando cambie la luz.';return}
 lastHit=n;hitsPulse++;
 if(hitsPulse===8){
  gameSave.discos??={};
  gameSave.discos[disks[diskCurrent][0]]=true;
  saveStory();
  elem('listaDiscos').children[diskCurrent].classList.add('completo')
 }
 elem('pulsosBien').textContent=hitsPulse>=8?'¡Lo lograste! Marcaste '+hitsPulse+' pulsos.':`¡Bien! ${hitsPulse} de 8 pulsos.`;
}
async function playRecord(){
 if(!hintDisk.paused)return hintDisk.pause();
 try{await hintDisk.play()}catch(e){if(e.name!=='AbortError')elem('pulsosBien').textContent='No se pudo escuchar esta canción. Elige otra o vuelve a intentarlo.'}
}
function stopMusic(){
 hintDisk.pause();cancelAnimationFrame(animationDisk);
 if(turntable.open)turntable.close()
}
hintDisk.volume=.8;
hintDisk.onplay=()=>{elem('tocarDisco').textContent='Pausa';updateDisk()};
hintDisk.onpause=()=>{elem('tocarDisco').textContent='Reproducir';updateDisk()};
hintDisk.onloadedmetadata=updateDisk;
turntable.onclose=()=>hintDisk.pause();
document.addEventListener('visibilitychange',()=>{if(document.hidden)hintDisk.pause()});
window.addEventListener('pagehide',stopMusic);
