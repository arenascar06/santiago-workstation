/* Teaching model. Internal units are kg, m, s, liters and kW. The first five tasks come from BD4200–BD4204. The remake's physics and catalog are for the game only. */
'use strict';
const catalog={
 chasis:[['Deportivo','Ágil · hasta 2.200 kg',360,2200,.36],['Familiar','5 plazas · hasta 3.800 kg',560,3800,.45],['Camión','Hasta 38.000 kg',2450,38000,1.7],['Minero','Hasta 360.000 kg',38400,360000,5.2]],
 cabina:[['Individual','Solo 1 conductor',135,1],['Doble','2 plazas delante',235,2],['Triple','3 plazas delante',325,3],['Rescate','2 plazas · salida derecha',315,2]],
 motor:[['Ecológico','68 kW · ligero',92,68,4.8,147],['V6','195 kW · veloz',205,195,9.7,235],['Turbodiésel','420 kW · gran fuerza',740,420,64,135],['Industrial','3.400 kW · carga extrema',8150,3400,680,70]],
 ruedas:[['Asfalto','Hasta 3.000 kg',95,3000,[.97,.38,.84,.14,.48,.22]],['Mixtas','Hasta 16.000 kg',178,16000,[.86,.78,.86,.34,.82,.48]],['Todoterreno','Hasta 48.000 kg',406,48000,[.69,.94,.76,.59,.91,.89]],['De cantera','Hasta 400.000 kg',6900,400000,[.58,.83,.62,.42,.79,.97]]],
 carga:[['Sin carga','Plataforma libre',0],['Maletero','3 pasajeros y equipaje',360],['Grúa','Remolca un auto',2700],['Cisterna fría','4.000 L de jugo',5180],['Volquete','200.000 kg de roca',216000],['Dulcería','20.000 kg de caramelos',22800]],
 extra:[['Ninguno','Ahorra peso',0],['Alerón','Reduce la resistencia',32],['Escudo','Protege de las rocas',465],['Baliza','Luz de emergencia',28]],
 tanque:[['Compacto','8 litros',11,8],['Normal','60 litros',66,60],['Gran depósito','230 litros',245,230]],
 cambio:[['Fuerza','Más empuje en subidas',42,1.55,.72],['Equilibrado','Uso general',32,1,1],['Velocidad','Más velocidad punta',35,.67,1.2]]
};
catalog.traseras=catalog.ruedas;
const names={chasis:'Chasis',cabina:'Cabina',motor:'Motor',ruedas:'Ruedas',carga:'Carga',extra:'Accesorios',tanque:'Depósito',cambio:'Marchas',color:'Pintura',traseras:'Ruedas traseras'};
const paintings=['#df422b','#e99519','#159e91','#206acc','#8753ab','#d84477','#edefe0','#364757'];
const baseCar={chasis:0,cabina:0,motor:1,ruedas:0,traseras:0,carga:0,extra:1,tanque:1,cambio:1,color:paintings[0]};
const keys=Object.keys(catalog);
const piece=(a,k)=>Object.hasOwn(catalog,k)&&Number.isInteger(a[k])&&a[k]>=0&&a[k]<catalog[k].length?catalog[k][a[k]]:undefined;
const signature=a=>keys.map(k=>a[k]).join('.');
const listZones=[
 ['Puerto','Asfalto',900,'Acelera en la recta del puerto.'],
 ['Bosque','Tierra',750,'Los caminos de tierra piden agarre.'],
 ['Sierra','Pista y asfalto',1550,'Prueba la velocidad tras la subida.'],
 ['Paso nevado','Hielo y nieve',720,'El hielo hace patinar las ruedas.'],
 ['Valle','Asfalto y tierra',1240,'Alterna tierra y asfalto entre cultivos.'],
 ['Cantera','Roca y pendiente',560,'Cuida el frontal y elige mucha fuerza.']
].map(([name,groundLevel,m,tip],i)=>({n:i+1,nombre:name,suelo:groundLevel,m,consejo:tip}));
const missions=[
 {titulo:'Taller libre',texto:'Arma el auto que imagines y llévalo a cualquiera de las seis zonas.',zonas:[],modelo:0},
 {titulo:'La vieja furgoneta familiar',texto:'Lleva a cinco personas y sus maletas hasta la zona 3. Alcanza al menos 165 km/h.',zonas:[3],modelo:1},
 {titulo:'Vehículo de remolque',texto:'Prepara una grúa con salida por la derecha. Supera las seis zonas con el mismo diseño.',zonas:[1,2,3,4,5,6],modelo:2},
 {titulo:'Jugo de naranja para la feria',texto:'Lleva 4.000 L de jugo frío y agitado a la fiesta de la zona 5 antes del amanecer. Viaja solo.',zonas:[5],modelo:3},
 {titulo:'Resistencia ante todo',texto:'Lleva 200.000 kg de roca a la cantera de los montes Germán, zona 6. Evita que los impactos dañen el frente.',zonas:[6],modelo:4},
 {titulo:'El expreso de dulces',texto:'Reparte 20.000 kg de caramelos. Necesitas espacio para tres personas. Elige tú la zona.',zonas:[],modelo:5}
];
// The example guides assembly. Evaluate the goal on the actual run.
function orderGarage(title,requestOrder,zone,conditions,goal,pieces){
 const exampleData={...baseCar,...pieces,traseras:pieces.ruedas??baseCar.traseras};
 const marker=goal.kmh?'Alcanza '+goal.kmh+' km/h':goal.seg?'Llega en '+goal.seg+' s o menos':'';
 const savings=goal.litros?'Gasta hasta '+goal.litros.toFixed(2).replace('.',',')+' L':'';
 const targetValue=[marker,savings].filter(Boolean).join('. ')+'.';
 missions.push({titulo:title,texto:requestOrder+' '+targetValue,zonas:[zone],condiciones:conditions,meta:goal,ejemplo:exampleData});
}
orderGarage('Dúo del muelle','Transporta al fotógrafo y su cámara.',1,
 {cabina:1,chasis:0},{kmh:220},{cabina:1,extra:0,tanque:0});
