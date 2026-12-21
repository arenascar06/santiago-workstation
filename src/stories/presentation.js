function explainJourney(){
 const entry=elem('vista').querySelector('.entradaHistoria');
 if(!entry)return;
 const map=entry.closest('.mapaLibro');
 const summary=story==='tren'?'Ayuda a Vanessa a terminar el cuento con tus sonidos y tus palabras.':'Dibuja el camino de regreso de los perros y completa el mural de Gabriela.';
 entry.innerHTML='<button class="verResumen" onclick="presentBook()">▶ Ver intro</button><span>'+
  (map?'Aquí puedes practicar. Para seguir el cuento, vuelve a <b>Mi misión</b>.':summary)+'</span>'
}
function presentBook(finish){
 stopBook();
 seeIntroStory(story,bookProfile.titulo,finish&&((complete)=>{
  gameSave.presentacionVista=true;
  gameSave.prologoVisto=2;
  saveStory();
  finish(complete)
 }))
}
