'use strict';
// A guide belongs to the screen Santiago can see, not the last chapter he saved.
Object.assign(window.howardTours,{
 storyTimeline:[
  ['.pasoRuta[aria-pressed="true"]','Toca un paso sin candado para ver qué pasó allí. Puedes volver a los que ya terminaste.','Tap an unlocked step to see what happened there. You can revisit steps you finished.','Toque em uma etapa sem cadeado para ver o que aconteceu. Você pode repetir as que já terminou.'],
  ['#irRuta','Usa este botón para ir al paso que elegiste.','Use this button to jump to the step you picked.','Use este botão para ir à etapa que escolheu.']
 ],
 '8':[
  ['.mensajeCarta','Amanda quiere que su abuela vea las estrellas desde su cama. Vamos a probar una idea.','Amanda wants her grandma to see the stars from bed. Let’s try an idea.','Amanda quer que a avó veja as estrelas da cama. Vamos testar uma ideia.'],
  ['.tocarCarta','Toca el sobre para abrirlo. ¿Qué habrá guardado Amanda allí?','Tap the envelope to open it. What did Amanda put inside?','Toque no envelope para abrir. O que será que Amanda guardou ali?']
 ],
 skyCard:[
  ['.mensajeCarta','Carmen no ve las estrellas desde su cama. ¿Podemos hacer que aparezcan en su cuarto?','Carmen can’t see the stars from bed. Can we make them appear in her room?','Carmen não vê as estrelas da cama. Será que podemos fazer as estrelas aparecerem no quarto dela?'],
  ['.tocarCarta','Toca la tarjeta para que la luz pase por el agujero. Mira qué aparece en la ventana.','Tap the card to let light through the hole. Watch the window!','Toque no cartão para a luz passar pelo furo. Veja o que aparece na janela.']
 ],
 skyPlans:[
  ['.planesCarta','¡La luz dibujó una estrella! Puedes hacer más con la prensa, mover el rayo o probar la caja.','The light made a star! You can stamp more stars, aim the beam or try the box.','A luz desenhou uma estrela! Você pode carimbar mais estrelas, mudar o caminho da luz ou testar a caixa.'],
  ['#carta','En la plaza encontrarás las cinco piezas para armar tu proyector.','Find all five parts for your projector in the square.','Na praça você encontra as cinco peças para montar o projetor.']
 ],
 skySquare:[
  ['[data-portal][data-destacado]','Cada carpa te da una pieza distinta. Toca la que más te guste.','Each tent has a different part for you. Tap your favorite tent.','Cada barraca tem uma peça diferente. Toque na sua favorita.'],
  ['#oirPortal','¿Para qué sirve esa pieza? Toca aquí y te lo cuento.','What does that part do? Tap here and I’ll tell you.','Para que serve essa peça? Toque aqui que eu explico.'],
  ['#seguirCielo','Este atajo te lleva al próximo reto o al proyector si ya tienes las cinco piezas.','This shortcut takes you to your next challenge, or to the projector if you have all five parts.','Este atalho leva ao próximo desafio ou ao projetor se você já tiver as cinco peças.']
 ],
 skyRoom:[
  ['.bancosCielo [data-banco]','Elige un juego. Basta con terminar una fila de cinco retos para ganar la pieza de esta carpa.','Pick a game. Finish one row of five challenges to earn this tent’s part.','Escolha um jogo. Complete uma fileira de cinco desafios para ganhar a peça desta barraca.'],
  ['.mapaCielo .oro','¿Quieres empezar ya? Este botón te lleva directo a un reto.','Ready to play? This button takes you straight to a challenge.','Quer começar agora? Este botão leva direto a um desafio.']
 ],
 skyRows:[
  ['.misionCielo','El botón dorado abre el primer reto que te falta en esa fila.','The gold button opens the first challenge you still need in that row.','O botão dourado abre o primeiro desafio que falta nessa fileira.'],
  ['.rondaCielo [data-reto]','También puedes elegir un dibujo. Intenta completar los cinco de la misma fila.','You can also pick a picture. Try to finish all five in the same row.','Você também pode escolher um desenho. Tente completar os cinco da mesma fileira.']
 ],
 skyTask:[
  ['#consigna','Lee la meta. ¿Qué debe pasar para que funcione tu invento?','Read the goal. What needs to happen for your invention to work?','Leia a meta. O que precisa acontecer para o seu invento funcionar?'],
  ['#miniAvanza, #miniAlternar[aria-expanded="false"]','Usa el dibujo para ver un ejemplo paso a paso.','Use the picture to see an example one step at a time.','Use o desenho para ver um exemplo passo a passo.'],
  ['#montaje','Prueba tus ideas aquí. Cuando lo logres, lo celebraré contigo.','Try your ideas here. When it works, I’ll celebrate with you.','Teste suas ideias aqui. Quando der certo, vou comemorar com você.'],
  ['#pista','Si te atoras, aquí tienes dos pistas. Toca una vez para ver cada una.','Stuck? I have two hints for you. Tap once for each one.','Travou? Tenho duas dicas para você. Toque uma vez para cada dica.']
 ],
 skyExample:[
  ['.tallerCielo article.panel','Esta es una forma de resolverlo. Busca una diferencia con tu intento.','This is one way to solve it. Can you spot a difference from your version?','Esta é uma forma de resolver. Encontre uma diferença entre o exemplo e a sua tentativa.'],
  ['#demo','Vuelve a tu diseño para probar lo que descubriste y ganar puntos.','Go back to your design to try what you learned and earn points.','Volte ao seu projeto para testar o que descobriu e ganhar pontos.']
 ],
 skySolved:[
  ['#metaPieza','¡Lo lograste! Aquí puedes ver cuántos retos de esta fila ya resolviste.','You did it! Check how many challenges you’ve solved in this row.','Você conseguiu! Veja quantos desafios desta fileira já resolveu.'],
  ['#rumboPieza button, #sig.resaltar','Sigue la marca dorada para dar el próximo paso.','Follow the gold button to see what’s next.','Siga o botão dourado para dar o próximo passo.']
 ],
 skyProjector:[
  ['.piezaMesa select','Elige cómo se verá tu cielo. Puedes ensayar con piezas prestadas.','Choose how your sky will look. You can practice with borrowed parts.','Escolha como será o seu céu. Você pode ensaiar com peças emprestadas.'],
  ['.piezaIcono','Toca el dibujo de una pieza para ir a su carpa y conseguirla.','Tap a part’s picture to visit its tent and earn it.','Toque no desenho de uma peça para visitar a barraca e ganhar a peça.'],
  ['#proyectar','Enciende el proyector. Con tus cinco piezas podrás mostrarle el cielo a Carmen.','Turn on the projector. Once you have all five parts, you can show Carmen the stars.','Ligue o projetor. Com as cinco peças você poderá mostrar o céu para Carmen.']
 ],
 skyBoard:[
  ['#escena .panel .fila button','Mira cuántas filas completaste en cada carpa. Toca su nombre para volver.','See how many rows you finished in each tent. Tap a name to go back there.','Veja quantas fileiras completou em cada barraca. Toque no nome para voltar.'],
  ['#escena .rejilla .panel','Estas tarjetas te dicen qué necesitas para ganar cada premio.','These cards show how to earn each reward.','Estes cartões mostram como ganhar cada prêmio.']
 ],
 skyLetters:[
  ['.archivoCielo','Cada fila que terminas deja un recuerdo aquí. Toca su título para escucharlo.','Each row you finish adds a memory here. Tap its title to listen.','Cada fileira que você completa deixa uma lembrança aqui. Toque no título para ouvir.'],
  ['#seguirCielo','Desde aquí puedes seguir con el regalo para Carmen.','Tap here to keep working on Carmen’s gift.','Toque aqui para continuar o presente de Carmen.']
 ],
 tren:[
  ['#dialogoLibro','A Vanessa le falta el final de su cuento para la radio. Escucha la escena e imagina cómo sonaría.','Vanessa needs an ending for her radio story. Listen to the scene and imagine how it might sound.','Falta o final da história de Vanessa para o rádio. Ouça a cena e imagine como ela poderia soar.'],
  ['#rumboLibro .opcion','¿Dos golpes o una hoja de papel? Elige el sonido que abrirá tu programa.','Two knocks or a rustle of paper? Pick the sound that opens your show.','Duas batidas ou uma folha de papel? Escolha o som que abre o programa.']
 ],
 tinta:[
  ['#dialogoLibro','La tormenta borró el mural de Gabriela. Escucha sus recuerdos para reconstruir el camino de los perros.','The storm washed away Gabriela’s mural. Listen to the memories to rebuild the dogs’ way home.','A tempestade apagou o mural de Gabriela. Ouça as lembranças para refazer o caminho dos cães para casa.'],
  ['#rumboLibro .opcion','Elige una huella redonda o con una raya. Esa marca señalará dónde empieza el camino.','Pick a round paw print or one with a stripe. It will mark the start of the trail.','Escolha uma pegada redonda ou com uma listra. Ela vai marcar o início do caminho.']
 ],
 trainDestination:[
  ['#dialogoLibro','Tu programa necesita un final. ¿Dónde te gustaría que creciera la planta?','Your show needs an ending. Where would you like the plant to grow?','Seu programa precisa de um final. Onde você gostaria que a planta crescesse?'],
  ['#rumboLibro .opcion','Elige la azotea o el patio de la escuela. Después podrás escuchar el cuento con tu final.','Choose the rooftop or the schoolyard. Then listen to the story with your ending.','Escolha o terraço ou o pátio da escola. Depois ouça a história com o seu final.']
 ],
 inkFormat:[
  ['#dialogoLibro','¡Llegó el día de mostrar el mural! Tú decides cómo se verán las calles.','Time to show the mural! You get to decide how the streets will look.','Chegou a hora de mostrar o mural! Você decide como as ruas vão aparecer.'],
  ['#rumboLibro .opcion','Elige dos páginas o una sola imagen que conecte las calles. Después podrás ver el mural completo.','Choose two pages or one picture that joins the streets. Then see the whole mural.','Escolha duas páginas ou uma só imagem que una as ruas. Depois veja o mural completo.']
 ],
 bookBenches:[
  ['#dialogoLibro','Escucha a tus amigos. ¿Qué necesitan para esta parte del cuento?','Listen to your friends. What do they need for this part of the story?','Ouça seus amigos. Do que eles precisam nesta parte da história?'],
  ['[data-banco].primario','Toca la tarea con flecha. Resuelve un reto en cada lugar y podrás elegir cómo sigue la historia.','Tap the task with the arrow. Solve one challenge in each place to choose what happens next.','Toque na tarefa com a seta. Resolva um desafio em cada lugar para escolher como a história continua.'],
  ['#abrirRecorrido','Aquí puedes revisar qué hiciste y encontrar las tareas que faltan.','Check what you’ve done and find any tasks you still need.','Confira o que já fez e veja as tarefas que faltam.']
 ],
 bookChoice:[
  ['.misDosPiezas','¡Reuniste las dos partes! Mira lo que creaste para este capítulo.','You have both parts! Take a look at what you made for this chapter.','Você reuniu as duas partes! Veja o que criou para este capítulo.'],
  ['#rumboLibro .opcion','Ahora tú decides. Elige una idea y mira cómo cambia la escena.','It’s up to you now. Pick an idea and watch the scene change.','Agora é com você. Escolha uma ideia e veja como a cena muda.']
 ],
 bookCorner:[
  ['#rumboLibro p','Gabriela dejó una esquina para ti. ¿Qué dibujarías allí?','Gabriela left a corner for you. What would you draw there?','Gabriela deixou um canto para você. O que você desenharia ali?'],
  ['#rumboLibro .primario','Abre tu esquina. Puedes pintarla o dejarla libre para otra persona.','Open your corner. Paint it or leave it blank for someone else.','Abra seu canto. Você pode pintar ou deixar o espaço livre para outra pessoa.']
 ],
 bookDecision:[
  ['.resultadoDecision p','¡Esa fue tu idea! Aquí puedes leer qué cambió gracias a ti.','That was your idea! Read what changed because of you.','A ideia foi sua! Veja o que mudou graças a você.'],
  ['.resultadoDecision button:not(.primario)','¿Y si probamos la otra idea? Puedes cambiar tu elección aquí.','Curious about the other idea? Change your choice here.','Que tal testar a outra ideia? Mude sua escolha aqui.'],
  ['#avanzarHistoria','Si te gusta cómo quedó, toca aquí para seguir.','If you like how it turned out, tap here to continue.','Se gostou do resultado, toque aqui para continuar.']
 ],
 bookMap:[
  ['.mapaLibro .linea','Aquí puedes practicar. Elige un lugar para ver sus juegos.','Practice here. Pick a place to see its games.','Aqui você pode praticar. Escolha um lugar para ver os jogos.'],
  ['[data-juego]','Abre una tarjeta y busca una fila de cinco retos para ganar una postal.','Open a card and finish one row of five challenges to earn a postcard.','Abra um cartão e complete uma fileira de cinco desafios para ganhar um cartão-postal.'],
  ['#irGuion','Para seguir la historia, vuelve a tu misión con este botón.','Tap here to return to your mission and continue the story.','Toque aqui para voltar à sua missão e continuar a história.']
 ],
 bookRows:[
  ['.listaLibro .renglon .primario','Toca aquí para ir al próximo reto del juego.','Tap here to go to the next challenge in this game.','Toque aqui para ir ao próximo desafio deste jogo.'],
  ['.serieLibro','Elige una fila para empezar por un reto pendiente. Si completas los cinco, ganas una postal.','Pick a row to start with an unfinished challenge. Finish all five to earn a postcard.','Escolha uma fileira para começar por um desafio pendente. Complete os cinco para ganhar um cartão-postal.']
 ],
 bookTask:[
  ['.consigna','Lee la meta y busca en el dibujo qué necesitas cambiar.','Read the goal and look at the picture. What needs to change?','Leia a meta e procure no desenho o que precisa mudar.'],
  ['#mesaHistoria','Prueba una idea aquí. Cuando cumplas la meta, el juego te avisará.','Try an idea here. The game will tell you when you reach the goal.','Teste uma ideia aqui. O jogo avisa quando você atingir a meta.'],
  ['#revisarLibro','Toca aquí para saber qué te falta. Puedes corregir tu intento.','Tap here to find out what’s missing. You can adjust your work.','Toque aqui para descobrir o que falta. Você pode ajustar a sua tentativa.'],
  ['#muestraReto','¿Te gustaría ver un ejemplo? Toca de nuevo para volver a tu intento.','Want to see an example? Tap again to return to your work.','Quer ver um exemplo? Toque de novo para voltar à sua tentativa.']
 ],
 bookExample:[
  ['.retoLibro section.papel','Este es un ejemplo. Fíjate en cómo cumple la meta.','Here’s an example. Notice how it meets the goal.','Aqui está um exemplo. Veja como ele atinge a meta.'],
  ['#muestraReto','Toca aquí para recuperar tu intento y probar una idea.','Tap here to return to your work and try an idea.','Toque aqui para recuperar sua tentativa e testar uma ideia.']
 ],
 bookSolved:[
  ['#avanzarReto','¡Buen trabajo! Este botón te lleva al próximo paso de la historia.','Nice work! This button takes you to the next step in the story.','Muito bem! Este botão leva à próxima etapa da história.'],
  ['.ganaste button:last-child','Si quieres probar otra idea, vuelve a jugar este reto.','To try a different idea, play this challenge again.','Para testar outra ideia, jogue este desafio de novo.']
 ],
 bookPrizes:[
  ['#vista .linea button:last-child','Toca aquí para ver qué premios te faltan y cómo conseguirlos.','Tap here to see which rewards are left and how to earn them.','Toque aqui para ver os prêmios que faltam e como ganhá-los.'],
  ['#vista summary','Abre tu colección para ver las piezas y escuchar las postales que ganaste.','Open your collection to see your parts and listen to the postcards you earned.','Abra a coleção para ver as peças e ouvir os cartões-postais que ganhou.']
 ],
 bookSongs:[
  ['#listaDiscos button','Elige una canción para practicar el ritmo.','Pick a song to practice keeping the beat.','Escolha uma música para treinar o ritmo.'],
  ['#tocarDisco','Pon la música y observa cómo se enciende la luz.','Play the music and watch the light flash.','Toque a música e veja a luz piscar.'],
  ['#tambor','Toca el tambor cuando cambie la luz. ¡Intenta acertar ocho veces!','Tap the drum when the light changes. Try to hit eight beats!','Bata no tambor quando a luz mudar. Tente acertar oito vezes!']
 ],
 bookRadio:[
  ['.radioMarcas button','Cada número es un capítulo. Elige el que quieras escuchar.','Each number is a chapter. Pick the one you want to hear.','Cada número é um capítulo. Escolha o que quer ouvir.'],
  ['.radioCabina > .radioBtns button:last-of-type','Toca aquí para escuchar solo esa parte.','Tap here to listen to just that part.','Toque aqui para ouvir só essa parte.'],
  ['.radioCabina > .radioBtns .primario','Escucha el programa desde el inicio. Al terminar el cuento podrás oír tu final.','Play the show from the start. Finish the story to hear your ending.','Ouça o programa desde o início. Termine a história para ouvir o seu final.']
 ],
 bookMural:[
  ['.muralMuestrario','Elige un recorte para tu esquina del mural. ¿Qué tal una huella?','Pick a cutout for your corner of the mural. How about a paw print?','Escolha um recorte para seu canto do mural. Que tal uma pegada?'],
  ['.muralTinta','Elige un color. También puedes usar el lápiz para dibujar.','Choose a color. You can also draw with the pencil.','Escolha uma cor. Você também pode desenhar com o lápis.'],
  ['#muralHoja','Toca el mural para pegar el recorte o arrastra el lápiz para dibujar.','Tap the mural to place your cutout or drag the pencil to draw.','Toque no mural para colar o recorte ou arraste o lápis para desenhar.'],
  ['.muralPie button.primario','Cuando termines, toca aquí para volver al cuento.','When you’re ready, tap here to return to the story.','Quando terminar, toque aqui para voltar à história.']
 ],
 bookGallery:[
  ['.muralPasos','Explora las cuatro partes del mural. Prueba verlas juntas.','Explore the four parts of the mural. Try looking at them together.','Explore as quatro partes do mural. Experimente ver todas juntas.'],
  ['[data-mural="modo"]','Prueba los dos formatos. ¿Cuál cuenta mejor la historia de los perros?','Try both layouts. Which one tells the dogs’ story best?','Experimente os dois formatos. Qual conta melhor a história dos cães?'],
  ['[data-mural="editar"]','Vuelve a tu esquina para darle tu toque personal.','Go back to your corner to add a personal touch.','Volte ao seu canto para dar seu toque pessoal.']
 ],
 '12':[
  ['.zones','¿Cerca del Sol o junto a otra estrella? Elige dónde explorar.','Near the Sun or around another star? Pick a region to explore.','Perto do Sol ou de outra estrela? Escolha onde explorar.'],
  ['.world[aria-pressed="true"]','Toca un planeta para ver cómo es y qué encontrarás al llegar.','Tap a planet to find out what it’s like and what you’ll see there.','Toque em um planeta para ver como ele é e o que vai encontrar por lá.'],
  ['[data-act="build"]','¡Vamos a preparar una nave que pueda llevarte y traerte de vuelta!','Let’s build a ship that can get you there and back!','Vamos montar uma nave que consiga ir até lá e trazer você de volta!']
 ],
 spaceBuild:[
  ['.tabs','Elige la cabina, el motor, el tanque y el traje. Una marca indica que la pieza sirve.','Choose the cabin, engine, tank and suit. A check mark means the part will work.','Escolha a cabine, o motor, o tanque e o traje. Um sinal de certo indica que a peça serve.'],
  ['.choices button','Compara las tres opciones con lo que pide el viaje. Puedes cambiar cada pieza.','Compare the three options with what the trip needs. You can swap any part.','Compare as três opções com o que a viagem pede. Você pode trocar qualquer peça.'],
  ['.fuel','Suma la energía de ida y vuelta. El tanque debe guardar al menos esa cantidad.','Add the energy for both ways. The tank needs to hold at least that much.','Some a energia da ida e da volta. O tanque precisa guardar pelo menos essa quantidade.'],
  ['[data-act="launch"]','Cuando las cuatro piezas tengan su marca, ¡despegamos!','Once all four parts have a check mark, we’re ready for liftoff!','Com as quatro peças certas, vamos decolar!']
 ],
 spaceOrbit:[
  ['.dossier','Ya estamos en órbita. Lee dónde vamos a llegar. Algunos planetas no tienen suelo firme.','We’re in orbit. Check where we’re headed. Some planets have no solid ground.','Estamos em órbita. Veja onde vamos chegar. Alguns planetas não têm chão firme.'],
  ['[data-act="land"]','Toca aquí para llegar al lugar de la expedición y elegir tu primera misión.','Tap here to reach the exploration site and pick your first mission.','Toque aqui para chegar ao local da expedição e escolher sua primeira missão.']
 ],
 spaceSurface:[
  ['.tasks button','Toca el suelo para caminar. Toca un objeto para que Santiago vaya hasta él y empiece la misión.','Tap the ground to walk. Tap an object and Santiago will walk over and start the mission.','Toque no chão para andar. Toque em um objeto para o Santiago ir até ele e começar a missão.'],
  ['[data-act="return"]','Puedes volver cuando quieras. Para ganar la insignia, completa las cinco y regresa a la base.','You can return anytime. Finish all five and fly back to base to earn the badge.','Você pode voltar quando quiser. Complete as cinco e volte à base para ganhar o emblema.']
 ],
 spaceAdventure:[
  ['.sa-screen','Mira la escena. Cada vez que toques un control, fíjate en lo que cambia.','Watch the scene. Look for changes each time you use a control.','Observe a cena. Veja o que muda quando você toca em um controle.'],
  ['.sa-tools','Usa estos controles para probar tu idea. Puedes cambiar de estrategia y volver a intentarlo.','Try your idea with these controls. You can try another approach as often as you like.','Use os controles para testar sua ideia. Você pode mudar de estratégia e tentar de novo.'],
  ['.sa-feedback','Aquí verás cómo vas y qué puedes intentar. La flecha circular reinicia solo este reto.','Look here for hints and progress. The round arrow restarts just this challenge.','Veja aqui as dicas e seu progresso. A seta circular reinicia só este desafio.']
 ],
 spaceWalk:[
  ['.sf-hud','El radar te indica cuántos pasos dar en cada dirección. Al acercarte, verás la señal oculta.','Your radar shows how many steps to take in each direction. Get close to reveal the hidden beacon.','O radar mostra quantos passos dar em cada direção. Chegue perto para encontrar o sinal escondido.'],
  ['.sm-row','Camina con las flechas. En cada señal, toca el botón del centro para escanear.','Walk with the arrows. At each marker, tap the middle button to scan.','Ande com as setas. Em cada sinal, toque no botão do meio para escanear.']
 ],
 spaceSample:[
  ['.sm-model','Mira el modelo. Fíjate en su forma y su color.','Look at the model. Check its shape and color.','Olhe o modelo. Observe a forma e a cor.'],
  ['.sf-items','Toca una muestra para acercarte y recogerla. Cada vez que aciertes, busca el nuevo modelo.','Tap a sample to walk over and collect it. After each match, look for the new model.','Toque em uma amostra para chegar perto e coletar. A cada acerto, procure o novo modelo.']
 ],
 spacePhoto:[
  ['.sm-photo .sm-arrow','Centra la imagen con las flechas. Con + y − haz que los círculos coincidan.','Center the picture with the arrows. Use + and − to match the circles.','Centralize a imagem com as setas. Use + e − para alinhar os círculos.'],
  ['[data-sm="shutter"]','Cuando el marco se ponga verde, ¡toma la foto!','When the frame turns green, snap the photo!','Quando a moldura ficar verde, tire a foto!']
 ],
 spaceWave:[
  ['.sm-stage svg','Fíjate en las dos ondas. La amarilla debe cubrir la línea punteada.','Look at the two waves. The yellow one needs to cover the dotted line.','Observe as duas ondas. A amarela precisa cobrir a linha pontilhada.'],
  ['.sm-dial:not(.sm-ok)','Usa + y − en un control a la vez. Busca tres marcas de acierto.','Use + and − on one control at a time. Get all three check marks.','Use + e − em um controle por vez. Consiga as três marcas de acerto.']
 ],
 spaceWires:[
  ['[data-sm="pipe"]','Empieza junto a la batería. Toca un cable para girarlo hasta que se ilumine.','Start by the battery. Tap a wire to turn it until it lights up.','Comece junto à bateria. Toque em um fio para girar até ele acender.'],
  ['.sm-board','Conecta todos los cables. El último debe apuntar al aparato de la derecha.','Connect every wire. The last one must point to the device on the right.','Conecte todos os fios. O último precisa apontar para o aparelho à direita.']
 ],
 spaceSuccess:[
  ['.receipt .gold','¡Misión cumplida! Sigue con la próxima o regresa a la base si ya hiciste las cinco.','Mission complete! Try the next one or head back to base if you’ve done all five.','Missão cumprida! Siga para a próxima ou volte à base se já fez as cinco.'],
  ['[data-act="done"]','Vuelve a explorar para elegir otra misión.','Go back to explore and pick another mission.','Volte a explorar para escolher outra missão.']
 ],
 spaceReport:[
  ['.receipt .tag','¡Ya estamos en casa! Aquí puedes contar tus insignias de exploración.','We’re home! Count your exploration badges here.','Chegamos em casa! Veja quantos emblemas de exploração você tem.'],
  ['[data-act="map"]','Vuelve al mapa para visitar otro mundo o terminar una expedición.','Return to the map to visit a new world or finish an expedition.','Volte ao mapa para visitar outro mundo ou terminar uma expedição.']
 ]
});

