const mysteries=[
 {
  titulo:'La estrella atrapada',
  relato:'La cinta liberó el papel. Ahora indica qué debe hacer Santiago, en orden, para sacar la estrella.',
  pistas:['La tapa cerrada bloquea la bandeja. Hay que abrirla primero.','Con la tapa abierta ya puedes mover la bandeja hacia afuera.','Saca la estrella solo cuando la bandeja esté fuera.'],
  pruebas:['Mueve la cinta del ratón para ver qué bloquea el papel.','Avanza hasta la segunda marca para ver cómo sale la bandeja.','Busca la última marca para descubrir cómo sacar la estrella.'],
  casillas:['1.º','2.º','3.º'],
  teclas:['Sacar','Abrir','Mover'],respuesta:['Abrir','Mover','Sacar'],
  ayuda:'Empieza por la tapa y termina con la estrella en la mano.',
  final:'La estrella tiene una ventana diminuta. Por ella se ve el taller móvil.'
 },
 {
  titulo:'Huellas en el garaje',
  relato:'Seguiste las huellas del taller móvil. Calcula las ruedas del auto, las del remolque y el total.',
  pistas:['Las huellas del auto muestran dos ejes que sostienen las ruedas.','El remolque deja una sola pareja de huellas. Tiene un eje.','Cada eje lleva dos ruedas. No cuentes ruedas de repuesto.'],
  pruebas:['Sigue las huellas con tu auto para contar sus ejes.','Sigue el rastro corto para revisar el remolque.','Busca la última huella para ver cuántas ruedas sostiene cada eje.'],
  casillas:['Auto','Remolque','Total'],
  teclas:['1','2','3','4','5','6','7','8'],respuesta:['4','2','6'],
  ayuda:'Cada eje lleva dos ruedas. Cuenta de dos en dos, una vez por cada eje.',
  final:'Santiago monta las ruedas. Las huellas del taller conducen al parque.'
 },
 {
  titulo:'El aviso silencioso',
  relato:'Usa lo que aprendiste al probar el indicador. ¿Qué señal dará en cada temperatura, de izquierda a derecha?',
  pistas:['A 35 °C la luz siguió apagada. Por debajo de 40 °C no hay señal.','A 45 °C se encendió la luz. El timbre está desconectado.','A 40 °C también hubo luz. Se enciende desde 40 °C en adelante.'],
  pruebas:['Prueba el indicador en la primera caldera y observa la bombilla.','Calienta la segunda caldera. ¿Qué señal se activa?','Prueba la tercera caldera justo a 40 °C. ¿Se enciende la luz?'],
  casillas:['20 °C','45 °C','40 °C','35 °C'],
  teclas:['Luz','Timbre','Nada'],respuesta:['Nada','Luz','Luz','Nada'],
  ayuda:'La luz también se enciende cuando el número es exactamente 40.',
  final:'El indicador parpadea y deja a la vista el mapa del almacén.'
 },
 {
  titulo:'El pasillo de los paquetes',
  relato:'Los paquetes traían un mapa nuevo. Guía al mensajero desde A1 hasta C3 en cuatro pasos. Cada flecha mueve una casilla.',
  pistas:['El primer paquete trae las columnas A, B y C, de izquierda a derecha.','El segundo trae las filas 1, 2 y 3, de abajo hacia arriba.','El tercero indica qué casillas evitar. Hay cajas en A2, C1 y B3.'],
  pruebas:['Lleva tu auto al primer paquete para recuperar las letras del mapa.','Conduce hasta el segundo paquete. Allí están los números del mapa.','Entrega el tercer paquete para saber dónde están los obstáculos.'],
  casillas:['Paso 1','Paso 2','Paso 3','Paso 4'],
  teclas:['↑','→','↓','←'],respuesta:['→','↑','→','↑'],
  ayuda:'Desde A1 no puedes subir. En B1 mira si puedes seguir a la derecha.',
  final:'El mensajero abre el paquete. ¡Son las ruedas del elevador de la tarima!'
 },
 {
  titulo:'El elevador torcido',
  relato:'La grúa recuperó las piezas de la tarima. ¿Cuántos kilos pesa una rueda, una barra y luego las dos juntas?',
  pistas:['La etiqueta de las dos ruedas dice 6 kg en total. Pesan lo mismo.','La barra pesa el doble que una rueda.','En la tarima solo hay una rueda y una barra. Suma sus pesos.'],
  pruebas:['Equilibra la grúa para levantar las ruedas y leer la etiqueta.','Usa tu máquina para comparar el peso de la barra con el de una rueda.','Equilibra la última carga para revisar qué piezas van en la tarima.'],
  casillas:['Rueda','Barra','Juntas'],
  teclas:['1','2','3','4','5','6','7','8','9'],respuesta:['3','6','9'],
  ayuda:'Divide los seis kilos en dos partes iguales para averiguar el primer peso.',
  final:'La tarima sube recta. Santiago ve en lo alto el avión de Amanda.'
 },
 {
  titulo:'La aguja del avión',
  relato:'Recuperaste el registro del vuelo. ¿Cuánto combustible quedó después de cada tramo? Empieza con 9 unidades y resta lo que gastas.',
  pistas:['El avión gastó 2 unidades al despegar.','Al cruzar el valle gastó el doble de lo que usó al despegar.','Al aterrizar gastó una unidad menos que al despegar.'],
  pruebas:['Cruza el aro con tu avión para recuperar el dato del despegue.','Compensa el viento para leer el consumo al cruzar el valle.','Pasa por el último aro para saber cuánto gastó el avión al aterrizar.'],
  casillas:['Despegue','Valle','Aterrizaje'],
  teclas:['0','1','2','3','4','5','6','7','8','9'],respuesta:['7','3','2'],
  ayuda:'Resta el combustible que gastas en cada tramo. Empieza el siguiente con lo que te quedó.',
  final:'El avión toca la pista. Los cristales llegan con dos unidades de reserva.'
 },
 {
  titulo:'Los cristales de la feria',
  relato:'Cada lámpara tiene dos filtros. Busca el único color que aparece en los dos y elígelo. Hazlo una vez por lámpara.',
  pistas:['Lámpara 1. Compara rojo y azul con verde y azul.','Lámpara 2. Compara rojo y verde con azul y rojo.','Lámpara 3. Compara azul y verde con rojo y verde.'],
  pruebas:['La bombilla da luz blanca. Cada filtro solo deja pasar los colores dibujados en él.','Prueba la segunda lámpara. El color que sale debe estar en los dos filtros.','Prueba la tercera lámpara. Descarta los colores que solo aparecen en un filtro.'],
  casillas:['Lámpara 1','Lámpara 2','Lámpara 3'],
  teclas:['Rojo','Verde','Azul'],respuesta:['Azul','Rojo','Verde'],
  ayuda:'Compara los dos filtros de cada lámpara. Solo pasa la luz del color que aparece en los dos.',
  final:'Tres haces dibujan un arco en la pared. Encima del parque asoma una nube.'
 },
 {
  titulo:'Engranajes bajo la lluvia',
  relato:'Conecta el molino al generador. Indica hacia dónde gira cada rueda. «Reloj» sigue las agujas de un reloj y «Revés» gira al otro lado.',
  pistas:['La primera rueda gira como las agujas de un reloj.','Si los dientes de dos ruedas se tocan, giran en sentidos opuestos.','Solo las ruedas 3 y 4 usan correa. Esas dos giran igual.'],
  pruebas:['Conecta tu máquina al molino y observa cómo gira la primera rueda.','Ajusta la correa y observa dos ruedas que se tocan sin correa.','Usa dos correas para descubrir qué pasa cuando unes dos ruedas.'],
  casillas:['Rueda 1','Rueda 2','Rueda 3','Rueda 4','Rueda 5'],
  teclas:['Reloj','Revés','Parada'],respuesta:['Reloj','Revés','Reloj','Reloj','Revés'],
  ayuda:'Cambia de sentido en cada unión, excepto al pasar de la rueda 3 a la 4.',
  final:'El generador gira. Entre las gotas aparece la señal de Amanda.'
 },
 {
  titulo:'La señal de Amanda',
  relato:'Tu campana captó las reglas de la señal de Amanda. Indica qué luces parpadean en cada segundo, del 1 al 6.',
  pistas:['La roja parpadea cada 2 segundos. Empieza en el segundo 2.','La azul parpadea cada 3 segundos. Empieza en el segundo 3.','Si coinciden, marca «Ambas». Si no ves destellos, marca «Ninguna».'],
  pruebas:['Repite la señal con tu campana para descubrir el ritmo de la luz roja.','Repite la nueva señal para descubrir el ritmo de la luz azul.','Repite la última señal para saber cómo registrar las dos luces.'],
  casillas:['1 s','2 s','3 s','4 s','5 s','6 s'],
  teclas:['Roja','Azul','Ambas','Ninguna'],respuesta:['Ninguna','Roja','Azul','Roja','Ninguna','Ambas'],
  ayuda:'Cuenta de dos en dos y luego de tres en tres. ¿Cuál es el primer número que aparece en ambas cuentas?',
  final:'Las luces coinciden y señalan la pista de aterrizaje entre las nubes.'
 },
 {
  titulo:'Dos vuelos sobre el hielo',
  relato:'Con tu avión ya equilibrado, organiza dos vuelos. Elige en kilos las dos cajas del primer vuelo y después las dos del segundo.',
  pistas:['Hay cuatro cajas de 2, 3, 4 y 5 kg. Usa cada una una sola vez.','En cada vuelo deben ir dos cajas que juntas pesen 7 kg.','Los 3 kg van en el primer vuelo. Carga primero la más pesada de cada par.'],
  pruebas:['Equilibra las alas del avión para recibir la lista de cajas.','Equilibra la segunda carga para conocer el límite por vuelo.','Equilibra el avión una vez más. Falta leer el orden de carga.'],
  casillas:['Vuelo 1 · 1.ª','Vuelo 1 · 2.ª','Vuelo 2 · 1.ª','Vuelo 2 · 2.ª'],
  teclas:['2','3','4','5'],respuesta:['4','3','5','2'],
  ayuda:'Busca la pareja de la caja de 3 kg y suma las dos que quedan.',
  final:'Los dos aviones cruzan el hielo y entregan los adornos del desfile.'
 },
 {
  titulo:'El desfile a oscuras',
  relato:'Terminaste los ensayos con tu auto. Ahora ordena las seis entradas del desfile. Usa cada una una sola vez.',
  pistas:['La luna sale antes del tren.','La cúpula sale después del DJ, pero antes de la luna.','La banda sigue justo al tren. El faro sale al final.'],
  pruebas:['Engancha los carros a tu auto. Averigua quién sale antes del tren.','Ensaya con el DJ y la cúpula. Revisa su lugar con respecto a la luna.','Ensaya con la banda y el faro. Averigua quién cierra el desfile.'],
  casillas:['1.º','2.º','3.º','4.º','5.º','6.º'],
  teclas:['Tren','Faro','Banda','Cúpula','DJ','Luna'],respuesta:['DJ','Cúpula','Luna','Tren','Banda','Faro'],
  ayuda:'Deja el faro al final. Ordena al DJ, la cúpula y la luna antes del tren.',
  final:'El faro cierra el desfile. Solo queda encender el proyector de la plaza.'
 },
 {
  titulo:'La ventana encendida',
  relato:'El avión ya proyecta estrellas. Programa el espectáculo para Carmen. Usa exactamente 9 chispas en cuatro turnos, un aparato por turno.',
  pistas:['El faro gasta 1 chispa, el DJ 2, el tren 3 y la luna 4.','Usa tres aparatos distintos. No repitas uno en turnos seguidos.','La luna va justo antes del faro. El DJ cierra la función.'],
  pruebas:['Enciende las estrellas con tu avión para leer el costo de cada aparato.','Ilumina el segundo dibujo para saber cuántos aparatos debes usar.','Ilumina el cielo de Carmen para descubrir el orden de la función.'],
  casillas:['Turno 1','Turno 2','Turno 3','Turno 4'],
  teclas:['Luna','Tren','DJ','Faro'],respuesta:['DJ','Luna','Faro','DJ'],
  ayuda:'Suma el gasto de la luna, el faro y el DJ. ¿Cuántas chispas quedan?',
  final:'¡Encendiste el proyector de la plaza! Gracias a ti, la feria ya tiene todas sus luces.'
 }
];
