'use strict';
// Inline field props share the astronaut's enamel and ink colors. No SVG IDs
// are needed, so the same sample can appear on the ground and in the scanner.
window.SpaceFieldArt=(()=>{
 const ink='#122639',steel='#58849d',ice='#d2eef2',white='#fffdf1';
 const amber='#ffb03d',lemon='#fff08a',mint='#65ffe0',red='#ff6044';
 // Shell paint and three contrasting specimens for each expedition.
 const materials={
  mercury:['#ffba65','#a4cedf','#f6b841','#c09aff'],
  venus:  ['#ff8b49','#f27d51','#ffe45a','#9be5a2'],
  earth:  ['#62eaca','#ffc98a','#ff765b','#bdabff'],
  mars:   ['#6edfff','#ff8257','#77e4f2','#e39de8'],
  jupiter:['#ff996b','#ffd55f','#ff8268','#80ebf1'],
  saturn: ['#ffdc84','#ffab51','#c8a7ff','#71eccb'],
  uranus: ['#89fff9','#62efde','#85adff','#ffc175'],
  neptune:['#9bb6ff','#82b8ff','#f195df','#78eecb'],
  proxima:['#ff8472','#92ecff','#ff9e56','#ff8ac8'],
  kepler: ['#a8ffbd','#69ffcc','#ffce59','#c697ff']
 };
 const svg=body=>`<svg class="sf-art" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" width="100%" height="100%" viewBox="0 0 100 100" fill="none" stroke="${ink}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
 const path=(d,fill)=>`<path d="${d}" fill="${fill}"/>`;
 const line=(d,color=ink,w=4)=>`<path d="${d}" stroke="${color}" stroke-width="${w}"/>`;
 const oval=(x,y,w,h,fill,stroke=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${fill}" stroke="${stroke}"/>`;
 const rect=(x,y,w,h,r,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
 const place=(body,x,y,s=1,deg=0)=>`<g transform="translate(${x} ${y}) scale(${s}) rotate(${deg})">${body}</g>`;
 const fx=(type,body)=>`<g class="sf-${type}">${body}</g>`;
 const shade=d=>`<path fill="${ink}" d="${d}" stroke="none" opacity=".33"/>`;
 const fleck=(x,y,size)=>place('<path d="M0-10 3-3 9 0 3 3 0 10-3 3-9 0-3-3Z" fill="#fffef1" stroke="none"/>',x,y,size);
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const feet=path('M31 59H69L88 88H70L52 66H48L30 88H12Z',steel)+line('M10 90H30M70 90H90',ink,7);
 const shadow=oval(50,89,43,6,'#07162d66','none');

 function mineral(type,c){
  switch(type){
   case 0:return path('M6 62 24 33 57 24 82 37 94 67 72 82 27 82Z',c)+
    shade('M6 62 38 57 53 80H26ZM38 57 69 49 82 37 94 67 72 82 60 66Z')+
    line('M8 61 38 57 69 49 82 37M38 57L26 34M69 49L74 80',ink,3)+line('M37 37 56 32 63 35',white,5);
   case 1:return path('M32 92 24 32 46 6 69 21 75 56 92 45 86 74 69 92Z',c)+
    path('M32 92 9 65 8 39 33 51 45 92Z',c)+
    shade('M46 6 69 21 73 58 58 73 56 37ZM8 39 26 63 45 92H32L9 65ZM54 92 85 61 86 74 69 92Z')+
    line('M25 32 46 41 69 21M46 41 51 91M75 56 57 89',ink,3)+line('M37 28 46 17M34 42 37 62',white);
   case 2:return path('M6 54 15 29 39 12 68 15 88 33 94 57 82 81 51 91 22 81Z',c)+
    shade('M88 33Q81 82 14 69L22 81 51 91 82 81 94 57Z')+
    oval(37,40,11,10,'#13223980')+oval(66,59,13,12,'#13223980')+
    oval(65,31,4,4,ink,'none')+oval(30,65,5,5,ink,'none')+line('M21 33 39 21 48 22',white,5);
  }
 }
 function beach(type,c){
  switch(type){
   case 0:return path('M29 79Q2 57 10 36Q12 26 25 24Q28 14 40 17Q51 3 61 17Q74 14 79 27Q94 31 91 50Q85 66 69 79L62 89H36Z',c)+
    shade('M10 39Q37 84 91 42Q86 66 69 79L62 89H36L29 79Z')+
    line('M24 34 40 71M48 25 49 70M75 35 58 71M30 79H68','#a7483c')+line('M15 43Q14 38 18 35M33 28 36 23M46 20Q49 16 54 20',white);
   case 1:return path('M43 15Q51 0 57 15L65 36 87 37Q103 39 88 51L69 62 76 84Q78 97 62 87L49 75 30 88Q18 94 23 78L29 61 10 46Q2 36 16 36L36 35Z',c)+
    shade('M50 53 88 41 69 62 76 84ZM50 53 29 61 10 46ZM50 53 49 75 24 85Z')+
    oval(50,51,6,6,lemon,'none')+line('M50 28V35M32 45H33M68 45H69M37 66V67M62 67V68',white,5);
   case 2:return path('M25 67Q-6 12 50 9Q106 12 75 67Z',c)+
    shade('M25 67Q5 18 50 18Q95 18 75 67Z')+
    oval(50,49,23,23,ice)+oval(54,52,17,17,'#b1b3f2','none')+oval(42,40,7,7,white,'none')+
    path('M8 60Q49 80 92 60Q94 81 68 84Q58 95 49 89Q32 94 26 84Q9 80 8 60Z',c)+
    line('M23 72 28 81M42 76 45 86M59 75 57 86M76 72 70 82',ink,3);
  }
 }
 function flask(type,c){
  // Shape, cap and bubbles remain distinct even in grayscale.
  const shape=[
   'M37 18V29A33 33 0 1 0 63 29V18Z',
   'M39 17V36L9 78Q4 90 23 90H77Q96 90 91 78L61 36V17Z',
   'M31 16V73A19 19 0 0 0 69 73V16Z'
  ][type];
  const glass=path(shape,c)+shade([
   'M19 50Q39 96 80 48Q91 87 50 91Q13 90 19 50Z',
   'M68 47Q56 85 12 77Q7 89 22 89H79Q95 89 89 79Z',
   'M34 72Q51 82 61 45V18H68V73A17 17 0 0 1 34 72Z'
  ][type]);
  return glass+rect(24,9,52,13,5,ice)+line('M30 15H48',white)+
   fx('bubbles',oval(52,63,7,7,white,'none')+oval(45,43,4,4,white,'none'))+
   line(['M26 58Q25 46 38 39','M26 71 39 53','M39 32V60'][type],white,5);
 }
 function light(type,c){
  const glow=oval(50,50,34,34,'#101f42');
  const shape=[
   path('M50 4 61 38 95 50 61 62 50 96 39 62 5 50 39 38Z',c),
   repeat(8,i=>place(line('M0-44V-34',c,7),50,50,1,45*i))+oval(50,50,28,28,c),
   path('M50 4 61 32 90 27 72 50 90 73 61 68 50 96 39 68 10 73 28 50 10 27 39 32Z',c)
  ][type];
  return glow+shape+fx('shine',fleck(50,50,1.7));
 }
 function specimen(id,variant){
  const color=materials[id][variant+1];
  if(id==='earth')return beach(variant,color);
  if(id==='proxima'||id==='kepler')return light(variant,color);
  if(['mercury','venus','mars'].includes(id))return mineral(variant,color);
  return flask(variant,color);
 }
 function sample(id,variant){
  return svg(specimen(id,variant))
 }
 function caseOfSamples(id){
  return rect(9,44,82,43,9,steel)+
   place(specimen(id,0),4,15,.52,-6)+place(specimen(id,2),55,12,.45,7)+
   place(specimen(id,1),23,0,.55)+
   rect(8,51,84,38,7,amber)+rect(6,50,88,12,4,ice)+
   shade('M10 78H90V83Q90 89 83 89H17Q10 89 10 83Z')+
   rect(39,57,22,18,4,steel)+line('M46 65H54',mint)+fx('shine',fleck(79,17,1.1));
 }
 function landingSite(id){
  const trim=materials[id][0];
  const flag=line('M63 16V63',ink,8)+line('M63 16V63',white,3)+
   path('M64 13Q74 7 81 13T94 12L92 34Q85 39 78 33T64 33Z',red)+oval(62,10,5,5,lemon);
  const ground={
   mercury:()=>path('M6 79Q11 47 29 45L49 59 70 55Q87 61 94 81L82 89H20Z','#c1b9b2')+
    oval(38,65,22,11,ice)+oval(39,65,13,6,'#716584','none')+oval(74,75,7,4,'#716584','none'),
   venus:()=>path('M5 82 30 36H46L75 68 86 67 95 82Z','#bc4d41')+
    path('M29 37 46 37 60 55 45 51 41 71 34 48 20 54Z',amber)+
    fx('pulse',line('M28 24 22 17M39 24 43 12M49 29 52 25',lemon,5)),
   earth:()=>path('M6 82Q19 66 39 68T92 82L83 88H14Z',amber)+
    line('M37 70Q42 52 31 35',ink,10)+line('M37 70Q42 52 31 35','#bb643b')+
    path('M31 34Q49 15 59 37L39 36 50 52 30 42 16 50 23 36 6 32Q14 20 28 29Q13 8 31 16Z','#6ae089'),
   mars:()=>path('M7 83 16 57 23 51 26 36H46L48 54 59 58 61 67 82 64 94 83Z','#d45038')+
    path('M19 54 25 33H46L49 54Z','#fa9c51')+line('M18 66H42M47 74H62',amber,5)
  };
  if(ground[id])return shadow+flag+ground[id]();
  // For all other destinations the explorer stands on an observation deck.
  const deck=path('M8 66 26 52H74L92 66 86 86H14Z',steel)+
   path('M8 66 26 52H74L92 66Z',ice)+line('M23 76H39M60 76H76',trim,6);
  const orbit=id==='proxima'||id==='kepler';
  const globe=oval(30,34,19,19,trim)+shade('M13 38Q39 53 45 23A18 18 0 0 1 13 38Z');
  const rings=place(line('M-18-6C-34-2-28 7 0 7S34-2 18-6',ink,9)+
   line('M-18-6C-34-2-28 7 0 7S34-2 18-6',ice,3),30,34,1,id==='saturn'?-17:74);
  const weather=fx('pulse',line('M15 30H38M24 39H47',white,5));
  const sky=orbit?place(light(id==='kepler'?2:0,trim),2,5,.6):
   globe+(id==='saturn'||id==='uranus'?rings:weather);
  return shadow+sky+deck+flag;
 }
 function survey(id,active){
  const band=materials[id][0],lamp=active?mint:amber;
  // Metal feet and a rotating sweep mark the survey spot. The check remains
  // visible when animation or color is unavailable.
  const radar=active?line('M34 43 45 54 67 30',mint,8):
   fx('sweep',path('M50 41 27 41A23 23 0 0 1 50 18Z','#237e84')+line('M50 41V19',mint,4));
  return shadow+feet+rect(17,30,66,26,6,band)+rect(29,59,42,16,6,steel)+
   oval(50,41,34,34,ice)+oval(50,41,27,27,'#15354d')+
   (active?'':oval(50,41,13,13,'none','#3d6d78')+oval(62,48,4,4,amber,'none'))+radar+
   rect(30,72,40,17,5,ink)+line('M38 80H62',lamp,6)+line('M30 18Q38 10 51 10',white,3);
 }
 function beacon(id,active){return svg(survey(id,active))}

 function picture(id){
  switch(id){
   case 'mercury':return path('M16 62 26 45 40 41 52 46 69 43 84 55V75H16Z','#988d9e')+
    oval(52,58,25,11,'#d7c7b1')+oval(52,57,16,6,'#3f3950','none')+oval(72,37,6,6,lemon,'none');
   case 'venus':return oval(49,41,14,14,'#ffae28','none')+
    path('M16 74 40 40H58L84 74Z','#974452')+line('M43 43 37 52 46 50 51 63 53 46 60 52',lemon,5)+
    line('M41 33 36 28M53 31 55 28M63 36 68 31',red,4);
   case 'earth':return oval(67,42,11,11,lemon,'none')+
    path('M16 69Q46 51 84 69V75H16Z','#ffb75d')+
    line('M45 59Q47 45 38 41',ink,8)+line('M45 59Q47 45 38 41','#cf7237',3)+
    path('M38 39Q47 21 58 41L43 42 52 52 38 45 25 51 31 41 21 39Q26 30 38 39Z','#56df9a');
   case 'mars':return oval(65,40,9,9,white,'none')+
    path('M16 62Q42 37 60 54L84 60V75H16Z','#ff9558')+
    path('M16 60Q33 75 54 62T84 56V75H16Z','#b6494c')+line('M23 60Q35 51 45 53','#ffd789',3);
   case 'jupiter':return line('M21 38H76M21 62H77','#ffbe87',8)+oval(49,51,29,16,'#c84934')+
    line('M25 51Q28 38 57 41C73 42 73 56 57 58S36 53 47 50H54','#ffb264',4);
   case 'saturn':
   case 'uranus':return place(
    oval(0,0,20,20,materials[id][0])+shade('M-16 9Q7 16 13-12A18 18 0 0 1-16 9Z')+
    line('M-20-5C-43 1-27 8 0 8S42 0 20-5',ink,10)+line('M-20-5C-43 1-27 8 0 8S42 0 20-5',id==='saturn'?'#ffc25b':ice,4),
    50,50,id==='saturn'?1:.8,id==='saturn'?-20:74);
   case 'neptune':return line('M23 37H48M42 65H77','#748cf9',8)+oval(52,50,22,14,'#183662')+
    line('M26 51C31 30 76 30 73 50S42 66 45 53Q47 48 58 51',ice,5);
   case 'proxima':
   case 'kepler':return place(
    repeat(8,i=>place(line('M0-23V-18','#ff8b41',5),0,0,1,i*45))+
    oval(0,0,17,17,'#ff603e')+oval(-3,-3,11,11,amber,'none'),50,50)+
    (id==='kepler'?oval(59,54,9,9,ink):fleck(43,45,.85));
  }
 }
 function camera(id){
  const trim=materials[id][0];
  return path('M15 28V13H30V26L39 9H63L71 22H87V33Z',trim)+
   rect(5,19,90,65,12,ice)+rect(13,25,74,53,7,ink)+
   rect(16,27,68,48,6,id==='earth'?'#49d5f4':id==='mars'?'#dc674b':'#1b395d')+picture(id)+
   line('M22 41V33H31M68 69H78V61',white,3)+
   fx('shine',fleck(85,18,1.25))+oval(77,16,5,5,red);
 }
 function dish(id){
  // The waveform echoes the yellow signal in the tuner.
  const trim=materials[id][0];
  return shadow+rect(20,73,60,15,5,steel)+path('M33 74 43 39H61L67 74Z',ice)+
   path('M12 18Q5 76 76 67Z',trim)+
   path('M12 18Q17 49 76 67Q67 38 12 18Z',ice)+
   line('M43 44 60 25',ink,6)+oval(60,25,7,7,amber)+
   fx('pulse',line('M57 10Q78 9 77 31M69 5Q93 6 91 29',ink,8)+
    line('M57 10Q78 9 77 31M69 5Q93 6 91 29',mint,4))+
   rect(29,62,42,27,5,ink)+line('M34 76H41L46 68 53 82 59 74H66',lemon,4);
 }

 function telescope(id){
  return feet+rect(43,45,14,28,4,ice)+place(
   rect(-41,-6,29,13,3,steel)+rect(-27,-13,57,26,5,ice)+
   rect(12,-17,17,34,4,materials[id][0])+oval(31,0,6,16,'#224869')+line('M30-8V-4',mint),
   45,39,1,-28)+oval(45,57,9,9,amber);
 }
 function rover(){
  return rect(39,28,11,35,3,steel)+rect(25,12,39,24,6,ice)+
   oval(36,24,7,7,'#2489a9')+oval(53,24,7,7,'#2489a9')+
   line('M35 23H36M52 23H53',white,3)+path('M13 50H84L76 77H24Z',amber)+
   line('M29 59H57',white)+repeat(3,i=>oval(23+25*i,77,13,13,ink)+oval(23+25*i,77,8,8,steel));
 }
 function cooler(){
  return rect(13,14,71,71,10,ice)+oval(48,50,29,29,'#153450')+
   fx('fan',repeat(4,i=>place(path('M0 0C-27-11-4-31 8-22Q11-12 0 0',mint),48,50,1,i*90)))+
   oval(48,50,7,7,white)+line('M21 22H23M21 77H23',steel);
 }
 function lighthouse(){
  return path('M22 86 33 41H61L72 86Z',white)+path('M25 69 28 56H65L68 69Z',red)+
   rect(30,25,34,20,2,lemon)+path('M22 25 47 6 72 25Z',red)+line('M24 45H70',ink,7)+
   rect(40,71,14,17,3,steel)+fx('shine',fleck(47,33,1.1));
 }
 function radioTower(){
  return path('M14 88 46 28 77 88H61L46 54 30 88Z',ice)+
   line('M32 69 58 56M34 56 61 69M46 50V23')+oval(46,21,10,10,red)+
   fx('pulse',line('M29 13Q23 22 29 31M19 7Q6 24 18 39M62 13Q67 22 62 31M72 7Q84 23 73 39',ink,8)+
    line('M29 13Q23 22 29 31M19 7Q6 24 18 39M62 13Q67 22 62 31M72 7Q84 23 73 39',mint,4));
 }
 function satellite(id){
  const panel=rect(-9,-20,18,40,2,'#497ee6')+line('M-7-7H7M-7 7H7',ice,2);
  return place(rect(-38,-5,76,10,2,steel)+place(panel,-30,0)+place(panel,30,0)+
   rect(-14,-19,28,40,4,materials[id][0])+line('M0-19V-33')+oval(0,-34,5,5,red)+
   oval(0,0,9,9,ink)+oval(-2,-2,4,4,mint,'none')+
   (id==='proxima'?path('M-17 33Q0 11 17 33Z',ice):rect(-8,22,16,7,2,amber)),49,48,.89,27);
 }
 function gauge(){
  return rect(40,45,13,41,4,steel)+rect(18,78,56,12,4,ice)+
   fx('sweep',repeat(3,i=>place(line('M0 0V-25',ink,6)+path('M-1-35Q-22-34-19-25Q-19-14-1-15Z',mint),50,41,1,120*i)))+
   oval(50,41,9,9,amber);
 }
 function power(id){
  const devices={
   mercury:()=>survey(id,false),venus:cooler,earth:lighthouse,mars:rover,jupiter:radioTower,
   saturn:()=>telescope(id),uranus:()=>satellite(id),neptune:gauge,proxima:()=>satellite(id),
   kepler:()=>dish(id)
  };
  return shadow+place(devices[id](),-2,3,.94)+
   oval(77,72,21,21,'#15334d')+fx('shine',path('M79 54 63 75H74L72 90 91 68H81L86 54Z',lemon));
 }
 // A silhouette for each instrument or phenomenon. Share motifs between
 // the field and the dashboard, using the same enamel as the astronaut.
 const nightBlue='#15354d',blue='#4185dd',aqua='#49d5f4',violet='#a191ee',leaf='#56df86';
 const glint=(x,y,r=1)=>fx('shine',fleck(x,y,r));
 const orb=(x,y,r,c)=>place(oval(0,0,25,25,c)+shade('M-23 8Q8 27 20-14A24 24 0 0 1-23 8Z')+
  line('M-17-9Q-15-15-7-17',white,4),x,y,r/25);
 const sun=(x,y,r,c=amber)=>place(repeat(8,i=>place(line('M0-38V-31',ink,10)+line('M0-38V-31',lemon,4),0,0,1,i*45))+
  orb(0,0,25,c)+glint(6,-5,.65),x,y,r/40);
 const cloud=(x,y,s=1,c=ice)=>place(path('M-24 15A13 13 0 0 1-22-11A18 18 0 0 1 11-15Q25-21 26-5A10 10 0 0 1 26 15Z',c)+
  shade('M-34 5Q0 16 34 6Q32 15 25 15H-24Q-31 14-34 5Z')+line('M-14-9Q-10-17-3-16',white),x,y,s);
 const water=(x,y,s=1)=>place(path('M0-33Q40 7 8 21Q-11 28-20 8Q-25-3 0-33Z',aqua)+
  shade('M-18 5Q6 21 19-4Q23 15 5 21Q-13 24-18 5Z')+line('M-6-7Q-11-2-10 3',white,5),x,y,s);
 const arc=(d,c=mint,w=5)=>line(d,ink,w+5)+line(d,c,w);
 const beam=d=>fx('pulse',arc(d,lemon));
 const panel=(x,y,s=1,a=0)=>place(rect(-32,-19,64,38,5,blue)+line('M-15-16V16M0-16V16M15-16V16M-28 0H28',ice,3)+
  shade('M-29 15 15-15H29V16Z')+glint(-19,-11,.8),x,y,s,a);
 const bolt=(x,y,s=1)=>place(path('M1-24H18L4-5 18-6-11 24-5 6H-19Z',lemon),x,y,s);
 const scale=(x,y,s=1,a=0)=>place(rect(-39,-11,78,22,4,amber)+
  line('M-28-9V3M-14-9V-2M0-9V3M14-9V-2M28-9V3',ink,3),x,y,s,a);
 const lens=(x,y,r)=>place(line('M13 13 31 30',ink,14)+line('M13 13 31 30',amber,7)+oval(0,0,21,21,'#91fffc55')+
  line('M-14-6Q-11-13-4-13',white),x,y,r/21);
 const clock=(x,y,r)=>place(oval(0,0,29,29,steel)+oval(0,0,23,23,white)+line('M0-15V0L11 7',ink,5)+oval(0,0,3,3,red),x,y,r/29);
 const swirl=(x,y,r,c)=>place(oval(50,41,25,25,c)+fx('sweep',
  line('M30 39C39 18 63 27 56 42M70 44C60 65 36 56 43 41',white,5))+oval(50,41,6,6,ink),
  x-2*r,y-r*1.64,r/25);
 const ship=(x,y,s=1)=>place(fx('pulse',path('M-21-10-45 0-21 10Z',amber))+
  path('M-28-24 31 0-28 24-19 0Z',white)+shade('M-19 0H31L-28 24Z')+oval(0,-1,8,8,aqua),x,y,s,-12);
 const letter=(x,y,s=1)=>place(rect(-27,-18,54,36,5,lemon)+line('M-24-16 0 1 24-16'),x,y,s,-10);
 const moon=(x,y,s)=>place(path('M-2-23A24 24 0 1 0 23 9Q-10 17-2-23Z',lemon)+glint(10,-10,.9),x,y,s);
 const plant=(x,y,s=1)=>place(path('M0 8Q-35 6-28-18Q-4-20 0 8Z',leaf)+
  path('M0 0Q-2-30 25-26Q26-1 0 0Z',leaf)+line('M0 26V-1M0 10-13-4M0 0 12-13'),x,y,s);
 const rainbow=(x,y,s=1)=>place(rect(-32,-22,64,44,6,ink)+repeat(6,i=>
  line('M'+(i*9-23)+'-15v30',[red,amber,lemon,leaf,aqua,violet][i],7)),x,y,s);
 const iceRock=(x,y,s=1)=>place(mineral(0,aqua),x-50*s,y-50*s,s);
 const flagPole=(x,y)=>place(line('M0 0V-39',ink,7)+path('M0-42Q9-49 18-42T35-42V-22Q29-15 18-22T0-22Z',red)+oval(0,-43,4,4,lemon),x,y);
 function adventure(slug,id){
  const trim=materials[id][0];
  switch(slug){
   case 'caloris':return flagPole(53,64)+oval(51,74,42,13,steel)+oval(51,74,30,7,ink)+place(rover(),5,30,.55);
   case 'ejecta':return beam('M14 65Q35 6 77 37')+place(mineral(2,'#c1ab94'),49,9,.48)+
    path('M5 52 25 68 45 52 39 84H12Z',red)+rect(59,65,35,24,4,amber)+line('M62 65 58 56M92 65 95 56');
   case 'portrait':return place(camera(id),0,9,.87)+lens(68,59,17);
   case 'dawn':return sun(42,43,36)+path('M5 65Q37 47 83 62V79H9Z',trim)+clock(69,66,25);
   case 'balloon':return path('M6 85 30 37 54 85Z','#b35441')+cloud(24,74,.53)+
    line('M48 49 56 76M80 49 72 76')+oval(64,34,27,28,red)+oval(64,34,11,28,amber)+rect(52,69,24,17,4,trim)+glint(50,20,.85);
   case 'lava':return path('M10 21H90V82H10Z','#af5040')+path('M33 21 52 49 31 82H62L78 49 56 21Z',red)+
    fx('pulse',line('M44 25 63 48 46 77',lemon,6))+rect(7,40,86,22,5,ice)+line('M25 42V60M42 42V60M59 42V60M76 42V60',steel,3);
   case 'magellan':return place(survey(id,false),8,2,.82)+cloud(41,73,.95);
   case 'vent':return place(picture(id),-13,-6,1.15)+lens(64,51,21);
   case 'tide':return moon(22,28,.7)+path('M14 61H92L80 79H32Z',red)+
    path('M52 56V12L85 56Z',white)+line('M52 56V12')+arc('M9 81Q18 70 29 81T49 81T69 81T89 81',aqua,6);
   case 'rain':return cloud(44,33,1.05)+fx('bubbles',line('M24 59 19 68M42 59 36 70M59 59 54 68',aqua,6))+
    plant(75,63,.76)+path('M5 88Q41 71 93 82V90H5Z',leaf);
   case 'sonar':return rect(9,10,82,79,13,nightBlue)+path('M12 78 32 49 51 76 65 61 87 82H13Z',steel)+
    fx('pulse',line('M41 22Q50 31 59 22M32 32Q50 46 68 32M23 42Q50 66 77 42',mint,5));
   case 'beacon':return beam('M11 20 46 33 88 20M13 45 46 33 86 44')+lighthouse();
   case 'dunes':return path('M6 76Q30 20 88 59L94 81H7Z','#ec8052')+
    path('M7 82Q40 48 93 71V85H7Z','#653b42')+arc('M13 32H80L66 19M80 32 66 44',lemon);
   case 'relay':return place(satellite(id),-3,1,.74)+orb(76,65,18,blue)+letter(34,70,.82);
   case 'dust':return place(rover(),3,14,.85)+panel(68,33,.79,12)+glint(81,17,1.15)+oval(56,35,7,5,'#d58149');

   case 'cyclones':return repeat(8,i=>place(oval(0,-34,9,9,amber)+oval(0,-34,3,3,ink,'none'),50,48,1,45*i))+swirl(50,48,22,red);
   case 'frost':return repeat(3,i=>place(arc('M0 0V-31',ice)+orb(0,-31,11,white),50,49,1,i*120))+
    orb(50,49,19,blue)+glint(56,41,1.15);
   case 'red-depth':return cloud(40,42,.92,trim)+place(picture(id),-17,-3,1.09)+
    arc('M36 61V84L26 75M36 84 46 75',ice,4)+scale(80,48,1,90);
   case 'io-radio':return place(mineral(2,lemon),49,0,.50)+place(dish(id),0,25,.75);
   case 'light-path':return beam('M18 29V74H63V41H84')+sun(21,25,18)+
    place(rect(-16,-6,32,12,4,ice),18,74,1,45)+place(rect(-16,-6,32,12,4,ice),63,74,1,-45)+panel(73,28,.69,15);

   case 'ice-run':return iceRock(24,26,.47)+iceRock(75,70,.51)+iceRock(80,16,.32)+ship(45,50,.88);
   case 'helium':return line('M72 52Q83 66 56 84H29')+rect(9,40,32,48,10,steel)+rect(15,30,20,12,4,ice)+
    orb(25,64,9,mint)+path('M70 58C35 34 51 6 71 6S106 37 70 58Z',red)+line('M59 25Q59 18 66 17',white)+
    fx('bubbles',orb(36,16,6,mint)+orb(19,21,4,mint));
   case 'edge-on':return camera(id);
   case 'cassini':return place(satellite(id),1,4,.65)+
    fx('pulse',arc('M37 45Q55 41 58 56M40 32Q70 31 71 57',mint,4))+
    place(picture(id),10,18,.96);
   case 'hexagon':return path('M27 10H73L94 49 73 87H27L6 49Z',trim)+
    path('M32 18H67L84 49 67 80H32L15 49Z','#4b9e9b')+swirl(50,49,22,ice);

   case 'polar-night':return moon(29,30,.87)+line('M64 69V86M52 86H76',steel,8)+
    fx('pulse',repeat(5,i=>place(arc('M0-26V-32',lemon,3),64,46,1,-120+i*60)))+
    orb(64,46,20,lemon)+rect(53,62,22,12,4,steel)+glint(70,42,1);
   case 'methane':return orb(34,39,30,trim)+rainbow(62,67,1)+glint(21,27,1);
   case 'outer-rings':return orb(50,49,23,trim)+place(arc('M-22-8C-48-3-36 10 0 10S49-3 22-8',red,5)+
    arc('M-17-15C-57-13-66 18 0 18S57-13 17-15',aqua,5),50,49,.94,73);
   case 'voyager':return rect(7,10,83,72,10,nightBlue)+orb(31,52,18,trim)+orb(67,31,9,lemon)+
    fleck(21,24,.7)+glint(73,65,.95)+lens(62,35,18);
   case 'light-clock':return sun(30,31,23)+beam('M12 56H51M21 70H48M34 82H57')+clock(63,57,30);

   case 'watch':return orb(46,52,32,blue)+line('M21 48H36M30 62H65M49 41H69',ice,5)+
    arc('M25 18Q65-8 88 39L71 34M88 39 91 21',lemon,4);
   case 'drift':return path('M8 45Q9 86 34 80Q55 77 55 45Z',steel)+line('M20 56 39 76M44 56 24 76',ice,3)+
    arc('M43 51 88 85',amber,7)+oval(32,45,25,10,mint)+cloud(61,31,.85);
   case 'vanished':return rect(9,20,82,53,9,blue)+picture(id)+scale(48,79,1,-4)+glint(79,25);
   case 'windmeter':return arc('M8 23H37Q47 23 43 14M9 38H54M19 53H39Q50 53 45 64',ice,4)+place(gauge(),26,15,.82);
   case 'reserve':return sun(29,31,24)+rect(9,47,76,37,6,ice)+rect(85,57,9,17,2,steel)+
    repeat(4,i=>rect(16+i*16,53,13,25,2,leaf))+fx('pulse',bolt(71,40,1.22));

   case 'parallax':return place(telescope(id),4,19,.77)+place(light(0,trim),55,4,.42)+
    arc('M31 21H54M44 13 54 21 44 29',ice,3)+glint(18,16);
   case 'doppler':return sun(49,29,23,red)+rainbow(50,68,.97)+
    arc('M31 38H8L18 28M8 38 18 48',red,4)+arc('M69 38H92L82 28M92 38 82 48',aqua,4);
   case 'dwarf':return sun(49,49,34,red)+repeat(3,i=>place(orb(0,-35,9,[lemon,amber,red][i]),49,49,1,120*i+25));
   case 'hello':return place(radioTower(),4,4,.9)+
    path('M72 78C18 37 63 27 72 46C85 25 113 47 72 78Z',red)+glint(62,52,.7);
   case 'flare':return sun(33,37,28,red)+beam('M40 53 68 60M30 67 67 75')+
    path('M45 42 69 33 93 42Q92 77 69 90Q46 77 45 42Z',ice)+path('M69 39 87 46Q86 71 69 83Z',blue)+glint(57,53);

   case 'neighbors':return oval(50,48,37,37,nightBlue)+oval(50,48,22,22,'none',ice)+
    sun(50,48,14,red)+orb(36,33,9,mint)+orb(80,70,13,amber)+glint(70,26,.83);
   case 'panels':return panel(37,37,.88,-12)+line('M39 57V84',steel,8)+plant(70,56,.92)+
    path('M12 88Q50 74 88 87V91H12Z',leaf);
   case 'ruler':return sun(30,37,24)+sun(70,28,15,red)+sun(80,53,12,red)+scale(51,76,1,-5);
   case 'transit':return sun(46,39,32,amber)+orb(51,40,12,nightBlue)+
    arc('M9 69H34L41 86H60L67 69H91',mint,4);
   case 'water':return water(42,54,1.26)+rect(66,11,16,59,8,ice)+line('M74 36V70',red,7)+
    orb(74,73,13,red)+glint(46,48,.8);
  }
 }
 function icon(id,index){
  const slug=window.SpaceAdventures?.get(id,index)?.slug;
  const custom=slug&&adventure(slug,id);
  return svg(custom?shadow+custom:[landingSite,caseOfSamples,camera,dish,power][index](id))
 }
 return Object.freeze({icon,sample,beacon});
})();