window.howardStoryKey=(index,doc,book)=>{
 const has=selector=>!!doc.querySelector(selector);
 if(has('.introHistoria[open]'))return null;
 if(has('#recorridoHistoria[open]'))return 'storyTimeline';
 if(Number(index)===12){
  const page=doc.body?.dataset.page;
  if(page==='task'){
   if(has('.sa-panel'))return 'spaceAdventure';
   return ['spaceWalk','spaceSample','spacePhoto','spaceWave','spaceWires'].find((_,i)=>has('.sm-mode-'+i))||null
  }
  return ({map:'12',build:'spaceBuild',orbit:'spaceOrbit',surface:'spaceSurface',success:'spaceSuccess',report:'spaceReport'})[page]||null
 }
 if(Number(index)===8){
  if(has('.planesCarta'))return 'skyPlans';
  if(has('.tocarCarta .tarjetaPendiente'))return 'skyCard';
  if(has('.cuentoCielo'))return '8';
  if(has('.portales'))return 'skySquare';
  if(has('.bancosCielo'))return 'skyRoom';
  if(has('.misionesCielo'))return 'skyRows';
  if(has('#guia.completa'))return 'skySolved';
  if(has('#montaje[inert]'))return 'skyExample';
  if(has('#montaje'))return 'skyTask';
  if(has('.mesaCielo'))return 'skyProjector';
  if(has('.archivoCielo'))return 'skyLetters';
  if(has('#escena .rejilla'))return 'skyBoard';
  return null
 }
 if(has('#tocadiscos[open]'))return 'bookSongs';
 if(has('.mapaLibro'))return 'bookMap';
 if(has('.listaLibro'))return 'bookRows';
 if(has('#avanzarReto'))return 'bookSolved';
 if(has('#mesaHistoria[inert]'))return 'bookExample';
 if(has('#mesaHistoria'))return 'bookTask';
 if(has('.radioCabina'))return 'bookRadio';
 if(has('.muralEdicion'))return 'bookMural';
 if(has('.muralGaleria'))return 'bookGallery';
 if(has('#vista .notaLibro, #vista button[onclick^="achievementsView"]'))return 'bookPrizes';
 if(has('.resultadoDecision'))return 'bookDecision';
 if(has('#rumboLibro .tareas'))return 'bookBenches';
 if(has('.misDosPiezas'))return 'bookChoice';
 if(has('[data-eleccion="TR12-A"]'))return 'trainDestination';
 if(has('[data-eleccion="CI12-A"]'))return 'inkFormat';
 if(has('#rumboLibro .opcion'))return book==='tinta'||doc.body.classList.contains('tinta')?'tinta':'tren';
 if(has('#rumboLibro .primario'))return 'bookCorner';
 return null
};
