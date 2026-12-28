// Inline artwork. Every SVG owns its definitions, even when a planet is shown twice.
window.SpaceLandscapes=(()=>{
 'use strict';
 const worlds={
  // sky zenith, horizon, sunlight, disk, distant terrain, midground, foreground, deep shadow
  mercury:['#070d20','#293452','#ffefa0','#fffbe0','#858da4','#525065','#b59d86','#23243c'],
  venus:  ['#732e42','#ffb143','#ffcd31','#fff3ad','#dc7041','#a63f31','#d55d28','#461f32'],
  earth:  ['#105ba6','#98edf2','#ffde7a','#fffada','#639caa','#246c7a','#72bf64','#0c4349'],
  mars:   ['#7d385a','#fa9960','#61cafa','#fff2cb','#d96044','#ad3b38','#e76839','#55213b'],
  jupiter:['#592e60','#f19262','#ffbf6c','#fff9d6','#bf4c49','#7c3347','#ff9554','#402039'],
  saturn: ['#372957','#ef9f72','#ffe896','#fff8d9','#b4677c','#754261','#ffc168','#37294a'],
  uranus: ['#11305b','#62e6d1','#8ffff6','#fffde6','#399faf','#1d718d','#64ede9','#183455'],
  neptune:['#101848','#478ed5','#85c5ff','#ebffff','#2255aa','#263184','#77a5ff','#100f42'],
  proxima:['#160e2c','#ab2651','#ff4336','#ffe89c','#de4654','#821b54','#ff6063','#361d47'],
  kepler: ['#091735','#513b97','#7eeadf','#ffd080','#3ba991','#216580','#a8ff8d','#1d2346']
 };
 const names=Object.keys(worlds);
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const opacity=o=>o==null?'':' opacity="'+o+'"';
 const path=(color,d,o)=>`<path fill="${color}" d="${d}"${opacity(o)}/>`;
 const line=(color,d,w=1,o)=>`<path fill="none" stroke="${color}" d="${d}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${opacity(o)}/>`;
 const oval=(color,x,y,w,h=w,o)=>`<ellipse fill="${color}" cx="${x}" cy="${y}" rx="${w}" ry="${h}"${opacity(o)}/>`;
 const move=(x,y,body,s=1,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
 const group=(body,attr)=>`<g ${attr}>${body}</g>`;
 const paint=id=>'url(#~'+id+')';
 const stops=colors=>colors.map((entry,i)=>{
  const [color,alpha]=entry.split('/');
  return `<stop offset="${Math.round(i*100/(colors.length-1))}%" stop-color="${color}"${alpha?' stop-opacity="'+alpha+'"':''}/>`;
 }).join('');
 const linear=(id,colors,coords='x1="0" y1="0" x2="0" y2="1"')=>
  `<linearGradient id="~${id}" ${coords}>${stops(colors)}</linearGradient>`;
 const radial=(id,colors,coords='')=>`<radialGradient id="~${id}" ${coords}>${stops(colors)}</radialGradient>`;
 const clip=(id,body)=>`<clipPath id="~${id}">${body}</clipPath>`;
 const cropped=(id,body)=>group(body,'clip-path="'+paint(id)+'"');
 const blaze=(x,y,r)=>move(x,y,path('#fffcdb','M0 -10Q.4 -1 7 0Q.6 .6 0 10Q-.2 1 -7 0Q-.4 -.8 0 -10'),r);
 function random(seed){
  return n=>Math.floor(n*((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296))
 }
 // Use one path for a field of specks or stars to keep the scene graph small.
 function specks(rand,w,h,count,ink,size,alpha){
  return line(ink,repeat(count,i=>'M'+rand(w)+' '+rand(h)+'l'+(i%4?'.1 .1':'.8 -.3')),size,alpha)
 }
 let serial=0;
 function svg(uid,view,defs,art,fit){
  const prefix='swArt'+(++serial)+String(uid||'').replace(/[^A-Za-z0-9]/g,'')+'-';
  return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" width="100%" height="100%" viewBox="${view}" preserveAspectRatio="xMidYMid ${fit}"><defs>${defs}</defs>${art}</svg>`.replaceAll('~',prefix)
 }

 function diskBands(rand,colors){
  return repeat(22,i=>{
   const y=-84+i*8+rand(3),h=rand(7)+1,d=rand(8)+4;
   return path(colors[rand(colors.length)],`M-96 ${y}q46 ${d} 81 5t115 -8v${h}q-45 ${d} -100 10t-96 -5Z`,(rand(5)+3)/10)
  })
 }
 function crater(x,y,r){
  return move(x,y,oval('#ffe8b9',0,0,10,9,.52)+oval('#3f3b4d',-.5,-1.4,9,8,.83)+
   path('#9d8c80','M-6 2Q1 7 8 -2Q5 11 -6 2',.93),r/10)
 }
 function continent(id){
  if(id==='earth')return path('#26896f','M-97 -65L-12 -64L-20 -42L-45 -38L-39 -21L-66 -15L-63 7L-91 -4ZM-80 6L-56 10L-44 21L-34 26L-48 44L-55 69L-71 25Z')+
   path('#b1c866','M-18 -21L12 -16L28 -2L40 0L23 19L27 31L9 52L2 29L-4 15L-21 13L-33 1ZM-20 -27L-9 -37L-19 -42L-2 -55L9 -50L23 -68L91 -59L88 9L62 -6L52 9L40 -14L30 -15L18 -25L5 -20L-4 -28Z')+
   path('#3c9968','M-32 -1L31 0L18 22L17 34L9 43L-1 15L-20 11ZM1 -41L30 -62L88 -39L31 -32L26 -21L10 -37Z')+
   path('#ffe09a','M-28 -5L-15 -19L11 -15L25 -4L8 -5L-6 -9ZM26 -19L42 -11L32 -5Z',.94);
  if(id==='mars')return path('#9d3231','M-90 8Q-13 -7 39 18L16 21L44 25L12 24L-41 14ZM6 -74L75 -18L23 -31L-1 -53ZM-59 36L-34 31L-24 40L2 36L22 48L75 36L21 74L-50 64Z')+
   line('#ffb572','M-72 10L-42 14L-10 21L6 20L24 24M-13 15L-4 9L21 15',2,.8)+
   oval('#b03825',-40,-17,16,12,.66)+oval('#7c3330',-40,-20,6,3);
  if(id==='kepler')return path('#72c170','M-80 -40L-37 -57L-9 -37L-23 -20L-17 3L-38 8L-36 27L-63 39ZM24 -52L78 -64L64 -7L36 -12L54 16L28 50L11 41L-4 15L9 10L15 -18L-4 -25Z');
  return ''
 }
 function planet(id,uid){
  if(!Object.hasOwn(worlds,id))return '';
  const rand=random(1347+names.indexOf(id));
  const rock=id==='mercury',sat=id==='saturn',tilt=id==='uranus';
  const colors={
   mercury:['#a79994','#8f8688','#cfbfa7'],venus:['#ea8128','#ffd577','#fff2b8','#e15025'],
   earth:['#2385c7','#fffff2','#d6fcff'],mars:['#e76439','#ffad66','#ffac62'],
   jupiter:['#edb16e','#ffedde','#bd4431','#ffe296','#813443'],
   saturn:['#d7a460','#ffebbf','#ffe7ad','#a57647'],
   uranus:['#56ccd9','#b0faf6','#9aeee2'],neptune:['#3454db','#1c38bb','#719fff','#9ac7ff'],
   proxima:['#8f3149','#e35634','#ffa744','#ff7865'],kepler:['#117a9f','#c1ffe0','#fff6c6']
  }[id];
  const defs=clip('orb',oval('#fff',0,0,78))+
   radial('shade',['#fffac8/.49','#fcffff/0','#1a1442/.17','#060a2c/.83'],'cx=".32" cy=".24" r=".8"')+
   radial('edge',['#b8e9ff/0','#b8e9ff/0','#b8e9ff/0','#b8e9ff/.25','#eefcff/.69']);
  let surface=oval(colors[0],0,0,80);
  if(rock){
   surface+=repeat(28,i=>crater(rand(150)-75,rand(140)-70,rand(5)+1))+
    crater(-33,-19,19)+crater(24,24,15)+crater(39,-36,12)+crater(-15,34,10);
  }else{
   surface+=continent(id);
   const bands=diskBands(rand,colors.slice(1));
   surface+=group(bands,opacity(id==='earth'||id==='kepler'? 0.33:id==='mars'? 0.14:1));
   if(id==='earth'||id==='mars')surface+=path('#feffec','M-80 -74Q0 -51 34 -64L80 -86H-80ZM-61 77Q-7 61 68 77V90H-58Z');
   if(id==='earth'||id==='neptune'||id==='kepler')surface+=path('#fff','M-76 -13Q-37 -6 -8 -13Q-31 -3 -76 -13M-50 26Q-9 32 13 41Q-45 34 -50 26M-2 -39Q48 -24 68 -37Q51 -17 -2 -39',.87);
   if(id==='jupiter'||id==='neptune'){
    const storm=id==='jupiter'?'#b43821':'#172d91';
    surface+=move(23,18,oval(colors[1],0,0,25,13)+oval(storm,0,-1,20,10)+oval(colors[0],0,-1,11,5,.6)+line('#fff7d9','M-20 4C-34 -22 32 -20 22 1',2,.65),1,-9)
   }
  }
  const body=cropped('orb',group(surface,'transform="rotate('+(tilt?-82:rock?0:-10)+')"'))+
   oval(paint('shade'),0,0,78)+oval(paint('edge'),0,0,78,78,.35)+
   line('#fffbcc','M-74 19A76 76 0 0 1 35 -67',2,.62);
  if(!(sat||tilt))return svg(uid,'-84 -84 168 168',defs,body,'meet');
  function ring(front){
   return move(0,0,repeat(5,i=>line((sat?['#bc8850','#ffdb8e','#fff4c2','#c78963','#ffedb3']:['#9ff5fb','#dcfdff'])[sat?i:i%2],
    `M${-100-i*8} 0a${100+i*8} ${20+i*3} 0 0 ${front?0:1} ${200+i*16} 0`,sat?[8,7,5,1,2][i]:1,sat? 0.94:.62)),1,sat?-18:73)
  }
  return svg(uid,'-133 -133 266 266',defs,ring(false)+body+ring(true),'meet')
 }

 function moving(kind,body){return group(body,'class="~'+kind+'"')}
 function sun(x,y,r,hot){
  return move(x,y,oval(paint('corona'),0,0,r*4)+oval(hot,0,0,r)+
   moving('pulse',oval(hot,0,0,r+6,r+6,.18)+line(hot,`M${-r*4} 0H${r*4}`,1.4,.45)))
 }
 function stars(rand){
  return specks(rand,1200,400,115,'#d0e5ff',1.6,.7)+
   specks(rand,1200,400,190,'#fff9da',1,.67)+
   moving('pulse',repeat(21,()=>blaze(rand(1200),rand(380),.3+rand(5)/10)))
 }
 function moon(x,y,s,light,shadow,deg){
  return move(x,y,oval(light,0,0,24)+
   path(shadow,'M-15 -18A24 24 0 1 1 -16 17C6 24 21 -21 -15 -18',.85)+
   oval(shadow,-10,-5,4,3,.22)+oval(shadow,-7,7,2,2,.21),s,deg)
 }
 // Layered billows lit from above.
 function cloud(x,y,w,color,o){
  return move(x,y,group(
   path(color,'M-155 1L-122 -5Q-108 -22 -81 -16Q-65 -44 -37 -35C-4 -86 53 -51 52 -28Q94 -36 103 -13L158 -5L96 -1L68 7L-38 10Z')+
   path(color,'M-124 14Q-39 18 41 13L-19 19L-4 22L-81 20ZM95 8L192 3L126 10Z',.76),
   opacity(o)),w/300)
 }
 function vapor(rand,ink){
  return moving('drift',repeat(19,()=>{
   const y=95+rand(265),x=rand(1460)-130;
   return path(ink,`M${x} ${y}q${40+rand(170)} -17 ${180+rand(190)} -5l-82 3l41 3Z`,(rand(4)+1)/16)
  }))
 }
 function cloudBank(rand,y,amp,light,dark){
  let d='M-70 '+y;
  for(let x=-70;x<1210;){
   const w=48+rand(151),rise=rand(amp)+29;
   d+=`C${x} ${y-rise} ${x+w*.62} ${y-rise-rand(amp)} ${x+w} ${y-rand(amp)}`;
   x+=w
  }
  d+='V706H-70Z';
  return path(light,d)+move(0,6,path(dark,d))+move(0,11,path(light,d,.21))+
   repeat(13,i=>move(i*102-20,y-rand(38),path(light,'M-93 28L78 7L46 19L109 11L92 22Z',.29)))
 }
 function storm(x,y,w,light,shade,center){
  return move(x,y,oval(shade,0,0,295,70,.42)+
   path(light,'M-317 -15C-166 -151 343 -98 263 14Q207 83 33 65C318 32 279 -113 -98 -65Q-221 -50 -317 -15',.85)+
   path(light,'M-247 -28Q-309 24 -135 39C-325 2 -123 -88 36 -51C-221 -34 -197 38 -23 40Q179 55 228 -10C229 98 -249 114 -247 -28',.8)+
   oval(center,16,-4,127,34,.88)+
   path(shade,'M-140 -8C-27 -69 155 -40 154 -3C107 -35 -68 -24 -140 -8',.85)+
   path(light,'M-49 5C-34 29 118 24 133 -4Q128 51 -37 27L-120 14Q-9 22 -49 5',.74)+
   line(light,'M-293 -38C-155 -115 111 -117 214 -60M-185 66Q-42 118 193 53M-59 -6Q8 -19 47 -6Q5 -6 -15 0',3,.59),w/600,-8)
 }
 function saturnRings(){
  const d='M-100 349Q487 -94 1350 -110';
  return move(0,-3,line('#f8c6a1',d,102,.25)+
   repeat(12,i=>move(0,(i-5)*9,line(['#d28689','#ffb47d','#ffecc3','#fff2c1','#fffade','#ffa570'][i%6],d,[1,4,10,2,8,1][i%6],.84))))+
   move(0,68,line('#ffda8d',d,5,.9))+move(0,-72,line('#ffe89e',d,2,.72))
 }
 function aurora(ink){
  return moving('drift',path(paint('veil'),'M-120 18C103 470 276 -47 531 126S1009 251 1325 11V-100H-100Z')+
   line(ink,'M-120 18C103 470 276 -47 531 126S1009 251 1325 11',3,.55)+
   path(paint('veil'),'M-70 -100Q-27 353 391 116T1280 112V-100Z',.47))
 }
 function sky(id,rand,colors){
  const [,horizon,halo,light,far,mid,,dark]=colors;
  const base=path(paint('sky'),'M0 0H1200V675H0Z');
  const starlit=['mercury','saturn','uranus','proxima','kepler'].includes(id);
  const haze=vapor(rand,light);
  const s=base+(starlit?stars(rand):'');
  switch(id){
   case 'mercury':return s+sun(306,198,53,light)+line(halo,'M112 205H778',1,.33);
   case 'venus':return s+sun(362,209,39,light)+haze+
    moving('drift',cloud(881,192,544,'#fca638',.7)+cloud(127,244,464,'#ffce59',.67))+
    path('#fe9534','M-20 184Q220 213 509 123Q220 224 -20 214ZM19 271Q337 224 743 244Q489 243 114 280Z',.61);
   case 'earth':return s+sun(405,181,31,light)+moving('drift',cloud(63,146,334,'#fffdf5',.94)+
    cloud(526,256,273,'#fff5cc',.9)+cloud(1010,178,461,'#fff9d6',.86))+
    repeat(6,i=>move(230+i*21,198+rand(26),line(mid,'M-7 -4Q-2 -4 0 0Q1 -6 8 -7',2,.94),.6+rand(9)/10));
   case 'mars':return s+sun(408,196,24,light)+haze+
    moon(209,151,.59,'#ffd9a5',dark,17)+moon(759,216,.28,'#ffcb94',dark,-13);
   case 'jupiter':return s+haze+storm(380,248,747,'#ffcd87',mid,'#ad3037')+
    moving('pulse',path('#fff9d1','M258 269L204 329L228 320L178 387L211 311L191 319ZM718 250L695 276L707 277L677 314L698 281L684 279Z'));
   case 'saturn':return s+saturnRings()+moon(426,173,1.72,'#ffc274',dark,38)+
    moon(273,121,.54,'#ffebce',mid,42)+sun(146,291,24,light)+haze;
   case 'uranus':return s+aurora(halo)+moon(323,221,1.13,'#d6ffea',mid,7)+haze+
    line('#bcfff4','M308 -50Q-143 364 395 469M318 -50Q-115 335 409 466',2,.56);
   case 'neptune':return s+haze+storm(363,240,640,'#94e5ff',mid,'#142d79')+
    moving('drift',repeat(13,i=>move(rand(1330)-250,109+i*23,path(light,'M0 21L295 -11L133 12L181 9L96 20Z',.58))));
   case 'proxima':return s+sun(351,206,84,light)+
    moving('pulse',line('#ffbc57','M266 184C180 117 202 260 286 255M413 149Q493 173 435 214',4,.78)+
     line('#ffe78d','M394 138Q461 95 423 178M276 240Q196 187 290 159',2,.72))+
    path('#ff6350','M251 182Q321 207 457 190L355 210L255 194ZM259 241L466 213L419 238Z',.32)+
    moon(506,154,.45,horizon,dark,36);
   case 'kepler':return s+aurora(halo)+sun(405,206,28,light)+
    move(0,-15,repeat(4,i=>move(120+i*75,100+rand(60),line('#b1e8ff','M0 7l58 -27',1,.5)+blaze(0,7,.35))));
  }
 }

 // A jagged skyline, alternating facets lit from the left.
 function ridge(rand,y,height,shade,highlight){
  let face='',top='M-100 '+y;
  for(let i=0;i<11;i++){
   const x=i*130-100,w=29+rand(80),peak=y-rand(height)-14;
   top+='L'+(x+w/2)+' '+(peak+24)+'L'+(x+w)+' '+peak+'L'+(x+w+8)+' '+(peak+2)+'L'+(x+130)+' '+y;
   face+=`M${x+w} ${peak}l8 2l${rand(21)-16} 23l${rand(41)-39} 7L${x+20} ${y}H${x}L${x+w/2} ${peak+24}Z`;
  }
  return path(shade,top+'V650H-100Z')+path(highlight,face,.47)
 }
 function mesa(x,y,s,stone,shade,lit){
  return move(x,y,path(stone,'M-66 0L-43 -31L-34 -87L-21 -92L-13 -140L38 -140L45 -105L57 -92L62 -25L102 0Z')+
   path(shade,'M3 -137L37 -139L45 -105L57 -92L62 -25L102 0H-58L-5 -27L16 -87L-6 -88L8 -104Z')+
   path(lit,'M-43 -31L-34 -87L-21 -92L-13 -140L38 -140L2 -133L-9 -111L-10 -94L20 -91L-25 -81Z',.9)+
   line(lit,'M-19 -109L35 -112M-37 -57L52 -61M-44 -25L37 -30',3,.35),s)
 }
 function palm(x,y,s){
  return move(x,y,path('#216058','M-5 0Q13 -61 0 -114L5 -122Q29 -59 11 0Z')+
   repeat(6,i=>move(1,-116,path(i%2?'#2d9769':'#0e664e','M0 0Q-18 -47 -76 -8L-53 -12L-57 -7L-37 -15L-41 -9Q-18 -14 0 0'),i>2?-1:1,(i%3-1)*43+(i>2?12:0))),s)
 }

 function plains(id,rand,colors){
  const [,sky,shine,light,far,mid,land,dark]=colors;
  if(id==='earth'){
   return path('#57a1b3','M51 401L188 355L257 334L330 275L449 354L578 407Z')+
    path('#3c738f','M330 275L449 354L578 407H433L396 369L365 363Z')+
    path('#fffcf2','M251 348L330 275L414 345L353 313L364 331L326 312L300 336L310 313Z')+
    ridge(rand,420,49,mid,land)+path('#27b3c5','M0 402H1200V563H0Z')+
    moving('drift',repeat(38,()=>line('#d4fff1','M'+rand(1200)+' '+(404+rand(81))+'h'+(rand(118)+9),1+rand(3),.63)))+
    path('#fff2c3','M0 385Q239 454 420 475Q313 459 532 477Q834 513 1200 396V660H0Z')+
    palm(153,463,1.15)+palm(59,429,.85)+palm(953,458,.73)+
    path('#269568','M0 444Q242 516 601 493Q934 459 1320 448V675H0Z')
  }
  let scene=ridge(rand,407,68,far,sky);
  if(id==='mars'){
   scene+=mesa(155,417,1.47,'#c05537','#842843','#ffb15a')+
    mesa(250,422,.86,'#ce4b2f',mid,'#ffb968')+mesa(840,431,1.13,land,mid,'#ffb150')+
    mesa(742,434,.52,land,mid,'#ffb150');
   scene+=moving('drift',move(532,395,path('#ffcb96','M-80 -96Q45 -68 -31 -58Q11 -45 -45 -40Q-6 -22 -25 -17L4 4L-13 -17Q-1 -28 -22 -36Q34 -55 -14 -56Q80 -73 124 -101Q53 -82 -80 -96',.59)));
  }else if(id==='venus'){
   scene+=moving('drift',path('#914033','M250 267C256 240 219 248 233 227Q179 245 141 217L-96 200Q45 135 128 182Q235 160 270 224Q284 249 250 267',.59))+
    path(mid,'M0 378Q176 345 225 266L283 260Q310 320 566 395L744 420H0Z')+
    path('#ff9433','M226 266Q248 253 283 260L308 291L260 271L242 280L193 305Z')+
    line('#ffad3f','M269 269L290 303L279 312L311 320L339 342L409 362',4,.88)
  }
  scene+=ridge(rand,460,55,mid,land)+path(land,'M0 468Q748 390 1200 452V675H0Z');
  if(id==='mercury'){
   for(const [x,y,w] of [[186,451,143],[749,464,194],[441,487,69],[24,486,118]]){
    scene+=oval(light,x,y,w,w*.13,.68)+oval(mid,x-2,y-4,w*.98,w*.126)+
     oval(dark,x-w*.23,y-6,w*.7,w*.08)+oval(land,x-1,y+3,w*.64,w*.04)
   }
  }
  return scene+path(dark,'M0 480Q267 541 674 494L1234 451V612H0Z',.4)+
   moving('drift',path(shine,'M-100 461Q381 430 747 472L449 456L72 492Z',.16))
 }
 function boulder(x,y,w,ink,lit,bright){
  return move(x,y,path(ink,'M-38 3L-24 -22L0 -31L22 -19L31 4Z')+
   path(lit,'M-38 3L-24 -22L0 -31L-6 -13L7 -6Z')+
   path(bright,'M-24 -22L0 -31L22 -19L-6 -13Z',.7),w/64)
 }
 function ground(id,rand,colors){
  const [,,shine,light,,mid,land,dark]=colors;
  const green=id==='earth';
  const silhouette='M-8 493L132 489L390 511L575 498L930 508L1210 477V680H-8Z';
  let body=path(paint('land'),silhouette)+path(paint('grain'),silhouette)+
   path(dark,'M-2 550L200 564L258 581L538 602L410 605L-2 581ZM1200 543L917 579L993 589L712 617L1200 579Z',.22)+
   move(0,505,specks(rand,1188,48,78,dark,2,.26));
  for(let i=0;i<33;i++){
   const x=rand(1240)-15,y=484+rand(40),r=5+rand(26),sx=rand(4);
   body+=oval(dark,x+r*.7,y,r*1.1,r/9,.54)+boulder(x,y,r,sx?mid:dark,land,light)
  }
  body+=path(dark,'M0 486L82 509L194 578L371 615L465 638L605 630L848 612L967 593L1068 556L1210 531V688H0Z',.77)+
   path(dark,'M0 539L175 589L219 612L563 660L852 645L1076 586L1200 564V680H0Z');
  if(green){
   for(const x of [13,69,86,162,209,294,810,963,1071,1104,1191]){
    body+=move(x,610+rand(63),repeat(5,i=>move(0,0,path(i%2?mid:land,'M0 0Q-64 -38 -38 -98Q0 -61 0 0'),1,i*36-60)),.4+Math.abs(x-606)/850)
   }
  }else{
   for(const [x,y,w] of [[6,570,219],[148,605,124],[245,633,93],[342,652,64],[809,650,94],[999,616,175],[1179,573,212]]){
    body+=boulder(x,y,w,dark,mid,land)
   }
   body+=line(shine,'M417 619L479 605L532 614L548 602L597 603M178 547L202 543L245 555L294 552',2,.32);
   body+=move(0,498,specks(rand,1200,92,58,light,2,.42))
  }
  return body
 }

 function orbit(id){
  return path(paint('planet'),'M-91 629Q536 46 1304 468V686H-91Z')+
   line('#faffee','M-91 629Q536 46 1304 468',3,.79)+
   line('#ffebe5','M-91 619Q536 36 1304 458',8,.22)+
   line('#fcc8de','M-91 601Q536 18 1304 440',4,.17)+
   path('#fffbd9','M184 434Q451 328 586 359Q388 369 184 434M389 418Q522 361 855 353L723 371L764 377Q572 371 389 418M-10 586Q154 448 626 418Q192 487 9 585',.37)+
   path('#111139','M374 578Q528 294 1061 383L1258 460V670Z',id==='kepler'? 0.4:.68)
 }
 function weatherProbe(x,y,skin){
  const cable='#292944',cloth='#fff4d3';
  return moving('drift',move(x,y,
   line(cable,'M-14 0L-7 31H8L15 0M0 -7V30',2)+
   path(cloth,'M-15 14C-70 -57 -11 -101 27 -69Q62 -45 15 14Z')+
   path(skin,'M-18 -71Q-45 -30 -9 14H-16Q-58 -43 -18 -71M7 -77Q30 -45 0 14H13Q56 -47 7 -77')+
   path('#522441','M-35 -30Q-7 13 35 -44Q34 -17 15 14H-15Z',.37)+
   path(cable,'M-15 30H15V45H-15ZM-5 47H5V52H-5ZM-17 11H17V17H-17Z')+
   line(skin,'M-10 33H11',3)+moving('pulse',oval('#baffec',1,39,3)),.68,8))
 }
 function satellite(x,y,s){
  const wings=repeat(2,i=>move(0,0,
   path('#dbb7df','M18 -9H62V12H18Z')+path('#555495','M20 -7H60V10H20Z')+
   line('#a68bbb','M29 -7V10M39 -7V10M49 -7V10M19 2H60',1.7),i?1:-1));
  return moving('drift',move(x,y,line('#91b2ca','M-43 2H43',5)+wings+
   path('#f69059','M-11 -16H12V15H-11Z')+path('#fff8c7','M-11 -16H2V15H-11Z')+
   line('#eac8ec','M4 -16L5 -32M-5 12L-5 23',3)+
   path('#a487be','M-19 28Q-4 7 12 28Z')+moving('pulse',oval('#c4ffff',5,-32,4)),s,-18))
 }
 function windsock(x,y,s){
  const stripes=path('#f1f6ff','M0 -115L48 -126L104 -121L104 -107L49 -103L0 -77Z')+
   path('#fe6941','M0 -115L16 -119V-85L0 -77ZM32 -122L48 -126L49 -103L32 -94ZM64 -125L78 -123V-105L64 -104ZM93 -122L104 -121V-107L93 -106Z')+
   path('#102957','M0 -96L47 -113L104 -113L104 -107L49 -103L0 -77Z',.27);
  return move(x,y,line('#213354','M-18 0V-122M-18 -97L5 -115L5 -77L-18 -97',4)+
   stripes+oval('#9c2b30',0,-96,5,19)+moving('pulse',oval('#ffd04f',-18,-122,7)),s)
 }
 function relay(x,y,s,accent,light){
  return move(x,y,path('#162446','M-47 0L-40 -42H-13L-9 -120H9L14 -42H38L44 0Z')+
   path(accent,'M-10 -88L-5 -120H6L14 -8H-15ZM-43 -40H-17L-19 -15H-49Z')+
   line('#112642','M0 -120L-27 -184',8)+
   move(-12,-135,path('#142336','M-70 0Q0 100 70 0Z')+
    path('#d4e2ee','M-68 -1Q0 78 68 -1Z')+oval(accent,0,0,72,15)+
    oval('#3e6274',0,0,68,11)+line('#cadae6','M-41 5L0 -43L28 8M0 -42V8',3)+
    moving('pulse',oval(light,0,-43,7)),1,-18)+
   line('#b6ffff','M-34 -36H-27M-35 -28H-28',4),s)
 }
 function deck(accent,light,dark){
  const rail=repeat(12,i=>move(i*115-39,465,
   path('#0f253b','M0 0V-69H13V0Z')+path('#a2ccd6','M3 0V-67H9V0Z')+
   path('#76cbd6','M11 -57H113V-8H11Z',.23)+line('#0c3344','M10 -63H116',5)+line('#e1fcf9','M10 -65H116',2)+
   line('#e1fcf9','M19 -54L49 -54L17 -22Z',1,.52)));
  const seams=repeat(14,i=>line('#224052',`M${i*100-50} 471l${(i-6)*22} 99`,2,.68));
  const vents=repeat(9,i=>move(i*146,587,
   path('#0e243f','M-56 5H50L63 26V51H-72V26Z')+
   line('#314e66','M-57 9H49M-62 19H53M-67 29H58M-69 39H60',4)+
   path(accent,'M-67 3L-76 18L-82 18L-74 3Z')+
   moving('pulse',line(light,'M-16 0H20',4))));
  return rail+path('#13233a','M0 454H1200V647H0Z')+
   path(accent,'M0 461H1200V469H0Z')+path(paint('plate'),'M0 474H1200V565H0Z')+
   seams+line('#23435b','M0 503H1200M0 553H1200',2)+
   line('#badeeb','M0 505H1200M0 555H1200',2,.7)+
   path('#192e45','M0 514H222L176 545H0ZM1200 514H1010L1060 545H1200Z',.79)+
   repeat(7,i=>move(i*31,517,path(accent,'M0 0H18L-14 24H-32Z')))+
   repeat(7,i=>move(1200-i*31,517,path(accent,'M0 0H-18L14 24H32Z')))+
   path(accent,'M0 568H1200V575H0Z')+vents+
   repeat(8,i=>move(i*157,636,oval(accent,0,3,47,8)+oval(light,0,6,34,6)+
    path(accent,'M-37 5L-56 47H56L37 5Z',.19)+line(light,'M-18 8L-24 48M18 8L25 48',5,.53)))+
   path(dark,'M0 675V576L56 592L96 675ZM1200 675V574L1134 596L1110 675Z')
 }
 function scene(id){
  if(!Object.hasOwn(worlds,id))return '';
  const n=names.indexOf(id),rand=random(3271+n*132),colors=worlds[id];
  const [zenith,horizon,halo,light,far,mid,accent,dark]=colors;
  const defs=linear('sky',[zenith,horizon,horizon],'x1="0" x2="0" y1="0" y2="1.29"')+
   radial('corona',[light,halo+'/.55',halo+'/.18',halo+'/0'])+
   linear('land',[accent,mid,dark])+linear('veil',[halo+'/0',halo+'/.13',halo+'/.59'])+
   linear('plate',['#b7dae4','#7995ac','#658396','#47627f'])+
   linear('planet',[halo,far,mid,dark])+
   '<pattern id="~grain" width="164" height="91" patternUnits="userSpaceOnUse">'+
   specks(rand,164,91,111,'#ffe5be',1,.19)+specks(rand,164,91,92,'#1a1231',1.4,.15)+'</pattern>'+
   `<style>
   @media (prefers-reduced-motion:no-preference){
    .~pulse{animation:~beacon 3.8s ease-in-out infinite alternate}
    .~drift{animation:~wind 19s ease-in-out infinite alternate}
   }
   @keyframes ~beacon{from{opacity:.4}to{opacity:1}}
   @keyframes ~wind{from{transform:translateX(-14px)}to{transform:translateX(22px)}}
   </style>`;
  let art=sky(id,rand,colors);
  if(n<4){
   art+=plains(id,rand,colors)+ground(id,rand,colors);
  }else{
   if(n>=8)art+=orbit(id);
   else art+=cloudBank(rand,416,41,light,far)+cloudBank(rand,471,56,accent,mid)+
    cloudBank(rand,590,54,far,dark)+cloudBank(rand,691,49,accent,mid);
   if(id==='saturn')art+=weatherProbe(597,242,'#f26647');
   if(id==='uranus')art+=weatherProbe(129,179,'#23b5cf');
   if(id==='proxima')art+=satellite(642,250,.59);
   if(id==='kepler')art+=satellite(203,177,.87);
   art+=id==='neptune'||id==='jupiter'?windsock(66,465,1.07):relay(71,465,.74,accent,light);
   art+=relay(1115,461,.89,accent,light)+deck(accent,light,dark)
  }
  art+=path(paint('grain'),'M0 0H1200V675H0Z',.5);
  return svg(id,'0 0 1200 675',defs,art,'slice')
 }
 return Object.freeze({scene,planet})
})();