orderGarage('Escuela en el bosque','Lleva al club de exploradores al campamento.',2,
 {plazas:6,ruedas:1},{seg:23},{cabina:2,carga:1,chasis:1,ruedas:1,extra:0});
orderGarage('El paseo ecológico','Comparte el viaje con un pasajero.',5,
 {motor:0,plazas:2},{litros:0.23},{motor:0,cabina:1,ruedas:1,extra:0,tanque:0});
orderGarage('Refugio de invierno','Sube a tres guías al refugio nevado.',4,
 {ruedas:2,cabina:2},{seg:24},{cabina:2,chasis:1,ruedas:2,cambio:0});
orderGarage('Cumbre en familia','Lleva las maletas hasta el mirador.',3,
 {plazas:4,carga:1,motor:0},{litros:0.31},{cabina:0,carga:1,chasis:1,motor:0,ruedas:0,tanque:0,extra:0});
orderGarage('Patrulla costera','Llega al embarcadero con la baliza encendida.',1,
 {cabina:3,extra:3},{kmh:225},{cabina:3,tanque:0,extra:3,cambio:2});
orderGarage('Puente de troncos','Remolca un auto atrapado entre los árboles.',2,
 {cabina:1,carga:2,ruedas:1},{seg:27},{cabina:1,carga:2,chasis:2,motor:2,ruedas:1,extra:0,cambio:1});
orderGarage('Avalancha','Protege a los rescatistas en la nieve.',4,
 {cabina:3,extra:2,ruedas:2},{seg:24},{cabina:3,extra:2,ruedas:2,cambio:0});
orderGarage('Guardia nocturna','Ilumina el camino para cinco viajeros.',5,
 {extra:3,carga:1,plazas:5},{kmh:200},{chasis:1,cabina:1,carga:1,extra:3,ruedas:1,cambio:2});
orderGarage('Grúa de montaña','Protege la grúa de los golpes de roca.',6,
 {carga:2,extra:2,cambio:0},{litros:1},{chasis:2,carga:2,cabina:3,ruedas:2,cambio:0,extra:2,motor:2});
