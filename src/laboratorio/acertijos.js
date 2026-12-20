const misterios=[
 {
  titulo:'La estrella atrapada',
  relato:'La prensa de Howard se paró a mitad del trabajo. Pulsa las tres acciones en orden para que Santiago saque una estrella de papel.',
  pistas:['Primero hay que abrir la tapa.','Sin la tapa abierta no se puede mover la bandeja.','Solo puedes sacar la estrella cuando la bandeja está fuera.'],
  teclas:['Sacar','Abrir','Mover'],respuesta:['Abrir','Mover','Sacar'],
  ayuda:'Empieza por la tapa y termina con la estrella en la mano.',
  final:'La estrella tiene una ventana diminuta. Por ella se ve el taller móvil.'
 },
 {
  titulo:'Huellas en el garaje',
  relato:'Faltan ruedas para el taller móvil. Indica cuántas necesita el auto, cuántas el remolque y cuántas necesitan entre los dos.',
  pistas:['El auto tiene dos ejes.','El remolque tiene un solo eje.','Cada eje lleva dos ruedas. No hay ruedas de repuesto.'],
  teclas:['1','2','3','4','5','6','7','8'],respuesta:['4','2','6'],
  ayuda:'Haz dos marcas por eje. Después cuenta todas las marcas.',
  final:'Santiago monta las ruedas. Las huellas del taller conducen al parque.'
 },
 {
  titulo:'El aviso silencioso',
  relato:'Howard prueba el indicador del parque. Marca una señal por cada lectura, en el orden en que aparece.',
  pistas:['La pantalla marca 20, 45, 40 y 35 grados.','Por debajo de 40 grados no ocurre nada.','Desde 40 grados se enciende la luz. El timbre está desconectado.'],
  teclas:['Luz','Timbre','Nada'],respuesta:['Nada','Luz','Luz','Nada'],
  ayuda:'La luz también se enciende cuando el número es exactamente 40.',
  final:'El indicador parpadea y deja a la vista el mapa del almacén.'
 },
 {
  titulo:'El pasillo de los paquetes',
  relato:'El mensajero sale de A1 y debe llegar a C3 en cuatro pasos. Cada flecha avanza una casilla del mapa.',
  pistas:['Las columnas A, B y C van de izquierda a derecha.','Las filas 1, 2 y 3 se cuentan desde abajo hacia arriba.','Las cajas bloquean A2, C1 y B3. No se puede entrar en ellas.'],
  teclas:['↑','→','↓','←'],respuesta:['→','↑','→','↑'],
  ayuda:'Desde A1 no puedes subir. En B1 mira si puedes seguir a la derecha.',
  final:'El mensajero abre el paquete. ¡Son las ruedas del elevador de la tarima!'
 },
 {
  titulo:'El elevador torcido',
  relato:'La tarima se inclinó. Para equilibrarla, indica en kilos el peso de una rueda, de una barra y de las dos piezas juntas.',
  pistas:['Dos ruedas iguales pesan 6 kg.','Una barra pesa el doble que una rueda.','El elevador está vacío. Solo suben una barra y una rueda.'],
  teclas:['1','2','3','4','5','6','7','8','9'],respuesta:['3','6','9'],
  ayuda:'Divide los seis kilos en dos partes iguales para averiguar el primer peso.',
  final:'La tarima sube recta. Santiago ve en lo alto el avión de Amanda.'
 },
 {
  titulo:'La aguja del avión',
  relato:'Falla el medidor del avión. ¿Cuánto combustible queda tras despegar, cruzar el valle y aterrizar?',
  pistas:['Sale con 9 unidades y usa 2 al despegar.','Cruzar el valle gasta el doble de lo que gastó al despegar.','Aterrizar cuesta una unidad menos que despegar.'],
  teclas:['0','1','2','3','4','5','6','7','8','9'],respuesta:['7','3','2'],
  ayuda:'Anota lo que queda al final de cada tramo. No vuelvas a llenar el depósito.',
  final:'El avión toca la pista. Los cristales llegan con dos unidades de reserva.'
 },
 {
  titulo:'Los cristales de la feria',
  relato:'Cada lámpara lleva dos filtros. Solo pasa el color que admiten los dos. Elige el color final de las lámparas 1, 2 y 3.',
  pistas:['Lámpara 1. Un filtro deja rojo y azul. El otro, verde y azul.','Lámpara 2. Un filtro deja rojo y verde. El otro, azul y rojo.','Lámpara 3. Un filtro deja azul y verde. El otro, rojo y verde.'],
  teclas:['Rojo','Verde','Azul'],respuesta:['Azul','Rojo','Verde'],
  ayuda:'Busca la palabra de color que se repite en cada pista.',
  final:'Tres haces dibujan un arco en la pared. Encima del parque asoma una nube.'
 },
 {
  titulo:'Engranajes bajo la lluvia',
  relato:'Una rueda mueve el generador durante la tormenta. Marca cómo giran las cinco ruedas en fila, vistas desde el mismo lado.',
  pistas:['La primera gira como las agujas de un reloj.','Cada par de ruedas dentadas que se tocan gira en sentidos opuestos.','Todas se tocan salvo la 3 y la 4. Una correa las hace girar igual.'],
  teclas:['Reloj','Revés','Parada'],respuesta:['Reloj','Revés','Reloj','Reloj','Revés'],
  ayuda:'Cambia de sentido en cada unión, excepto al pasar de la rueda 3 a la 4.',
  final:'El generador gira. Entre las gotas aparece la señal de Amanda.'
 },
 {
  titulo:'La señal de Amanda',
  relato:'Las lámparas de Amanda siguen ritmos distintos. Marca lo que ves al final de cada segundo, del 1 al 6.',
  pistas:['La lámpara roja destella cada 2 segundos. Empieza en el segundo 2.','La azul destella cada 3 segundos. Empieza en el segundo 3.','Cada destello dura un instante. Si coinciden, marca Ambas.'],
  teclas:['Roja','Azul','Ambas','Ninguna'],respuesta:['Ninguna','Roja','Azul','Roja','Ninguna','Ambas'],
  ayuda:'Dibuja seis casillas. Señala primero los saltos de dos y luego los de tres.',
  final:'Las luces coinciden y señalan la pista de aterrizaje entre las nubes.'
 },
 {
  titulo:'Dos vuelos sobre el hielo',
  relato:'Llegan cuatro cajas al hangar. Marca sus pesos en el orden de carga del primer vuelo y después del segundo.',
  pistas:['Las cajas pesan 2, 3, 4 y 5 kg. Cada una viaja solo una vez.','Cada avión lleva dos cajas que juntas pesan exactamente 7 kg.','Carga la mayor primero en cada pareja. Los 3 kg van en el primer vuelo.'],
  teclas:['2','3','4','5'],respuesta:['4','3','5','2'],
  ayuda:'Busca la pareja de la caja de 3 kg y suma las dos que quedan.',
  final:'Los dos aviones cruzan el hielo y entregan los adornos del desfile.'
 },
 {
  titulo:'El desfile a oscuras',
  relato:'Se mezclaron los turnos del ensayo. Ordena las seis entradas del desfile sin repetir ninguna.',
  pistas:['La banda sigue justo al tren. El faro sale al final.','La luna sale antes del tren.','La cúpula sale después del DJ, pero antes de la luna.'],
  teclas:['Tren','Faro','Banda','Cúpula','DJ','Luna'],respuesta:['DJ','Cúpula','Luna','Tren','Banda','Faro'],
  ayuda:'Deja el faro al final. Ordena al DJ, la cúpula y la luna antes del tren.',
  final:'El faro cierra el desfile. Solo queda encender el proyector de la plaza.'
 },
 {
  titulo:'La ventana encendida',
  relato:'Usa las nueve chispas que quedan en cuatro turnos, un aparato por turno. La abuela de Amanda espera ver el cielo.',
  pistas:['El faro gasta 1 chispa, el DJ 2, el tren 3 y la luna 4.','Usa tres aparatos distintos. Ninguno puede ir dos veces seguidas.','La luna va justo antes del faro. El DJ cierra la función.'],
  teclas:['Luna','Tren','DJ','Faro'],respuesta:['DJ','Luna','Faro','DJ'],
  ayuda:'Suma el gasto de la luna, el faro y el DJ. ¿Cuántas chispas quedan?',
  final:'El cielo brilla en casa. La abuela envía un dibujo para Santiago.'
 }
];
