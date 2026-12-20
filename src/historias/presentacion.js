function explicarViaje(){
 const entrada=elem('vista').querySelector('.entradaHistoria');
 if(!entrada)return;
 const mapa=entrada.closest('.mapaLibro');
 const resumen=historia==='tren'?'Ayuda a Vanessa a terminar el cuento con tus sonidos y tus palabras.':'Dibuja el camino de regreso de los perros y completa el mural de Gabriela.';
 entrada.innerHTML='<button class="verResumen" onclick="presentarLibro()">▶ Ver intro</button><span>'+
  (mapa?'Aquí puedes practicar. Para seguir el cuento, vuelve a <b>Mi misión</b>.':resumen)+'</span>'
}
function presentarLibro(terminar){
 pararLibro();
 verIntroHistoria(historia,perfilLibro.titulo,terminar&&((completo)=>{
  partida.presentacionVista=true;
  partida.prologoVisto=2;
  guardarHistoria();
  terminar(completo)
 }))
}
