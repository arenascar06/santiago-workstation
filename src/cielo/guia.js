// Una indicación según el juego y el tramo del reto. Los ejemplos no leen la respuesta del niño.
const accionesCielo={
 M01:'Mira cuánto falta para la meta. Elige un sello.|Usa todos los sellos una vez. El orden cambia el total.|Cuenta las ranuras y deja fuera los sellos que sobren.|Prueba primero un camino corto. Quita sellos tocándolos.',
 M02:'Elige una fracción. Mira cuánto disco falta por cubrir.|Suma solo el trozo que falta. Conserva lo instalado.|Quita una pieza instalada y elige otra para sustituirla.|Reparte todas las piezas entre los dos discos.',
 M03:'Cuenta cada figura del molde y multiplica por las copias.|Divide el pedido de cada figura entre lo que usa un molde.|Calcula cuántos moldes permite cada reserva. Elige la menor cantidad.|Combina los dos moldes. Cuenta círculos y estrellas por separado.',
 M04:'Busca x a lo ancho y después y a lo alto. Toca el cruce.|Parte del punto inicial. Mueve primero x y después y.|Cambia de lado sin cambiar la altura. Sigue el orden de las letras.|Toca el final de cada salto. Desde allí empieza el siguiente.',
 M05:'Cuenta las columnas y las filas. Multiplica para hallar el área.|Suma las longitudes de los cuatro bordes.|Resta el hueco al área. Suma el borde interior al exterior.|Busca dos lados cuyo producto sea el área. Comprueba el borde.',
 M06:'Suma el giro a la posición inicial. Una vuelta son 360°.|Haz un giro cada vez. Si das una vuelta, descuenta 360°.|Compara ambos caminos. Usa el signo menos si vas a la izquierda.|Reparte los 360° de la vuelta entre las marcas.',
 M07:'Retira los sueltos de ambos lados. Reparte el resto entre las cajas.|Quita una caja de cada lado hasta dejar cajas en un solo lado.|Busca el valor justo de la caja y réstale la etiqueta actual.|Calcula el total izquierdo. Iguala ese total con otro número de cajas.',
 M08:'Calcula solo el ahorro. El 50 % es la mitad.|Resta el ahorro al precio inicial. Escribe el pago.|Averigua qué porcentaje pagaste y vuelve del pago al precio inicial.|Compara los pagos finales. Marca todos los puestos más baratos.',
 M09:'Busca las barras más altas. Marca todos los empates.|Ordena primero. Si hay dos datos centrales, calcula su promedio.|Suma las tarjetas y divide entre la cantidad de tarjetas.|Multiplica la media por el número de pruebas y resta lo que ya hay.',
 M10:'Suma las alturas de todas las torres, también las de atrás.|En cada línea de mirada solo se ve la altura mayor.|Resta al total los cubos visibles en el plano. Revisa ambas vistas.|Pon las torres más altas primero y comprueba las dos siluetas.',
 F01:'Divide los metros entre los segundos para encontrar la rapidez.|Divide los metros entre lo que avanza en un segundo.|Resta al tiempo total los segundos que el carro está en marcha.|Calcula los metros de cada tramo. Durante la pausa no hay avance.',
 F02:'Multiplica peso por distancia al apoyo. Iguala el otro lado.|Calcula a cuántos huecos del apoyo debe ir la pesa.|Suma los efectos de las dos pesas y compénsalos al otro lado.|Mueve el apoyo. Compara peso por distancia en cada lado.',
 F03:'Divide el peso entre los tramos que sostienen la cabina.|Multiplica la altura deseada por los tramos de cuerda.|Revisa dos límites a la vez. ¿Alcanzan la fuerza y la cuerda?|Elige los tramos. Después ajusta cuánta cuerda tirar.',
 F04:'Cambia el sentido del giro cada vez que dos ruedas se toquen.|Cuenta cuántos dientes pasan y divide por los de la salida.|Multiplica los dientes de entrada por los giros. Divide por la meta.|Ajusta primero los dientes. Usa el puente para cambiar el sentido.',
 F05:'Descuenta la energía de cada baldosa, una por una.|Suma los costes del recorrido. Esa es la energía que necesitas.|Reparte las fichas entre las baldosas para terminar justo en cero.|Comprueba primero la parada intermedia. Después ajusta el final.',
 F06:'Cuenta ondas completas en el tiempo pedido. Mil milisegundos forman un segundo.|Mide del centro a la punta de una onda. Esa altura es la amplitud.|Busca cuántos milisegundos ocupan todas las ondas pedidas.|Ajusta primero cuántas ondas caben y después su altura.',
 F07:'Cierra un camino hacia cada casa de la meta.|Respeta la palanca fija y revisa qué casa ilumina cada rama.|Mira qué casas comparten las palancas antes de cambiarlas.|Busca una sola palanca que cambie las casas necesarias.',
 F08:'Sigue el rayo desde la izquierda. Elige dónde cruza el borde.|Toca las coordenadas de cada espejo hasta dirigir la luz al sensor.|Busca el primer reflejo que se desvía y cambia solo ese espejo.|Usa pocos espejos. Prepara el último giro mirando desde la meta.',
 F09:'Compara las distancias a la luz. Amplía la altura en la misma proporción.|Acerca la figura a la luz para agrandar su sombra.|Aleja la pantalla para agrandar la sombra.|Prueba una altura de cartón y ajusta dónde colocarlo.',
 F10:'Enciende los colores que forman la luz de la meta.|Marca qué focos están encendidos y además dejan pasar su color.|Elige un filtro que quite solo los colores que sobran.|Ajusta solo los colores que permite el filtro. Cuenta el gasto.',
 Q01:'Elige la flecha que transforma el estado inicial en el final.|Lee las flechas al revés para recuperar el primer dibujo.|Respeta la flecha que está fija y completa las demás.|Pasa por las marcas en el paso indicado. Empieza por la primera.',
 Q02:'Lee la cifra de cada letra. Sin cifra hay una sola ficha.|Multiplica las fichas de cada tipo por la cantidad de copias.|Descuenta primero lo que ya está encajado.|Busca qué ficha se agota antes. Solo cuentan los sellos completos.',
 Q03:'Compara todas las motas. Luego elige la etiqueta del conjunto.|Busca la única mota que sobra y tócala.|Elige una mota de la reserva y revisa el conjunto nuevo.|Marca el grupo más grande de motas iguales de un solo elemento.',
 Q04:'El pliegue cambia la forma. Revisa si se ha perdido algo.|Resta el peso del estuche al total.|Resta el peso de las estrellas al de la lámina inicial.|Elige tres sobres y suma sus gramos.',
 Q05:'Busca un rasgo que comparta la meta. Elige la máquina y la salida.|Quédate con una salida y pasa solo esas fichas por la segunda máquina.|Cambia la salida de la máquina fija. Después separa la pareja.|En cada filtro elige la salida que conserva tu figura.',
 Q06:'Multiplica vasitos por cupo. Distingue lo disuelto de lo visible.|Cuenta cuántas fichas quedan fuera y cuántos vasos necesitan.|Al retirar agua baja el espacio disponible. El tinte se queda.|Reserva las cuentas que deben quedar visibles. Ajusta el agua para las demás.',
 Q07:'Compara las manchas fila por fila y elige una tinta.|Une las marcas de dos tintas. No debe faltar ni sobrar ninguna.|Ignora la fila tapada. Marca todas las opciones posibles.|Prueba parejas distintas. Conserva solo las que forman la tira exacta.',
 Q08:'Divide el tinte por el número de casillas en cada vaso.|Mantén el tinte. Aumenta las casillas hasta obtener la proporción pedida.|Calcula primero el tinte de una casilla y luego el de todas.|Suma los volúmenes. Después comprueba la cantidad total de tinte.',
 Q09:'Cuenta las letras de cada lado. Cambia el número de grupos.|Respeta la perilla fija. Iguala un tipo de ficha a la vez.|Localiza la fila desigual y cambia una sola perilla.|Iguala las filas y busca la combinación con menos grupos.',
 Q10:'Elige una lámina que deje pasar los colores pedidos.|Busca qué colores comparten las dos láminas.|Respeta la base y comprueba si la última capa protege.|Compara el gasto de las parejas que cumplen todas las condiciones.',
 P01:'Cada flecha mueve una casilla. Sigue el camino hacia la bandera.|Pasa por los anillos en orden y revisa el límite de pasos.|Encuentra la flecha que te desvía. Sustituye solo esa.|El túnel te lleva al otro extremo. Continúa desde la salida.',
 P02:'Cuenta cuántas veces cabe el dibujo del marco.|Arma el grupo más pequeño que se repite y elige las vueltas.|Cambia una figura del marco. Se corrigen todas sus copias.|Encuentra dos patrones. Completa el primer marco y después el segundo.',
 P03:'Escribe el valor que queda después de cada vagón.|Empieza por el final y deshaz los cambios de derecha a izquierda.|Usa cada vagón una vez. El orden cambia el resultado.|Prueba la misma ficha en ambas filas. Deben funcionar las dos.',
 P04:'Comprueba cada número con la regla. Elige Sol o Luna.|Busca la frontera entre los dos grupos y ajusta el dial.|Comprueba qué ocurre cuando el disco es igual al límite.|Primero separa los soles. Reparte los demás entre lunas y estrellas.',
 P05:'Aplica NO primero. Lee la puerta y marca la salida de cada fila.|Busca una fila que distinga las puertas. Prueba la que coincide.|NO cambia 0 por 1 y 1 por 0. Elige dónde invertir.|Resuelve A y B primero. Lleva esa salida y C a la segunda puerta.',
 P06:'Suma la espera al momento del toque.|Resta la espera al momento en que suena la campana.|Cuenta los espacios entre cada toque y su sonido.|Reparte las demoras. Después retrocede desde cada sonido hasta su toque.',
 P07:'Busca cada número de página y copia la figura en ese orden.|Haz un cambio a la vez. Vuelve a numerar las páginas después de cada uno.|Revisa qué número tiene la figura justo antes del cambio.|Compara el álbum con la meta. Elige una herramienta y ajusta sus posiciones.',
 P08:'Sustituye cada x por la figura de entrada. Conserva las demás.|Busca qué figura ocupa la posición de x en cada pedido.|Compara las tiras y cambia solo una casilla del molde.|Pasa por F primero. Cada x de G recibe toda la tira que salió de F.',
 P09:'Busca la fila de inicio y la columna del botón. Copia el estado al que llegas.|Elige un botón y continúa en la fila que obtienes.|Sigue el registro hasta la primera diferencia. Corrige esa flecha.|Prueba la misma serie de botones desde los dos estados iniciales.',
 P10:'Busca una entrada que termine con resultados diferentes.|Compara los cuatro visores de izquierda a derecha. Marca el primero distinto.|Cambia una pieza y comprueba todas las entradas.|Prueba dos números. Cada módulo incorrecto debe fallar con alguno.',
 I01:'Usa solo los rasgos de la regla. Elige una etiqueta por sello.|Si un signo de pregunta tapa un rasgo de la regla, elige revisar.|Compara cada sello con la regla y cambia solo los errores.|Respeta el fondo. Pon primero un sello que entre y luego uno que quede fuera.',
 I02:'Cuenta los pasos sin diagonales. Marca al vecino más próximo y su clase.|Ordena por distancia. Vota entre los vecinos pedidos.|Incluye a todos los empatados en el último lugar. Si no hay mayoría, consulta.|Añade una ficha de reserva y vuelve a contar las distancias.',
 I03:'Busca una pregunta que separe las acciones. Etiqueta las dos ramas.|Contesta en orden. Une los ceros y unos para formar la ruta.|Sigue a cada visitante y busca la única hoja equivocada.|Elige dos preguntas diferentes. Una misma ruta debe dar una sola acción.',
 I04:'Compara el número de negativo. Todas sus versiones son familia.|Aparta todas las copias de los negativos pedidos.|Retira de la prueba las familias ya usadas para aprender.|Elige dos familias completas de clases distintas. Cuenta las postales.',
 I05:'Compara cada aviso con la estrella real. El 1 significa que sí hay estrella.|Clasifica cada caso. Después cuenta cuántos hay de cada tipo.|Prueba cada umbral y cuenta avisos de más y de menos.|Multiplica cada error por su precio antes de comparar los totales.',
 I06:'Resta a la meta lo que ya hay en cada grupo.|Compara qué parte de cada grupo acertó.|Separa primero los grupos sin pruebas. Compara los demás con la meta.|Busca la barra más corta de cada modelo. Elige la mejor de esas barras.',
 I07:'Mira la palabra justo después de la indicada. ¿Cuál se repite más?|Cuenta cada opción siguiendo todas las líneas. Anota también los ceros.|Revisa las parejas vecinas. Repara una sola palabra.|Enlaza parejas del archivo para crear un verso nuevo que termine de forma válida.',
 I08:'Suma los dos valores de cada canción.|Cada gesto cambia los dos rasgos de la pista. Marca todos los primeros lugares.|Descarta lo que ya sonó y compara parejas que incluyan el rasgo pedido.|Cubre los cuatro rasgos con tres pistas. Compara las sumas.',
 I09:'Lee la edición más nueva. Comprueba cada frase con ella.|Distingue una frase equivocada de una que no aparece.|Cita la edición mayor y usa solo sus datos. Si algo falta, elige sin dato.|Elige la fuente más reciente y reconstruye el cartel solo con sus datos.',
 I10:'Elige únicamente los datos imprescindibles para la tarea.|El permiso debe mencionar el uso que pide el encargo.|Revisa los retiros y quita solo las fichas que perdieron permiso.|Antes de montar cada pieza comprueba su tipo, revisión y permiso.'
};
// Pequeños experimentos de tres escenas, separados del tablero y de los logros.
function ejemploCielo(e,n){
 const id=e.id.slice(0,3),fase=Math.floor((Number(e.id.slice(-2))-1)/5);
 const azul='#153e57',verde='#54d2b2',oro='#ffcc63',coral='#ff9871',blanco='#fffceb',hielo='#dcebe3';
 const t=(a,b,c)=>[a,b,c][n],rep=(k,f)=>Array.from({length:k},(_,i)=>f(i)).join('');
 const rect=(x,y,w,h,c,r=7)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+azul+'" stroke-width="1.6"/>';
 const txt=(x,y,z,s=16,c=azul)=>'<text x="'+x+'" y="'+y+'" font-size="'+s+'" fill="'+c+'">'+esc(z)+'</text>';
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+azul+'" stroke-width="2"/>';
 const linea=(p,c=azul,k=3)=>'<path d="'+p+'" stroke-linecap="round" fill="none" stroke="'+c+'" stroke-width="'+k+'"/>';
 const ficha=(x,y,v,c=blanco,w=74)=>rect(x-w/2,y-15,w,30,c)+txt(x,y+5,v,15);
 const tren=(valores)=>valores.map((v,i)=>ficha(60+110*i,49,v,i===n?oro:i<n?verde:blanco,96)+(i?txt(110*i+5,55,'→',19):'')).join('');
 const hilera=(valores,k,y=47)=>valores.map((x,i)=>ficha(170+(i-(valores.length-1)/2)*52,y,x,i===k?oro:hielo,45)).join('');
 const pila=(x,y,altos)=>altos.map((v,i)=>rep(v,j=>rect(x+22*i,y-18*j,20,17,[verde,oro,coral][i%3],3))).join('');
 const matriz=(x,y,w,h,r,pintar)=>rep(w*h,i=>rect(x+i%w*r,y+Math.floor(i/w)*r,r-2,r-2,pintar(i),3));
 const puntos=(x,y,cant,c=oro)=>rep(cant,i=>dot(x+18*(i%5),y+17*Math.floor(i/5),7,c));
 const barra=(x,y,v,max,c)=>rect(x,y,98,16,blanco,4)+(v?rect(x,y,98*v/max,16,c,4):'');
 const bajo=z=>txt(170,88,z,15);
 function ejemplo(dibujo,pasos,botones){
  const titulo=pasos.split('|')[n];
  return {accion:accionesCielo[id].split('|')[fase],titulo,boton:n===2?'Repetir':botones.split('|')[n],
   dibujo:'<svg viewBox="0 0 340 98" role="img" aria-label="'+esc(titulo)+'" text-anchor="middle" font-weight="bold">'+dibujo+'</svg>'};
 }
 switch(id){
 case 'M01':return ejemplo(puntos(28,28,t(3,5,10))+txt(180,48,t('3','3 + 2','5 × 2'),24)+ficha(284,42,t('Inicio','5','10'),oro)+bajo('Cada sello usa el último total'),
  'Empieza con tres puntos.|El sello +2 deja cinco.|Ahora duplica los cinco. El orden importa.','Sumar 2|Duplicar');
 case 'M02':return ejemplo(dot(76,49,40,blanco)+rep(n,i=>'<path d="M76 49V9A40 40 0 0 1 116 49Z" fill="'+[verde,oro][i]+'" transform="rotate('+90*i+' 76 49)"/>')+linea('M36 49H116M76 9V89')+txt(227,45,t('4 partes','1/4','1/4 + 1/4'),22)+txt(227,71,t('del mismo tamaño','del disco','= 1/2 disco')),
  'Divide el disco en cuatro partes iguales.|Una parte de cuatro es un cuarto.|Dos cuartos llenan medio disco.','Pon 1/4|Pon otro 1/4');
 case 'M03':return ejemplo(rep(n+1,i=>ficha(65+103*i,34,'● ★ ★',i===n?oro:blanco,90))+bajo((n+1)+(n?' círculos':' círculo')+'     ·     '+(2*n+2)+' estrellas'),
  'Cada molde lleva un círculo y dos estrellas.|Dos copias gastan dos círculos y cuatro estrellas.|Tres copias gastan tres círculos y seis estrellas.','Haz otra copia|Haz otra copia');
 case 'M04':case 'P01':case 'I02':{
  const camino=id==='I02',robot=id==='P01',x=t(0,2,2),y=t(0,0,1);
  return ejemplo(matriz(15,7,5,3,27,()=>blanco)+(n?linea('M28 74H82'+(n===2?'V47':''),'#de6429',4):'')+txt(82,53,camino?'A':'⚑',19)+dot(28+27*x,74-27*y,9,oro)+txt(240,40,t('Inicio','→ →','→ → ↑'),24)+txt(240,65,camino?t('Busca A','2 pasos','3 pasos'):robot?t('Busca la meta','2 casillas','¡Llegaste!'):t('x = 0, y = 0','x = 2, y = 0','x = 2, y = 1')),
   camino?'Cuenta cuadritos sin cruzar en diagonal.|Dos al lado te dejan bajo A.|Falta uno hacia arriba. Son tres pasos en total.':'Empieza en la ficha amarilla.|Avanza dos casillas a la derecha.|Sube una casilla para llegar a la bandera.','Dos a la derecha|Subir una');
 }
 case 'M05':return ejemplo(matriz(20,14,3,2,32,()=>n?verde:blanco)+(n===2?linea('M18 12H116V78H18Z','#d45628',4):'')+txt(228,39,t('3 por 2','3 × 2 = 6','3 + 2 + 3 + 2'),20)+txt(228,67,t('lado de 1 cm','6 cm² de área','10 cm de borde')),
  'Cada cuadradito mide un centímetro de lado.|Para el área, cuenta los cuadrados interiores.|Para el borde, recorre los cuatro lados.','Llenar|Rodear');
 case 'M06':return ejemplo(dot(81,49,43,blanco)+rep(12,i=>dot(81+36*Math.sin(i*Math.PI/6),49-36*Math.cos(i*Math.PI/6),2,azul))+
  '<g transform="rotate('+90*n+' 81 49)">'+linea('M81 50V16M74 23L81 16 88 23','#cf552e',5)+'</g>'+dot(81,49,6,oro)+txt(228,48,n*90+'°',27)+txt(228,72,'1 vuelta = 360°'),
  'La aguja de arriba marca cero grados.|Un cuarto de vuelta a la derecha suma 90°.|Dos cuartos forman media vuelta, 180°.','Girar 90°|Otros 90°');
 case 'M07':case 'Q04':case 'F02':{
  const palanca=id==='F02',masa=id==='Q04';
  const a=palanca?['3 N','3 N','3 N']:masa?['C + 5 g','C','7 g']:['2 cajas + 2','2 cajas','1 caja'];
  const b=palanca?['2 N','2 N','2 N']:masa?['12 g','12 − 5','7 g']:['10','10 − 2','4'];
  return ejemplo(linea('M154 87L170 61 186 87ZM28 61H312')+ficha(79,39,a[n],verde,120)+ficha(260,39,b[n],oro,120)+txt(170,46,palanca&&n<2?'?':'=',19)+
   (palanca?txt(83,83,'2 huecos')+txt(258,83,t('¿dónde?','3 huecos','2 × 3 = 6')):''),
   palanca?'La pesa de 3 N está a dos huecos del apoyo.|3 por 2 da 6. Pon la de 2 N a tres huecos.|2 por 3 también da 6. Se equilibran.':masa?'La caja C con 5 g de carga pesa 12 g.|Quita los 5 g para pesar la caja sola.|La caja pesa 7 g. Al sumar 5 se recuperan los 12.':'Dos cajas iguales y dos fichas pesan diez.|Quita dos en ambos lados. Quedan ocho para dos cajas.|Reparte por igual. Cada caja lleva cuatro.',
   palanca?'Mover pesa|Comparar':masa?'Quitar carga|Comprobar':'Quitar dos|Repartir');
 }
 case 'M08':return ejemplo(rep(4,i=>ficha(59+74*i,33,'10',n&&i===3?coral:verde,65))+bajo(t('40 fichas','25 % = 10 de ahorro','40 − 10 = 30 de pago')),
  'Divide las 40 fichas en cuatro grupos iguales.|El 25 % es un grupo. Eso es lo que ahorras.|Paga los otros tres grupos, que suman 30.','Descontar 25 %|Ver pago');
 case 'M09':return ejemplo(pila(33,71,t([1,2,3],[1,2,3],[2,2,2]))+txt(223,41,t('1, 2, 3','1 + 2 + 3','6 ÷ 3 = 2'),22)+txt(223,70,t('Datos ordenados','6 en total','Media = 2')),
  'Aquí el dato del medio, la mediana, es dos.|Suma todos para hallar la media.|Reparte entre los tres grupos. Aquí la media también da dos.','Sumar|Repartir');
 case 'M10':return ejemplo(pila(29,68,[1,3,2])+pila(137,68,[2,1,1])+txt(62,96,'Fila 1',13)+txt(170,96,'Fila 2',13)+(n===2?pila(246,68,[2,3,2]):txt(280,49,t('¿Frente?','1 o 2'),17))+txt(276,95,t('','Columna 1','Frente'),13),
  'Mira las dos filas desde el frente.|En la primera columna hay alturas 1 y 2. Verás la mayor.|Toma la torre más alta de cada columna para dibujar el frente.','Comparar|Ver el frente');
 case 'F01':return ejemplo(linea('M28 55H310')+rep(5,i=>txt(38+64*i,79,i+' m',13))+rect(18+128*n,18,43,24,coral)+dot(26+128*n,47,7,azul)+dot(53+128*n,47,7,azul)+txt(179,14,n+(n===1?' segundo':' segundos'),14),
  'El carro recorre dos metros por segundo.|En un segundo avanza dos metros.|En dos segundos va cuatro metros. Una pausa suma tiempo sin moverse.','Avanzar 1 s|Avanzar 1 s');
 case 'F03':return ejemplo(linea('M25 10H138M41 10V'+(57-10*n)+'H112V10')+rect(35,52-10*n,87,30,oro)+txt(78,73-10*n,'8 N')+txt(235,43,t('2 tramos','8 ÷ 2 = 4 N','2 × 2 = 4 cm'),19)+txt(235,68,t('Peso de 8 N','Fuerza','Cuerda')),
  'Dos tramos sostienen el mismo peso.|Cada tramo soporta la mitad. Basta una fuerza de 4 N.|Para subir 2 cm, cada tramo se acorta 2 cm. Tira de 4 cm.','Repartir peso|Subir 2 cm');
 case 'F04':return ejemplo(dot(69,48,40,oro)+dot(130,48,20,verde)+txt(69,59,'↻',36)+txt(130,55,n?'↺':'?',22)+txt(242,42,t('24 dientes','12 dientes','24 ÷ 12'),19)+txt(242,66,t('Rueda grande','Giro contrario','2 vueltas')),
  'La rueda grande da una vuelta y pasan 24 dientes.|Su vecina gira al revés y tiene solo 12 dientes.|Para mover los mismos 24 dientes, la pequeña da dos vueltas.','Engranar|Contar giros');
 case 'F05':return ejemplo(puntos(25,30,t(5,3,0))+ficha(193,40,'−2',n?coral:hielo)+ficha(277,40,'−3',n===2?coral:hielo)+bajo(t('5 fichas de energía','5 − 2 = 3','3 − 3 = 0')),
  'El patín sale con cinco fichas.|La primera baldosa gasta dos. Quedan tres.|La segunda gasta tres. Llega justo sin energía.','Cruzar 1|Cruzar 2');
 case 'F06':return ejemplo(linea('M14 42H326','#85a597',2)+linea('M14 42'+rep(156,j=>'L'+(16+j*2)+' '+(42-t(16,16,30)*Math.sin((j+1)*Math.PI*(n?4:2)/156)).toFixed(2)),'#165f7e')+bajo(t('1 ciclo en 1 segundo','2 ciclos en 1 segundo','Más altura · mismos ciclos')),
  'Una subida y una bajada forman un ciclo.|Dos ciclos por segundo son 2 Hz. Divide ms por 1000 para tener segundos.|La amplitud cambia la altura. La cantidad de ciclos no cambia.','Duplicar ciclos|Subir amplitud');
 case 'F07':return ejemplo(dot(282,41,20,n===2?oro:hielo)+ficha(43,41,'Pila',verde,54)+linea('M70 41H106M146 41H182M222 41H260M106 41L146 '+(n?41:16)+'M182 41L222 '+(n===2?41:16),n===2?'#d26823':azul,5)+txt(126,72,'A')+txt(202,72,'B'),
  'Hay dos cortes en este camino.|Cierra A. En el mismo camino aún falta B.|Al cerrar B se completa el camino. Basta un camino entero por casa.','Cerrar A|Cerrar B');
 case 'F08':return ejemplo(matriz(18,4,5,3,30,()=>hielo)+linea('M14 48H91'+t('','V4','V92'),'#ca3c24',5)+linea(n===2?'M78 35L104 61':'M78 61L104 35',azul,5)+txt(246,46,t('→','→  ↑','→  ↓'),25)+txt(246,70,t('Entra','Sube','Baja')),
  'El rayo llega desde la izquierda.|Este espejo lo manda hacia arriba.|Al girar el espejo, el rayo baja. Sigue cada rebote.','Reflejar|Girar espejo');
 case 'F09':return ejemplo(dot(23,53,9,oro)+linea('M23 53L300 17M23 53L300 89','#de8b28',2)+rect(n===2?94:158,n===2?44:35,9,n===2?18:36,azul)+rect(293,17,13,72,n?verde:hielo)+txt(178,89,t('Cartón a mitad','La sombra mide el doble','Cartón más cerca de la luz'),14),
  'La pantalla está al doble de distancia de la luz que el cartón.|La sombra mide el doble que el cartón.|Acerca el cartón para agrandarla. Compara siempre las distancias desde la luz.','Ver sombra|Acercar cartón');
 case 'F10':case 'Q10':{
  const filtro=id==='Q10',colores=[coral,verde,'#84bffc'];
  return ejemplo(rep(3,i=>ficha(42,19+30*i,'RVA'[i],colores[i],42)+linea('M66 '+(19+30*i)+'H'+(n===0?115:i===2?157:n===2&&i===0&&filtro?217:297),colores[i],9))+
   (n?rect(151,3,12,92,oro):'')+(n===2&&filtro?rect(214,3,12,92,verde):'')+txt(285,16,t('','RV',filtro?'V':'RV'),14),
   filtro?'La luz contiene rojo, verde y azul.|La lámina RV bloquea el azul.|Otra lámina VA deja solo el verde. Pasa lo que ambas comparten.':'Lee rojo, verde y azul por separado.|El filtro amarillo deja pasar rojo y verde.|La salida tiene rojo y verde. Al combinar ambas luces vemos amarillo.',
   'Filtro RV|'+(filtro?'Filtro VA':'Mezclar'));
 }
 case 'Q01':return ejemplo(rep(3,i=>rect(12+110*i,8,96,76,n===i?oro:hielo)+txt(60+110*i,75,['Hielo','Agua','Vapor'][i]))+matriz(42,16,2,2,19,()=>blanco)+
  linea('M134 34Q144 26 153 34T172 34T191 34T207 34M134 45Q144 37 153 45T172 45T191 45T207 45','#216590')+rep(3,i=>linea('M'+(257+i*22)+' 48q-10 -8 0 -16t0 -15','#216590')),
  'El agua sólida es hielo.|Al fundir el hielo obtienes agua líquida.|Al evaporarse pasa a vapor. Condensar y solidificar recorren el camino inverso.','Fundir|Evaporar');
 case 'Q02':case 'Q03':case 'Q09':{
  const grupo=(x,y,s)=>rect(x-45,y-19,90,38,blanco)+rep(s.length,i=>dot(x+(i-(s.length-1)/2)*26,y,12,s[i]==='X'||s[i]==='H'?oro:verde)+txt(x+(i-(s.length-1)/2)*26,y+5,s[i],14));
  if(id==='Q02')return ejemplo(grupo(75,32,'HOH')+(n?grupo(184,32,'HOH'):'')+txt(280,38,n===2?'4H, 2O':'H₂O',19)+bajo(t('1 grupo','2 grupos','2 H y 1 O por grupo')),
   'En H₂O el 2 se refiere a la H. Hay una O.|Haz otra copia del mismo grupo.|Dos grupos necesitan cuatro H y dos O.','Copiar|Contar');
  if(id==='Q03')return ejemplo(grupo(87,33,n?'HOH':'OO')+grupo(240,33,n===1?'HOH':'OO')+bajo(t('Elemento','Compuesto','Mezcla')),
   'Un único tipo de átomo forma un elemento.|Grupos iguales con distintos tipos de átomos forman un compuesto puro.|Con dos tipos de grupos diferentes tienes una mezcla.','Cambiar grupos|Mezclar');
  return ejemplo(grupo(62,24,'XX')+grupo(62,69,'YY')+txt(145,54,'→',24)+grupo(253,24,'XY')+(n?grupo(253,69,'XY'):'')+txt(146,84,n===2?'2 y 2':n?'× 2':'?',14),
   'Antes hay dos X y dos Y. Después falta una de cada.|Ajusta el número de grupos XY a dos.|Ya hay dos X y dos Y en ambos lados. Cambia grupos enteros.','Duplicar XY|Recontar');
 }
 case 'Q05':return ejemplo(ficha(55,44,'Imán',oro)+linea('M92 44H136L191 21M136 44L191 73')+ficha(252,21,'Retiene',n===1?verde:blanco,115)+ficha(252,73,'Pasa',n===2?verde:blanco,115)+txt(122,24,'●',20)+txt(122,82,'▲',20),
   'Imagina que los círculos son magnéticos y los triángulos no.|Para guardar los círculos sigue la salida «retiene».|Para separar los triángulos sigue la salida «pasa».','Círculos|Triángulos');
 case 'Q06':case 'Q08':{
  const agua=id==='Q06',vasos=n===2?3:2;
  return ejemplo(rep(vasos,i=>rect(15+61*i,14,54,66,hielo)+puntos(25+61*i,34,n===0?0:n===1?3:2,verde))+
    (n===0?puntos(222,31,6):'')+txt(258,69,t('6 cuentas','6 ÷ 2 = 3','6 ÷ 3 = 2')),
    agua?'Cada vaso admite tres cuentas. Tenemos seis.|Con dos vasos caben las seis y no queda ninguna en el fondo.|Un vaso más reparte las mismas seis en tres vasos.':'Reparte seis unidades de tinte en dos vasos.|En cada vaso hay tres unidades de tinte.|Al añadir agua quedan dos por vaso. El color se aclara.',
    'Repartir|Añadir agua');
 }
 case 'Q07':return ejemplo(rep(3,i=>rect(48+99*i,3,46,72,blanco)+rep(5,j=>rect(56+99*i,8+13*j,30,9,(i===0?[0,3]:i===1?[1,3]:n===0?[]:n===1?[0,3]:[0,1,3]).includes(j)?[verde,coral,oro][i]:hielo,3))+txt(71+99*i,92,['A','B','A + B'][i],14)),
  'Compara las filas de las dos tintas.|Copia primero las marcas de A.|Añade las de B. Dos manchas en la misma fila dejan una sola banda.','Copiar A|Añadir B');
 case 'P02':return ejemplo(hilera(Array(n+1).fill(['●','▲']).flat(),n*2,34)+bajo('Grupo ● ▲   ×   '+(n+1)+'   =   '+(2*n+2)+' figuras'),
  'El marco contiene dos figuras.|Dos vueltas repiten el grupo completo.|Tres vueltas dan seis figuras, en el mismo orden.','Repetir|Repetir');
 case 'P03':return ejemplo(tren(['4',n?'4 + 3':' + 3',n===2?'7 × 2':'× 2'])+bajo(t('Inicio 4','Ahora 7','Fin 14')),
  'Cada vagón modifica el número que recibe.|El primero suma tres. Siete pasa al siguiente.|Duplica el siete. Para ir hacia atrás divide el catorce entre dos.','Sumar 3|Duplicar');
 case 'P04':return ejemplo(ficha(48,48,'4',oro)+ficha(150,48,t('x < 4','4 < 4','4 ≤ 4'),verde)+linea('M187 48L224 23M187 48L224 74')+ficha(269,23,'Sí · Sol',n===2?oro:hielo,92)+ficha(269,74,'No · Luna',n===1?oro:hielo,95),
  'Sustituye la x por el número del disco.|Cuatro no es menor que cuatro. Va por No.|Si cambias a menor o igual, el cuatro pasa por Sí.','Probar <|Probar ≤');
 case 'P05':return ejemplo(ficha(49,23,'A · 1',oro)+ficha(49,73,'B · 0',hielo)+linea('M86 23L124 47 86 73M200 48H245')+ficha(162,48,t('Y','O','UNO'),verde)+ficha(282,48,t('0','1','1'),n?oro:hielo),
   'La puerta Y necesita dos unos. Aquí hay uno solo.|La puerta O necesita al menos un uno.|UNO exige exactamente un uno. Si ves NO, cambia antes el 0 por 1 o al revés.','Probar O|Probar UNO');
 case 'P06':return ejemplo(hilera([0,1,2,3,4,5],1+n,53)+txt(92,21,'Toque')+(n===2?txt(196,91,'Sonido'):'')+linea('M93 27V35'),
  'Toca en el instante uno. La demora es de dos pasos.|Un paso de espera te lleva al dos.|La campana suena en el tres. Para buscar el toque, resta la espera.','Esperar|Escuchar');
 case 'P07':return ejemplo(hilera(n?['●','◆','▲','★']:['●','▲','★'],n===2?2:1,40)+bajo(t('Página 2 · ▲','Nueva página 2 · ◆','▲ pasa a la página 3')),
  'La primera página es la número uno.|Inserta el rombo en el segundo lugar.|Vuelve a contar desde el principio. El triángulo cambió de número.','Insertar ◆|Contar');
 case 'P08':return ejemplo(tren(['○',n?'▲○':'▲x',n===2?'▲○★':'x★'])+bajo('Entrada      →      F      →       G'),
  'Cada x recibe la entrada completa.|F coloca un triángulo delante del círculo.|G recibe las dos figuras juntas y añade la estrella al final.','Pasar por F|Pasar por G');
 case 'P09':return ejemplo(tren(['D','L','B'])+txt(114,26,'Tocar',13)+txt(225,26,'Tocar',13)+bajo(t('D · dormido','L · listo','B · brillando')),
  'Empieza en la fila D. Busca la columna T.|La tabla te lleva a L. Usa esa fila ahora.|Otro toque T desde L llega a B. Importa dónde empiezas.','Tocar|Tocar de nuevo');
 case 'P10':return ejemplo(hilera(['3','sí','+2',5],t(0,1,2),27)+hilera(['3','sí','+4',7],t(0,1,2),70)+txt(27,31,'A')+txt(27,74,'B')+(n===2?txt(303,56,'≠',28):''),
  'Hay cuatro visores. El primero muestra la entrada más la carga.|El segundo compara con el límite. Aquí ambos dicen Sí.|El tercero suma un bono distinto. Las salidas finales, 5 y 7, también cambian.','Comparar|Ver diferencia');
 case 'I01':return ejemplo(rep(3,i=>ficha(62+108*i,34,['●●','●','?'][i],n===i?oro:hielo,85)+txt(62+108*i,80,n>=i?['Entra','Fuera','Revisar'][i]:'…')),
  'La regla pide dos puntos. El primer sello cumple.|Un punto queda fuera aunque el borde sea parecido.|Si el rasgo necesario está tapado, pide revisar.','Mirar otro|Destapar duda');
 case 'I03':return ejemplo(ficha(54,48,'¿Alas?',oro,85)+linea('M96 48L149 22M96 48L149 75')+ficha(183,22,'0 · No',n===1?verde:hielo)+ficha(183,75,'1 · Sí',n===2?verde:hielo)+txt(277,27,'Quieto')+txt(277,79,'Guiñar'),
  'Lee una característica a la vez. Cero significa que falta y uno que está.|En este ejemplo, sin alas vas por 0.|Con alas vas por 1. Si hay otra pregunta, añade su respuesta detrás.','Sin alas|Con alas');
 case 'I04':return ejemplo(rep(3,i=>rect(19+i*105,9,91,77,i<=n?(i===2?coral:oro):hielo)+txt(65+i*105,33,i===2?'N8':'N7')+txt(65+i*105,61,['Original','Recorte','Original'][i],14)),
  'La familia se identifica por el número del negativo.|Un recorte de N7 sigue siendo parte de N7.|N8 es otra familia. Evita usar la misma familia para enseñar y examinar.','Ver recorte|Comparar N8');
 case 'I05':return ejemplo(txt(79,23,'Desde 5')+barra(27,39,t(7,6,3),10,verde)+linea('M76 35V62')+txt(77,83,t('7 puntos','6 puntos','3 puntos'),14)+ficha(228,27,n===1?'Sin estrella':'★ Estrella',hielo,153)+ficha(228,69,t('Acierto','Falsa alarma','Omisión'),oro,153),
  'La campana suena desde cinco. Con siete y estrella, acierta.|Si suena sin estrella, da una falsa alarma.|Si hay estrella y no suena, es una omisión.','Sin estrella|Con 3 puntos');
 case 'I06':return ejemplo(rep(2,i=>txt(34,31+40*i,i?'B':'A')+barra(58,15+40*i,i?4:6,i?5:10,n===i?oro:verde)+txt(240,30+40*i,i?(n===2?'8 de 10':'4 de 5'):'6 de 10')),
  'Mira también cuántos intentos hubo. A acertó seis de diez.|B acertó cuatro de cinco.|El doble de cuatro y de cinco da ocho de diez. Ahora puedes comparar.','Mirar B|Igualar bases');
 case 'I07':return ejemplo(tren(['luna','pinta','olas'])+bajo(t('Lee parejas vecinas','luna → pinta','pinta → olas → FIN')),
  'Empieza por una palabra conocida.|Busca cuál viene justo después en el archivo.|Une otra pareja y comprueba que la última palabra pueda cerrar un verso.','Buscar pareja|Terminar verso');
 case 'I08':return ejemplo(ficha(64,32,'Viento',verde,93)+puntos(43,66,n===2?3:2)+ficha(173,32,'Tambor',hielo,97)+puntos(153,66,n===2?2:1)+txt(276,56,t('¿Total?','2 + 1 = 3','3 + 2 = 5'),18),
  'Cada pista tiene dos rasgos con puntos.|Para puntuarla suma los dos números.|El gesto «más» añade un punto a cada rasgo. Se actualizan todas las pistas que los usan.','Puntuar|Dar un «más»');
 case 'I09':return ejemplo(ficha(87,23,'1 · lunes',hielo,128)+ficha(87,70,'2 · jueves',n?verde:blanco,128)+txt(244,32,t('¿Qué día?','Jueves','¿Hora?'),18)+txt(244,67,t('Dos ediciones','Edición 2','Sin dato'),16),
  'Cuando dos avisos difieren, busca la edición más reciente.|La edición dos dice jueves. Lunes la contradice.|La hora no figura. Si falta el dato, evita adivinar.','Leer la nueva|Buscar la hora');
 case 'I10':return ejemplo(rep(3,i=>ficha(62+108*i,29,['Dibujo','Permiso','Revisión'][i],i<n?verde:i===n?oro:hielo,97)+txt(62+108*i,73,n>=i?['Sirve','Vigente','Revisado'][i]:'…',15)),
  'Primero comprueba si la pieza es necesaria.|El permiso debe incluir ese uso y seguir vigente.|Si se pide revisión, compruébala también antes de usar la pieza.','Ver permiso|Revisar');
 }
}
let pasoMini=0,miniCerrado=false;
function mostrarMini(n=pasoMini){
 pasoMini=n;
 const mini=ejemploCielo(actual,n);
 el('miniDibujo').innerHTML=mini.dibujo;
 el('miniIdea').textContent=mini.titulo;
 el('miniTexto').textContent='Ejemplo aparte · '+(n+1)+' de 3';
 el('miniAtras').disabled=!n;
 el('miniAvanza').textContent=mini.boton;
 el('miniCielo').hidden=miniCerrado;
 el('miniAlternar').textContent=miniCerrado?'Ver dibujo':'Ocultar dibujo';
 el('miniAlternar').ariaExpanded=String(!miniCerrado);
 el('gesto').textContent=mini.accion;
}
function alternarMini(){miniCerrado=!miniCerrado;mostrarMini()}
function irAlControl(){
 const panel=el('montaje');
 const campos=[...panel.querySelectorAll('input:enabled,select:enabled,button:enabled')];
 const objetivo=campos.find(c=>c.value===''&&c.tagName!=='BUTTON')||campos[0];
 if(objetivo){
  if(!miniCerrado&&panel.scrollHeight>panel.clientHeight+1)alternarMini();
  objetivo.focus({preventScroll:true});objetivo.scrollIntoView({block:'nearest',inline:'nearest'});
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)objetivo.animate([{boxShadow:'0 0 0 7px #f7942f'},{boxShadow:'0 0 0 1px #f7942f'}],{duration:750});
 }
}
