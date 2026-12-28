// Each selector belongs to the control room's document. No diary or player text is read.
Object.assign(window.howardTours,{
 '9':[
  ['#aventuras [data-abrir$="-continuar"]',
   '¡Hola, Santiago! Elige una historia y toca su botón amarillo para empezar o seguir donde quedaste.',
   'Hi, Santiago! Pick a story and tap its yellow button to start or pick up where you left off.',
   'Oi, Santiago! Escolha uma história e toque no botão amarelo para começar ou continuar de onde parou.'],
  ['#aventuras .libro summary',
   'Abre el progreso de una historia para ver tus premios y los retos que te faltan.',
   'Open a story’s progress to see your awards and the challenges you still have to solve.',
   'Abra o progresso de uma história para ver seus prêmios e os desafios que faltam.'],
  ['#page .retosSala summary',
   '¿Quieres practicar? Abre los retos de los talleres y elige un juego.',
   'Want to practice? Open Workshop challenges and pick a game.',
   'Quer praticar? Abra os desafios das oficinas e escolha um jogo.'],
  ['#salirJuego',
   'Cuando termines, toca Guardar y salir. Confirma para guardar tu partida y salir del juego.',
   'When you’re done, tap Save and quit. Confirm to save your progress and leave the game.',
   'Quando terminar, toque em Salvar e sair. Confirme para salvar seu progresso e sair do jogo.']
 ],
 'control-ideas':[
  ['#page .grid button',
   '¡Inventemos un reto! Cambia lo que hay que hacer, el lugar o la regla.',
   'Let’s invent a challenge! Change the task, the place or the rule.',
   'Vamos inventar um desafio! Mude a tarefa, o lugar ou a regra.'],
  ['#challenge',
   'Lee tu reto. ¿Qué piezas podrías usar para cumplir la regla?',
   'Read your challenge. Which parts could help you follow the rule?',
   'Leia seu desafio. Que peças você poderia usar para seguir a regra?'],
  ['#page [onclick="parent.openGame(10)"]',
   '¿Ya tienes una idea? Abre la Mesa libre y dibuja cómo funcionaría.',
   'Got an idea? Open the Free build table and draw how it would work.',
   'Já teve uma ideia? Abra a Mesa livre e desenhe como ela funcionaria.']
 ],
 'control-journal':[
  ['#fechaDiario',
   'Elige un día. El lápiz marca los días en que escribiste algo.',
   'Pick a day. A pencil marks the days you wrote something.',
   'Escolha um dia. O lápis marca os dias em que você escreveu algo.'],
  ['#accionesDiario',
   'Aquí puedes recordar lo que hiciste en el taller ese día.',
   'Here’s what you did in the workshop that day.',
   'Aqui você pode lembrar o que fez na oficina naquele dia.'],
  ['#textoDiario',
   'Si quieres, cuenta cómo te sentiste o anota una idea. Evita escribir datos personales.',
   'If you like, write about how you felt or jot down an idea. Leave out personal details.',
   'Se quiser, conte como se sentiu ou anote uma ideia. Evite escrever dados pessoais.'],
  ['#estadoDiario',
   'Se guarda mientras escribes. Mira este mensaje para saber si se guardó bien.',
   'Your journal saves as you type. Check this message to see if it saved.',
   'O diário é salvo enquanto você escreve. Veja nesta mensagem se deu tudo certo.']
 ],
 'control-journal-off':[
  ['#page h2',
   'Tu diario está desactivado. El taller dejó de anotar lo que haces.',
   'Your journal is off. The workshop has stopped recording your activities.',
   'Seu diário está desativado. A oficina parou de registrar suas atividades.'],
  ['#familia',
   'Si quieres volver a escribir, revisa la opción del diario con tu familia.',
   'To write again, check the journal setting with your family.',
   'Para voltar a escrever, confira a opção do diário com sua família.']
 ],
 'control-first-photo':[
  ['#page [onclick="parent.openGame(5)"]',
   '¿Tomamos tu primera foto? Abre el Hangar, arma un avión y toca la cámara.',
   'Let’s take your first photo! Open the Hangar, build a plane and tap the camera.',
   'Vamos tirar sua primeira foto? Abra o Hangar, monte um avião e toque na câmera.'],
  ['[data-sub="4"]',
   'Regresa a Imágenes en la Biblioteca para ver tu foto.',
   'Come back to Images in the Library to see your photo.',
   'Volte a Imagens na Biblioteca para ver sua foto.']
 ],
 'control-photos':[
  ['#page .files .frame',
   'Toca una foto para ver tu invento en grande. ¿Qué cambiarías en la próxima versión?',
   'Tap a photo for a closer look at your invention. What would you change next time?',
   'Toque numa foto para ampliar seu invento. O que você mudaria na próxima versão?'],
  ['#page h2',
   'Aquí caben doce fotos. Si necesitas espacio, abre una que ya no quieras y elige borrarla.',
   'There’s room for twelve photos. To make space, open a photo you no longer want and choose to delete it.',
   'Aqui cabem doze fotos. Se precisar de espaço, abra uma foto que não quer mais e escolha apagá-la.']
 ],
 'control-terms':[
  ['#search',
   '¿Una palabra nueva? Escribe parte de ella. Puedes probar con «motor».',
   'Found a new word? Type part of it here. Try “engine”.',
   'Encontrou uma palavra nova? Digite uma parte dela aqui. Experimente “motor”.'],
  ['#terms',
   'Busca la explicación aquí. Borra lo que escribiste para ver todas las palabras.',
   'Look for the meaning here. Clear the search to see all the words again.',
   'Procure a explicação aqui. Apague a busca para ver todas as palavras de novo.']
 ],
 'control-inventions':[
  ['.epocas',
   '¡Viajemos en el tiempo! Elige un grupo de años para ver inventos de esa época.',
   'Let’s travel through time! Pick a group of years to see inventions from that time.',
   'Vamos viajar no tempo! Escolha um período para ver as invenções daquela época.'],
  ['.inventoReal',
   'Lee para qué sirve un invento. ¿Qué problema te gustaría resolver con él?',
   'Read what an invention does. What problem would you like to solve with it?',
   'Leia para que serve uma invenção. Que problema você gostaria de resolver com ela?']
 ],
 'control-cards':[
  ['#name',
   'Ponle un nombre a tu invento. ¿Qué problema resuelve?',
   'Give your invention a name. What problem does it solve?',
   'Dê um nome à sua invenção. Que problema ela resolve?'],
  ['#how',
   'Explica qué hace cada pieza y qué tiene de especial tu idea.',
   'Explain what each part does and what makes your idea special.',
   'Explique o que cada peça faz e o que a sua ideia tem de especial.'],
  ['#stamp',
   'Completa los cuatro espacios y guarda la ficha. ¡Te daré un certificado del taller!',
   'Fill in all four boxes and save your card. I’ll give you a workshop certificate!',
   'Preencha os quatro campos e salve a ficha. Você vai ganhar um certificado da oficina!']
 ],
 'control-gears':[
  ['.escogerReto',
   'Elige un reto y mira cuántas vueltas debe dar la rueda verde.',
   'Choose a challenge and check how many turns the green gear needs to make.',
   'Escolha um desafio e veja quantas voltas a roda verde precisa dar.'],
  ['.opcionesPrueba',
   'Prueba una rueda. Cuenta una vuelta cada vez que el punto blanco vuelve arriba.',
   'Try a gear. Count one turn each time the white dot gets back to the top.',
   'Teste uma roda. Conte uma volta cada vez que o ponto branco voltar ao topo.'],
  ['#timeline:not(:disabled), .monitorPrueba:has(#timeline:disabled)',
   'Al probar la rueda, aparece una barra. Arrástrala despacio para contar las vueltas.',
   'A slider appears when you try a gear. Drag it slowly to count the turns.',
   'Ao testar uma roda, aparece uma barra. Arraste devagar para contar as voltas.']
 ],
 'control-pulley':[
  ['#lab',
   'Hay que subir la caja hasta la línea amarilla. Mira a qué altura está.',
   'Let’s lift the box to the yellow line. See how high it is.',
   'Vamos levantar a caixa até a linha amarela. Veja a altura dela.'],
  ['.opcionesPrueba',
   'Elige cuántos centímetros vas a tirar de la cuerda. ¿Hasta dónde subirá la caja?',
   'Choose how many centimeters to pull the rope. How far will the box rise?',
   'Escolha quantos centímetros de corda puxar. Até onde a caixa vai subir?'],
  ['#resultado',
   'Si la caja quedó más abajo, tira un poco más. Si se pasó, tira menos.',
   'If the box stopped too low, pull a little more. If it went too high, pull less.',
   'Se a caixa ficou abaixo da linha, puxe mais. Se passou, puxe menos.']
 ],
 'control-belt':[
  ['#lab',
   'Busca la bandera a la que debe llegar la caja. La marca roja está debajo de la cinta.',
   'Find the flag the box needs to reach. The red mark is on the underside of the belt.',
   'Procure a bandeira aonde a caixa deve chegar. A marca vermelha fica na parte de baixo da esteira.'],
  ['.opcionesPrueba',
   'Elige hacia dónde mover la marca roja y mira la caja. ¿Van hacia el mismo lado?',
   'Pick a direction for the red mark and watch the box. Do they go the same way?',
   'Escolha a direção da marca vermelha e observe a caixa. Elas vão para o mesmo lado?'],
  ['#timeline:not(:disabled), .monitorPrueba:has(#timeline:disabled)',
   'Cuando aparezca la barra, arrástrala despacio. Sigue las rayas amarillas para ver por dónde regresa la cinta.',
   'When the slider appears, drag it slowly. Follow the yellow stripes to see how the belt loops back.',
   'Quando a barra aparecer, arraste devagar. Siga as listras amarelas para ver por onde a esteira volta.']
 ],
 'control-family':[
  ['#ajusteDiario',
   'Revisa esta opción con tu familia. Al desactivar el diario, tus notas se ocultan y dejan de guardarse actividades.',
   'Check this setting with your family. Turning the journal off hides your notes and stops tracking activities.',
   'Confira esta opção com sua família. Desativar o diário oculta as anotações e para de registrar as atividades.'],
  ['#transferirPartida',
   '¿Cambias de equipo? Pide ayuda para llevar tu partida y tu diario al otro dispositivo.',
   'Switching devices? Ask for help moving your game and journal to the new device.',
   'Vai trocar de aparelho? Peça ajuda para levar seu jogo e seu diário para o outro aparelho.']
 ],
 'control-transfer':[
  ['#prepararPartida',
   'En el primer equipo, prepara el archivo con un adulto. Incluye tu diario. Guárdenlo en un lugar privado.',
   'On the first device, prepare the file with an adult. It includes your journal. Keep it private.',
   'No primeiro aparelho, prepare o arquivo com um adulto. Ele inclui seu diário. Guarde o arquivo em um local privado.'],
  ['#elegirPartida',
   'En el otro equipo, abre este mismo panel. Elige el archivo y revisa qué partida se va a reemplazar.',
   'On the other device, open this same panel. Choose the file and check which saved game it will replace.',
   'No outro aparelho, abra este mesmo painel. Escolha o arquivo e confira qual partida será substituída.']
 ],
 'control-missions':[
  ['#tituloMisiones',
   'Aquí puedes agregar retos de autos al Garaje. Son distintos a las misiones de las historias.',
   'Add car challenges to the Garage here. They’re separate from the story missions.',
   'Aqui você pode adicionar desafios de carros à Garagem. Eles são diferentes das missões das histórias.'],
  ['#importarMisiones',
   'Si un adulto tiene un archivo de misiones del taller, pueden abrirlo aquí sin internet.',
   'If an adult has a workshop mission file, open it together here without internet.',
   'Se um adulto tiver um arquivo de missões da oficina, vocês podem abri-lo aqui sem internet.'],
  ['#tituloColeccion',
   'Cuando guardes misiones, aparecerán aquí. Elige una para armar y probar tu auto.',
   'Saved missions will appear here. Pick one to build and test your car.',
   'As missões salvas aparecem aqui. Escolha uma para montar e testar seu carro.']
 ],
 'control-update':[
  ['#versionLocal',
   'Este número te dice qué versión del taller tienes en este equipo.',
   'This number tells you which version of the workshop is on this device.',
   'Este número mostra qual versão da oficina está neste aparelho.'],
  ['#textoActualizacion',
   'Lee el aviso para saber si hay mejoras y cómo obtenerlas. Puedes seguir jugando sin conexión.',
   'Read the message to learn about updates and how to get them. You can keep playing offline.',
   'Leia o aviso para saber sobre as atualizações e como obtê-las. Você pode continuar jogando sem internet.']
 ]
});