orderGarage('Rayo del puerto','Busca un récord en la recta del muelle.',1,
 {chasis:0,extra:1},{kmh:243},{tanque:0,cambio:2});
orderGarage('Dulces de invierno','Lleva los dulces al puesto de esquí.',4,
 {carga:5,extra:3,plazas:2},{seg:57},{chasis:2,cabina:1,ruedas:2,carga:5,extra:3,motor:2,tanque:2,cambio:0});
orderGarage('Jugo en altura','Sube la cisterna con tu copiloto.',3,
 {carga:3,cabina:1,extra:1},{kmh:145},{chasis:2,cabina:1,ruedas:1,carga:3,motor:2,cambio:2});
orderGarage('Desvío por el bosque','Ahorra combustible con el volquete lleno.',2,
 {carga:4,cabina:2,extra:0},{litros:15},{chasis:3,cabina:2,ruedas:3,carga:4,motor:3,cambio:1,extra:0,tanque:2});
orderGarage('Turno de madrugada','Transporta roca antes de que salga el sol.',5,
 {carga:4,extra:3,cabina:3},{seg:73},{chasis:3,cabina:3,ruedas:3,carga:4,motor:3,cambio:2,extra:3,tanque:2});
orderGarage('Pan recién hecho','Lleva a dos panaderos antes del desayuno.',5,
 {cabina:1,motor:0,ruedas:1},{seg:40},{cabina:1,motor:0,ruedas:1,extra:0,tanque:2});
orderGarage('Ronda escolar','Lleva a seis personas al museo del puerto.',1,
 {plazas:6,chasis:1},{kmh:202},{chasis:1,cabina:2,carga:1,extra:3,cambio:2});
orderGarage('Noche en la sierra','Abre paso al equipo médico con la baliza.',3,
 {cabina:3,extra:3,chasis:0},{kmh:220},{cabina:3,ruedas:1,extra:3,tanque:0});
orderGarage('Rescate en la nieve','Lleva al equipo de rescate con su equipaje.',4,
 {carga:1,cabina:3,extra:0},{seg:25},{cabina:3,ruedas:2,carga:1,extra:0,tanque:2});
orderGarage('Rocas sueltas','Protege a tres geólogos de las rocas.',6,
 {cabina:2,extra:2,chasis:1},{seg:21},{chasis:1,cabina:2,motor:2,ruedas:1,extra:2,tanque:0,cambio:2});
orderGarage('Limonada helada','Lleva jugo a los puestos de la feria.',1,
 {carga:3,cabina:0,extra:0},{litros:1.15},{chasis:2,motor:2,ruedas:1,carga:3,extra:0,tanque:0});
orderGarage('Puente de hielo','Remolca un auto atrapado en la nieve.',4,
 {carga:2,cabina:1,extra:3},{seg:30},{chasis:2,cabina:1,motor:2,ruedas:1,carga:2,extra:3,tanque:0});
orderGarage('Canasta de dulces','Entrega caramelos a los excursionistas.',2,
 {carga:5,cabina:2,cambio:1},{seg:41},{chasis:3,cabina:2,motor:3,ruedas:3,carga:5,extra:0});
orderGarage('Un gran desvío','Lleva piedra para abrir un camino.',3,
 {carga:4,cabina:0,extra:2},{litros:26.36},{chasis:3,motor:3,ruedas:3,carga:4,extra:2});
orderGarage('Camión de auxilio','Remolca un auto al taller del valle.',5,
 {carga:2,cabina:3,ruedas:1},{kmh:146},{chasis:2,cabina:3,motor:2,ruedas:1,carga:2,extra:0,tanque:0,cambio:2});
orderGarage('Relevo bajo cero','Sube a los cuatro jueces y sus maletas.',4,
 {carga:1,cabina:0,extra:3},{litros:0.14},{motor:0,carga:1,extra:3,cambio:0});
orderGarage('Jugo de montaña','Protege la cisterna de las rocas.',6,
 {carga:3,extra:2,cabina:1},{seg:29},{chasis:3,cabina:1,motor:3,ruedas:3,carga:3,extra:2,tanque:0,cambio:2});
