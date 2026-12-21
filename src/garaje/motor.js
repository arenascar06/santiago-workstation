/* Motor didáctico. Unidades internas en kg, m, s, litros y kW.
   Las cinco primeras consignas proceden de BD4200 a BD4204. La dinámica y el catálogo
   son propios del Remake y no modelan la conducción de un vehículo real. */
'use strict';
const catalogo={
 chasis:[['Deportivo','Ágil · hasta 2.200 kg',360,2200,.36],['Familiar','5 plazas · hasta 3.800 kg',560,3800,.45],['Camión','Hasta 38.000 kg',2450,38000,1.7],['Minero','Hasta 360.000 kg',38400,360000,5.2]],
 cabina:[['Individual','Solo 1 conductor',135,1],['Doble','2 plazas delante',235,2],['Triple','3 plazas delante',325,3],['Rescate','2 plazas · salida derecha',315,2]],
 motor:[['Ecológico','68 kW · ligero',92,68,4.8,147],['V6','195 kW · veloz',205,195,9.7,235],['Turbodiésel','420 kW · gran fuerza',740,420,64,135],['Industrial','3.400 kW · carga extrema',8150,3400,680,70]],
 ruedas:[['Asfalto','Hasta 3.000 kg',95,3000,[.97,.38,.84,.14,.48,.22]],['Mixtas','Hasta 16.000 kg',178,16000,[.86,.78,.86,.34,.82,.48]],['Todoterreno','Hasta 48.000 kg',406,48000,[.69,.94,.76,.59,.91,.89]],['De cantera','Hasta 400.000 kg',6900,400000,[.58,.83,.62,.42,.79,.97]]],
 carga:[['Sin carga','Plataforma libre',0],['Maletero','3 pasajeros y equipaje',360],['Grúa','Remolca un auto',2700],['Cisterna fría','4.000 L de jugo',5180],['Volquete','200.000 kg de roca',216000],['Dulcería','20.000 kg de caramelos',22800]],
 extra:[['Ninguno','Ahorra peso',0],['Alerón','Reduce la resistencia',32],['Escudo','Protege de las rocas',465],['Baliza','Luz de emergencia',28]],
 tanque:[['Compacto','8 litros',11,8],['Normal','60 litros',66,60],['Gran depósito','230 litros',245,230]],
 cambio:[['Fuerza','Más empuje en subidas',42,1.55,.72],['Equilibrado','Uso general',32,1,1],['Velocidad','Más velocidad punta',35,.67,1.2]]
};
catalogo.traseras=catalogo.ruedas;
const nombres={chasis:'Chasis',cabina:'Cabina',motor:'Motor',ruedas:'Ruedas',carga:'Carga',extra:'Accesorios',tanque:'Depósito',cambio:'Marchas',color:'Pintura',traseras:'Ruedas traseras'};
const pinturas=['#df422b','#e99519','#159e91','#206acc','#8753ab','#d84477','#edefe0','#364757'];
const baseAuto={chasis:0,cabina:0,motor:1,ruedas:0,traseras:0,carga:0,extra:1,tanque:1,cambio:1,color:pinturas[0]};
const claves=Object.keys(catalogo);
const pieza=(a,k)=>Object.hasOwn(catalogo,k)&&Number.isInteger(a[k])&&a[k]>=0&&a[k]<catalogo[k].length?catalogo[k][a[k]]:undefined;
const firma=a=>claves.map(k=>a[k]).join('.');
const listaZonas=[
 ['Puerto','Asfalto',900,'Acelera en la recta del puerto.'],
 ['Bosque','Tierra',750,'Los caminos de tierra piden agarre.'],
 ['Sierra','Pista y asfalto',1550,'Prueba la velocidad tras la subida.'],
 ['Paso nevado','Hielo y nieve',720,'El hielo hace patinar las ruedas.'],
 ['Valle','Asfalto y tierra',1240,'Alterna tierra y asfalto entre cultivos.'],
 ['Cantera','Roca y pendiente',560,'Cuida el frontal y elige mucha fuerza.']
].map(([nombre,suelo,m,consejo],i)=>({n:i+1,nombre,suelo,m,consejo}));
const misiones=[
 {titulo:'Taller libre',texto:'Arma el auto que imagines y llévalo a cualquiera de las seis zonas.',zonas:[],modelo:0},
 {titulo:'La vieja furgoneta familiar',texto:'Lleva a cinco personas y sus maletas hasta la zona 3. Alcanza al menos 165 km/h.',zonas:[3],modelo:1},
 {titulo:'Vehículo de remolque',texto:'Prepara una grúa con salida por la derecha. Supera las seis zonas con el mismo diseño.',zonas:[1,2,3,4,5,6],modelo:2},
 {titulo:'Jugo de naranja para la feria',texto:'Lleva 4.000 L de jugo frío y agitado a la fiesta de la zona 5 antes del amanecer. Viaja solo.',zonas:[5],modelo:3},
 {titulo:'Resistencia ante todo',texto:'Lleva 200.000 kg de roca a la cantera de los montes Germán, zona 6. Evita que los impactos dañen el frente.',zonas:[6],modelo:4},
 {titulo:'El expreso de dulces',texto:'Reparte 20.000 kg de caramelos. Necesitas espacio para tres personas. Elige tú la zona.',zonas:[],modelo:5}
];
// El ejemplo orienta el montaje. La meta se evalúa sobre el recorrido real.
function encargoGaraje(titulo,pedido,zona,condiciones,meta,piezas){
 const ejemplo={...baseAuto,...piezas,traseras:piezas.ruedas??baseAuto.traseras};
 const marca=meta.kmh?'Alcanza '+meta.kmh+' km/h':meta.seg?'Llega en '+meta.seg+' s o menos':'';
 const ahorro=meta.litros?'Gasta hasta '+meta.litros.toFixed(2).replace('.',',')+' L':'';
 const objetivo=[marca,ahorro].filter(Boolean).join('. ')+'.';
 misiones.push({titulo,texto:pedido+' '+objetivo,zonas:[zona],condiciones,meta,ejemplo});
}
encargoGaraje('Dúo del muelle','Transporta al fotógrafo y su cámara.',1,
 {cabina:1,chasis:0},{kmh:220},{cabina:1,extra:0,tanque:0});
