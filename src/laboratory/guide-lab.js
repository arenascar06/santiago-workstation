// Each step points at a real control. The other catalogs extend this table.
window.howardTours={
 games:[
  ['#cards','¿Qué te gustaría probar, Santiago? Elige un juego. Puedes armar un invento o resolver un reto.','What would you like to try, Santiago? Pick a game to build something or take on a challenge.','O que você quer experimentar, Santiago? Escolha um jogo para montar uma invenção ou resolver um desafio.'],
  ['.progresoMapa','Cada reto nuevo suma un punto aquí. Puedes volver a jugar tus favoritos cuando quieras.','Every new challenge you finish counts here. You can replay your favorites anytime.','Cada novo desafio que você resolve conta aqui. Você pode repetir seus favoritos quando quiser.'],
  ['.hubs','¿Prefieres una historia? Elige una aquí. En la Mesa libre puedes dibujar y probar tus propios planos.','Feel like a story? Choose one here. At the free build table you can design and test your own plans.','Prefere uma história? Escolha uma aqui. Na mesa livre você pode criar e testar seus próprios projetos.'],
  ['#recorrer','Si quieres que te muestre el laboratorio otra vez, toca este botón.','Tap here if you want another tour of the lab.','Toque aqui para conhecer o laboratório comigo de novo.']
 ],
 wardrobe:[
  ['.wr-tabs','¡Vamos a cambiar de estilo! Elige ropa, peinado o un accesorio para la cabeza.','Let’s try a new look! Pick clothes, a hairstyle or something for your head.','Vamos mudar de visual! Escolha uma roupa, um penteado ou um acessório para a cabeça.'],
  ['#wardrobe-grid [data-wear]:not([data-locked])','Toca una pieza para probártela. Puedes combinarla con las de las otras pestañas.','Tap an item to try it on. Mix and match with the other tabs.','Toque numa peça para experimentar. Combine com as peças das outras abas.'],
  ['#wardrobe-grid [data-locked]','Toca el candado y te diré qué misión o cuánto de una historia te falta para ganar esa pieza.','Tap a lock to see how many missions to finish or how far to go in a story to earn the item.','Toque no cadeado para ver quantas missões faltam ou quanto avançar na história para ganhar a peça.'],
  ['#wardrobe-apply','Elige una pieza sin candado. Guarda tu estilo y vuelve al mismo lugar del juego.','Pick an unlocked item. Save your look and return to the same spot in the game.','Escolha uma peça sem cadeado. Salve seu visual e volte ao mesmo ponto do jogo.']
 ],
 stories:[
  ['.elegirViaje','¿A quién ayudamos hoy? Elige una historia. Puedes cambiar de aventura y volver sin perder tu avance.','Who shall we help today? Choose a story. You can switch adventures and come back without losing your progress.','Quem vamos ajudar hoje? Escolha uma história. Você pode mudar de aventura e voltar sem perder seu progresso.'],
  ['[data-historia="cielo"]','Amanda quiere que su abuela vea las estrellas. Ayúdala a construir un proyector.','Amanda wants her grandma to see the stars. Help her build a projector.','Amanda quer que a avó veja as estrelas. Ajude a montar um projetor.'],
  ['[data-historia="tren"]','Al cuento de Vanessa le falta el final. Crea los sonidos y decide qué se escuchará en la radio.','Vanessa’s story is missing its ending. Make sounds and decide what listeners will hear on the radio.','Falta o final da história de Vanessa. Crie os sons e decida o que vai tocar no rádio.'],
  ['[data-historia="tinta"]','La lluvia borró el mural de Gabriela. Dibuja y combina colores para reconstruirlo.','Rain washed away Gabriela’s mural. Draw and mix colors to bring it back.','A chuva apagou o mural de Gabriela. Desenhe e misture cores para refazê-lo.']
 ],
 station:[
  ['[data-modo="libre"]','¿Quieres inventar a tu manera? Entra aquí para probar tus ideas sin cambiar de historia.','Want to invent your own way? Try your ideas here without changing stories.','Quer inventar do seu jeito? Experimente suas ideias aqui sem mudar de história.'],
  ['[data-modo="historia"]','Esta puerta te lleva a los retos de la historia que ves aquí. Tus avances en las otras historias se guardan.','This door takes you to challenges for the story shown here. Your other stories keep their progress.','Esta porta leva aos desafios da história indicada aqui. Seu progresso nas outras histórias fica salvo.']
 ],
 gift:[
  ['#recorridoRegalo','Santiago, aquí puedes ver qué piezas del proyector ya ganaste y cuáles te faltan.','Santiago, see which projector parts you have earned and which ones you still need.','Santiago, veja as peças do projetor que você já ganhou e quais ainda faltam.'],
  ['#contenido .sugerido','Sigue el botón amarillo para avanzar con el regalo de Carmen.','Follow the yellow button to work on Carmen’s gift.','Siga o botão amarelo para continuar o presente de Carmen.'],
  ['#contenido .paso:not(.sugerido)','La feria tiene otros encargos para tus inventos. Puedes hacerlos cuando quieras.','The fair has extra jobs for your inventions. Try them anytime.','A feira tem outras tarefas para suas invenções. Faça quando quiser.']
 ],
 fair:[
  ['#contenido .sugerido','Vamos a preparar la feria. Toca la tarea amarilla para ir al lugar donde puedes resolverla.','Let’s get the fair ready. Tap the yellow task to go where you can solve it.','Vamos preparar a feira. Toque na tarefa amarela para ir até onde pode resolvê-la.'],
  ['#contenido summary','Aquí puedes volver a un capítulo y ver qué tareas ya completaste.','Revisit a chapter here to see which jobs you’ve finished.','Volte a um capítulo para ver o que já concluiu.']
 ],
 cases:[
  ['.listaCasos button','Elige un misterio. Cada caso que resuelvas enciende una luz en la feria.','Pick a mystery. Every case you solve lights a lamp at the fair.','Escolha um mistério. Cada caso que você resolve acende uma luz na feira.'],
  ['.guiaFeria','Usa un invento para encontrar tres pistas. Después úsalas para resolver el acertijo.','Use an invention to find three clues. Then use the clues to solve the puzzle.','Use uma invenção para achar três pistas. Depois use as pistas para resolver o enigma.']
 ],
 buildFirst:[
  ['#fabricar','Primero necesitamos este invento. Toca aquí para ir al taller y completa la prueba.','We need this invention first. Tap here to visit the workshop and complete the test.','Primeiro precisamos desta invenção. Toque aqui para entrar na oficina e concluir o teste.'],
  ['#nombreObra','Recuerda el nombre del invento. Cuando lo tengas, vuelve a Misterios para seguir con el caso.','Remember the name of the invention. Once you have it, return to Mysteries to continue this case.','Lembre o nome da invenção. Quando estiver pronta, volte aos mistérios para continuar o caso.']
 ],
 investigate:[
  ['#descripcionCaso','Lee aquí para saber qué debe hacer tu invento en este lugar.','Read this to find out what your invention needs to do here.','Leia aqui para saber o que sua invenção precisa fazer neste lugar.'],
  ['#instrumento button:not(:disabled)','Prueba los controles. Mira qué cambia y usa esa información en tu siguiente intento.','Try the controls. Watch what changes and use that on your next try.','Teste os controles. Veja o que muda e use isso na próxima tentativa.'],
  ['#libretaCaso','Aquí guardo tus pistas. Cuando tengas las tres, abre el panel para resolver el misterio.','I keep your clues here. When you have all three, open the panel to solve the mystery.','Guardo suas pistas aqui. Quando tiver as três, abra o painel para resolver o mistério.']
 ],
 clues:[
  ['.anotadas','Lee las pistas en orden. Cada una te ayuda a elegir una respuesta.','Read the clues in order. Each one helps you choose an answer.','Leia as pistas na ordem. Cada uma ajuda você a escolher uma resposta.'],
  ['.botonera','Elige una respuesta para cada casilla. Si cambias de idea, toca Deshacer.','Choose one answer for each space. Tap Undo if you change your mind.','Escolha uma resposta por espaço. Se mudar de ideia, toque em Desfazer.']
 ],
 copy:[
  ['[onclick="saveGame()"]','El juego guarda tu avance. Si quieres una copia de este momento, toca aquí. Se reemplazará la copia anterior.','The game saves your progress. Tap here for a snapshot of this moment. It will replace your previous copy.','O jogo salva seu progresso. Toque aqui para fazer uma cópia deste momento. Ela substituirá a anterior.'],
  ['[onclick="requestRecover()"]','Usa esta opción solo si quieres volver a la copia anterior. Lee el aviso antes de confirmar.','Use this only to return to the previous copy. Read the message before confirming.','Use esta opção só para voltar à cópia anterior. Leia o aviso antes de confirmar.']
 ]
};