orderGarage('La regata','Transporta a dos pilotos al muelle.',1,
 {cabina:1,cambio:2,extra:1},{kmh:220},{cabina:1,carga:1,cambio:2});
orderGarage('Rampa del mirador','Sube la grúa con tres mecánicos.',3,
 {carga:2,cabina:2,cambio:0},{seg:61},{chasis:2,cabina:2,motor:2,ruedas:1,carga:2,extra:0,tanque:0,cambio:0});
orderGarage('Dulces al valle','Guía al convoy con la luz de tu camión.',5,
 {carga:5,extra:3,cabina:0},{litros:2.39},{chasis:2,motor:2,ruedas:2,carga:5,extra:3,cambio:0});
orderGarage('Entrega en silencio','Dos observadores viajan al bosque.',2,
 {motor:0,cabina:1,extra:0},{seg:28,litros:0.15},{cabina:1,motor:0,extra:0});
orderGarage('Rally del hielo','Sigue las huellas hasta el refugio.',4,
 {chasis:0,cabina:0,extra:1},{kmh:94,litros:0.1},{motor:0,tanque:0,cambio:0});
orderGarage('La ruta del jugo','Lleva la cisterna a la cumbre.',3,
 {carga:3,cabina:2,tanque:0},{seg:53,litros:1.96},{chasis:2,cabina:2,motor:2,ruedas:1,carga:3,tanque:0});
orderGarage('Torre de roca','Lleva piedra al nuevo faro del puerto.',1,
 {carga:4,extra:0},{seg:52,litros:12.44},{chasis:3,motor:3,ruedas:3,carga:4,extra:0,cambio:2});
orderGarage('La cueva dorada','Lleva a cinco mineros al campamento.',6,
 {carga:1,cabina:1,motor:1},{seg:21,litros:0.29},{cabina:1,ruedas:1,carga:1,extra:0,tanque:0,cambio:0});
orderGarage('Semillas de pino','Lleva semillas antes de la lluvia.',2,
 {cabina:2,ruedas:2,extra:3},{kmh:127,litros:0.17},{cabina:2,motor:0,ruedas:2,extra:3});
orderGarage('Servicio de guardia','Abre paso al equipo médico.',5,
 {extra:3,cabina:3,motor:0},{seg:39,litros:0.22},{cabina:3,motor:0,extra:3,cambio:2});
orderGarage('Almuerzo en la nieve','Lleva jugo frío a los esquiadores.',4,
 {carga:3,cabina:0,cambio:0},{seg:33,litros:1.2},{chasis:2,motor:2,ruedas:2,carga:3,extra:0,tanque:0,cambio:0});
orderGarage('Puerto del sol','Lleva los dulces al barco antes de que zarpe.',1,
 {carga:5,cabina:1,extra:1},{seg:45,litros:1.64},{chasis:2,cabina:1,motor:2,ruedas:2,carga:5,tanque:2});
orderGarage('Vuelta de honor','Conduce el auto de carreras por la sierra.',3,
 {chasis:0,cabina:0,extra:1},{kmh:176,litros:0.26},{motor:0,tanque:2,cambio:2});
orderGarage('Último remolque','Remolca el auto de la mina.',6,
 {carga:2,extra:2,cabina:0},{seg:26,litros:6.11},{chasis:2,motor:3,ruedas:2,carga:2,extra:2,tanque:0,cambio:2});
orderGarage('Festival del hielo','Lleva seis músicos al escenario helado.',4,
 {plazas:6,chasis:1,extra:1},{kmh:112,litros:0.19},{chasis:1,cabina:2,motor:0,ruedas:1,carga:1,tanque:0,cambio:2});
orderGarage('El camino perdido','Lleva roca para reparar el puente.',2,
 {carga:4,extra:3},{seg:59,litros:14.49},{chasis:3,motor:3,ruedas:3,carga:4,extra:3});
orderGarage('Estrellas del valle','Lleva a cinco observadores al mirador.',5,
 {cabina:1,carga:1,extra:0},{kmh:150,litros:0.23},{cabina:1,motor:0,carga:1,extra:0,cambio:2});