encargoGaraje('Escuela en el bosque','Lleva al club de exploradores al campamento.',2,
 {plazas:6,ruedas:1},{seg:23},{cabina:2,carga:1,chasis:1,ruedas:1,extra:0});
encargoGaraje('El paseo ecológico','Comparte el viaje con un pasajero.',5,
 {motor:0,plazas:2},{litros:0.23},{motor:0,cabina:1,ruedas:1,extra:0,tanque:0});
encargoGaraje('Refugio de invierno','Sube a tres guías al refugio nevado.',4,
 {ruedas:2,cabina:2},{seg:24},{cabina:2,chasis:1,ruedas:2,cambio:0});
encargoGaraje('Cumbre en familia','Lleva las maletas hasta el mirador.',3,
 {plazas:4,carga:1,motor:0},{litros:0.31},{cabina:0,carga:1,chasis:1,motor:0,ruedas:0,tanque:0,extra:0});
encargoGaraje('Patrulla costera','Llega al embarcadero con la baliza encendida.',1,
 {cabina:3,extra:3},{kmh:225},{cabina:3,tanque:0,extra:3,cambio:2});
encargoGaraje('Puente de troncos','Remolca un auto atrapado entre los árboles.',2,
 {cabina:1,carga:2,ruedas:1},{seg:27},{cabina:1,carga:2,chasis:2,motor:2,ruedas:1,extra:0,cambio:1});
encargoGaraje('Avalancha','Protege a los rescatistas en la nieve.',4,
 {cabina:3,extra:2,ruedas:2},{seg:24},{cabina:3,extra:2,ruedas:2,cambio:0});
encargoGaraje('Guardia nocturna','Ilumina el camino para cinco viajeros.',5,
 {extra:3,carga:1,plazas:5},{kmh:200},{chasis:1,cabina:1,carga:1,extra:3,ruedas:1,cambio:2});
encargoGaraje('Grúa de montaña','Protege la grúa de los golpes de roca.',6,
 {carga:2,extra:2,cambio:0},{litros:1},{chasis:2,carga:2,cabina:3,ruedas:2,cambio:0,extra:2,motor:2});
