// The cues match the welcome audio. Use playback time to keep
// focus in sync when replaying a line or pausing the player.
const stepsGuide=[
 [0,'#guia','¡Hola, Santiago! Soy Howard. Sigue las luces para conocer tu taller.'],
 [4.72,'#plan','En Misiones puedes elegir una historia.'],
 [7.28,'#mapa','En Juegos puedes jugar libremente.'],
 [9.72,'[data-puerta="0"]','En el Garaje armas autos.'],
 [11.76,'[data-puerta="1"]','En el Hangar construyes aviones.'],
 [14.16,'[data-puerta="2"]','En Máquinas haces pistas para ratones.'],
 [16.88,'[data-puerta="3"]','En Aparatos enciendes luces y motores.'],
 [19.84,'#libre','Crea lo que quieras en la Mesa libre.'],
 [22.08,'#casos','Usa tus inventos para resolver Misterios.'],
 [24.88,'#disco','Toca Guardar para hacer una copia de tu partida.'],
 [27.68,'#seguir','Y para seguir tu historia, toca Mi misión.']
];
let stepGuide=-1;
function turnOffGuide(){
 if(stepGuide<0)return;
 stepGuide=-1;
 $('focoGuia').hidden=true;$('pasosGuia').hidden=true;
 lab.classList.remove('recorrido');
 lab.querySelector('.destacada')?.classList.remove('destacada')
}
function illuminateStep(i){
 const [,selector,phrase]=stepsGuide[i],button=lab.querySelector(selector);
 const targetValue=button.querySelector('span')||button;
 lab.classList.add('recorrido');
 lab.querySelector('.destacada')?.classList.remove('destacada');
 button.classList.add('destacada');
 stepGuide=i;
 $('capitulo').textContent='HOWARD　·　CONOCE TU TALLER　 '+(i+1)+' / '+stepsGuide.length;
 $('parlamento').textContent=phrase;
 $('pasosGuia').hidden=false;
 $('anteriorGuia').disabled=i===0;
 $('siguienteGuia').textContent=i===stepsGuide.length-1?'Listo':'Siguiente';
 const focusArea=$('focoGuia'),a=targetValue.getBoundingClientRect(),frame=lab.getBoundingClientRect(),z=1366/frame.width;
 const x=(a.left-frame.left)*z,y=(a.top-frame.top)*z;
 focusArea.hidden=false;focusArea.classList.toggle('arriba',y<80);focusArea.classList.toggle('alPie',y>630);
 Object.assign(focusArea.style,{left:(x-7)+'px',top:(y-7)+'px',width:(a.width*z+14)+'px',height:(a.height*z+14)+'px'})
}
function finishGuide(){
 turnOffGuide();
 $('capitulo').textContent='HOWARD　·　¡TU TURNO!';
 $('parlamento').textContent='Elige un taller o toca Misiones para empezar una historia. Si quieres repetir el recorrido, toca mi retrato.'
}
function syncGuide(){
 if(stepGuide<0||!activeVoice||recording.paused)return;
 const i=stepsGuide.findLastIndex(([t])=>recording.currentTime>=t);
 if(i>=0&&i!==stepGuide)illuminateStep(i)
}
function traverseWorkshop(){
 faceGuide();
 welcome='bienvenida-inicio';
 playHoward(howardHints[welcome][1],'',()=>{if(recording.ended)finishGuide()});
 illuminateStep(0)
}
function advanceGuide(delta){
 const i=stepGuide+delta;
 if(i>=stepsGuide.length){muteVoice();finishGuide();return}
 if(i<0)return;
 illuminateStep(i);
 if(activeVoice){
  recording.currentTime=stepsGuide[i][0];
  if(recording.paused)recording.play().catch(()=>{})
 }
}
recording.addEventListener('timeupdate',syncGuide);
recording.addEventListener('seeked',syncGuide);
$('anteriorGuia').onclick=()=>advanceGuide(-1);
$('siguienteGuia').onclick=()=>advanceGuide(1);
$('recorrer').onclick=()=>{seeMap(false);traverseWorkshop()};
