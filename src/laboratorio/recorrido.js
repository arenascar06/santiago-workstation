// Las marcas corresponden al audio de bienvenida. El reloj de la voz mantiene
// el foco sincronizado al repetir una frase o al pausar el reproductor.
const pasosGuia=[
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
let pasoGuia=-1;
function apagarGuia(){
 if(pasoGuia<0)return;
 pasoGuia=-1;
 $('focoGuia').hidden=true;$('pasosGuia').hidden=true;
 lab.classList.remove('recorrido');
 lab.querySelector('.destacada')?.classList.remove('destacada')
}
function iluminarPaso(i){
 const [,selector,frase]=pasosGuia[i],boton=lab.querySelector(selector);
 const objetivo=boton.querySelector('span')||boton;
 lab.classList.add('recorrido');
 lab.querySelector('.destacada')?.classList.remove('destacada');
 boton.classList.add('destacada');
 pasoGuia=i;
 $('capitulo').textContent='HOWARD　·　CONOCE TU TALLER　 '+(i+1)+' / '+pasosGuia.length;
 $('parlamento').textContent=frase;
 $('pasosGuia').hidden=false;
 $('anteriorGuia').disabled=i===0;
 $('siguienteGuia').textContent=i===pasosGuia.length-1?'Listo':'Siguiente';
 const foco=$('focoGuia'),a=objetivo.getBoundingClientRect(),marco=lab.getBoundingClientRect(),z=1366/marco.width;
 const x=(a.left-marco.left)*z,y=(a.top-marco.top)*z;
 foco.hidden=false;foco.classList.toggle('arriba',y<80);foco.classList.toggle('alPie',y>630);
 Object.assign(foco.style,{left:(x-7)+'px',top:(y-7)+'px',width:(a.width*z+14)+'px',height:(a.height*z+14)+'px'})
}
function terminarGuia(){
 apagarGuia();
 $('capitulo').textContent='HOWARD　·　¡TU TURNO!';
 $('parlamento').textContent='Elige un taller o toca Misiones para empezar una historia. Si quieres repetir el recorrido, toca mi retrato.'
}
function sincronizarGuia(){
 if(pasoGuia<0||!vozActiva||grabacion.paused)return;
 const i=pasosGuia.findLastIndex(([t])=>grabacion.currentTime>=t);
 if(i>=0&&i!==pasoGuia)iluminarPaso(i)
}
function recorrerTaller(){
 rostroGuia();
 bienvenida='bienvenida-inicio';
 reproducirHoward(pistasHoward[bienvenida][1],'',()=>{if(grabacion.ended)terminarGuia()});
 iluminarPaso(0)
}
function avanzarGuia(delta){
 const i=pasoGuia+delta;
 if(i>=pasosGuia.length){callar();terminarGuia();return}
 if(i<0)return;
 iluminarPaso(i);
 if(vozActiva){
  grabacion.currentTime=pasosGuia[i][0];
  if(grabacion.paused)grabacion.play().catch(()=>{})
 }
}
grabacion.addEventListener('timeupdate',sincronizarGuia);
grabacion.addEventListener('seeked',sincronizarGuia);
$('anteriorGuia').onclick=()=>avanzarGuia(-1);
$('siguienteGuia').onclick=()=>avanzarGuia(1);
$('recorrer').onclick=()=>{verMapa(false);recorrerTaller()};
