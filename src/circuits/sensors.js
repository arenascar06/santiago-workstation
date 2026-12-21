'use strict';
// Sensors use two bits (A=1, B=2). Define the expected pattern separately from the simulator.
// Title, assignment, sensors A and B, device, readings, target activation, part order and learning goal.
const orders=[
 ["Brisa en el vivero","Ventila el vivero mientras haga calor, aunque llueva.","Calor","Lluvia",1,"20311","00111","021",
  "En el paso 3 llueve y hace calor. El ventilador se enciende porque solo importa la temperatura."],
 ["La estación de Alí","Haz que el tren avance siempre que haya pasajeros, con o sin niebla.","Niebla","Pasajeros",2,"13230","01110","110",
  "En el paso 1 hay niebla y el tren está vacío. Al llegar pasajeros en el paso 2, el tren arranca."],
 ["Luz roja en el muelle","Sube el brazo del muelle mientras no haya un barco debajo.","Barco","Olas",4,"10223","01110","111",
  "El brazo sube cuando el sensor deja de ver barcos. En el paso 5 vuelve un barco y el brazo baja."],
 ["Concierto en el patio","Pon música en el patio mientras no llueva, aunque haya viento.","Viento","Lluvia",9,"23110","00111","110",
  "En el paso 3 deja de llover. La música empieza aunque siga soplando el viento."],
 ["El timbre del kiosco","Toca el timbre una sola vez por cada cliente que llegue.","Cliente","Sol",5,"31023","10001","111",
  "El cliente sigue ahí en el paso 2. El timbre ya sonó al llegar y no se repite hasta otra llegada."],
 ["La toalla de Carmen","Seca la toalla con aire tibio solo mientras esté húmeda.","Sol","Humedad",6,"01321","00110","020",
  "En el paso 4 no hay sol, pero la toalla sigue húmeda. El secador se apaga cuando ya está seca."],
 ["Vía despejada","Haz avanzar el tren siempre que no haya obstáculos en la vía.","Obstáculo","Viento",2,"32310","01001","000",
  "El tren avanza en los pasos 2 y 5 porque la vía está libre. El viento no cambia esa decisión."],
 ["La caja sorpresa","Al llegar una caja nueva, sube el brazo por un solo paso.","Luz","Caja",4,"12203","01001","022",
  "La caja llega en el paso 2. El brazo sube una vez y espera a que llegue la siguiente caja."],
 ["Viento en el museo","Ventila la vitrina solo cuando esté cerrada. El sensor B avisa si está abierta.","Ruido","Vitrina abierta",1,"23201","00011","020",
  "Si B detecta la vitrina abierta, el ventilador se apaga. Al cerrarla en el paso 4, se enciende."],
 ["El gran aplauso","Toca una nota al empezar cada aplauso. Si el aplauso sigue, no repitas la nota.","Aplauso","Luz",9,"33021","10001","021",
  "El aplauso dura dos pasos y solo suena una nota. Tras la pausa, el siguiente aplauso activa otra."],
 ["Andén seguro","Haz avanzar el tren solo si hay pasajeros y la puerta está cerrada.","Pasajeros","Puerta cerrada",2,"020313","000101","012",
  "La puerta ya está cerrada en el paso 2, pero falta gente. El tren avanza cuando se cumplen ambas cosas."],
 ["Aire para el conejo","Ventila si hace calor, hay humedad o pasan las dos cosas a la vez.","Calor","Humedad",1,"310022","110011","112",
  "Basta con que un sensor avise. En el paso 1 avisan los dos y el ventilador también se enciende."],
 ["Dos filas de cajas","Sube el brazo si hay cajas en una sola fila. Si hay cajas en las dos, espera.","Fila 1","Fila 2",4,"110213","110110","211",
  "En el paso 6 las dos filas tienen cajas. El brazo se detiene porque debe atender una sola fila."],
 ["El papel de Gabriela","Seca el papel solo si está húmedo y ya no tiene tinta fresca.","Tinta fresca","Humedad",6,"231023","100010","202",
  "En el paso 2 hay humedad, pero la tinta sigue fresca. El secador espera para que el dibujo no se borre."],
 ["El dúo del parque","Pon música si Vanessa y Carlos están juntos en la pista o si la pista está vacía.","Vanessa","Carlos",9,"312202","100010","122",
  "Importa que los dos sensores coincidan. En el paso 1 están los dos y en el 5 no hay nadie."],
 ["Alerta en el faro","Haz sonar el timbre si falta luz, si hay niebla o si pasan las dos cosas.","Luz","Niebla",5,"031212","110101","221",
  "En el paso 2 hay luz, pero la niebla activa el timbre. Si falta luz, también suena."],
 ["La vía de la mina","Haz avanzar el tren solo con luz verde y sin rocas en la vía.","Rocas","Luz verde",2,"100232","000101","222",
  "En el paso 5 hay luz verde, pero una roca bloquea la vía. El tren espera hasta que esté libre."],
 ["Taller de cerámica","Usa el secador solo si la pieza está húmeda y la pintura ya se secó.","Humedad","Pintura seca",6,"321203","100001","110",
  "En el paso 3 la pieza sigue húmeda, pero la pintura aún no está seca. Hace falta cumplir ambas reglas."],
 ["Las dos piscinas","Ventila si hay gente en una sola piscina. Si hay gente en las dos, no ventiles.","Piscina 1","Piscina 2",1,"303212","000111","210",
  "En el paso 3 hay gente en ambas piscinas. Al quedar una sola ocupada en el 4, empieza a circular aire."],
 ["Puente del canal","Sube el brazo del puente si viene un bote, una lancha o ambos.","Bote","Lancha",4,"112030","111010","010",
  "En el paso 5 llegan los dos a la vez. Con uno ya bastaba para levantar el brazo."],
 ["Foto de bienvenida","Haz sonar el timbre solo en el primer paso de cada visita.","Visita","Música",5,"0230122","0010100","0020",
  "La visita del paso 3 activa el timbre. Tras un paso sin visitas, el timbre vuelve a sonar en el 5."],
 ["Los brotes de Amanda","Enciende el ventilador desde el segundo paso seguido de calor. Apágalo al refrescar.","Sol","Calor",1,"0123202","0001100","0012",
  "El calor empieza en el paso 3. El ventilador espera hasta el 4 y sigue encendido hasta que refresca."],
 ["El último vagón","Avanza con luz verde. Cuando se apague, deja avanzar el tren un paso más.","Luz verde","Carga",2,"2230123","0011111","1012",
  "En el paso 4 se apaga la luz. El tren aún avanza porque recuerda que había luz verde un paso antes."],
 ["Guardia del teatro","Cada vez que se apague la luz, levanta el brazo durante un solo paso.","Ruido","Luz",4,"3023312","0100010","0121",
  "La luz se apaga en los pasos 2 y 6. Cada cambio de luz a oscuridad levanta el brazo una vez."],
 ["La cueva musical","Pon música desde el segundo paso seguido de silencio. Detenla cuando haya ruido.","Ruido","Luz",9,"2230013","0100100","0010",
  "En el paso 1 hay silencio. Al continuar el silencio en el 2, suena la música. El ruido la detiene."],
 ["Secado de pinceles","Seca los pinceles mientras haya agua y durante un paso más cuando se acabe.","Tinta","Agua",6,"1002311","0001110","1221",
  "El agua desaparece en el paso 6. El secador sigue ese paso extra y se apaga en el 7."],
 ["Una visita de noche","Haz sonar el timbre solo en el primer paso de cada apagón.","Luz","Visita",5,"1302322","0010010","0102",
  "En el paso 3 se apaga la luz. El timbre suena solo una vez y espera al siguiente apagón."],
 ["Pintura al sol","Sube el brazo desde el segundo paso seguido de sol. Bájalo cuando ya no haya sol.","Lluvia","Sol",4,"0102331","0000110","0000",
  "Hay sol en los pasos 4 y 5. El brazo espera al segundo paso de sol para subir, aunque llueva."],
 ["Pasajeros bajo techo","El tren avanza si no llueve. Cuando empiece a llover, deja que avance un paso extra.","Lluvia","Viento",2,"3102202","0011111","2002",
  "El tren recuerda si antes estaba seco. La prueba empieza con lluvia, así que espera hasta el paso 3."],
 ["El coro invisible","Toca una nota si hay aplausos o silbidos. Espera un silencio antes de repetirla.","Aplauso","Silbido",9,"0312303","0100001","2101",
  "Cambiar de aplauso a silbido no cuenta como silencio. La pausa del paso 6 permite tocar otra nota."],
 ["Llegaron los dos","Haz sonar el timbre cuando Carlos y Germán se junten. No repitas mientras sigan juntos.","Carlos","Germán",5,"0312332","0100100","1200",
  "Se reúnen en el paso 5. En el 6 siguen juntos, así que el timbre ya no suena."],
 ["Calor en la cabina","Ventila desde el segundo paso seguido con calor o humo. Para si no hay ninguno.","Calor","Humo",1,"2231130","0111110","2111",
  "El humo del paso 1 continúa en el 2. El ventilador arranca y sigue mientras haya humo o calor."],
 ["El puente de madera","Sube el brazo si hay una sola fila ocupada. Si eso cambia, déjalo arriba un paso más.","Fila 1","Fila 2",4,"3023120","0011111","1212",
  "En el paso 3 hay una fila ocupada. En el 4 ya hay dos, pero el brazo sigue arriba un paso extra."],
 ["Fiesta en la plaza","Toca una nota si hay público y no llueve. No repitas hasta que algo cambie.","Lluvia","Público",9,"1233210","0100100","1112",
  "Cuando deja de llover en el paso 5, el público sigue ahí. Ambas condiciones vuelven a cumplirse."],
 ["La ruta del valle","Avanza desde el segundo paso seguido con luz verde y sin piedras en la vía.","Piedras","Luz verde",2,"2213230","0100000","0002",
  "El tren arranca en el paso 2. Si hay piedras, la cuenta vuelve a cero aunque siga la luz verde."],
 ["La cinta de papel","Seca si hay humedad y calor a la vez. Cuando falte uno, sigue un paso más.","Humedad","Calor",6,"3113210","1101100","2012",
  "En el paso 2 ya no hay calor, pero el secador sigue un paso más. En el 3 se apaga."],
 ["Alerta en los tanques","Toca el timbre al detectar un solo tanque lleno. No repitas si sigue habiendo uno solo.","Tanque 1","Tanque 2",5,"2303122","1000100","2201",
  "Entre los pasos 5 y 6 cambia el tanque lleno. Sigue habiendo solo uno, así que el timbre no se repite."],
 ["El baile del espejo","Pon música desde el segundo paso seguido en que estén las dos en la pista o ninguna.","Verónica","Gabriela",9,"1302100","0010001","2100",
  "En el paso 2 están las dos y en el 3 no está ninguna. Son dos coincidencias seguidas y suena la música."],
 ["La rueda del molino","Ventila si no hay viento o hace calor. Si hay viento y no hace calor, sigue un paso más.","Viento","Calor",1,"1102213","0011111","1201",
  "En el paso 6 vuelve el viento y ya no hace calor. El ventilador sigue por el paso extra."],
 ["El último rescate","Sube el brazo desde el segundo paso seguido con una sola balsa en el agua.","Balsa 1","Balsa 2",4,"2102123","0100110","2000",
  "En el paso 2 cambia la balsa, pero aún hay solo una. Al cumplir dos pasos seguidos, el brazo sube."]
];
// The two questions for A detect a condition or its absence.
const questionsSensor={
 "Calor":["¿Hace calor?","¿No hace calor?"],
 "Lluvia":["¿Está lloviendo?","¿No llueve?"],
 "Niebla":["¿Hay niebla?"],
 "Pasajeros":["¿Hay pasajeros?","¿No hay pasajeros?"],
 "Barco":["¿Hay un barco debajo?"],
 "Olas":["¿Hay olas?"],
 "Viento":["¿Hay viento?","¿No hay viento?"],
 "Cliente":["¿Hay un cliente?"],
 "Sol":["¿Hay sol?"],
 "Humedad":["¿Hay humedad?","¿No hay humedad?"],
 "Obstáculo":["¿Hay algo en la vía?"],
 "Luz":["¿Hay luz?","¿Falta luz?"],
 "Caja":["¿Hay una caja?"],
 "Ruido":["¿Hay ruido?"],
 "Aplauso":["¿Hay aplausos?"],
 "Fila 1":["¿Está ocupada la fila 1?","¿Está vacía la fila 1?"],
 "Tinta fresca":["¿Hay tinta fresca?","¿No hay tinta fresca?"],
 "Vanessa":["¿Está Vanessa en la pista?","¿Está Vanessa fuera de la pista?"],
 "Rocas":["¿Hay rocas en la vía?","¿Está la vía libre de rocas?"],
 "Piscina 1":["¿Hay gente en la piscina 1?","¿Está vacía la piscina 1?"],
 "Bote":["¿Viene un bote?","¿No viene ningún bote?"],
 "Visita":["¿Hay visitas?"],
 "Música":["¿Hay música?"],
 "Luz verde":["¿Está en verde la señal?"],
 "Carga":["¿Hay carga?"],
 "Tinta":["¿Hay tinta?"],
 "Agua":["¿Hay agua?"],
 "Silbido":["¿Hay silbidos?"],
 "Carlos":["¿Está Carlos?","¿Falta Carlos?"],
 "Piedras":["¿Hay piedras en la vía?","¿Está la vía libre de piedras?"],
 "Tanque 1":["¿Está lleno el tanque 1?","¿El tanque 1 no está lleno?"],
 "Verónica":["¿Está Verónica en la pista?","¿Está Verónica fuera de la pista?"],
 "Balsa 1":["¿Está la balsa 1 en el agua?","¿Está la balsa 1 fuera del agua?"],
 "Vitrina abierta":["¿Está abierta la vitrina?"]
};
const devices={
 1:['Ventilador','aspas','¿Hay que mover el aire?','Ventila'],
 2:['Tren','via','¿Hay que avanzar por la vía?','Avanza'],
 4:['Brazo','brazo','¿Hay que levantar algo?','Eleva'],
 5:['Timbre','alarma','¿Hay que dar un aviso sonoro?','Suena'],
 6:['Secador','aire','¿Hace falta aire tibio?','Seca'],
 9:['Tocadiscos','aguja','¿Hay que tocar música?','Música']
};
const namesExit=['En pausa',...Array.from({length:9},(_,i)=>devices[i+1]?.[3])];
function createOrders(missions,pieces,localJobs,names,bulbs){
 orders.forEach(([title,task,a,b,model,readings,goal,order,lesson],n)=>{
  const double=n>=10&&n<20||n>=30,withTime=n>=20;
  const slots=[],options=[],drawings=[],jobs=[];
  function itemBox(name,localHelp,items){
   const turn=+order[slots.length];
   const itemList=items.map((_,k)=>items[(k-turn+3)%3]);
   slots.push([name,...itemList.map(x=>x[0])]);
   options.push(itemList.map(x=>items.indexOf(x)));
   drawings.push(...itemList.map(x=>x[1]+'|'+x[2]));
   jobs.push(localHelp)
  }
  if(double){
   itemBox('Sensor A','¿Cuándo debe avisar la primera caja según el sensor A ('+a+')?',[
    ['A encendido','contacto',questionsSensor[a][0]],
    ['A apagado','interruptor',questionsSensor[a][1]],
    ['Bloquear A','cable!','¿Debe quedar siempre en silencio?']
   ]);
   itemBox('Unir señales','¿Cuántas señales necesitas de la primera caja y del sensor B ('+b+')?',[
    ['Las dos','contacto','¿Deben llegar las dos a la vez?'],
    ['Una o las dos','pila','¿Basta con una, aunque lleguen las dos?'],
    ['Solo una','dial','¿Debe llegar una y solo una?']
   ])
  }else{
   itemBox('Sensor','¿Qué señal vas a usar, A ('+a+'), B ('+b+') o cualquiera de las dos?',[
    ['A · '+a,'contacto',questionsSensor[a][0]],
    ['B · '+b,'interruptor',questionsSensor[b][0]],
    ['A o B','dial','¿Se enciende al menos un sensor?']
   ]);
   itemBox('Respuesta','¿Cuándo debe encenderse la segunda caja?',[
    ['Con señal','cable','¿Mientras haya una señal?'],
    ['Sin señal','interruptor','¿Mientras no haya una señal?'],
    withTime?['Bloquear','cable!','¿Debe quedar siempre apagada?']:['Solo al inicio','pulso','¿Solo al comenzar cada señal?']
   ])
  }
  if(withTime)itemBox('Tiempo','¿En qué momento debe funcionar el aparato si la señal dura varios pasos?',[
   ['Solo al inicio','pulso','¿Solo el primer paso de cada señal?'],
   ['Desde el segundo','memoria','¿Desde el segundo paso y mientras dure?'],
   ['Un paso más','resorte','¿Seguir un paso más cuando falte la señal?']
  ]);
  const models=Object.keys(devices).map(Number),choices=models.filter(i=>i!==model);
  const exits=[model,choices[n%5],choices[(n+2)%5]];
  itemBox('Aparato','¿Qué aparato produce el efecto que pide la misión?',exits.map(i=>devices[i]));
  const goals=[...goal].map(bit=>+bit*model);
  const tests=[...readings].map(l=>['Nada','A','B','A+B'][l]);
  const hints=[
   'A es «'+a+'» y B es «'+b+'». A+B indica que se encienden los dos. Toca un paso.',
   double?'Si eliges «A apagado», la primera caja manda una señal cuando A está apagado. Luego se combina con B.':'Compara dos pasos donde cambie un solo sensor. ¿Cambia la meta también?',
   withTime?'Compara dos pasos seguidos. ¿Empieza de inmediato, espera al segundo paso o sigue uno más al final?':'Busca un paso en pausa y otro con movimiento o sonido. Revisa qué señal se necesita en cada uno.'
  ];
  missions.push({title,task,aprendizaje:lesson,slots,tests,goals,hints,modelo:model,lecturas:readings,opciones:options,salidas:exits,doble:double,conTiempo:withTime,sensores:[a,b]});
  pieces.push(drawings);localJobs.push(jobs);names.push(namesExit);bulbs.push(goal.indexOf('1'))
 })
}