encargoGaraje('Rayo del puerto','Busca un récord en la recta del muelle.',1,
 {chasis:0,extra:1},{kmh:243},{tanque:0,cambio:2});
encargoGaraje('Dulces de invierno','Lleva los dulces al puesto de esquí.',4,
 {carga:5,extra:3,plazas:2},{seg:57},{chasis:2,cabina:1,ruedas:2,carga:5,extra:3,motor:2,tanque:2,cambio:0});
encargoGaraje('Jugo en altura','Sube la cisterna con tu copiloto.',3,
 {carga:3,cabina:1,extra:1},{kmh:145},{chasis:2,cabina:1,ruedas:1,carga:3,motor:2,cambio:2});
encargoGaraje('Desvío por el bosque','Ahorra combustible con el volquete lleno.',2,
 {carga:4,cabina:2,extra:0},{litros:15},{chasis:3,cabina:2,ruedas:3,carga:4,motor:3,cambio:1,extra:0,tanque:2});
encargoGaraje('Turno de madrugada','Transporta roca antes de que salga el sol.',5,
 {carga:4,extra:3,cabina:3},{seg:73},{chasis:3,cabina:3,ruedas:3,carga:4,motor:3,cambio:2,extra:3,tanque:2});
encargoGaraje('Pan recién hecho','Lleva a dos panaderos antes del desayuno.',5,
 {cabina:1,motor:0,ruedas:1},{seg:40},{cabina:1,motor:0,ruedas:1,extra:0,tanque:2});
encargoGaraje('Ronda escolar','Lleva a seis personas al museo del puerto.',1,
 {plazas:6,chasis:1},{kmh:202},{chasis:1,cabina:2,carga:1,extra:3,cambio:2});
encargoGaraje('Noche en la sierra','Abre paso al equipo médico con la baliza.',3,
 {cabina:3,extra:3,chasis:0},{kmh:220},{cabina:3,ruedas:1,extra:3,tanque:0});
encargoGaraje('Rescate en la nieve','Lleva al equipo de rescate con su equipaje.',4,
 {carga:1,cabina:3,extra:0},{seg:25},{cabina:3,ruedas:2,carga:1,extra:0,tanque:2});
encargoGaraje('Rocas sueltas','Protege a tres geólogos de las rocas.',6,
 {cabina:2,extra:2,chasis:1},{seg:21},{chasis:1,cabina:2,motor:2,ruedas:1,extra:2,tanque:0,cambio:2});
encargoGaraje('Limonada helada','Lleva jugo a los puestos de la feria.',1,
 {carga:3,cabina:0,extra:0},{litros:1.15},{chasis:2,motor:2,ruedas:1,carga:3,extra:0,tanque:0});
encargoGaraje('Puente de hielo','Remolca un auto atrapado en la nieve.',4,
 {carga:2,cabina:1,extra:3},{seg:30},{chasis:2,cabina:1,motor:2,ruedas:1,carga:2,extra:3,tanque:0});
encargoGaraje('Canasta de dulces','Entrega caramelos a los excursionistas.',2,
 {carga:5,cabina:2,cambio:1},{seg:41},{chasis:3,cabina:2,motor:3,ruedas:3,carga:5,extra:0});
encargoGaraje('Un gran desvío','Lleva piedra para abrir un camino.',3,
 {carga:4,cabina:0,extra:2},{litros:26.36},{chasis:3,motor:3,ruedas:3,carga:4,extra:2});
encargoGaraje('Camión de auxilio','Remolca un auto al taller del valle.',5,
 {carga:2,cabina:3,ruedas:1},{kmh:146},{chasis:2,cabina:3,motor:2,ruedas:1,carga:2,extra:0,tanque:0,cambio:2});
encargoGaraje('Relevo bajo cero','Sube a los cuatro jueces y sus maletas.',4,
 {carga:1,cabina:0,extra:3},{litros:0.14},{motor:0,carga:1,extra:3,cambio:0});
encargoGaraje('Jugo de montaña','Protege la cisterna de las rocas.',6,
 {carga:3,extra:2,cabina:1},{seg:29},{chasis:3,cabina:1,motor:3,ruedas:3,carga:3,extra:2,tanque:0,cambio:2});
