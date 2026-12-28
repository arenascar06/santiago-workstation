'use strict';
// A stop points to the control that carries out Howard's advice in the current game.
Object.assign(window.howardTours,{
 drive:[
  ['#gas','Mantén presionado Acelerar para mover tu auto. ¡Mira la velocidad!','Hold Accelerate to drive your car. Watch your speed!','Segure Acelerar para o carro andar. Veja a velocidade!'],
  ['#brake','Suelta el acelerador y presiona el freno para detenerte.','Let go of the accelerator and press the brake to stop.','Solte o acelerador e aperte o freio para parar.'],
  ['#cambiarPista','Prueba el mismo auto en otro terreno. ¿En cuál corre más rápido?','Try the same car on another track. Where is it fastest?','Teste o mesmo carro em outra pista. Onde ele corre mais rápido?']
 ],
 pilot:[
  ['#subir','Tu avión despega solo. Después mantén presionado este botón para subir.','Your plane takes off by itself. Then hold this button to climb.','Seu avião decola sozinho. Depois segure este botão para subir.'],
  ['#bajar','Mantén presionado para bajar. Suelta el botón para volar a esa altura.','Hold to fly down. Let go to stay at that height.','Segure para descer. Solte para voar nessa altura.'],
  ['#altura','¿Puedes mantener el avión a la mitad de su altura máxima?','Can you fly at half your plane’s maximum height?','Você consegue voar na metade da altura máxima do avião?']
 ],
 vehicleMissions:[
  ['.seriesGaraje,#missionTabs','Cada grupo tiene cinco misiones. Elige un grupo para verlas.','Each group has five missions. Pick a group to see them.','Cada grupo tem cinco missões. Escolha um grupo para ver as opções.'],
  ['.misionesGaraje .mline,#flightList [data-flight]','Lee la meta de cada misión. Toca la que quieras para empezar a armar.','Read each goal. Tap a mission to start building.','Leia o objetivo de cada missão. Toque em uma para começar a montar.']
 ],
 carSlots:[
  ['.slot','Elige un espacio para guardar tu auto. Ponle un nombre fácil de recordar.','Pick a slot to save your car. Give it a name you’ll remember.','Escolha um espaço para salvar seu carro. Dê um nome fácil de lembrar.'],
  ['.slot [data-act^="leer"]','Aquí puedes abrir un auto que ya guardaste y cambiar sus piezas.','Open a car you saved to change its parts.','Abra um carro que você salvou e troque as peças.'],
  ['.slot [data-act^="escribir"]','Usa un espacio vacío para conservar todas las versiones de tu auto.','Use an empty slot to keep earlier versions of your car.','Use um espaço vazio para manter as versões anteriores do carro.']
 ],
 planeSlots:[
  ['#slots article','Aquí puedes comparar tu avión con los que guardaste en la misma ruta.','Compare your plane with your saved planes on the same route.','Compare seu avião com os que você salvou na mesma rota.'],
  ['#slots [data-save]','Guarda tu avión en un espacio vacío. Si reemplazas otro avión, se borrará el anterior.','Save to an empty slot. Replacing a plane erases the old one.','Salve em um espaço livre. Se substituir um avião, o anterior será apagado.'],
  ['#slots [data-load]','Recupera este avión para probarlo otra vez.','Load this plane to fly it again.','Recupere este avião para voar com ele de novo.']
 ],
 contracts:[
  ['#brief','¡Hay entregas para ti! Revisa la ruta antes de elegir el avión.','You have deliveries! Check the route before you pick a plane.','Há entregas para você! Confira a rota antes de escolher o avião.'],
  ['[data-contract]:enabled','Toca una entrega disponible. En el hangar verás qué debe llevar tu avión.','Tap an available delivery. The hangar shows what your plane needs to carry.','Toque em uma entrega disponível. No hangar você vai ver o que precisa levar.']
 ],
 flightData:[
  ['#caption','Mira la distancia y la altura de la ruta. ¿Tu avión podrá llegar?','Check the distance and height for this route. Can your plane make it?','Veja a distância e a altura da rota. Seu avião consegue chegar lá?'],
  ['#numbers','Al volar se consume combustible. Compara el peso al despegar y al aterrizar.','Flying uses fuel. Compare the weight at takeoff and landing.','Voar consome combustível. Compare o peso na decolagem e no pouso.'],
  ['#meters','Prueba otras piezas y vuelve para ver qué cambió en las barras.','Try other parts and come back to see how the bars change.','Experimente outras peças e volte para ver como as barras mudam.']
 ],
 zones:[
  ['.zone.target,.zone','Mira el tipo de suelo y la distancia antes de elegir una pista.','Check the surface and the distance before choosing a track.','Veja o tipo de piso e a distância antes de escolher a pista.'],
  ['.zlist','Busca la bandera si tu misión pide una pista especial. Toca la pista para probar tu auto.','Look for the flag if your mission needs a specific track. Tap the track to test your car.','Procure a bandeira se a missão pedir uma pista específica. Toque na pista para testar seu carro.']
 ],
 track:[
  ['#metaPista','Revisa tu meta. Puedes hacer una pausa para ver cómo va tu auto.','Check your goal. You can pause to see how your car is doing.','Confira a meta. Você pode pausar para ver como o carro está indo.'],
  ['#fuel','Mira cuánto combustible te queda antes de llegar.','Check how much fuel you have left before the finish.','Veja quanto combustível resta antes da chegada.'],
  ['#rerun','Vuelve a probar el mismo auto o regresa al garaje para cambiar las piezas.','Try the same car again or head back to the garage to change parts.','Teste o mesmo carro de novo ou volte à oficina para trocar as peças.']
 ],
 '0':[
  ['#missions', 'Santiago, ¿qué auto vas a construir? Elige una misión o usa Armar libre para probar tu diseño.',
   'Santiago, what car will you build? Choose a mission or try your own design in Free build.',
   'Santiago, que carro você vai montar? Escolha uma missão ou teste sua ideia em Montagem livre.'],
  ['#tabs', 'Elige qué quieres cambiar, por ejemplo, el motor. Luego toca una de las piezas de abajo.',
   'Pick what to change, like the engine. Then tap a part below.',
   'Escolha o que quer trocar, como o motor. Depois toque em uma peça abaixo.'],
  ['#probarLibre', '¿Quieres manejar? En Armar libre, toca Probar mi auto. Mantén presionado Acelerar para avanzar.',
   'Want to drive? In Free build, tap Test my car. Hold Accelerate to move forward.',
   'Quer dirigir? Em Montagem livre, toque em Testar meu carro. Segure Acelerar para avançar.'],
  ['#test', 'Para cumplir una misión, elige la zona que te pide y prueba tu auto en esa pista.',
   'To complete a mission, choose the area it asks for and test your car on that track.',
   'Para cumprir uma missão, escolha a área que ela pede e teste o carro nessa pista.'],
  ['#book', '¿Te gusta cómo quedó? En Mis autos, elige un espacio y ponle un nombre a tu diseño.',
   'Like your design? Open My cars, pick a slot and name your car.',
   'Gostou do resultado? Em Meus carros, escolha um espaço e dê um nome ao carro.']
 ],
 '1':[
  ['#goal', '¡Vamos a despegar! Antes de cambiar piezas, fíjate a qué altura debes cruzar la meta.',
   'Ready for takeoff? Before changing parts, check how high you need to fly across the finish line.',
   'Vamos decolar! Antes de trocar as peças, veja a que altura você precisa cruzar a linha de chegada.'],
  ['.panel section:first-child .options', 'Prueba alas más largas si la pista es corta. Ayudan al avión a despegar antes.',
   'Try longer wings on a short runway. They help the plane take off sooner.',
   'Experimente asas mais longas em uma pista curta. Elas ajudam o avião a decolar mais cedo.'],
  ['.panel section:nth-child(2) .options', 'Elige un motor y una batería. Un motor potente acelera más rápido, pero usa más energía.',
   'Pick an engine and a battery. A powerful engine speeds up faster but uses more energy.',
   'Escolha um motor e uma bateria. Um motor potente acelera mais rápido, mas gasta mais energia.'],
  ['#go', 'Toca Probar vuelo. Si te quedas sin energía, cambia solo la batería y compara los vuelos.',
   'Tap Test flight. If you run out of power, change just the battery and compare the flights.',
   'Toque em Testar voo. Se a energia acabar, troque só a bateria e compare os voos.']
 ],
 '2':[
  ['#board', '¡Tenemos una entrega! Busca al robot, los paquetes y la meta. El robot sale hacia la derecha.',
   'We have a delivery! Find the robot, the packages and the finish line. The robot starts to the right.',
   'Temos uma entrega! Encontre o robô, os pacotes e a chegada. O robô começa indo para a direita.'],
  ['#tools', 'Elige una flecha y toca una casilla. La flecha le dice al robot por dónde salir de esa casilla.',
   'Pick an arrow and tap a square. The arrow tells the robot which way to leave that square.',
   'Escolha uma seta e toque em uma casa. A seta indica por onde o robô deve sair dessa casa.'],
  ['#ayuda', '¿Ves un portal o un puente? Abre Cómo jugar para descubrir cómo usarlo en esta ruta.',
   'See a portal or a bridge? Open How to play to find out how it works on this route.',
   'Viu um portal ou uma ponte? Abra Como jogar para descobrir como usá-lo nesta rota.'],
  ['#play', 'Pon al robot en marcha. Si se detiene, revisa la casilla marcada y prueba otro camino.',
   'Start the robot. If it stops, check the marked square and try another path.',
   'Ponha o robô em movimento. Se ele parar, confira a casa marcada e tente outro caminho.']
 ],
 '3':[
  ['#tracks', '¿Puedes copiar la fila Meta? Cada columna es un momento en que la señal se enciende o se apaga.',
   'Can you match the Goal row? Each column shows whether the signal should be on or off at that moment.',
   'Consegue copiar a linha Meta? Cada coluna mostra se o sinal deve estar ligado ou desligado naquele momento.'],
  ['.pieces', 'Lee qué hace cada pieza. Toca una y después toca un espacio del circuito para colocarla.',
   'Read what each part does. Tap a part, then tap a spot in the circuit to place it.',
   'Leia o que cada peça faz. Toque em uma peça e depois em um espaço do circuito para colocá-la.'],
  ['#bench', 'Para conectar dos piezas, toca la salida amarilla de una y luego la entrada verde de la siguiente.',
   'To connect two parts, tap the yellow output on one, then the green input on the next.',
   'Para ligar duas peças, toque na saída amarela de uma e depois na entrada verde da próxima.'],
  ['#go', 'Toca Probar y compara las dos filas de abajo. Busca la primera columna donde son distintas.',
   'Tap Test and compare the bottom two rows. Look for the first column where they differ.',
   'Toque em Testar e compare as duas linhas de baixo. Procure a primeira coluna em que elas são diferentes.'],
  ['#help', 'Si no sabes qué cambiar, pídeme una pista para este reto.',
   'If you’re not sure what to change, ask me for a hint about this challenge.',
   'Se não souber o que trocar, peça uma dica para este desafio.']
 ],
 '4':[
  ['#goal', '¿Listo para correr? Mira cuánto tiempo tienes y cuántas cajas debes llevar a la meta.',
   'Ready to race? Check your time limit and how many boxes you need to deliver.',
   'Pronto para correr? Veja quanto tempo você tem e quantas caixas precisa levar até a chegada.'],
  ['.panel section:nth-child(2) .options', 'Elige las ruedas según el suelo. Si el auto patina, prueba otro tipo de rueda.',
   'Choose tires to suit the track. If your car slips, try a different set.',
   'Escolha os pneus de acordo com o terreno. Se o carro derrapar, experimente outro tipo de pneu.'],
  ['.panel section:nth-child(3) .options', 'Ajusta la carga y el motor. Cada caja pesa 125 kilos. ¿Cuánto pesa ahora el auto?',
   'Adjust the cargo and engine. Each box weighs 125 kilograms. How much does the car weigh now?',
   'Ajuste a carga e o motor. Cada caixa pesa 125 quilos. Quanto o carro pesa agora?'],
  ['#go', 'Toca Probar para ver la carrera. Si llegas tarde, cambia una sola pieza y compara el tiempo.',
   'Tap Test to watch the race. If you finish late, change one part and compare your times.',
   'Toque em Testar para ver a corrida. Se o tempo acabar, troque uma peça e compare os tempos.']
 ],
 '5':[
  ['#missions', '¡Tú eliges, piloto! Abre Misiones para aceptar un reto o usa Armar libre para diseñar tu avión.',
   'Your call, pilot! Open Missions for a challenge or use Free build to design your own plane.',
   'Você escolhe, piloto! Abra Missões para encarar um desafio ou use Montagem livre para criar seu avião.'],
  ['#parts', 'Elige una parte del avión y toca una pieza para cambiarla. Busca el signo de admiración si algo falla.',
   'Choose part of the plane, then tap a piece to swap it in. Look for an exclamation mark if something is wrong.',
   'Escolha uma parte do avião e toque em uma peça para trocá-la. Se algo der errado, procure o ponto de exclamação.'],
  ['#probarLibre', 'Toca Probar mi avión para pilotearlo. Mantén presionado Subir o Bajar y suelta para mantener la altura.',
   'Tap Test my plane to take the controls. Hold the up or down button, then let go to keep your height.',
   'Toque em Testar meu avião para pilotar. Segure o botão de subir ou descer e solte para manter a altura.'],
  ['#run', 'Para comprobar si cumples la misión, deja que el avión vuele solo y mira si llega a su destino.',
   'To check your mission, let the plane fly on its own and see if it reaches its destination.',
   'Para conferir a missão, deixe o avião voar sozinho e veja se ele chega ao destino.'],
  ['#models', 'Guarda tu diseño en Mis aviones. Así podrás comparar qué tan lejos llega cada modelo.',
   'Save your design in My planes. Then you can compare how far each model can fly.',
   'Salve seu projeto em Meus aviões. Assim você pode comparar a distância que cada modelo percorre.']
 ],
 '6':[
  ['#mission', 'Vamos a construir un camino para los ratones. Elige una misión o busca Diseño libre al final de la lista.',
   'Let’s build a path for the mice. Pick a mission or find Free design at the end of the list.',
   'Vamos montar um caminho para os ratinhos. Escolha uma missão ou procure Criação livre no fim da lista.'],
  ['#parts', 'Toca una pieza para agregarla. Si ya hay una amarilla en el plano, la nueva va justo después.',
   'Tap a part to add it. If a part is yellow on the plan, the new one goes right after it.',
   'Toque em uma peça para adicionar. Se uma peça estiver amarela no plano, a nova entra logo depois dela.'],
  ['#bank', 'Las baterías dan energía. Cada motor puede mover hasta ocho piezas. ¿Alcanzan para tu circuito?',
   'Batteries supply energy. Each motor can power up to eight parts. Do you have enough for your track?',
   'As baterias fornecem energia. Cada motor move até oito peças. Você tem o suficiente para o circuito?'],
  ['#step', 'Toca Paso a paso y mira la pista de arriba. Cada toque lleva al ratón hasta la siguiente estación.',
   'Tap Step by step and watch the track above. Each tap takes the mouse to the next station.',
   'Toque em Passo a passo e olhe a pista de cima. Cada toque leva o ratinho até a próxima estação.'],
  ['#play', 'Toca Probar para ver el recorrido completo. Si el ratón se detiene, lee el mensaje debajo del plano.',
   'Tap Test to watch the whole run. If the mouse stops, read the message below the plan.',
   'Toque em Testar para ver todo o percurso. Se o ratinho parar, leia a mensagem abaixo do plano.']
 ],
 '7':[
  ['#task', '¿Qué debe hacer el aparato? Lee la misión y busca cuándo debe encenderse, moverse o sonar.',
   'What should the gadget do? Read the mission to find out when it should light up, move or make a sound.',
   'O que o aparelho deve fazer? Leia a missão para saber quando ele deve acender, se mover ou fazer um som.'],
  ['#parts', 'Elige una pieza en cada paso. Toca el número de un paso si quieres cambiar tu elección.',
   'Pick one part for each step. Tap a step number to change your choice.',
   'Escolha uma peça em cada etapa. Toque no número de uma etapa para mudar sua escolha.'],
  ['#sequence', 'Toca una prueba para ver lo que debería pasar. ¿Qué crees que hará tu aparato?',
   'Tap a test to see what should happen. What do you think your gadget will do?',
   'Toque em um teste para ver o que deve acontecer. O que você acha que seu aparelho vai fazer?'],
  ['#run', 'Toca Probar. Si ves una cruz, toca esa prueba y compara el resultado con la meta.',
   'Tap Test. If you see an X, tap that test and compare the result with the goal.',
   'Toque em Testar. Se aparecer um X, toque nesse teste e compare o resultado com a meta.'],
  ['#hint', '¿Qué pieza podrías cambiar? Toca Pista y lo pensamos juntos.',
   'Which part could you change? Tap Hint and we’ll figure it out together.',
   'Qual peça você pode trocar? Toque em Dica e vamos pensar juntos.']
 ],
 '10':[
  ['#templates', '¡Aquí tú inventas las reglas! Empieza en blanco o elige una plantilla para modificarla.',
   'You make the rules here! Start with a blank plan or pick a template to change.',
   'Aqui você inventa as regras! Comece do zero ou escolha um modelo para modificar.'],
  ['#tray', 'Elige una pieza y un color. Toca el plano para ponerla o arrastra para hacer una fila.',
   'Pick a part and a color. Tap the plan to place it or drag to make a row.',
   'Escolha uma peça e uma cor. Toque no plano para colocá-la ou arraste para formar uma fileira.'],
  ['#select', '¿Una pieza quedó fuera de lugar? Toca Elegir y arrástrala adonde quieras.',
   'Is a part out of place? Tap Choose and drag it where you want it.',
   'Uma peça ficou fora do lugar? Toque em Escolher e arraste a peça para onde quiser.'],
  ['#play', 'Toca Probar para encender las luces y ver qué piezas se mueven.',
   'Tap Test to turn on the lights and see which parts move.',
   'Toque em Testar para acender as luzes e ver quais peças se movem.'],
  ['#models', 'Antes de abrir otra plantilla, guarda tu invento en Mis planos. ¡Hay espacio para cuatro diseños!',
   'Before opening another template, save your invention in My blueprints. There’s room for four designs!',
   'Antes de abrir outro modelo, salve sua invenção em Meus projetos. Há espaço para quatro projetos!']
 ]
});