function testSensors(m,id,parts,step){
 const [entry,control,elapsedTime]=parts.map((v,j)=>m.opciones[j][v]);
 const model=m.salidas[m.opciones.at(-1)[parts.at(-1)]];
 let prior=false,a,b,firstEntry,secondEntry,localActive,distance=0;
 for(let i=0;i<=step;i++){
  const bits=+m.lecturas[i];
  a=!!(bits&1);b=!!(bits&2);
  if(m.doble){
   firstEntry=[a,!a,false][entry];
   secondEntry=entry!=null&&[firstEntry&&b,firstEntry||b,firstEntry!==b][control]
  }else{
   firstEntry=[a,b,a||b][entry];
   secondEntry=entry!=null&&[firstEntry,!firstEntry,!m.conTiempo&&firstEntry&&!prior][control]
  }
  localActive=m.conTiempo?[secondEntry&&!prior,secondEntry&&prior,secondEntry||prior][elapsedTime]:secondEntry;
  prior=m.conTiempo?secondEntry:firstEntry;
  if(localActive)distance++
 }
 const out=localActive&&model?model:0;
 const signals=[firstEntry,secondEntry,...(m.conTiempo?[localActive]:[]),out];
 const labels=signals.map((v,k)=>parts[k]<0?'Vacío':v?'Activo':'En pausa');
 const show=model||m.modelo;
 const z=out===4||out===1?2:+!!out;
 const caption='Paso '+(step+1)+' · '+m.sensores[0]+(a?' sí':' no')+' · '+m.sensores[1]+(b?' sí':' no')+'. Resultado · '+namesExit[out]+'.';
 return {id,modelo:show,sensores:[a,b],labels,signals,x:+!!out,y:+!!out,z,w:+!!out,mode:z,distance:distance,out,caption,
  pass:!parts.includes(-1)&&out===m.goals[step]}
}

function lightsSensors(m,s){
 return m.sensores.map((name,k)=>{
  const localActive=s.sensores[k];
  return '<g transform="translate('+(k?226:3)+' 2)"><rect width="216" height="38" rx="11" fill="'+(localActive?'#116253':'#15394e')+'"/>'+
   '<circle cx="20" cy="19" r="10" fill="'+(localActive?'#ffdd65':'#637f8e')+'" stroke="#e4ffff" stroke-width="2"/>'+
   '<text x="38" y="26" fill="#fff5db" font-size="20" font-weight="bold">'+(k?'B':'A')+' · '+name+'</text></g>'
 }).join('')
}