orderGarage('La cima rocosa','Lleva a tres guías entre las rocas.',6,
 {cabina:2,extra:2,chasis:2},{seg:31,litros:0.49},{chasis:2,cabina:2,ruedas:1,extra:2,tanque:0,cambio:0});
// Extra missions use separate objects and take no catalog numbers.
function targetGarage(id){return id?.adicional?id:missions[id]}
function prepareAdditional(m){
 const {cabina:cab,ruedas:wheels,extra,zona:zone,segundos:seconds,centilitros:centiliters}=m;
 const conditions={cabina:cab,ruedas:wheels,extra},goal={seg:seconds,litros:centiliters/100};
 const exampleData={...baseCar,...conditions,traseras:wheels};
 const text='Zona '+zone+' · Hasta '+seconds+' s y '+goal.litros.toFixed(2).replace('.',',')+' L.';
 const localChallenge={adicional:m.id,titulo:m.titulo,texto:text,zonas:[zone],condiciones:conditions,meta:goal,ejemplo:exampleData};
 // Hints recommend only designs that completed the course on autopilot.
 // Players may try any combination and drive at their own pace.
 for(const chassis of [0,1,2,3])for(const cargo of [0,1,2,3,4,5])
 for(const engineModel of [1,0,2,3])for(const localChange of [1,0,2])for(const tank of [1,0,2]){
  const candidate={...exampleData,chasis:chassis,carga:cargo,motor:engineModel,cambio:localChange,tanque:tank};
  if(evaluate(simulate(candidate,zone),localChallenge,{}).ok)return {...localChallenge,ejemplo:candidate};
 }
 return {...localChallenge,ejemplo:null};
}
function markGarage(r,goal){
 if(goal.litros&&(goal.seg||goal.kmh)){
  const marker=markGarage(r,goal.seg?{seg:goal.seg}:{kmh:goal.kmh}),consumption=markGarage(r,{litros:goal.litros});
  return {...(marker.cumple?consumption:marker),dato:marker.dato+' · '+consumption.dato};
 }
 if(goal.kmh)return {cumple:r.pico>=goal.kmh-.0001,dato:'Máxima '+Math.floor(r.pico+.0001)+' de '+goal.kmh+' km/h',parte:'cambio',ayuda:'Prueba marchas más largas o reduce el peso.'};
 if(goal.seg)return {cumple:r.t<=goal.seg,dato:'Tiempo '+r.t.toFixed(2).replace('.',',')+' de '+goal.seg+' s',parte:'motor',ayuda:'Ajusta el motor y el agarre para llegar antes.'};
 const spent=+(r.v.litros-r.litros).toFixed(2);
 const liters=x=>x.toFixed(2).replace('.',',');
 return {cumple:spent<=goal.litros,dato:'Consumo '+liters(spent)+' de '+liters(goal.litros)+' L',parte:'motor',ayuda:'Reduce el peso y prueba otras marchas para ahorrar combustible.'};
}
function check(a){
 const missingCount=keys.filter(k=>!piece(a,k));
 let kg=keys.reduce((v,k)=>v+(piece(a,k)?.[2]||0)*((k==='ruedas'||k==='traseras')?.5:1),0);
 kg=Math.round(kg);
 let issue='',focusArea='';
 if(missingCount.length){focusArea=missingCount[0];issue='Monta la pieza que falta en «'+names[focusArea]+'».'}
 else if(kg>piece(a,'chasis')[3]){focusArea='chasis';issue='El chasis soporta hasta '+num(piece(a,'chasis')[3])+' kg. Usa uno más fuerte o quita peso.'}
 else if(kg>piece(a,'traseras')[3]){focusArea='traseras';issue='Las ruedas de atrás no soportan el peso. Elige un par más fuerte.'}
 else if(kg>piece(a,'ruedas')[3]){focusArea='ruedas';issue='Estas ruedas aguantan '+num(piece(a,'ruedas')[3])+' kg. Elige otras que soporten el peso.'}
 else if(kg>[3500,6000,52000,380000][a.motor]){focusArea='motor';issue='El motor no admite tanto peso. Prueba con uno más potente.'}
 const kw=piece(a,'motor')?.[3]||0, liters=piece(a,'tanque')?.[3]||0;
 const squares=(piece(a,'cabina')?.[3]||0)+(a.carga===1?3:0);
 const maxValue=issue?0:Math.min(piece(a,'motor')[5]*piece(a,'cambio')[4],[270,215,146,80][a.chasis],[260,220,142,85][a.ruedas],[260,220,142,85][a.traseras]);
 return {kg,problema:issue,foco:focusArea,kw,litros:liters,plazas:squares,tope:maxValue}
}
function num(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'.')}
function requirements(a,id){
 const ok=check(a);
 switch(id){
 case 1:return [[a.chasis===1,'Maniobra como un auto familiar','chasis'],[piece(a,'cabina')?.[3]===2,'Dos personas delante','cabina'],[a.carga===1,'Tres detrás y equipaje','carga'],[a.ruedas===1&&a.traseras===1,'Ruedas para dos terrenos',a.ruedas===1?'traseras':'ruedas']];
 case 2:return [[a.cabina===3,'Salida por el lado derecho','cabina'],[a.carga===2,'Remolque para un auto','carga']];
 case 3:return [[a.cabina===0,'Un solo conductor','cabina'],[a.carga===3,'Depósito de jugo refrigerado','carga'],[[1,2].includes(a.ruedas)&&[1,2].includes(a.traseras),'Ruedas para tierra y asfalto',[1,2].includes(a.ruedas)?'traseras':'ruedas']];
 case 4:return [[a.carga===4,'Volquete lleno de rocas','carga'],[a.extra===2,'Protección frontal','extra'],[a.chasis===3,'Chasis para 200.000 kg','chasis']];
 case 5:return [[a.carga===5,'Dispensador de caramelos','carga'],[ok.plazas>=3,'Tres plazas a bordo','cabina']];
 default:return Object.entries(targetGarage(id)?.condiciones||{}).map(([k,i])=>{
  if(k==='plazas')return [ok.plazas>=i,'Al menos '+i+' plazas','cabina'];
  if(k==='ruedas')return [a.ruedas===i&&a.traseras===i,'Ambos ejes · '+catalog.ruedas[i][0],a.ruedas===i?'traseras':'ruedas'];
  return [a[k]===i,names[k]+' · '+catalog[k][i][0],k];
 });
 }
}
function terrain(n,x){
 const q=x/listZones[n-1].m;
 if(n===1)return [0,.012,0,'Asfalto'];
 if(n===2)return [.022*Math.sin(q*11)+.019,.044,1,'Tierra'];
 if(n===3)return [q<.29?.073:q<.5?.012:-.017,.019,2,'Sierra'];
 if(n===4)return [q<.56?.056:.012,.043,3,'Nieve'];
 if(n===5)return Math.floor(x*6/800)%2===1?[.018,.049,4,'Tierra']:[.004,.014,0,'Asfalto'];
 return [q<.6?.108:.049,.062,5,'Rocas'];
}
function startUp(a,n){
 if(!Number.isInteger(n)||n<1||n>6)throw new RangeError('Zona inválida');
 let v=check(a);return {a:{...a},n,v,x:0,vel:0,t:0,litros:v.litros,pico:0,meta:listZones[n-1].m,fin:!!v.problema,fallo:v.problema,suelo:listZones[n-1].suelo,resbala:false,impacto:false,parado:0}
}
function step(r,accel=1,brake=false,dt=.05){
 if(r.fin)return;
 const {a,n,v}=r,m=v.kg;
 const [pend,rod,z,groundLevel]=terrain(n,r.libre?r.x%r.meta:r.x);r.suelo=groundLevel;
 const grip=(piece(a,'ruedas')[4][z]*.45+piece(a,'traseras')[4][z]*.55)*m*9.81;
 const targetValue=Math.min(piece(a,'motor')[4]*1000*piece(a,'cambio')[3],v.kw*860/Math.max(r.vel,1.3))*accel;
 const thrust=brake?0:Math.min(grip,targetValue);
 r.resbala=thrust+50<targetValue&&!brake;
 const air=piece(a,'chasis')[4]*r.vel*r.vel*(a.extra===1?.84:1)*(1+(a.carga>=2?.38:0));
 const progressState=(thrust-m*9.81*(pend+rod)-air)/m-(brake?7.8:0);
 r.vel=Math.max(0,Math.min(v.tope/3.6,r.vel+progressState*dt));
 r.x+=dt*r.vel;
 if(!r.libre)r.x=Math.min(r.meta,r.x);
 r.pico=Math.max(r.pico,r.vel*3.6);
 r.t=Math.round((r.t+dt)*1e6)/1e6;
 if(a.carga===3&&n===5&&groundLevel==='Tierra')r.agitado=(r.agitado||0)+dt*r.vel;
 const efficiency=piece(a,'motor')[3]>1000?.35:.29;
 const power= (thrust*r.vel+Math.max(0,targetValue-thrust)*.50)*.001;
 r.litros=Math.max(0,r.litros-(power/efficiency+v.kw*.034)*dt/33480);
 // Practice repeats the track without mission goals, time limits or collisions.
 if(r.libre){if(!r.litros)r.litros=v.litros;return}
 if(n===6&&r.x>r.meta*.54&&a.carga===4){r.impacto=true;if(a.extra!==2)r.fallo='Una roca golpeó el frente. Monta el escudo para proteger la cabina.'}
 r.parado=r.vel<.17&&accel>0&&!brake?r.parado+dt:0;
 if(r.parado>2.5)r.fallo='El auto no puede subir. Prueba las marchas de fuerza, un motor mayor o menos carga.';
 if(!r.litros&&r.x<r.meta)r.fallo='Se acabó el combustible. Aumenta el depósito o aligera la carga.';
 if(r.t>=360&&r.x<r.meta&&!r.fallo)r.fallo='La prueba es demasiado lenta. Busca más fuerza o una carga más ligera.';
 r.fin=!!r.fallo||r.x>=r.meta;
}
function simulate(a,n){let r=startUp(a,n);while(!r.fin)step(r);return r}
function evaluate(r,id,hashes){
 const obj=targetGarage(id),fieldKey=signature(r.a);
 let marks=hashes[fieldKey]||0;
 const markCount=()=>marks.toString(2).split('1').length-1;
 const output=(ok,title,text,part='')=>({ok,titulo:title,texto:text,parte:part,marcas:marks});
 if(!r.fin||r.fallo||r.x<r.meta)return output(false,'Hay que ajustar el diseño',r.fallo||'No llegaste a la meta.',r.v.foco);
 if(!id)return output(true,'¡Llegaste a la meta!','Prueba otra zona o cambia una sola pieza para comparar resultados.');
 let pending=requirements(r.a,id).find(o=>!o[0]);
 if(pending)return output(false,'Llegaste, pero falta algo',pending[1]+'. Revisa «'+names[pending[2]]+'».',pending[2]);
 if(obj.zonas.length&&!obj.zonas.includes(r.n))return output(false,'Prueba otra zona','Esta misión se completa en la zona '+obj.zonas[0]+'.');
 if(obj.meta){
  const marker=markGarage(r,obj.meta);
  if(!marker.cumple)return output(false,'Falta mejorar la marca',marker.dato+'. '+marker.ayuda,marker.parte);
 }
 if(id===1&&r.pico<165-.0001)return output(false,'Falta velocidad','No alcanzaste los 165 km/h. Prueba más potencia o marchas de velocidad.','motor');
 if(id===3&&r.t>120)return output(false,'Ya amaneció','Llega en 120 segundos o menos. Reduce peso o mejora el motor.','motor');
 if(id===3&&!(r.agitado>100))return output(false,'Falta agitar','Prueba la cisterna en el tramo de tierra.','zona');
 if(id===2){
  const before=marks;
  marks|=1<<(r.n-1);hashes[fieldKey]=marks;
  if(marks!==63)return output(false,before===marks?'Ya habías pasado por aquí':'¡Zona superada!',markCount()+' de 6 zonas con esta grúa. Sigue con una de las que faltan.','zona')
 }
 return output(true,'¡Misión cumplida!',obj.titulo+' · '+(id===2?'Tu grúa superó las seis zonas.':'Completaste todos los objetivos.'))
}