encargoGaraje('La regata','Transporta a dos pilotos al muelle.',1,
 {cabina:1,cambio:2,extra:1},{kmh:220},{cabina:1,carga:1,cambio:2});
encargoGaraje('Rampa del mirador','Sube la grúa con tres mecánicos.',3,
 {carga:2,cabina:2,cambio:0},{seg:61},{chasis:2,cabina:2,motor:2,ruedas:1,carga:2,extra:0,tanque:0,cambio:0});
encargoGaraje('Dulces al valle','Guía al convoy con la luz de tu camión.',5,
 {carga:5,extra:3,cabina:0},{litros:2.39},{chasis:2,motor:2,ruedas:2,carga:5,extra:3,cambio:0});
encargoGaraje('Entrega en silencio','Dos observadores viajan al bosque.',2,
 {motor:0,cabina:1,extra:0},{seg:28,litros:0.15},{cabina:1,motor:0,extra:0});
encargoGaraje('Rally del hielo','Sigue las huellas hasta el refugio.',4,
 {chasis:0,cabina:0,extra:1},{kmh:94,litros:0.1},{motor:0,tanque:0,cambio:0});
encargoGaraje('La ruta del jugo','Lleva la cisterna a la cumbre.',3,
 {carga:3,cabina:2,tanque:0},{seg:53,litros:1.96},{chasis:2,cabina:2,motor:2,ruedas:1,carga:3,tanque:0});
encargoGaraje('Torre de roca','Lleva piedra al nuevo faro del puerto.',1,
 {carga:4,extra:0},{seg:52,litros:12.44},{chasis:3,motor:3,ruedas:3,carga:4,extra:0,cambio:2});
encargoGaraje('La cueva dorada','Lleva a cinco mineros al campamento.',6,
 {carga:1,cabina:1,motor:1},{seg:21,litros:0.29},{cabina:1,ruedas:1,carga:1,extra:0,tanque:0,cambio:0});
encargoGaraje('Semillas de pino','Lleva semillas antes de la lluvia.',2,
 {cabina:2,ruedas:2,extra:3},{kmh:127,litros:0.17},{cabina:2,motor:0,ruedas:2,extra:3});
encargoGaraje('Servicio de guardia','Abre paso al equipo médico.',5,
 {extra:3,cabina:3,motor:0},{seg:39,litros:0.22},{cabina:3,motor:0,extra:3,cambio:2});
encargoGaraje('Almuerzo en la nieve','Lleva jugo frío a los esquiadores.',4,
 {carga:3,cabina:0,cambio:0},{seg:33,litros:1.2},{chasis:2,motor:2,ruedas:2,carga:3,extra:0,tanque:0,cambio:0});
encargoGaraje('Puerto del sol','Lleva los dulces al barco antes de que zarpe.',1,
 {carga:5,cabina:1,extra:1},{seg:45,litros:1.64},{chasis:2,cabina:1,motor:2,ruedas:2,carga:5,tanque:2});
encargoGaraje('Vuelta de honor','Conduce el auto de carreras por la sierra.',3,
 {chasis:0,cabina:0,extra:1},{kmh:176,litros:0.26},{motor:0,tanque:2,cambio:2});
encargoGaraje('Último remolque','Remolca el auto de la mina.',6,
 {carga:2,extra:2,cabina:0},{seg:26,litros:6.11},{chasis:2,motor:3,ruedas:2,carga:2,extra:2,tanque:0,cambio:2});
encargoGaraje('Festival del hielo','Lleva seis músicos al escenario helado.',4,
 {plazas:6,chasis:1,extra:1},{kmh:112,litros:0.19},{chasis:1,cabina:2,motor:0,ruedas:1,carga:1,tanque:0,cambio:2});
encargoGaraje('El camino perdido','Lleva roca para reparar el puente.',2,
 {carga:4,extra:3},{seg:59,litros:14.49},{chasis:3,motor:3,ruedas:3,carga:4,extra:3});
encargoGaraje('Estrellas del valle','Lleva a cinco observadores al mirador.',5,
 {cabina:1,carga:1,extra:0},{kmh:150,litros:0.23},{cabina:1,motor:0,carga:1,extra:0,cambio:2});
