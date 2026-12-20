'use strict';
// Los sensores usan dos bits (A=1, B=2). El patrón esperado se define aparte del simulador.
// Título, encargo, sensores A y B, aparato, lecturas, activación deseada, orden de las piezas.
const encargos=[
 ["Brisa en el vivero","Ventila las plantas cuando haga calor.","Calor","Lluvia",1,"20311","00111","021"],
 ["La estación de Ali","Pon en marcha el tren solo si hay pasajeros.","Niebla","Pasajeros",2,"13230","01110","110"],
 ["Luz roja en el muelle","Eleva el brazo mientras no haya un barco debajo.","Barco","Olas",4,"10223","01110","111"],
 ["Concierto en el patio","Haz sonar la música mientras no llueva.","Viento","Lluvia",9,"23110","00111","110"],
 ["El timbre del kiosco","Toca el timbre una sola vez al llegar cada cliente.","Cliente","Sol",5,"31023","10001","111"],
 ["La toalla de Carmen","Envía aire tibio solo cuando la toalla esté húmeda.","Sol","Humedad",6,"01321","00110","020"],
 ["Vía despejada","Mueve el tren cuando la vía esté libre de obstáculos.","Obstáculo","Viento",2,"32310","01001","000"],
 ["La caja sorpresa","Levanta el brazo una sola vez cuando llegue una caja nueva.","Luz","Caja",4,"12203","01001","022"],
 ["Viento en el museo","Enciende el ventilador mientras la vitrina esté cerrada.","Ruido","Abierta",1,"23201","00011","020"],
 ["El gran aplauso","Toca una nota al comenzar cada aplauso. Si continúa, guarda silencio.","Aplauso","Luz",9,"33021","10001","021"],
 ["Andén seguro","Haz avanzar el tren cuando haya pasajeros y la puerta esté cerrada.","Pasajeros","Cerrada",2,"020313","000101","012"],
 ["Aire para el conejo","Ventila si hay calor, humedad o las dos cosas.","Calor","Humedad",1,"310022","110011","112"],
 ["Dos filas de cajas","Eleva el brazo si hay cajas en una sola fila. Si hay en ambas, espera.","Fila 1","Fila 2",4,"110213","110110","211"],
 ["El papel de Gabriela","Seca el papel con aire tibio si está húmedo y ya no hay tinta fresca.","Tinta fresca","Humedad",6,"231023","100010","202"],
 ["El dúo del parque","Pon música si los dos bailarines están en la pista o si no hay ninguno.","Vanessa","Carlos",9,"312202","100010","122"],
 ["Alerta en el faro","Activa el timbre si falta luz o hay niebla. También si pasan ambas cosas.","Luz","Niebla",5,"031212","110101","221"],
 ["La vía de la mina","El tren puede avanzar con la señal verde y sin rocas en la vía.","Rocas","Luz verde",2,"100232","000101","222"],
 ["Taller de cerámica","Usa aire tibio si la pieza está húmeda y la pintura ya está seca.","Humedad","Pintura seca",6,"321203","100001","110"],
 ["Las dos piscinas","Enciende el ventilador si hay gente en una sola piscina.","Piscina 1","Piscina 2",1,"303212","000111","210"],
 ["Puente del canal","Sube el brazo si se acerca un bote, si llega una lancha o si llegan ambos.","Bote","Lancha",4,"112030","111010","010"],
 ["Foto de bienvenida","El timbre debe sonar solo en el primer paso de cada visita.","Visita","Música",5,"0230122","0010100","0020"],
 ["Los brotes de Amanda","Ventila desde el segundo paso seguido de calor. Detente cuando refresque.","Sol","Calor",1,"0123202","0001100","0012"],
 ["El último vagón","Mueve el tren mientras haya luz verde y un paso más después de apagarse.","Luz verde","Carga",2,"2230123","0011111","1012"],
 ["Guardia del teatro","Eleva el brazo un solo paso cada vez que se apague la luz.","Ruido","Luz",4,"3023312","0100010","0121"],
 ["La cueva musical","Pon música si llevas dos o más pasos seguidos sin ruido.","Ruido","Luz",9,"2230013","0100100","0010"],
 ["Secado de pinceles","Sopla aire tibio mientras detectes agua y un paso más al dejar de detectarla.","Tinta","Agua",6,"1002311","0001110","1221"],
 ["Una visita de noche","Toca el timbre al comenzar cada rato sin luz. No repitas hasta que vuelva la luz.","Luz","Visita",5,"1302322","0010010","0102"],
 ["Pintura al sol","Sube el brazo desde el segundo paso seguido con sol. Bájalo al nublarse.","Lluvia","Sol",4,"0102331","0000110","0000"],
 ["Pasajeros bajo techo","Mueve el tren cuando no llueva y durante el primer paso de cada lluvia.","Lluvia","Viento",2,"3102202","0011111","2002"],
 ["El coro invisible","Pon música al empezar un aplauso o un silbido. Espera silencio antes de repetir.","Aplauso","Silbido",9,"0312303","0100001","2101"],
 ["Llegaron los dos","El timbre suena un paso cuando ambos amigos se reúnen. No repitas si siguen juntos.","Carlos","Germán",5,"0312332","0100100","1200"],
 ["Calor en la cabina","Ventila desde el segundo paso seguido con calor o humo. Para si no hay ninguno.","Calor","Humo",1,"2231130","0111110","2111"],
 ["El puente de madera","Levanta el brazo con una sola fila ocupada y mantenlo un paso más.","Fila 1","Fila 2",4,"3023120","0011111","1212"],
 ["Fiesta en la plaza","Toca música al inicio de cada rato con público y sin lluvia.","Lluvia","Público",9,"1233210","0100100","1112"],
 ["La ruta del valle","Mueve el tren desde el segundo paso seguido con luz verde y la vía sin piedras.","Piedras","Luz verde",2,"2213230","0100000","0002"],
 ["La cinta de papel","Seca con aire tibio si hay humedad y calor. Sigue un paso más al perder esa condición.","Humedad","Calor",6,"3113210","1101100","2012"],
 ["Alerta en los tanques","Haz sonar el timbre al empezar a tener un solo tanque lleno. No repitas mientras siga así.","Tanque 1","Tanque 2",5,"2303122","1000100","2201"],
 ["El baile del espejo","Pon música desde el segundo paso seguido en que ambos estén presentes o ambos ausentes.","Verónica","Gabriela",9,"1302100","0010001","2100"],
 ["La rueda del molino","Ventila si falta viento o hay calor. Mantén el aire un paso más cuando ya no haga falta.","Viento","Calor",1,"1102213","0011111","1201"],
 ["El último rescate","Sube el brazo desde el segundo paso seguido con una sola balsa en el agua.","Balsa 1","Balsa 2",4,"2102123","0100110","2000"]
];
const aparatos={
 1:['Ventilador','aspas','Mueve el aire','Ventila'],
 2:['Tren','via','Avanza por la vía','Avanza'],
 4:['Brazo','brazo','Levanta la carga','Eleva'],
 5:['Timbre','alarma','Da un aviso sonoro','Suena'],
 6:['Secador','aire','Sopla aire tibio','Seca'],
 9:['Tocadiscos','aguja','Reproduce música','Música']
};
const nombresSalida=['En pausa',...Array.from({length:9},(_,i)=>aparatos[i+1]?.[3])];
function crearEncargos(misiones,piezas,trabajos,nombres,focos){
 encargos.forEach(([title,task,a,b,modelo,lecturas,meta,orden],n)=>{
  const doble=n>=10&&n<20||n>=30,conTiempo=n>=20;
  const slots=[],opciones=[],dibujos=[],jobs=[];
  function caja(nombre,ayuda,items){
   const turno=+orden[slots.length];
   const lista=items.map((_,k)=>items[(k-turno+3)%3]);
   slots.push([nombre,...lista.map(x=>x[0])]);
   opciones.push(lista.map(x=>items.indexOf(x)));
   dibujos.push(...lista.map(x=>x[1]+'|'+x[2]));
   jobs.push(ayuda)
  }
  if(doble){
   caja('Entrada A','Decide si te sirve detectar '+a.toLowerCase()+' o su ausencia. El sensor B sigue conectado.',[
    ['Sensor A','contacto','Se activa cuando hay A'],['Invertir A','interruptor','Se activa si falta A'],['Sin señal A','cable!','Deja A apagado']
   ]);
   caja('Combinar','Compara los pasos con una señal y con dos. ¿Deben funcionar juntos los sensores?',[
    ['Los dos','contacto','Necesita A y B'],['Al menos uno','pila','Acepta A, B o ambos'],['Solo uno','dial','Uno sí y el otro no']
   ])
  }else{
   caja('Sensor','A mide '+a.toLowerCase()+'. B mide '+b.toLowerCase()+'. Revisa qué cambia al activar cada uno.',[
    ['A · '+a,'contacto','Sigue solo el sensor A'],['B · '+b,'interruptor','Sigue solo el sensor B'],['A o B','dial','Con uno o ambos basta']
   ]);
   caja('Contacto','¿Necesitas la señal cuando el sensor se activa o cuando se apaga?',[
    ['Directo','cable','Deja pasar la señal'],['Invertido','interruptor','Se activa si falta señal'],
    conTiempo?['Desconectado','cable!','Nunca deja pasar señal']:['Un pulso','pulso','Solo al empezar la señal']
   ])
  }
  if(conTiempo)caja('Tiempo','Compara cada paso con el anterior. Al empezar, la señal anterior está apagada.',[
   ['Al inicio','pulso','Solo al empezar'],['Desde el 2.º','memoria','Dos o más pasos seguidos'],['Un paso más','resorte','Sigue un paso al apagarse']
  ]);
  const modelos=Object.keys(aparatos).map(Number),alternativas=modelos.filter(i=>i!==modelo);
  const salidas=[modelo,alternativas[n%5],alternativas[(n+2)%5]];
  caja('Aparato','Busca qué efecto se necesita. El dibujo muestra el aparato que estás probando.',salidas.map(i=>aparatos[i]));
  const goals=[...meta].map(bit=>+bit*modelo);
  const tests=[...lecturas].map(l=>['Nada','A','B','A+B'][l]);
  const hints=[
   'A indica '+a.toLowerCase()+' y B indica '+b.toLowerCase()+'. Toca un paso y mira qué sensores se iluminan.',
   doble?'Primero prepara A. Después combina el resultado con B. Si inviertes A, su señal cambia antes de combinarse.':'Compara dos pasos donde cambie un solo sensor. ¿Cambia la meta también?',
   conTiempo?'Compara el inicio, la repetición y el final de cada señal. Elige cuándo debe actuar el aparato.':'Busca un paso en pausa y otro con movimiento o sonido. Revisa qué señal se necesita en cada uno.'
  ];
  misiones.push({title,task,slots,tests,goals,hints,modelo,lecturas,opciones,salidas,doble,conTiempo,sensores:[a,b]});
  piezas.push(dibujos);trabajos.push(jobs);nombres.push(nombresSalida);focos.push(meta.indexOf('1'))
 })
}