window.howardControlKey=doc=>{
 const find=selector=>doc.querySelector(selector);
 // Never cover a confirmation, a file operation or a safety warning with a tour.
 const panel=find('dialog[open]');
 if(panel){
  if(panel.getAttribute('aria-busy')==='true')return null;
  if(panel.id==='panelMisiones')return panel.dataset.fase==='inicio'?'control-missions':null;
  if(panel.id==='actualizacion')return find('#cerrarActualizacion')?.hidden===false?'control-update':null;
  if(find('#ajusteDiario'))return 'control-family';
  if(find('#prepararPartida'))return 'control-transfer';
  return null
 }
 const selected=find('[data-sub][aria-pressed="true"]')||find('[data-page][aria-pressed="true"]');
 switch(selected?.dataset.sub||selected?.dataset.page){
  case '1':return 'control-ideas';
  case '2':return find('#miDiario')?'control-journal':'control-journal-off';
  case '4':return find('#page .files')?'control-photos':'control-first-photo';
  case '5':return 'control-terms';
  case '6':return 'control-inventions';
  case '7':return 'control-cards';
  case '8':return ['control-gears','control-pulley','control-belt'][find('[data-experimento][aria-pressed="true"]')?.dataset.experimento]||null;
  case '0':return '9';
  default:return null
 }
};
