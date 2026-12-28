'use strict';
// Each collection has ten silhouettes. The units digit selects the cut and
// the tens digit selects the palette. The first set is Santiago's original.
window.WardrobeArt=(()=>{
 const ink='#352633',skin='#de8952';
 const styles={
  outfit:[
   ['Chaqueta','Overol','Sudadera','Traje espacial','Explorador','Piloto','Marinero','Bata de ciencia','Capa','Camiseta'],
   ['Jacket','Overalls','Hoodie','Space suit','Explorer','Racer','Sailor','Lab coat','Cape','Jersey'],
   ['Jaqueta','Macacão','Moletom','Traje espacial','Explorador','Piloto','Marinheiro','Jaleco','Capa','Camiseta']
  ],
  hair:[
   ['Mechones','Rizos','Puntas','Flequillo','Ondas','Trenzas','Coleta','Corte corto','Cresta','Afro'],
   ['Tousled','Curls','Spikes','Bangs','Waves','Braids','Ponytail','Crew cut','Mohawk','Afro'],
   ['Despenteado','Cachos','Espetado','Franja','Ondas','Tranças','Rabo de cavalo','Corte curto','Moicano','Afro']
  ],
  accessory:[
   ['Gafas','Gorra','Cinta','Audífonos','Corona','Gorro','Sombrero','Casco','Linterna','Alas'],
   ['Goggles','Cap','Headband','Headphones','Crown','Beanie','Sun hat','Helmet','Headlamp','Wings'],
   ['Óculos','Boné','Faixa','Fones','Coroa','Gorro','Chapéu','Capacete','Lanterna','Asas']
  ]
 };
 const themes=[
  ['Taller','Mango','Galaxia','Selva','Glaciar','Volcán','Limón','Arrecife','Noche','Aurora'],
  ['Workshop','Mango','Galaxy','Jungle','Glacier','Volcano','Lemon','Reef','Night','Aurora'],
  ['Oficina','Manga','Galáxia','Selva','Geleira','Vulcão','Limão','Recife','Noite','Aurora']
 ];
 const hairNames=[
  ['Castaño','Negro','Rubio','Cobre','Azul','Plata','Violeta','Verde','Rosa','Turquesa'],
  ['Chestnut','Black','Blond','Copper','Blue','Silver','Purple','Green','Pink','Turquoise'],
  ['Castanho','Preto','Loiro','Cobre','Azul','Prata','Violeta','Verde','Rosa','Turquesa']
 ];
 // Coat, shade, shirt, trim, pants, shadow, boots, headpiece, detail.
 const fabrics=[
  ['#267c94','#1b546c','#f3a934','#ffbb42','#324870','#283454','#bb5034','#ffbb4b','#146278'],
  ['#fb8a26','#c65015','#ffe77d','#fff5d0','#3f646c','#294953','#238869','#f77d2f','#ffec97'],
  ['#8b5bdb','#5137a9','#51e2ee','#fda6df','#49356a','#37244d','#fa6ca6','#a77af9','#54f0eb'],
  ['#23a866','#177667','#f6dc68','#c6f298','#344a40','#273c39','#aa6548','#2cc06d','#ffe870'],
  ['#dbf1ff','#71add2','#4284bc','#78f7fb','#6985bb','#38619d','#46588d','#d7f8ff','#3e8ac3'],
  ['#e74036','#a0253a','#ffba55','#fff3cd','#504252','#332738','#e85731','#ed403f','#ffdc7a'],
  ['#d2e547','#729d35','#38857a','#fff4b1','#47607a','#303c65','#e89126','#c7f44c','#11897d'],
  ['#22d6d2','#198ba7','#ff6b4b','#ffdc9a','#28498b','#253462','#eb6339','#3ce2e4','#ff745c'],
  ['#424162','#242c49','#f7cf4e','#76e9fe','#435461','#253745','#756b8f','#464468','#83eeff'],
  ['#f65ba1','#bc3976','#6f4bc4','#f6e896','#575087','#373761','#8153e1','#fc69a1','#f6eb90']
 ];
 const dyes=[
  ['#4c2b25','#91502e'],['#251e30','#544762'],['#f1af38','#fff390'],['#bf4a24','#ff9d4e'],['#255ec9','#6db7ff'],
  ['#b0c6d8','#f4ffff'],['#853fc3','#ce90ff'],['#218654','#86e689'],['#e24e92','#ffafd1'],['#087f94','#59efee']
 ];
 const valid=id=>Number.isInteger(id)&&id>=0&&id<100?id:0;
 const tone=id=>Math.floor(valid(id)/10);
 function name(category,id,locale){
  const lang=locale==='pt-BR'?2:locale==='en-US'?1:0;
  return styles[category][lang][valid(id)%10]+' · '+(category==='hair'?hairNames:themes)[lang][tone(id)]
 }
 function swatches(look={}){
  const cloth=fabrics[tone(look.outfit)];
  return {hair:dyes[tone(look.hair)][0],outfit:cloth[0],shade:cloth[1],shirt:cloth[2],accent:cloth[3],accessory:fabrics[tone(look.accessory)][7]}
 }

 // All paths are fixed artwork. Cache their geometry for walking frames.
 const paths=new Map();
 function brushes(c){
  function stroke(d,color,border=ink,w=3){
   if(!paths.has(d))paths.set(d,new Path2D(d));
   const p=paths.get(d);
   if(color){c.fillStyle=color;c.fill(p)}
   if(border){c.lineWidth=w;c.strokeStyle=border;c.lineCap='round';c.lineJoin='round';c.stroke(p)}
  }
  function oval(x,y,w,h,color,border=ink,thickness=3){
   c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill();
   if(border){c.lineWidth=thickness;c.strokeStyle=border;c.stroke()}
  }
  return {stroke,oval}
 }
 const cuts=[
  ['M-31 63Q-45 45-33 30L-42 29Q-35 13-19 14L-21 6Q5 9 18 17L32 13Q50 18 44 35L49 40Q45 50 31 47L24 35Q16 46-8 46L-21 66Z',
   'M-29 28Q-14 15 3 23M22 25Q36 20 37 30'],
  ['M-30 65Q-46 64-41 49C-54 34-38 23-31 24Q-28 8-12 13Q2 1 15 14Q34 6 38 24C57 25 52 49 39 49Q31 53 22 44Q11 56-1 44Q-16 57-21 47Q-17 62-30 65Z',
   'M-35 41q0-12 12-10M-18 24q7-8 13 0M4 20q6-7 12 0M23 31q8-8 13 2'],
  ['M-25 65L-43 49L-36 46L-49 23L-30 28L-34 9L-12 20L-4 6L8 20L26 9L24 21L45 14L41 30L52 35L36 51L26 40L13 50L5 37L-10 46L-14 39Z',
   'M-35 35L-25 41M-18 27L-13 32M-2 19L1 26M18 27L24 22M31 35L38 32'],
  ['M-34 66Q-49 35-24 18C-3 4 52 8 46 47L28 44L24 36L23 45L-3 45L-9 37L-11 46L-20 46L-20 65Z',
   'M-26 36Q-22 23-9 21M1 18Q21 15 33 26M-28 47V54'],
  ['M-31 66C-53 36-23 14-3 14C15 16 31 5 44 10Q58 26 38 39Q9 54-20 41L-17 57L-22 68Z',
   'M-30 34Q-22 20-3 23Q23 25 39 17M0 34Q20 36 30 29'],
  ['M-22 66Q-23 75-34 74Q-44 77-42 64Q-53 60-45 50Q-50 39-43 34Q-45 22-33 23Q-25 10-15 14Q0 4 8 13Q24 6 30 18Q44 14 44 28Q53 40 40 50Q28 46 22 38Q9 49-7 42Q-24 46-22 66Z',
   'M-35 29Q-40 42-38 63M-23 24Q-30 34-29 51M-10 20Q-3 32-9 36M4 19Q6 29 0 39M19 22Q26 31 22 36M32 26L37 38'],
  ['M-28 27Q-57 7-63 34Q-70 53-56 68Q-76 83-40 95Q-45 77-37 64L-34 45Q-30 59-21 65L-17 43Q18 48 31 29L42 45Q48 14 17 13Q-16 7-28 27Z',
   'M-48 34Q-57 34-55 49M-30 35L-17 26Q-3 18 15 20M-49 81L-52 76'],
  ['M-29 61L-35 36Q-31 17-14 17Q21 14 34 22Q42 29 40 40L30 36H-9L-19 45L-22 61Z',
   'M-26 33L-23 27M-13 28L-11 24M-2 28L1 24M9 28L12 24M21 28L23 25'],
  ['M-27 61Q-38 42-28 26L-18 23L-9 14L0 17L6 7L15 13L25 6L32 15L44 13L41 24L49 27L41 46Q32 49 23 34L-3 34L-17 43L-21 61Z',
   'M-25 35L-17 30M4 25L10 16M18 23L24 14M29 27L36 20'],
  ['M-22 64Q-38 74-43 60Q-58 56-52 41Q-59 26-44 20Q-39 8-24 14Q-16 3-3 11Q10 3 19 12Q37 5 41 18Q59 17 54 34Q64 47 45 54Q35 55 27 43Q15 49 3 42Q-5 52-17 44Z',
   'M-43 37Q-48 29-36 28M-30 24Q-24 17-18 22M-13 18Q-8 15-3 20M5 21Q8 14 14 19M23 24Q30 16 34 25M39 31Q48 26 46 38']
 ];
 function headGear(look,{stroke,oval}){
  const cut=valid(look.hair)%10,[hair,highlight]=dyes[tone(look.hair)];
  stroke(cuts[cut][0],hair);
  stroke(cuts[cut][1],null,highlight,4);
  if(cut===6)stroke('M-39 25L-37 47Q-30 47-29 36L-30 26Z','#ffa729',ink,2);
  const [color,trim]=fabrics[tone(look.accessory)].slice(7);
  switch(valid(look.accessory)%10){
   case 0:
    stroke('M-31 48Q-2 34 43 41',null,'#2f4858',8);
    for(const x of [-1,28]){
     oval(x,39,14,13,color);oval(x,39,9,8,trim);stroke('M'+(x-5)+' 40l6 -6',null,'#abf8ff',3)
    }
    break;
   case 1:
    stroke('M-43 37C-49-3 39-4 42 29Z',color);
    stroke('M-18 33Q-16 12 5 10M7 10Q31 14 33 30',null,trim,3);
    stroke('M-7 30Q57 17 68 33Q63 40 30 40Z',trim);
    oval(4,10,5,3,color,ink,2);
    break;
   case 2:
    stroke('M-30 36Q-49 22-62 29L-52 42L-67 54Q-52 58-32 44Z',trim);
    stroke('M-40 34Q3 25 46 29L46 43Q8 39-37 50Z',color);
    stroke('M-32 42Q0 34 39 36',null,trim,4);
    oval(-39,42,6,7,color);
    break;
   case 3:
    stroke('M-36 54C-45 4 42-8 45 51',null,ink,11);
    stroke('M-36 54C-45 4 42-8 45 51',null,color,6);
    oval(44,50,7,10,trim);
    oval(-34,57,15,20,color);
    oval(-35,57,9,13,trim,ink,2);
    stroke('M-35 50V63M-39 54V59M-31 55V60',null,'#fff',2);
    break;
   case 4:
    stroke('M-25 38L-33 13L-10 24L3 7L19 24L42 11L36 38Q4 31-25 38Z',color);
    stroke('M-18 30Q3 27 32 30',null,'#fff1b3',3);
    stroke('M3 18L11 26L3 34L-5 26Z',trim,ink,2);
    break;
   case 5:
    stroke('M-41 39C-41 4 25 0 40 24L46 37Z',color);
    stroke('M-18 30Q-11 16 1 14M16 17L24 27',null,trim,3);
    oval(0,14,10,7,trim);
    stroke('M-45 33Q-3 23 48 28L49 42Q-2 39-43 49Z',trim);
    stroke('M12 31H25V39H12Z',color,ink,1.8);
    break;
   case 6:
    stroke('M-37 30L-28 10Q-17 7 3 13Q26 5 35 11L41 31Z',color);
    stroke('M-35 24Q0 20 39 23L41 33H-39Z',trim);
    stroke('M-64 22Q-58 35-30 32L38 30Q56 30 63 21Q72 46 38 40Q-5 37-40 47Q-65 48-64 22Z',color);
    break;
   case 7:
    stroke('M-42 51Q-55 9 0 8Q44 4 48 39H39L32 31L-17 42L-21 62L-40 60Z',color);
    stroke('M-17 12Q-7 26-10 39L-3 38Q4 22-1 8Z',trim,ink,2);
    stroke('M0 30Q25 26 44 27L54 37L0 39Z',trim);
    oval(-31,50,10,9,trim,ink,2);
    oval(-31,50,4,4,'#ebffff',null);
    break;
   case 8:
    stroke('M-41 31Q0 23 44 27L46 37Q-5 36-37 46Z',trim);
    stroke('M3 22H29V41H3Z',color);
    oval(21,31,12,12,color);oval(22,31,7,7,'#fff8b4',ink,2);
    stroke('M22 15V8M36 17L42 11M7 17L1 11',null,'#ffdf6f',3);
    break;
   case 9:
    stroke('M-38 39Q0 24 46 36',null,ink,10);
    stroke('M-38 39Q0 24 46 36',null,trim,5);
    stroke('M-23 38L-65 11Q-69 21-57 27L-67 27Q-62 38-51 39L-58 42Q-47 51-31 46Z',color);
    stroke('M-53 28L-34 40',null,'#fff5ca',3);
    oval(-29,42,10,10,trim);
    stroke('M-28 35L-35 44L-29 43L-30 49L-22 40H-28Z','#fff5bd',null);
  }
 }
 function drawHeadGear(c,look={}){
  c.save();headGear(look,brushes(c));c.restore()
 }
 function draw(c,look={},{step=0,walking=false,heading=1,bend=0}={}){
  const tools=brushes(c),{stroke,oval}=tools;
  const style=valid(look.outfit)%10;
  const [coat,shade,shirt,trim,pants,shadow,shoe]=fabrics[tone(look.outfit)];
  const white='#fff6de';
  c.save();
  c.lineCap=c.lineJoin='round';
  if(!bend)oval(82,193,56,7,'#381b1380',null);
  const swing=(walking?Math.sin(step)*.49:.025)*(1-bend);
  c.translate(82,walking?-4*Math.abs(Math.cos(step)):0);c.scale(heading,1);
  function leg(side){
   const cloth=side===1?pants:shadow;
   const fabric=style===3?side===1?white:'#b7ced6':style===5?side===1?coat:shade:cloth;
   c.save();c.translate(side*12,136);c.rotate(side*swing-bend*(side>0?.86:.13));
   if(bend){
    stroke('M-12 -9L12 -9L11 23L-11 23Z',fabric);
    c.translate(0,19);c.rotate(bend*(side>0?1.16:.77));c.translate(0,-19)
   }
   stroke(bend?'M-11 19Q0 12 11 19L10 39L-11 39Z':'M-12 -9L12 -9L10 39L-11 39Z',fabric);
   if(style===9)stroke('M-11 21H11V40H-11Z',white,ink,2);
   if(style===1||style===3||style===4)stroke('M-7 18H8V27H-7Z',style===4?shirt:shade,ink,2);
   if(style===3||style===8||style===9)stroke('M-11 29H11V37H-11Z',coat,ink,2);
   if(style===5)stroke('M-6 20V36',null,trim,4);
   stroke('M-10 36L10 36Q12 42 20 43Q25 45 23 54H-12Z',shoe);
   stroke('M-12 49H23V55H-12Z','#ffedc1',ink,2);c.restore()
  }
  function arm(side){
   c.save();c.translate(23*side,97);c.rotate(-side*(swing+.18+bend*.68));
   const sleeve=style===1?shirt:style===3||style===7?white:coat;
   oval(0,43,9,11,style===3?shade:skin);
   stroke('M-10 0Q-2 -10 9 -2L10 35L-10 35Z',sleeve);
   stroke('M-10 30H10V37H-10Z',trim);
   if(style===1||style===3||style===7)stroke('M-9 9H9V18H-9Z',coat,ink,2);
   if(style===5||style===6||style===9)stroke('M-7 7H7M-7 15H7',null,white,3);
   c.restore()
  }
  if(style===8)stroke('M-15 91Q-50 94-62 148Q-53 139-47 157Q-28 142-22 153L21 133Z',shade);
  leg(-1);leg(1);arm(1);
  stroke('M-24 96Q-13 81 15 89L27 136L-27 136Z',shade);
  if(style===3||style===4||style===0){
   stroke('M-23 99Q-34 87-40 102V127Q-39 139-21 133Z',style===3?'#bbd5db':'#b9703c');
   if(style===3)stroke('M-40 111H-29V120H-40Z',coat,ink,2)
  }
  switch(style){
   case 0:
    stroke('M-12 95L4 110L16 94L13 134L-8 134Z',shirt);
    stroke('M-1 106L16 85Q1 80-17 88Z','#ef7240');
    break;
   case 1:
    stroke('M-16 90H19L24 133H-16Z',shirt);
    stroke('M-13 89L-6 89L-3 104H12L13 89H20L23 135H-15Z',coat);
    oval(-6,107,3,3,trim,ink,1.5);oval(16,107,3,3,trim,ink,1.5);
    stroke('M-6 114H16V124L6 129L-5 124Z',shade,ink,2);
    stroke('M-2 119H11',null,trim,2);
    break;
   case 2:
    stroke('M-17 92H18Q29 111 25 137H-20Z',coat);
    stroke('M-30 83L24 88Q31 99 7 104Q-32 109-30 83Z',shade);
    stroke('M-6 101V113M18 103V111',null,white,2.6);
    stroke('M4 103L-4 120H4L1 132L17 113H9L14 103Z',trim,ink,1.6);
    break;
   case 3:
    stroke('M-18 91L20 89L26 134H-20Z',white);
    stroke('M-19 92Q2 99 21 92L22 101H-17Z',coat);
    stroke('M-9 105H20V122H-9Z',shade,ink,2);
    oval(-2,114,3,3,trim,null);stroke('M6 111H16M6 116H13',null,'#72ffeb',2);
    stroke('M-17 126H24V135H-18Z',coat,ink,2);
    break;
   case 4:
    stroke('M-14 92H20L26 134H-17Z',shirt);
    stroke('M-14 90H-3L0 134H-16ZM14 90H22L27 134H10Z',coat,ink,2);
    stroke('M-13 115H0V126H-13ZM12 112H24V123H12Z',trim,ink,2);
    stroke('M-16 88L22 90L6 111Z',shoe);
    break;
   case 5:
    stroke('M-17 94H20L26 134H-18Z',coat);
    stroke('M-15 113L21 92V106L-16 128Z',white,ink,2);
    stroke('M-13 122L20 103',null,trim,3);
    oval(9,113,11,11,white,ink,2);
    stroke(heading<0?'M13 110L9 107V119M5 119H13':'M5 110L9 107V119M5 119H13',null,ink,2.5);
    stroke('M-16 129H24',null,ink,6);
    break;
   case 6:
    stroke('M-17 90H17L23 135H-15Z',white);
    stroke('M-13 114H18M-13 122H19M-13 130H20',null,coat,5);
    stroke('M-20 90H25L5 111Z',shade);
    stroke('M-7 91H15L4 102Z',white,ink,2);
    stroke('M4 103L12 121L6 118L1 124L-1 107Z',shoe,ink,2);
    break;
   case 7:
    stroke('M-17 91H21L25 143H-19Z',white);
    stroke('M-9 91H18L4 113Z',coat,ink,2);
    stroke('M-13 93L-7 97L-12 102L4 114L3 142M19 93L16 99L20 102L4 114',null,ink,2);
    stroke('M9 114H21V125H9Z',trim,ink,2);
    stroke('M12 114V106M17 114V109',null,shade,2.5);
    break;
   case 8:
    stroke('M-18 91H20L23 132H-17Z',coat);
    stroke('M-16 88H24L7 104Z',shirt);
    stroke('M6 98L10 108L21 109L13 116L15 126L6 120L-3 126L-1 116L-9 109L2 108Z',trim,ink,2);
    stroke('M-17 129H24V136H-17Z',trim,ink,2);
    break;
   case 9:
    stroke('M-19 93H22L25 137H-17Z',coat);
    stroke('M-12 91L5 101L20 91',null,white,4);
    stroke(heading<0?'M12 106H1L9 127M-8 131H19':'M1 106H12L4 127M-8 131H19',null,[4,6].includes(tone(look.outfit))?ink:white,5);
  }
  arm(-1);
  stroke('M-31 47Q-33 21 5 24Q43 23 40 63Q39 89 11 91Q-22 91-28 74Z','#ffbb77');
  oval(-28,65,9,11,skin);
  headGear(look,tools);
  for(const xx of [-1,28]){
   oval(xx+4,63,4,7,ink,null);oval(xx+5,60,1.5,2,'white',null)
  }
  stroke('M9 75Q17 83 25 74',null,'#8b3e2d',2.7);
  stroke('M15 66l4 3h-4',null,'#bb6038',2);
  c.restore()
 }
 return Object.freeze({draw,drawHeadGear,name,swatches})
})();
