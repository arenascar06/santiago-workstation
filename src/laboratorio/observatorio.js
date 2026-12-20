// El observatorio usa la misma caminata y la misma voz del laboratorio.
// Las ventanas son adelantos y no forman parte de la partida.
let enCupula=false,lugarCupula=2,xTaller;
const cupula=$('observatorio'),ventanasCupula=cupula.querySelector('.historiasLab').children;
function prepararObservatorio(){
 const simbolos=['tren',1,'cielo',2,'tinta'];
 cupula.querySelector('.historiasLab').innerHTML=simbolos.map((simbolo,i)=>
  `<button data-proxima="${i}" data-sonido="manual" onclick="anunciarHistoria(${i})">
   ${insignia(simbolo)}<span>Historia ${i+4}<small>Próximamente</small></span>
  </button>`).join('')
}
function elegirVentana(i){
 lugarCupula=i;
 for(const b of ventanasCupula)b.classList.toggle('actual',b===ventanasCupula[i])
}
function anunciarHistoria(i=lugarCupula){
 elegirVentana(i);
 $('parlamento').textContent=pistaHoward('observatorio')
}
function subirAlObservatorio(){
 cancelarMarcha();callar();bienvenida='';
 xTaller=x;enCupula=true;cupula.hidden=false;
 lab.classList.add('enCupula');
 lab.querySelector('.cabecera strong').textContent='Observatorio de Santiago';
 rostroGuia();
 $('capitulo').textContent='HOWARD　·　SEGUNDO PISO';
 $('parlamento').textContent='¡Llegamos al observatorio! Toca una de las cinco historias para escuchar mi mensaje.';
 $('seguir').textContent='Volver al laboratorio';
 document.activeElement?.blur();
 elegirVentana(2);
 x=683;dibujarSantiago(x,0,false,-1)
}
function bajarAlLaboratorio(){
 cancelarMarcha();callar();
 enCupula=false;cupula.hidden=true;
 lab.classList.remove('enCupula');
 lab.querySelector('.cabecera strong').textContent='Laboratorio de Santiago';
 x=xTaller;refrescarLab();
 document.activeElement?.blur()
}
function teclasCupula(e){
 if(e.key==='Escape'||e.key==='ArrowDown')bajarAlLaboratorio();
 else if(e.key==='Enter')anunciarHistoria();
 else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  caminar(Math.max(0,Math.min(ventanasCupula.length-1,lugarCupula+(e.key==='ArrowRight'?1:-1))));
  ventanasCupula[lugarCupula].focus({preventScroll:true})
 }else return;
 e.preventDefault()
}
