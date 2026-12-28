'use strict';

// One spoken discovery per mission in route order. Each row is Spanish, English, Brazilian Portuguese.
// The source links are for maintainers. All discoveries are available offline.
window.SpaceDiscoveries = {
  // https://science.nasa.gov/mercury/facts/
  // https://science.nasa.gov/photojournal/icy-view-of-prokofiev/
  mercury: [
    ['¡Vaya caminata! El cráter Caloris mide más de mil quinientos kilómetros de lado a lado.',
     'What a hike! You’d have to walk over fifteen hundred kilometers to cross the Caloris crater.',
     'Que caminhada! Para cruzar a cratera Caloris, você teria que andar mais de mil e quinhentos quilômetros.'],
    ['Las rayas claras alrededor de un cráter son pedacitos de roca que salieron volando con el golpe.',
     'See the bright streaks around some craters? They’re bits of rock that went flying when something hit Mercury.',
     'Viu as faixas claras ao redor de algumas crateras? São pedacinhos de rocha que voaram com o impacto.'],
    ['¿Cómo llamarías a ese cráter, Santiago? En Mercurio, muchos llevan nombres de músicos y escritores.',
     'What would you name that crater, Santiago? Many craters on Mercury are named after musicians and writers.',
     'Que nome você daria a essa cratera, Santiago? Muitas crateras de Mercúrio têm nomes de músicos e escritores.'],
    ['¡Hielo tan cerca del Sol! El radar ayudó a encontrarlo en cráteres donde nunca llega la luz del Sol.',
     'Ice this close to the Sun! Radar helped find it in craters where sunlight never reaches the ground.',
     'Gelo tão perto do Sol! O radar ajudou a encontrar gelo em crateras onde a luz do Sol nunca chega.'],
    ['Si ves salir el Sol en Mercurio, tendrás que esperar ciento setenta y seis días de la Tierra para verlo salir otra vez.',
     'Catch a sunrise on Mercury and you’ll wait a hundred and seventy-six Earth days for the next one!',
     'Se você vir o Sol nascer em Mercúrio, vai esperar cento e setenta e seis dias da Terra até o próximo amanhecer.']
  ],

  // https://science.nasa.gov/venus/venus-facts/
  // https://www.jpl.nasa.gov/news/lava-flows-similar-to-earths-discovered-on-venus/
  // https://www.nasa.gov/solar-system/nasas-magellan-data-reveals-volcanic-activity-on-venus/
  venus: [
    ['¡Mira, Santiago! Venus tiene miles de volcanes y una montaña más alta que el Everest.',
     'Look, Santiago! Venus has thousands of volcanoes and a mountain that rises higher than Everest.',
     'Olha, Santiago! Vênus tem milhares de vulcões e uma montanha que se eleva mais que o Everest.'],
    ['Parte del suelo de Venus fue un río de lava. Al enfriarse, la lava se convirtió en roca.',
     'Some of the ground on Venus was once a river of lava. As the lava cooled, it turned into rock.',
     'Parte do chão de Vênus já foi um rio de lava. Quando a lava esfriou, virou rocha.'],
    ['¿Cómo ver el suelo bajo tantas nubes? La nave Magallanes usó un radar para dibujar el mapa de Venus.',
     'How do you see the ground through all those clouds? The Magellan spacecraft used radar to map Venus.',
     'Como enxergar o chão com tantas nuvens? A nave Magalhães usou um radar para fazer o mapa de Vênus.'],
    ['Dos imágenes tomadas con ocho meses de diferencia mostraron que la abertura de un volcán cambió de forma.',
     'Two images taken eight months apart showed that the opening of a volcano on Venus had changed shape.',
     'Duas imagens feitas com oito meses de diferença mostraram que a abertura de um vulcão mudou de forma.'],
    ['¡A enfriar la nave! En Venus hace tanto calor que hasta el plomo se derrite.',
     'Good thing we have a cooling system! The ground on Venus is hot enough to melt a metal called lead.',
     'Vamos resfriar a nave! Faz tanto calor em Vênus que até o chumbo derrete.']
  ],

  // https://science.nasa.gov/earth/facts/
  // https://science.nasa.gov/moon/tides/
  // https://science.nasa.gov/earth/earth-observatory/cities-at-night-the-view-from-space/
  earth: [
    ['¿Sabías que la Luna ayuda a mover el mar? Su gravedad es la causa principal de las mareas.',
     'Did you know the Moon helps move the sea? Its gravity is the main reason we have tides.',
     'Sabia que a Lua ajuda a mover o mar? A gravidade dela é a principal causa das marés.'],
    ['Si toda el agua de la Tierra cupiera en cien gotas, unas noventa y siete estarían en los océanos.',
     'If all the water on Earth fit into a hundred drops, about ninety-seven would be in the oceans.',
     'Se toda a água da Terra coubesse em cem gotas, cerca de noventa e sete estariam nos oceanos.'],
    ['En Hawái hay un volcán más alto que el Everest si lo mides desde su base. ¡Casi todo está bajo el mar!',
     'Measured from its base, a volcano in Hawaii is taller than Everest. Most of it is underwater!',
     'No Havaí há um vulcão mais alto que o Everest se a gente medir desde a base. A maior parte fica debaixo do mar!'],
    ['¿Qué hay debajo de las olas? La cadena de montañas más larga de la Tierra se esconde en el fondo del océano.',
     'What’s under those waves? The longest mountain range on Earth is hidden on the ocean floor.',
     'O que tem debaixo das ondas? A cadeia de montanhas mais longa da Terra fica no fundo do oceano.'],
    ['¡Mira la Tierra de noche! Desde el espacio, las luces de las ciudades dibujan la forma de muchas costas.',
     'Look at Earth at night! From space, city lights trace the shape of many coastlines.',
     'Olha a Terra à noite! Lá do espaço, dá para ver as luzes das cidades desenhando o contorno do litoral.']
  ],

  // https://science.nasa.gov/mars/facts/
  // https://science.nasa.gov/photojournal/two-color-dunes-in-meridiani-terra/
  // https://science.nasa.gov/mars/mars-relay-network/
  // https://science.nasa.gov/resource/dusty-solar-panels-on-spirit/
  mars: [
    ['¡Qué caminata! En Marte hay un grupo de cañones que se extiende por casi cuatro mil kilómetros.',
     'Imagine hiking across Mars! One group of canyons stretches for nearly four thousand kilometers.',
     'Já imaginou caminhar por Marte? Um conjunto de cânions se estende por quase quatro mil quilômetros.'],
    ['Una roca puede guardar pistas del pasado. En Marte hay minerales que se formaron con ayuda del agua.',
     'A rock can hold clues to the past. Some minerals on Mars formed with the help of liquid water.',
     'Uma rocha pode guardar pistas do passado. Alguns minerais de Marte se formaram com a ajuda da água líquida.'],
    ['¡Sorpresa! En el planeta rojo también hay dunas oscuras. Parte de esa arena viene de rocas volcánicas.',
     'Surprise! The red planet has dark dunes too. Some of that sand comes from volcanic rocks.',
     'Surpresa! O planeta vermelho também tem dunas escuras. Parte dessa areia vem de rochas vulcânicas.'],
    ['Los robots de Marte envían fotos a naves que rodean el planeta. ¡Ellas las mandan a la Tierra!',
     'Mars robots send photos to spacecraft circling the planet. Those spacecraft pass the photos on to Earth!',
     'Os robôs de Marte enviam fotos para naves que orbitam o planeta. Elas mandam as fotos para a Terra!'],
    ['El polvo de Marte cubrió los paneles solares del robot Spirit. Con menos luz, el robot tenía menos energía.',
     'Martian dust covered the solar panels on the Spirit rover. With less sunlight, the rover had less power.',
     'A poeira de Marte cobriu os painéis solares do robô Spirit. Com menos luz, o robô tinha menos energia.']
  ],

  // https://science.nasa.gov/jupiter/jupiter-facts/
  // https://science.nasa.gov/image-article/apod-2018-march-8-cyclones-at-jupiter-s-north-pole/
  // https://www.nasa.gov/missions/nasas-juno-tunes-into-jovian-radio-triggered-by-jupiters-volcanic-moon-io/
  jupiter: [
    ['¡Mira, Santiago! En el polo norte de Júpiter, la nave Juno vio ocho ciclones alrededor de otro.',
     'Look, Santiago! At Jupiter’s north pole, the Juno spacecraft saw eight cyclones around a ninth one.',
     'Olha, Santiago! No polo norte de Júpiter, a nave Juno viu oito ciclones ao redor de outro.'],
    ['¿De qué están hechas las nubes más altas de Júpiter? Los científicos creen que son de amoníaco congelado.',
     'What are Jupiter’s highest clouds made of? Scientists think they’re made of frozen ammonia.',
     'Do que são feitas as nuvens mais altas de Júpiter? Os cientistas acham que são de amônia congelada.'],
    ['¡Qué tormenta! La Gran Mancha Roja llega a unos quinientos kilómetros de profundidad.',
     'What a storm! The Great Red Spot reaches about five hundred kilometers below the cloud tops.',
     'Que tempestade! A Grande Mancha Vermelha chega a uns quinhentos quilômetros de profundidade.'],
    ['¡La nave Juno captó ondas de radio de Júpiter causadas por el paso de una de sus lunas!',
     'Juno picked up radio waves from Jupiter triggered by one of its moons flying past!',
     'A nave Juno captou ondas de rádio de Júpiter causadas pela passagem de uma de suas luas!'],
    ['La luz que llega a nuestros paneles salió del Sol hace unos cuarenta y tres minutos. ¡Qué viaje!',
     'The light reaching our solar panels left the Sun about forty-three minutes ago. What a journey!',
     'A luz que chega aos nossos painéis saiu do Sol há uns quarenta e três minutos. Que viagem!']
  ],

  // https://science.nasa.gov/saturn/facts/
  // https://science.nasa.gov/photojournal/small-particles-in-saturns-rings/
  saturn: [
    ['¡Mira esos anillos de cerca! Algunos pedazos de hielo son diminutos y otros son tan grandes como una casa.',
     'Look closely at those rings! Some pieces of ice are tiny and others are as big as a house.',
     'Olha esses anéis de perto! Alguns pedaços de gelo são minúsculos e outros são do tamanho de uma casa.'],
    ['Saturno está hecho sobre todo de hidrógeno y helio. ¡El helio es el gas que hace flotar los globos!',
     'Saturn is made mostly of hydrogen and helium. Helium is the gas that makes party balloons float!',
     'Saturno é feito principalmente de hidrogênio e hélio. O hélio é o gás que faz os balões de festa flutuarem!'],
    ['Si miras los anillos de lado, casi desaparecen. ¡Los principales suelen tener solo unos diez metros de grosor!',
     'Look at the rings from the side and they almost disappear. The main rings are usually only about ten meters thick!',
     'Vistos de lado, os anéis quase somem. Os principais costumam ter só uns dez metros de espessura!'],
    ['La nave Cassini envió señales de radio a través de los anillos para medir el tamaño de los pedacitos de hielo.',
     'The Cassini spacecraft sent radio signals through the rings to measure the size of the pieces of ice.',
     'A nave Cassini enviou sinais de rádio através dos anéis para medir o tamanho dos pedacinhos de gelo.'],
    ['¡Un hexágono en el cielo! En el polo norte de Saturno, el viento dibuja una figura de seis lados.',
     'A hexagon in the sky! At Saturn’s north pole, a stream of wind traces a shape with six sides.',
     'Um hexágono no céu! No polo norte de Saturno, o vento desenha uma figura de seis lados.']
  ],

  // https://science.nasa.gov/uranus/facts/
  // https://www.nasa.gov/solar-system/voyager-mission-celebrates-30-years-since-uranus/
  uranus: [
    ['¡Prepara tu linterna! En los polos de Urano, el invierno dura unos veintiún años de la Tierra.',
     'Get your flashlight ready! At the poles of Uranus, winter lasts about twenty-one Earth years.',
     'Prepare a lanterna! Nos polos de Urano, o inverno dura cerca de vinte e um anos da Terra.'],
    ['¿Por qué Urano se ve azul verdoso? Un gas llamado metano absorbe parte de la luz roja del Sol.',
     'Why does Uranus look blue-green? A gas called methane absorbs some of the red light from the Sun.',
     'Por que Urano parece azul-esverdeado? Um gás chamado metano absorve parte da luz vermelha do Sol.'],
    ['Acércate a los dos anillos más alejados de Urano. ¡Uno es de color rojizo y el otro es azul!',
     'Zoom in on the two rings farthest from Uranus. One is reddish and the other is blue!',
     'Veja de perto os dois anéis mais distantes de Urano. Um é avermelhado e o outro é azul!'],
    ['¡La sonda Voyager dos descubrió diez lunas de Urano en una sola visita!',
     'The Voyager Two spacecraft discovered ten moons of Uranus in a single visit!',
     'A sonda Voyager dois descobriu dez luas de Urano em uma única visita!'],
    ['Aquí la luz del Sol tarda unas dos horas y cuarenta minutos en llegar. ¡En la Tierra tarda solo ocho minutos!',
     'Sunlight takes about two hours and forty minutes to reach us here. On Earth it takes just eight minutes!',
     'Aqui a luz do Sol leva umas duas horas e quarenta minutos para chegar. Na Terra, leva só oito minutos!']
  ],

  // https://science.nasa.gov/neptune/neptune-facts/
  neptune: [
    ['¡Qué rápido gira Neptuno! En unas dieciséis horas da una vuelta completa sobre sí mismo.',
     'Neptune spins so fast! It takes about sixteen hours for the planet to spin all the way around.',
     'Como Netuno gira rápido! Em cerca de dezesseis horas ele dá uma volta completa em torno de si mesmo.'],
    ['¿Nubes de hielo? En Neptuno hay nubes de metano congelado que el viento empuja por todo el planeta.',
     'Clouds of ice? Neptune’s winds push clouds of frozen methane all around the planet.',
     'Nuvens de gelo? Em Netuno há nuvens de metano congelado que o vento leva por todo o planeta.'],
    ['En una foto de Neptuno se veía una tormenta tan grande como la Tierra. ¡Años después había desaparecido!',
     'One photo of Neptune showed a storm as big as Earth. Years later, that storm had vanished!',
     'Uma foto de Netuno mostrou uma tempestade do tamanho da Terra. Anos depois, ela tinha sumido!'],
    ['¡Nuestro medidor necesita números grandes! En Neptuno el viento puede superar los dos mil kilómetros por hora.',
     'Our wind meter needs some big numbers! Winds on Neptune can blow faster than two thousand kilometers per hour.',
     'Nosso medidor precisa de números grandes! Em Netuno, o vento pode passar de dois mil quilômetros por hora.'],
    ['¿Usar energía solar tan lejos? La luz del Sol viaja unas cuatro horas antes de llegar a Neptuno.',
     'Solar power this far out? Sunlight travels for about four hours before it reaches Neptune.',
     'Energia solar tão longe assim? A luz do Sol viaja por cerca de quatro horas até chegar a Netuno.']
  ],

  // https://science.nasa.gov/exoplanet-catalog/proxima-centauri-b/
  // https://science.nasa.gov/exoplanets/facts/
  // https://astrobiology.nasa.gov/nai/articles/2017/8/5/an-earth-like-atmosphere-may-not-survive-proxima-bs-orbit/index.html
  proxima: [
    ['¡Llegamos, Santiago! Después del Sol, esta es la estrella más cercana a la Tierra.',
     'We made it to another star, Santiago! After the Sun, this is the closest star to Earth.',
     'Chegamos a outra estrela, Santiago! Depois do Sol, essa é a estrela mais próxima da Terra.'],
    ['Al estudiar la luz de esta estrella, descubrimos que el planeta la hace moverse un poquito.',
     'Starlight gave us a clue! By measuring it, scientists spotted a tiny wobble as the planet pulled on its star.',
     'Ao estudar a luz dessa estrela, descobrimos que o planeta faz a estrela se mover um pouquinho.'],
    ['Esa estrella es una enana roja. Aunque brilla mucho, es más pequeña y más fría que nuestro Sol.',
     'That star is a red dwarf. Even though it shines brightly, it’s smaller and cooler than our Sun.',
     'Essa estrela é uma anã vermelha. Apesar de todo esse brilho, ela é menor e mais fria que o nosso Sol.'],
    ['¿Mandamos un saludo por radio? Nuestra voz tardaría más de cuatro años en llegar a la Tierra.',
     'Should we say hello by radio? Our message would take more than four years to reach Earth.',
     'Vamos mandar um abraço pelo rádio? Nossa mensagem levaria mais de quatro anos para chegar à Terra.'],
    ['Esta estrella lanza ráfagas de energía. Aún no sabemos si el planeta logró conservar su atmósfera.',
     'This star sends out bursts of energy. We still don’t know if the planet managed to keep its atmosphere.',
     'Essa estrela lança rajadas de energia. Ainda não sabemos se o planeta conseguiu manter a atmosfera.']
  ],

  // https://science.nasa.gov/exoplanet-catalog/kepler-186-f/
  // https://www.nasa.gov/image-article/kepler-186-solar-system/
  // https://www.nasa.gov/news-release/nasas-kepler-telescope-discovers-first-earth-size-planet-in-habitable-zone/
  kepler: [
    ['¡Tenemos vecinos! Los astrónomos encontraron otros cuatro planetas que giran alrededor de esta misma estrella.',
     'We have neighbors! Astronomers found four other planets going around this very same star.',
     'Temos vizinhos! Os astrônomos encontraram outros quatro planetas que giram ao redor dessa mesma estrela.'],
    ['Este planeta recibe de su estrella cerca de un tercio de la energía que la Tierra recibe del Sol.',
     'This planet gets about a third as much energy from its star as Earth gets from the Sun.',
     'Este planeta recebe de sua estrela cerca de um terço da energia que a Terra recebe do Sol.'],
    ['¿Te parece pequeña la estrella? Si pusieras dos como ella una junto a la otra, casi igualarían el ancho del Sol.',
     'Does that star look small? Two stars like it side by side would be about as wide as the Sun.',
     'Achou a estrela pequena? Duas estrelas como ela, lado a lado, teriam mais ou menos a largura do Sol.'],
    ['El telescopio nos ayudó a medir el año de este planeta. ¡Dura unos ciento treinta días de la Tierra!',
     'The telescope helped us measure a year on this planet. It lasts about a hundred and thirty Earth days!',
     'O telescópio nos ajudou a medir o ano deste planeta. Ele dura cerca de cento e trinta dias da Terra!'],
    ['Con la temperatura y la presión adecuadas, aquí podría haber agua líquida. ¡Aún es un misterio!',
     'With the right temperature and pressure, this planet could have liquid water. It’s still a mystery!',
     'Com a temperatura e a pressão certas, pode haver água líquida aqui. Ainda é um mistério!']
  ]
};
