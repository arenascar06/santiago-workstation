// Source of the extra blueprint tiles. Coordinates are normalized to a 100 × 100 tile.
// Append groups and parts only. Their position in the catalog is the ID in saved plans.
function extendCatalog(){
 // The same Spanish nouns can mean different things in the rest of the lab.
 const labels={
  'Celosía':['Truss','Treliça'],'Codo':['Elbow','Cotovelo'],'Piñón':['Pinion','Pinhão'],
  'Todoterreno':['Off-road','Todo-terreno'],'Corona':['Ring gear','Coroa'],
  'Oruga':['Track','Lagarta'],'Ala larga':['Long wing','Asa longa'],'Ala corta':['Short wing','Asa curta'],
  'Aleta':['Fin','Estabilizador'],'Reactor':['Jet engine','Jato'],'Cinta larga':['Long belt','Esteira longa'],
  'Pinza':['Claw','Garra'],'Taladro':['Drill','Furadeira'],'Faro':['Headlight','Farol'],
  'Rayo':['Bolt','Raio'],'Semáforo':['Traffic light','Semáforo'],'Ventanilla':['Small window','Janelinha'],
  'Ojo de buey':['Porthole','Vigia'],'Asiento':['Seat','Assento'],'Reloj':['Clock','Relógio'],
  'Tejado':['Roof','Telhado'],'Arco':['Arch','Arco'],'Chimenea':['Chimney','Chaminé']
 };
 for(const def of catalog)if(labels[def.name])def.labels=[def.name,...labels[def.name]];

 let group,layer,animation;
 function section(es,en,pt,z=0,effect=''){
  group=groups.push([es,en,pt])-1;layer=z;animation=effect;
 }
 function add(es,en,pt,w,h,body,seams='',dark='',highlight=''){
  const key='shape-'+catalog.length,motion=animation;
  let paths;
  function draw(g,color,time){
   // Reuse a piece's paths across the tray, the plan, its shadows and every animation frame.
   paths??=[body,seams,dark,highlight].map(d=>d?new Path2D(d):null);
   g.scale(w/100,h/100);
   if(time>=0&&motion){
    if(motion==='blink'){
     const blink=Math.max(0,Math.cos(2.8*time)**24);
     g.translate(0,43*blink);g.scale(1,1-.85*blink);
    }else{
     const sway=Math.sin(3*time);
     g.translate(50,50);
     if(motion==='flutter')g.scale(.88+.1*sway,1);
     if(motion==='float')g.translate(0,3*sway);
     if(motion==='wave')g.rotate(sway*.075);
     g.translate(-50,-50);
    }
   }
   const [shape,lines,shadow,shine]=paths;
   g.strokeStyle=ink;g.lineWidth=4;
   g.fillStyle=color;g.fill(shape,'evenodd');g.stroke(shape);
   if(shadow){g.fillStyle=ink;g.fill(shadow,'evenodd')}
   if(lines){g.lineWidth=3;g.stroke(lines)}
   if(shine){g.fillStyle=time>=0&&motion==='glow'&&Math.sin(time*5)>0?amber:snow;g.fill(shine,'evenodd')}
  }
  catalog.push({group,kind:key,name:es,labels:[es,en,pt],w,h,z:layer,draw});
 }

 section('Geometría','Geometry','Geometria');
 add('Círculo','Circle','Círculo',2,2,'M50 3a47 47 0 1 1-.1 0Z','','','M17 42Q18 17 48 13Q24 24 17 42');
 add('Óvalo','Oval','Oval',4,2,'M3 50C3-12 97-12 97 50S3 112 3 50Z','','','M16 37Q21 13 50 14Q27 20 16 37');
 add('Triángulo','Triangle','Triângulo',3,3,'M50 4L97 96H3Z','','','M19 85L50 22L29 85Z');
 add('Trapecio','Trapezoid','Trapézio',4,2,'M24 4H76L97 96H3Z','','','M27 13H73L76 23H24Z');
 add('Rombo','Diamond','Losango',3,3,'M50 3L97 50L50 97L3 50Z','','','M13 50L50 13L21 50Z');
 add('Pentágono','Pentagon','Pentágono',3,3,'M50 3L97 38L80 96H20L3 38Z','','','M13 40L50 13L19 47Z');
 add('Hexágono','Hexagon','Hexágono',3,3,'M26 4H74L97 50L74 96H26L3 50Z','','','M30 13H70L74 20H26Z');
 add('Octágono','Octagon','Octógono',3,3,'M30 3H70L97 30V70L70 97H30L3 70V30Z','','','M12 41V33L33 12H58L34 19Z');
 add('Romboide','Parallelogram','Paralelogramo',3,2,'M26 4H97L74 96H3Z','','','M29 13H87L84 23H26Z');
 add('Media luna','Crescent','Lua crescente',2,3,'M86 5C60 23 60 77 86 95C-23 92-23 8 86 5Z','','','M16 43Q20 19 61 14Q30 21 16 43');
 add('Aro','Ring','Anel',3,3,'M50 3a47 47 0 1 1-.1 0ZM50 26a24 24 0 1 1-.1 0Z','','','M13 40Q14 14 42 12L40 17Q22 22 13 40');
 add('Gota','Drop','Gota',2,3,'M50 4C46 15 9 41 9 63A41 33 0 0 0 91 63C91 41 54 15 50 4Z','','','M20 60Q22 45 42 33Q26 49 29 61Z');
 add('Semicírculo','Semicircle','Semicírculo',4,2,'M3 97A47 94 0 0 1 97 97Z','','','M11 78Q14 21 46 13Q21 26 17 78');
 add('Un cuarto','Quarter','Um quarto',2,2,'M3 3A94 94 0 0 1 97 97H3Z','','','M12 12Q73 22 83 66Q62 27 12 21');
 add('Cápsula','Capsule','Cápsula',4,2,'M26 4H74C105 4 105 96 74 96H26C-5 96-5 4 26 4Z','','','M25 15H77V22H25Z');

 section('Uniones','Joints','Conexões');
 add('Esquina L','L joint','Canto L',2,2,'M3 3H48V52H97V97H3Z','M15 15H35M15 84H84');
 add('Unión T','T joint','Junção T',3,2,'M3 3H97V45H66V97H34V45H3Z','M13 15H87M50 44V81');
 add('Herradura','U joint','Ferradura',3,3,'M3 3H32V68H68V3H97V97H3Z','M18 14V82H82V14');
 add('Bifurcación','Fork','Bifurcação',3,3,'M3 20L20 3L50 35L80 3L97 20L63 59V97H37V59Z','M17 17L50 51L83 17M50 51V86');
 add('Unión X','X joint','Junção X',3,3,'M3 20L20 3L50 33L80 3L97 20L67 50L97 80L80 97L50 67L20 97L3 80L33 50Z','M50 39a11 11 0 1 0 .1 0');
 add('Marco','Frame','Moldura',4,4,'M3 3H97V97H3ZM21 21H79V79H21Z','M3 3L21 21M79 79L97 97M3 97L21 79M79 21L97 3');
 add('Riel','Rail','Trilho',4,1,'M3 5H97V30H85V70H97V95H3V70H15V30H3Z','M15 30H85M15 70H85');
 add('Curva','Bend','Curva',3,3,'M3 97A94 94 0 0 1 97 3V35A62 62 0 0 0 35 97Z','M19 92A78 78 0 0 1 92 19');
 add('Zigzag','Zigzag','Zigue-zague',3,2,'M3 97V57H34V3H97V43H66V97Z','M13 77H49V23H86');

 section('Arquitectura','Architecture','Arquitetura');
 add('Fortín','Battlements','Ameias',4,2,'M3 3H22V40H40V3H60V40H78V3H97V97H3Z','M4 68H96M22 40V68M78 40V68M50 68V97');
 add('Pirámide','Pyramid','Pirâmide',5,3,'M50 4L97 97H3Z','M34 37H66M19 67H81M50 4L65 97');
 add('Columna','Column','Coluna',2,4,'M3 3H97V16H79V84H97V97H3V84H21V16H3Z','M21 16H79M21 84H79M38 21V79M62 21V79');
 add('Bóveda','Vault','Abóbada',4,3,'M3 97V72Q3 31 50 3Q97 31 97 72V97H76V72Q76 49 50 31Q24 49 24 72V97Z','M3 72H24M76 72H97M40 11L45 34M60 11L55 34');
 add('Techo curvo','Dome roof','Telhado curvo',5,2,'M3 80H8Q8 16 50 4Q92 16 92 80H97V97H3Z','M8 80H92M50 4Q29 22 29 80M50 4Q71 22 71 80');
 add('Tejas','Roof tiles','Telhas',4,2,'M13 3H87L97 81Q89 107 80 88Q70 103 60 88Q50 103 40 88Q30 103 20 88Q10 105 3 81Z','M27 3L20 88M43 3L40 88M57 3L60 88M73 3L80 88M8 44H92');
 add('Aguja','Spire','Pináculo',2,4,'M50 3L96 88H84V97H16V88H4Z','M16 88H84M22 57L69 38M10 78L79 58');
 add('Puente alto','High bridge','Ponte alta',6,3,'M3 97V74H11V4H17V74H83V4H89V74H97V97Z','M17 4Q50 98 83 4M24 22V74M34 40V74M50 51V74M66 40V74M76 22V74M9 85H92');
 add('Soporte','Girder','Suporte',3,3,'M3 3H97V17H85L17 85V97H3ZM17 17V59L59 17Z');
 add('Toldo','Awning','Toldo',4,2,'M15 4H85L97 67Q97 103 74 91Q61 102 50 91Q39 102 26 91Q3 103 3 67Z','M3 67H97M31 4L26 67V91M50 4V91M69 4L74 67V91','','M31 7H47V64H29ZM70 7H83L93 64H76Z');
 add('Cerca','Railing','Grade',4,2,'M3 3H97V21H3ZM3 79H97V97H3ZM7 21H13V79H7ZM34 21H40V79H34ZM60 21H66V79H60ZM87 21H93V79H87Z');
 add('Tobogán','Slide','Escorregador',4,3,'M3 3H19C55 3 50 72 82 72H97V97H81C38 97 45 26 19 26H3Z','M9 14C58 9 42 87 89 85');

 section('Fachadas','Facades','Fachadas',1,'glow');
 add('Ventanal','Bay window','Janelão',3,2,'M3 3H97V97H3Z','M34 3V97M66 3V97M3 32H97','','M9 10H28V25H9ZM40 10H60V25H40ZM72 10H91V25H72ZM9 43H27L9 73ZM40 43H58L40 73ZM72 43H90L72 73Z');
 add('Rosetón','Rose window','Rosácea',3,3,'M50 4A46 46 0 1 0 50.1 4Z','M19 19L81 81M19 81L81 19M50 4V96M4 50H96','','M50 32A18 18 0 1 0 50.1 32Z');
 add('Portón','Gate','Portão',3,3,'M4 96V43C4-9 96-9 96 43V96Z','M50 6V96M3 48H97M7 80H93M19 30V95M81 30V95','','M38 58H44V69H38ZM56 58H62V69H56Z');
 add('Balcón','Balcony','Sacada',4,1,'M3 5H97L90 95H10Z','M5 25H95M8 72H92M28 25V72M50 25V72M72 25V72');
 add('Persiana','Shutter','Persiana',1,2,'M5 3H95V97H5Z','M19 15H81M19 33H81M19 51H81M19 69H81M19 87H81');
 add('Escalera recta','Ladder','Escada reta',2,4,'M4 3H17V97H4ZM83 3H96V97H83Z','M17 12H83M17 31H83M17 50H83M17 69H83M17 88H83');
 add('Farol','Lantern','Lampião',2,3,'M50 3L96 32H83L72 80H84V95H16V80H28L17 32H4Z','M17 32H83M28 80H72','','M29 37H71L64 75H36Z');
 add('Buzón','Mailbox','Caixa postal',2,2,'M5 36Q5 3 32 3H69Q95 3 95 36V96H5Z','M4 74H96','M21 30H79V43H21Z','M32 55H68V63H32Z');
 add('Jardinera','Flower box','Floreira',3,2,'M4 46H96V61H90L82 96H18L10 61H4ZM26 45Q4 44 6 18Q24 17 26 45ZM41 45Q34 8 52 3Q67 18 54 45ZM68 45Q67 17 94 14Q91 43 68 45Z','M10 61H90');

 section('Carrocerías','Car bodies','Carrocerias');
 add('Chasis','Chassis','Chassi',6,1,'M3 24L12 5H87L97 29V95H3Z','M9 50H91M12 77H33M67 77H88');
 add('Deportivo','Sports car','Esportivo',6,2,'M3 63L17 56L29 9H56L72 50L95 63L97 95H3Z','','M23 51L32 16H42V51ZM46 16H55L66 51H46Z','M84 67H92V78H84Z');
 add('Camioneta','Pickup','Picape',6,2,'M3 47H44V4H67L77 45L96 56V96H3Z','M44 47V96M3 64H44','M50 14H65L72 46H50Z','M52 58H61V65H52Z');
 add('Autobús','Bus','Ônibus',7,3,'M4 96V15Q4 4 10 4H88Q96 4 96 24V96Z','M6 70H68V18H81V95','M9 18H24V53H9ZM29 18H44V53H29ZM49 18H64V53H49ZM85 18H93V58H85Z','M15 11H51V14H15ZM87 68H93V81H87Z');
 add('Remolque','Trailer','Reboque',5,2,'M3 4H97L77 96H16Z','M12 18H87M19 26L26 81M43 26L47 81M66 26L62 81');
 add('Locomotora','Locomotive','Locomotiva',6,3,'M3 4H44V39H65V18H60V4H79V18H74V39H89V77L97 96H3Z','M43 39V77M3 77H89M56 39V77M79 39V77','M11 14H35V56H11Z','M85 48H90V62H85Z');
 add('Vagón','Railcar','Vagão',5,2,'M3 3H97V85H83V97H17V85H3Z','M7 15H93M7 73H93M18 20L82 67M18 67L82 20M17 85H83');
 add('Pala','Scoop','Pá',3,2,'M3 4L42 23Q46 77 96 82L92 96H32Q3 94 3 50Z','M17 29Q23 75 52 84');
 add('Grúa','Crane','Guindaste',4,3,'M3 97V9H97V29H25V97Z','M4 9L25 29L43 9L60 29L77 9L96 29M4 39L24 57L4 78L24 94M90 29V68Q99 74 93 81Q84 88 81 77');
 add('Moto','Bike','Moto',4,2,'M3 13L26 18L35 36L55 15H72L61 71H27Z','M8 92L35 47M52 3H71L91 94','M33 46H54L51 59H36Z');
 add('Cabina lunar','Moon cab','Cabine lunar',4,3,'M3 74L19 12L73 3L97 51V96H3Z','M3 74H97','M22 24L44 20V61H13ZM51 19L71 15L90 59H51Z','M11 80H23V90H11ZM78 80H90V90H78Z');
 add('Excavadora','Boom','Braço',4,3,'M3 86L47 4L65 7L97 66L84 80L56 27L18 97Z','M56 12a6 6 0 1 1-.1 0M12 77a5 6 0 1 1-.1 0');

 section('Mar','Marine','Mar');
 add('Casco','Boat hull','Casco',6,2,'M3 5Q40 31 97 5L78 96H16Z','M12 51H87','','M5 15Q50 37 93 15L89 29Q48 46 9 29Z');
 add('Submarino','Submarine','Submarino',5,3,'M24 97Q4 97 4 59T24 21H35V4H57V21H76Q96 21 96 59T76 97Z','M11 78H89','M17 54a8 12 0 1 1 16 0a8 12 0 1 1-16 0M43 54a8 12 0 1 1 16 0a8 12 0 1 1-16 0M69 54a8 12 0 1 1 16 0a8 12 0 1 1-16 0');
 add('Vela','Sail','Vela',3,4,'M6 3Q50 22 96 83L6 97Q37 54 6 3Z','M13 18Q59 42 70 86','','M27 29Q34 57 22 82Q59 58 27 29Z');
 add('Vela mayor','Mainsail','Vela principal',4,4,'M4 10Q50 19 96 4Q72 50 96 91Q50 106 4 91Q25 50 4 10Z','M28 19Q40 51 28 91M70 19Q58 51 70 91');
 add('Kayak','Kayak','Caiaque',5,1,'M3 46Q33-23 97 45Q66 92 49 94Q22 92 3 46Z','','M32 48Q50-6 68 48Q50 103 32 48Z');
 add('Quilla','Keel','Quilha',3,2,'M3 4H97L67 96H31L43 25H3Z','M43 25H84M58 38L46 83');
 add('Boya','Buoy','Boia',2,3,'M50 3L66 15L60 26L76 70H96L78 96H22L4 70H24L40 26L34 15Z','M24 70H76M40 26H60','','M35 47H65L68 57H32Z');
 add('Balsa','Raft','Jangada',4,2,'M12 3H88L97 78Q96 98 82 97H18Q4 98 3 78Z','M27 4L20 94M43 4L39 94M58 4L61 94M73 4L80 94M6 64H94');
 add('Periscopio','Periscope','Periscópio',2,2,'M5 97V28Q5 5 28 5H93V46H46V97Z','M5 69H46M68 5V46','M78 10H92V41H78Z');

 section('A bordo','On board','A bordo',1,'wave');
 add('Timón','Helm','Timão',3,3,'M50 13a37 37 0 1 0 .1 0ZM50 23a27 27 0 1 0 .1 0Z','M50 3V97M3 50H97M17 17L83 83M17 83L83 17','M50 41a9 9 0 1 1-.1 0Z');
 add('Ancla','Anchor','Âncora',2,3,'M50 4a14 11 0 1 1-.1 0ZM43 25H57V37H80V46H57V81L80 71L72 67L96 51L94 80L86 76L50 96L14 76L6 80L4 51L28 67L20 71L43 81V46H20V37H43Z','', 'M50 10a6 5 0 1 0 .1 0Z');
 add('Salvavidas','Life ring','Boia salva-vidas',3,3,'M50 4a46 46 0 1 0 .1 0ZM50 27a23 23 0 1 0 .1 0Z','','','M37 7H63L57 28H43ZM37 93H63L57 72H43ZM7 37V63L28 57V43ZM93 37V63L72 57V43Z');
 add('Remo','Oar','Remo',1,4,'M36 4H64V58L93 67V97H7V67L36 58Z','M36 58H64M50 68V88');
 add('Red','Net','Rede',3,3,'M4 4H96V96H4ZM13 13H87V87H13Z','M13 13L87 87M13 37L63 87M13 61L39 87M37 13L87 63M61 13L87 39M13 87L87 13M13 61L61 13M13 37L37 13M37 87L87 37M61 87L87 61');
 add('Brújula','Compass','Bússola',2,2,'M50 4a46 46 0 1 0 .1 0Z','M50 12V22M50 78V88M12 50H22M78 50H88','M27 80L39 40L74 19L61 61Z','M42 42L70 24L58 57Z');

 section('Espacio','Space','Espaço');
 add('Cohete','Rocket','Foguete',3,5,'M50 4Q21 15 21 58L5 80V95L30 83H70L95 95V80L79 58Q79 15 50 4Z','M22 58H78M26 68H74M30 23H70','M50 28a16 10 0 1 1-.1 0Z','M37 37Q40 29 53 31Q47 32 37 37');
 add('Cápsula lunar','Lunar pod','Módulo lunar',4,3,'M5 5H95L83 20L97 58L77 85H23L3 58L17 20Z','M17 20H83M3 58H97M32 85L20 96H7M68 85L80 96H93','M22 29H42V47H17ZM58 29H78L83 47H58Z');
 add('Platillo','Saucer','Disco voador',5,2,'M3 66L24 46Q50-40 76 46L97 66L76 95H24Z','M24 46H76M5 67H95','','M22 76H32V87H22ZM45 76H55V87H45ZM68 76H78V87H68Z');
 add('Tanque doble','Twin tanks','Tanques',2,4,'M27 4Q48 4 48 18V82Q48 96 27 96T6 82V18Q6 4 27 4ZM73 4Q94 4 94 18V82Q94 96 73 96T52 82V18Q52 4 73 4Z','M7 24H94M7 72H94');
 add('Tobera','Nozzle','Bocal',3,2,'M3 4H97L68 65V96H32V65Z','M32 65H68M31 19L42 56M69 19L58 56','M11 9H89L80 25H20Z');
 add('Ala delta','Delta wing','Asa delta',4,3,'M50 4L97 96L50 76L3 96Z','M50 4V76M24 83L43 51M76 83L57 51');
 add('Satélite','Satellite','Satélite',5,2,'M4 17H30V43H38V5H62V43H70V17H96V83H70V57H62V95H38V57H30V83H4Z','M4 50H30M70 50H96M17 17V83M83 17V83M38 29H62M38 70H62');
 add('Escotilla','Hatch','Escotilha',3,2,'M23 4H77L97 26V74L77 96H23L3 74V26Z','M23 4V96M77 4V96M50 5V95','M30 42H44V58H30ZM56 42H70V58H56Z');
 add('Pata lunar','Landing leg','Pé lunar',2,3,'M7 4H41L78 81H95V96H35V81H52Z','M23 40L53 32M52 81H78');

 section('Cuerpos','Bodies','Corpos');
 add('Cabeza','Head','Cabeça',3,3,'M50 3Q96 3 96 49Q96 96 50 96Q4 96 4 49Q4 3 50 3Z','','','M14 35Q15 13 42 13Q25 17 14 35');
 add('Dinosaurio','Dino head','Dinossauro',3,3,'M4 88V22Q25-7 53 13L65 36L91 40Q102 58 93 80L77 96H18Z','M45 72Q77 78 95 64','M84 47a4 4 0 1 0 .1 0','M64 74L68 84L74 74ZM79 71L85 79L88 68Z');
 add('Gato','Cat head','Gato',3,3,'M4 4L31 23Q50 17 69 23L96 4L90 47Q107 95 50 96Q-7 95 10 47Z','M12 18L24 31L14 38M88 18L76 31L86 38');
 add('Conejo','Bunny head','Coelho',3,4,'M29 45Q6 4 25 4Q39 3 45 38H55Q61 3 75 4Q94 4 71 45C108 52 103 96 50 96S-9 52 29 45Z','M25 12L35 36M75 12L65 36');
 add('Pez','Fish body','Peixe',4,3,'M4 50Q34-30 88 27Q104 49 89 71Q42 128 4 50Z','M68 18Q50 55 68 85M27 32Q41 44 27 54M41 48Q55 60 41 70M80 60Q86 68 94 58');
 add('Caparazón','Shell','Casco duro',5,3,'M4 72Q6 4 50 4Q94 4 96 72L89 95H11Z','M5 72H95M35 39L42 16H58L65 39L57 63H43ZM4 49L35 39M65 39L96 49M43 63L35 72M57 63L65 72');
 add('Barriga','Belly','Barriga',5,3,'M4 49Q4 5 27 5H73Q96 5 96 49Q96 96 73 96H27Q4 96 4 49Z','M11 71Q50 103 89 71M27 72V82M46 75V86M65 74V82');
 add('Peludo','Fluffy body','Peludo',4,4,'M12 25Q8 4 32 14Q50-7 67 14Q92 3 88 26Q107 39 91 53Q104 74 82 77Q80 102 59 91Q44 106 29 88Q5 92 11 68Q-5 57 10 44Q-1 37 12 25Z','M22 33L31 41L39 32M60 72L67 78L76 69');
 add('Cuello','Neck','Pescoço',2,4,'M4 3H76Q64 50 96 97H23Q-3 58 4 3Z','M7 23H72M7 42H73M12 62H78M18 80H86');
 add('Oruga bebé','Caterpillar','Lagarta',5,2,'M18 14Q28-5 38 15Q49-4 60 15Q72-4 83 15C101 13 101 89 83 88Q73 105 61 87Q49 106 38 87Q26 105 18 87C-2 88-2 14 18 14Z','M18 14Q26 51 18 87M38 15Q45 50 38 87M60 15Q68 50 61 87M83 15Q90 50 83 88');
 add('Pulpo','Octopus','Polvo',4,4,'M18 55Q2 4 49 4Q99 4 82 55Q104 70 92 87Q75 103 74 72Q74 97 62 96Q50 94 50 75Q47 99 35 96Q24 93 27 72Q8 109 5 81Q1 71 18 55Z','M25 18Q34 8 54 11');
 add('Abeja','Bee body','Abelha',4,3,'M3 50L16 39Q18 4 53 4Q96 4 96 50Q96 96 53 96Q18 96 16 61Z','','M30 12Q15 50 30 88L42 94Q28 50 42 6ZM56 5Q44 50 56 95L68 91Q59 50 68 9Z');

 section('Ojos','Eyes','Olhos',1,'blink');
 add('Ojo','Eye','Olho',1,1,'M50 5a45 45 0 1 1-.1 0Z','','M60 18a32 32 0 1 1-.1 0Z','M48 27a10 10 0 1 1-.1 0Z');
 add('Mirada','Pair of eyes','Par de olhos',2,1,'M26 5a22 45 0 1 1-.1 0ZM74 5a22 45 0 1 1-.1 0Z','','M30 21a14 29 0 1 1-.1 0ZM78 21a14 29 0 1 1-.1 0Z','M34 27a5 10 0 1 1-.1 0ZM82 27a5 10 0 1 1-.1 0Z');
 add('Ojo felino','Cat eye','Olho felino',1,1,'M3 49Q50-29 97 49Q50 127 3 49Z','','M50 14Q69 48 50 84Q31 48 50 14Z','M30 32a7 7 0 1 0 .1 0Z');
 add('Cejas','Brows','Sobrancelhas',2,1,'M4 15L47 43V63Q24 107 6 54ZM96 15L53 43V63Q76 107 94 54Z','','M32 44a8 19 0 1 1-.1 0ZM68 44a8 19 0 1 1-.1 0Z');
 add('Ojo alien','Alien eye','Olho alien',2,2,'M50 4Q107 33 90 75Q50 118 10 75Q-7 33 50 4Z','','M50 26a30 30 0 1 1-.1 0Z','M50 33L56 48L73 53L56 59L50 76L43 59L27 53L43 48Z');
 add('Gafas','Goggles','Óculos',3,1,'M4 9H96V58Q73 121 54 70L50 52L46 70Q27 121 4 58Z','','M10 24H40Q40 84 21 74Q10 67 10 24M60 24H90Q90 84 71 74Q60 67 60 24','M16 31H21L14 54ZM66 31H71L64 54Z');

 section('Expresiones','Expressions','Expressões',1);
 add('Sonrisa','Smile','Sorriso',2,1,'M4 9Q50 43 96 9Q84 93 50 93Q16 93 4 9Z','','M13 24Q50 49 87 24Q82 69 50 81Q18 69 13 24Z','M16 28Q50 48 84 28L78 43Q50 57 22 43Z');
 add('Colmillos','Fangs','Presas',2,1,'M4 8H96V65L50 87L4 65Z','','M9 19H91V56L50 73L9 56Z','M15 18L24 90L33 18ZM67 18L76 90L85 18Z');
 add('Pico','Beak','Bico',2,1,'M4 54Q18-21 64 16L96 72L14 94Z','M6 55L96 72','M31 18a5 8 0 1 1-.1 0Z');
 add('Hocico','Snout','Focinho',2,1,'M6 50A44 44 0 1 0 94 50A44 44 0 1 0 6 50Z','','M24 34a7 17 0 1 1-.1 0ZM76 34a7 17 0 1 1-.1 0Z');
 add('Bigotes','Whiskers','Bigodes',3,1,'M39 18H61L50 57Z','M4 17L31 40M4 49H31M4 88L31 58M96 17L69 40M96 49H69M96 88L69 58M32 64Q41 98 50 57Q59 98 68 64');
 add('Lengua','Tongue','Língua',1,2,'M7 3H93V69Q82 96 50 96Q9 96 7 69Z','M50 11V61');
 add('Oreja','Ear','Orelha',1,2,'M4 96L18 4Q99 33 94 96Z','M22 83L32 29Q72 54 75 83Z');
 add('Cuerno','Horn','Chifre',1,2,'M4 95Q41 77 83 3Q115 56 68 95Z','M31 78L82 83M49 55L93 62M66 34L90 38');
 add('Cresta','Crest','Crista',3,1,'M4 96L15 25L30 70L50 4L70 70L85 25L96 96Z');

 section('Extremidades','Limbs','Membros',1,'wave');
 add('Pata','Paw','Pata',2,2,'M9 96V5H55V62Q100 62 91 96Z','M54 95V80M73 95V80');
 add('Garra','Claw','Garra',2,2,'M7 4H55V45L92 68V93H10Z','M11 45H55','','M21 65L28 93L36 65ZM45 65L55 93L62 65ZM69 68L79 93L85 68Z');
 add('Tentáculo','Tentacle','Tentáculo',2,3,'M5 4H51Q32 42 54 73Q77 96 81 55Q99 68 92 85Q84 100 56 94Q4 88 5 4Z','M16 19H28M19 37H30M24 54H34M31 69H40M44 81H53');
 add('Pinza de mar','Pincer','Pinça',2,2,'M5 42Q5 7 46 4L31 31L52 59L81 4Q115 50 65 81L40 96L9 89Z','M5 42L41 66M18 76L36 83');
 add('Brazo','Arm','Braço',2,3,'M6 3H50V49H94V83H35L6 66Z','M42 64a10 7 0 1 1-.1 0M78 49V83');
 add('Mano','Hand','Mão',2,2,'M24 92L5 51Q5 37 22 50V18Q27 4 39 18V10Q47 0 56 10V18Q65 5 73 18V27Q90 12 94 29L82 92Z','M39 18V44M56 18V43M73 27V44M22 50Q36 58 34 74');
 add('Aleta de pez','Fish fin','Nadadeira',2,2,'M4 75Q34 22 95 7L74 96Z','M34 73L77 33M48 80L76 57');
 add('Cola de pez','Fish tail','Cauda de peixe',2,3,'M4 6Q47 8 96 47V53Q47 92 4 94Q49 50 4 6Z','M31 23L76 47M31 77L76 53');
 add('Cola curva','Curly tail','Cauda curva',3,3,'M96 94H62Q3 92 4 37C4-4 69-7 65 30Q47 10 32 30Q14 69 96 65Z','M23 68L38 55M51 89L60 63');
 add('Ala de ave','Bird wing','Asa de ave',4,3,'M95 79Q54 100 45 91L55 80Q23 83 19 69L35 63Q7 61 4 40L25 44Q3 24 5 6Q68 16 95 79Z','M25 44L66 60M35 63L62 69M55 80L72 77');
 add('Ala dragón','Dragon wing','Asa dragão',4,3,'M95 94L60 4Q10 8 4 89Q19 61 40 90Q62 70 95 94Z','M60 4L40 90M60 4Q21 23 4 89');
 add('Mariposa','Butterfly','Borboleta',3,4,'M97 50Q54-11 12 7Q-8 27 29 52Q6 68 21 91Q66 111 97 50Z','M29 52H95M31 11L95 50M39 92L95 50','','M26 19a9 7 0 1 1-.1 0ZM43 68a12 9 0 1 1-.1 0Z');

 section('Naturaleza','Nature','Natureza',0,'float');
 add('Nube','Cloud','Nuvem',4,2,'M19 92Q-9 79 14 45Q14 18 33 29Q52-26 70 32Q91 25 89 56Q106 84 81 92Z','','','M36 43Q49-6 64 33Q50 12 36 43Z');
 add('Montaña','Mountain','Montanha',5,3,'M3 96L38 18L50 49L63 4L97 96Z','','','M28 46L38 23L47 50L39 43L34 51ZM52 48L64 10L78 51L66 43L59 52Z');
 add('Pino','Pine','Pinheiro',3,4,'M50 4L14 40H30L7 64H22L4 82H43V96H57V82H96L78 64H93L70 40H86Z','M30 40H70M22 64H78M43 82H57');
 add('Cactus','Cactus','Cacto',3,4,'M38 96V66Q4 66 4 47V29Q13 20 21 29V49H38V11Q50-2 62 11V59H79V40Q87 30 96 40V56Q96 75 62 75V96Z','M49 11V82M15 39V47M86 49V57');
 add('Hongo','Mushroom','Cogumelo',3,3,'M4 58Q4 4 50 4Q96 4 96 58H65L73 96H27L35 58Z','M35 58H65','','M50 14a9 9 0 1 1-.1 0M24 32a8 8 0 1 1-.1 0M76 32a8 8 0 1 1-.1 0');
 add('Hoja','Leaf','Folha',2,2,'M7 93Q-11 4 95 5Q96 96 7 93Z','M7 93L73 27M37 64V35M48 53H77');
 add('Flor','Flower','Flor',2,2,'M32 28C18-4 82-4 68 28C104 8 104 59 74 56C107 87 58 107 50 76C42 107-7 87 26 56C-4 59-4 8 32 28Z','','','M50 33a16 16 0 1 1-.1 0');
 add('Olas','Waves','Ondas',4,1,'M4 30Q14 74 34 6Q51 66 66 6Q86 74 96 30V95H4Z','','','M22 57L34 26L43 50Z');
 add('Cristal','Crystal','Cristal',2,3,'M5 32L49 3L95 32L78 96H22Z','M5 32H95M22 96L49 3L78 96','','M18 28L40 12L31 28Z');

 section('Accesorios','Accessories','Acessórios',1,'flutter');
 add('Capa','Cape','Capa',3,4,'M45 5H81L97 96Q76 81 53 95Q31 80 4 95Z','M56 19L37 78M68 19L78 78');
 add('Corona real','Crown','Coroa real',3,2,'M4 15L30 51L50 5L70 51L96 15L82 95H18Z','M16 77H84','','M50 39L59 54L50 69L41 54Z');
 add('Sombrero','Hat','Chapéu',3,2,'M4 78H22L30 4H70L78 78H96V96H4Z','M22 78H78','M24 55H76V70H24Z');
 add('Moño','Bow','Laço',2,1,'M4 4L50 38L96 4V96L50 62L4 96Z','M42 32V68M58 32V68');
 add('Bufanda','Scarf','Cachecol',3,2,'M4 4H96V39H72L90 88L63 96L44 39H4Z','M44 39H72M55 70L79 62M60 82L84 74');
 add('Escudo','Shield','Escudo',2,3,'M4 7L50 3L96 7V45Q96 75 50 96Q4 75 4 45Z','M50 3V96','','M50 20L81 42L50 68L19 42Z');
 add('Mochila','Pack','Mochila',2,3,'M5 96V21Q6 5 24 5H76Q94 5 95 21V96Z','M5 37H95M22 53H78V81H22Z','M43 30H57V45H43Z');
 add('Insignia','Badge','Medalha',2,2,'M27 57L14 96L50 81L86 96L73 57ZM50 4a31 31 0 1 1-.1 0Z','','','M50 15L60 35L50 55L40 35Z');
 add('Parche','Eye patch','Tapa-olho',2,1,'M7 10H53V70Q30 106 7 70Z','M53 12L96 34M53 64L96 96','','M16 23L43 57L39 65L13 30Z');
}