encargoGaraje('La cima rocosa','Lleva a tres guías entre las rocas.',6,
 {cabina:2,extra:2,chasis:2},{seg:31,litros:0.49},{chasis:2,cabina:2,ruedas:1,extra:2,tanque:0,cambio:0});
// Una misión adicional usa un objeto independiente. No ocupa un número del catálogo.
function objetivoGaraje(id){return id?.adicional?id:misiones[id]}
function prepararAdicional(m){
 const {cabina,ruedas,extra,zona,segundos,centilitros}=m;
 const condiciones={cabina,ruedas,extra},meta={seg:segundos,litros:centilitros/100};
 const ejemplo={...baseAuto,...condiciones,traseras:ruedas};
 const texto='Zona '+zona+' · Hasta '+segundos+' s y '+meta.litros.toFixed(2).replace('.',',')+' L.';
 const reto={adicional:m.id,titulo:m.titulo,texto,zonas:[zona],condiciones,meta,ejemplo};
 // Las pistas solo recomiendan un diseño que terminó el recorrido en automático.
 // El jugador puede probar cualquier combinación y conducir a su ritmo.
 for(const chasis of [0,1,2,3])for(const carga of [0,1,2,3,4,5])
 for(const motor of [1,0,2,3])for(const cambio of [1,0,2])for(const tanque of [1,0,2]){
  const candidato={...ejemplo,chasis,carga,motor,cambio,tanque};
  if(evaluar(simular(candidato,zona),reto,{}).ok)return {...reto,ejemplo:candidato};
 }
 return {...reto,ejemplo:null};
}
function marcaGaraje(r,meta){
 if(meta.litros&&(meta.seg||meta.kmh)){
  const marca=marcaGaraje(r,meta.seg?{seg:meta.seg}:{kmh:meta.kmh}),consumo=marcaGaraje(r,{litros:meta.litros});
  return {...(marca.cumple?consumo:marca),dato:marca.dato+' · '+consumo.dato};
 }
 if(meta.kmh)return {cumple:r.pico>=meta.kmh-.0001,dato:'Máxima '+Math.floor(r.pico+.0001)+' de '+meta.kmh+' km/h',parte:'cambio',ayuda:'Prueba marchas más largas o reduce el peso.'};
 if(meta.seg)return {cumple:r.t<=meta.seg,dato:'Tiempo '+r.t.toFixed(2).replace('.',',')+' de '+meta.seg+' s',parte:'motor',ayuda:'Ajusta el motor y el agarre para llegar antes.'};
 const gasto=+(r.v.litros-r.litros).toFixed(2);
 const litros=x=>x.toFixed(2).replace('.',',');
 return {cumple:gasto<=meta.litros,dato:'Consumo '+litros(gasto)+' de '+litros(meta.litros)+' L',parte:'motor',ayuda:'Reduce el peso y prueba otras marchas para ahorrar combustible.'};
}
function comprobar(a){
 const faltan=claves.filter(k=>!pieza(a,k));
 let kg=claves.reduce((v,k)=>v+(pieza(a,k)?.[2]||0)*((k==='ruedas'||k==='traseras')?.5:1),0);
 kg=Math.round(kg);
 let problema='',foco='';
 if(faltan.length){foco=faltan[0];problema='Monta la pieza que falta en «'+nombres[foco]+'».'}
 else if(kg>pieza(a,'chasis')[3]){foco='chasis';problema='El chasis soporta hasta '+num(pieza(a,'chasis')[3])+' kg. Usa uno más fuerte o quita peso.'}
 else if(kg>pieza(a,'traseras')[3]){foco='traseras';problema='Las ruedas de atrás no soportan el peso. Elige un par más fuerte.'}
 else if(kg>pieza(a,'ruedas')[3]){foco='ruedas';problema='Estas ruedas aguantan '+num(pieza(a,'ruedas')[3])+' kg. Elige otras que soporten el peso.'}
 else if(kg>[3500,6000,52000,380000][a.motor]){foco='motor';problema='El motor no admite tanto peso. Prueba con uno más potente.'}
 const kw=pieza(a,'motor')?.[3]||0, litros=pieza(a,'tanque')?.[3]||0;
 const plazas=(pieza(a,'cabina')?.[3]||0)+(a.carga===1?3:0);
 const tope=problema?0:Math.min(pieza(a,'motor')[5]*pieza(a,'cambio')[4],[270,215,146,80][a.chasis],[260,220,142,85][a.ruedas],[260,220,142,85][a.traseras]);
 return {kg,problema,foco,kw,litros,plazas,tope}
}
function num(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'.')}
function requisitos(a,id){
 const ok=comprobar(a);
 switch(id){
 case 1:return [[a.chasis===1,'Maniobra como un auto familiar','chasis'],[pieza(a,'cabina')?.[3]===2,'Dos personas delante','cabina'],[a.carga===1,'Tres detrás y equipaje','carga'],[a.ruedas===1&&a.traseras===1,'Ruedas para dos terrenos',a.ruedas===1?'traseras':'ruedas']];
 case 2:return [[a.cabina===3,'Salida por el lado derecho','cabina'],[a.carga===2,'Remolque para un auto','carga']];
 case 3:return [[a.cabina===0,'Un solo conductor','cabina'],[a.carga===3,'Depósito de jugo refrigerado','carga'],[[1,2].includes(a.ruedas)&&[1,2].includes(a.traseras),'Ruedas para tierra y asfalto',[1,2].includes(a.ruedas)?'traseras':'ruedas']];
 case 4:return [[a.carga===4,'Volquete lleno de rocas','carga'],[a.extra===2,'Protección frontal','extra'],[a.chasis===3,'Chasis para 200.000 kg','chasis']];
 case 5:return [[a.carga===5,'Dispensador de caramelos','carga'],[ok.plazas>=3,'Tres plazas a bordo','cabina']];
 default:return Object.entries(objetivoGaraje(id)?.condiciones||{}).map(([k,i])=>{
  if(k==='plazas')return [ok.plazas>=i,'Al menos '+i+' plazas','cabina'];
  if(k==='ruedas')return [a.ruedas===i&&a.traseras===i,'Ambos ejes · '+catalogo.ruedas[i][0],a.ruedas===i?'traseras':'ruedas'];
  return [a[k]===i,nombres[k]+' · '+catalogo[k][i][0],k];
 });
 }
}
function terreno(n,x){
 const q=x/listaZonas[n-1].m;
 if(n===1)return [0,.012,0,'Asfalto'];
 if(n===2)return [.022*Math.sin(q*11)+.019,.044,1,'Tierra'];
 if(n===3)return [q<.29?.073:q<.5?.012:-.017,.019,2,'Sierra'];
 if(n===4)return [q<.56?.056:.012,.043,3,'Nieve'];
 if(n===5)return Math.floor(x*6/800)%2===1?[.018,.049,4,'Tierra']:[.004,.014,0,'Asfalto'];
 return [q<.6?.108:.049,.062,5,'Rocas'];
}
function iniciar(a,n){
 if(!Number.isInteger(n)||n<1||n>6)throw new RangeError('Zona inválida');
 let v=comprobar(a);return {a:{...a},n,v,x:0,vel:0,t:0,litros:v.litros,pico:0,meta:listaZonas[n-1].m,fin:!!v.problema,fallo:v.problema,suelo:listaZonas[n-1].suelo,resbala:false,impacto:false,parado:0}
}
function paso(r,acel=1,freno=false,dt=.05){
 if(r.fin)return;
 const {a,n,v}=r,m=v.kg;
 const [pend,rod,z,suelo]=terreno(n,r.libre?r.x%r.meta:r.x);r.suelo=suelo;
 const agarre=(pieza(a,'ruedas')[4][z]*.45+pieza(a,'traseras')[4][z]*.55)*m*9.81;
 const objetivo=Math.min(pieza(a,'motor')[4]*1000*pieza(a,'cambio')[3],v.kw*860/Math.max(r.vel,1.3))*acel;
 const empuje=freno?0:Math.min(agarre,objetivo);
 r.resbala=empuje+50<objetivo&&!freno;
 const aire=pieza(a,'chasis')[4]*r.vel*r.vel*(a.extra===1?.84:1)*(1+(a.carga>=2?.38:0));
 const avance=(empuje-m*9.81*(pend+rod)-aire)/m-(freno?7.8:0);
 r.vel=Math.max(0,Math.min(v.tope/3.6,r.vel+avance*dt));
 r.x+=dt*r.vel;
 if(!r.libre)r.x=Math.min(r.meta,r.x);
 r.pico=Math.max(r.pico,r.vel*3.6);
 r.t=Math.round((r.t+dt)*1e6)/1e6;
 if(a.carga===3&&n===5&&suelo==='Tierra')r.agitado=(r.agitado||0)+dt*r.vel;
 const efic=pieza(a,'motor')[3]>1000?.35:.29;
 const potencia= (empuje*r.vel+Math.max(0,objetivo-empuje)*.50)*.001;
 r.litros=Math.max(0,r.litros-(potencia/efic+v.kw*.034)*dt/33480);
 // En práctica se repite la pista sin meta, reloj límite ni choques de la misión.
 if(r.libre){if(!r.litros)r.litros=v.litros;return}
 if(n===6&&r.x>r.meta*.54&&a.carga===4){r.impacto=true;if(a.extra!==2)r.fallo='Una roca golpeó el frente. Monta el escudo para proteger la cabina.'}
 r.parado=r.vel<.17&&acel>0&&!freno?r.parado+dt:0;
 if(r.parado>2.5)r.fallo='El auto no puede subir. Prueba las marchas de fuerza, un motor mayor o menos carga.';
 if(!r.litros&&r.x<r.meta)r.fallo='Se acabó el combustible. Aumenta el depósito o aligera la carga.';
 if(r.t>=360&&r.x<r.meta&&!r.fallo)r.fallo='La prueba es demasiado lenta. Busca más fuerza o una carga más ligera.';
 r.fin=!!r.fallo||r.x>=r.meta;
}
function simular(a,n){let r=iniciar(a,n);while(!r.fin)paso(r);return r}
function evaluar(r,id,huellas){
 const obj=objetivoGaraje(id),clave=firma(r.a);
 let marcas=huellas[clave]||0;
 const nmarcas=()=>marcas.toString(2).split('1').length-1;
 const salida=(ok,titulo,texto,parte='')=>({ok,titulo,texto,parte,marcas});
 if(!r.fin||r.fallo||r.x<r.meta)return salida(false,'Hay que ajustar el diseño',r.fallo||'No llegaste a la meta.',r.v.foco);
 if(!id)return salida(true,'¡Llegaste a la meta!','Prueba otra zona o cambia una sola pieza para comparar resultados.');
 let pendiente=requisitos(r.a,id).find(o=>!o[0]);
 if(pendiente)return salida(false,'Llegaste, pero falta algo',pendiente[1]+'. Revisa «'+nombres[pendiente[2]]+'».',pendiente[2]);
 if(obj.zonas.length&&!obj.zonas.includes(r.n))return salida(false,'Prueba otra zona','Esta misión se completa en la zona '+obj.zonas[0]+'.');
 if(obj.meta){
  const marca=marcaGaraje(r,obj.meta);
  if(!marca.cumple)return salida(false,'Falta mejorar la marca',marca.dato+'. '+marca.ayuda,marca.parte);
 }
 if(id===1&&r.pico<165-.0001)return salida(false,'Falta velocidad','No alcanzaste los 165 km/h. Prueba más potencia o marchas de velocidad.','motor');
 if(id===3&&r.t>120)return salida(false,'Ya amaneció','Llega en 120 segundos o menos. Reduce peso o mejora el motor.','motor');
 if(id===3&&!(r.agitado>100))return salida(false,'Falta agitar','Prueba la cisterna en el tramo de tierra.','zona');
 if(id===2){
  const antes=marcas;
  marcas|=1<<(r.n-1);huellas[clave]=marcas;
  if(marcas!==63)return salida(false,antes===marcas?'Ya habías pasado por aquí':'¡Zona superada!',nmarcas()+' de 6 zonas con esta grúa. Sigue con una de las que faltan.','zona')
 }
 return salida(true,'¡Misión cumplida!',obj.titulo+' · '+(id===2?'Tu grúa superó las seis zonas.':'Completaste todos los objetivos.'))
}