function probarSensores(m,id,parts,step){
 const [entrada,control,tiempo]=parts.map((v,j)=>m.opciones[j][v]);
 const modelo=m.salidas[m.opciones.at(-1)[parts.at(-1)]];
 let previo=false,a,b,primera,segunda,activo,distancia=0;
 for(let i=0;i<=step;i++){
  const bits=+m.lecturas[i];
  a=!!(bits&1);b=!!(bits&2);
  if(m.doble){
   primera=[a,!a,false][entrada];
   segunda=entrada!=null&&[primera&&b,primera||b,primera!==b][control]
  }else{
   primera=[a,b,a||b][entrada];
   segunda=entrada!=null&&[primera,!primera,!m.conTiempo&&primera&&!previo][control]
  }
  activo=m.conTiempo?[segunda&&!previo,segunda&&previo,segunda||previo][tiempo]:segunda;
  previo=m.conTiempo?segunda:primera;
  if(activo)distancia++
 }
 const out=activo&&modelo?modelo:0;
 const signals=[primera,segunda,...(m.conTiempo?[activo]:[]),out];
 const labels=signals.map((v,k)=>parts[k]<0?'Vacío':v?'Activo':'En pausa');
 const mostrar=modelo||m.modelo;
 const z=out===4||out===1?2:+!!out;
 const caption='Paso '+(step+1)+' · '+(a?m.sensores[0]:'Sin '+m.sensores[0].toLowerCase())+' · '+(b?m.sensores[1]:'Sin '+m.sensores[1].toLowerCase())+'. Resultado · '+nombresSalida[out]+'.';
 return {id,modelo:mostrar,sensores:[a,b],labels,signals,x:+!!out,y:+!!out,z,w:+!!out,mode:z,distance:distancia,out,caption,
  pass:!parts.includes(-1)&&out===m.goals[step]}
}

function lucesSensores(m,s){
 return m.sensores.map((nombre,k)=>{
  const activo=s.sensores[k];
  return '<g transform="translate('+(k?226:3)+' 2)"><rect width="216" height="38" rx="11" fill="'+(activo?'#116253':'#15394e')+'"/>'+
   '<circle cx="20" cy="19" r="10" fill="'+(activo?'#ffdd65':'#637f8e')+'" stroke="#e4ffff" stroke-width="2"/>'+
   '<text x="38" y="26" fill="#fff5db" font-size="20" font-weight="bold">'+(k?'B':'A')+' · '+nombre+'</text></g>'
 }).join('')
}
