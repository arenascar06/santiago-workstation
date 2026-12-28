// Two four-second shots for the intro. Timing is absolute and independent of previous frames.
function takeVehicle(c,t,localPlane){
 const {sin,cos,PI}=Math, tau=2*PI, a=t*tau;
 const ink='#143343',black='#0e2837',white='#fff3d4',yellow='#ffbe41',red='#ee5031',sea='#157d90',skin='#ffba77';
 const v=localPlane?1:0;
 function group(x,y,r,s,fn){
  c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore();
 }
 function finishType(p,color,border,g){
  if(color){c.fillStyle=color;c.fill(p)}
  if(border){c.strokeStyle=border;c.lineWidth=g;c.stroke(p)}
 }
 function shape(d,color,border=ink,g=4){finishType(new Path2D(d),color,border,g)}
 function line(d,color=ink,g=4){shape(d,null,color,g)}
 function oval(x,y,w,h,color,border=ink,g=4){
  const p=new Path2D();p.ellipse(x,y,w,h,0,0,tau);finishType(p,color,border,g)
 }
 function disk(x,y,r,color,border=ink,g=4){oval(x,y,r,r,color,border,g)}
 function itemBox(x,y,w,h,r,color,border=ink,g=4){
  const p=new Path2D();p.roundRect(x,y,w,h,r);finishType(p,color,border,g)
 }
 function background(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function grad(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h);colors.forEach((k,j)=>g.addColorStop(j/(colors.length-1),k));return g
 }
 const steel=(y,h)=>grad(y,h,'#f5f4d5','#a6c8c7','#567781','#324855');
 const gold=(y,h)=>grad(y,h,'#ffed9a','#ffbc38','#d57522');
 const coral=(y,h)=>grad(y,h,'#ff9462','#ef4e2d','#ce3627','#932633');
 const turquoise=(y,h)=>grad(y,h,'#79f1d1','#1fb2aa','#0c7c8c','#164559');
 function screw(x,y,r=5){disk(x,y,r,'#ffe7a4',ink,2);line('M'+(x-r*.45)+' '+(y+r*.36)+'l'+r*.9+' '+(-r*.72),ink,1.6)}
 function repeat(width,distance,fn){
  for(let j=Math.floor((distance-380)/width);j*width-distance<1730;j++)fn(j*width-distance,j);
 }
 function cloud(x,y,s){
  group(x,y,0,s,()=>{
   shape('M-125 0Q-141-28-95-31Q-86-64-52-53C-43-123 48-105 46-57Q83-77 91-30Q141-31 127 1Z','#fff8dd',null);
   shape('M-126-8Q-96-3-74-18Q-48-3-17-22Q9-1 41-19Q62-8 96-28Q126-26 128 0H-125Z','#ccece4',null);
   line('M-82 13H63M83 13H100','#e7fff6',6);
  })
 }
 function mountains(y,scale,offset){
  group(0,y,0,scale,()=>{
   repeat(268,offset,(x,j)=>{
    const h=126+58*cos(j*13.1);
    group(x,0,0,1,()=>{
     c.scale(1,h/150);
     shape('M-224 16L-68-98-47-99-13-143Q-5-150 9-138L28-121 55-108 189 17Z','#6799a7',null);
     shape('M-200 8L-42-111-8-141-36-62-74-50-57-35-88 9Z','#94c6c4',null);
     shape('M-71-96L-49-101-14-143Q-4-153 8-141L29-122 55-108 87-77 44-93 31-88 5-108-2-89-32-105-46-90Z','#fffbeb',null);
    });
   })
  })
 }
 function scenery(){
  const horizon=v?515+66*sin(a-.35):424;
  background(0,0,1366,768,grad(0,650,'#358eb5','#75d7df','#ffedbf'));
  const halo=c.createRadialGradient(1100,142,55,1100,142,330);
  halo.addColorStop(0,'#fff3a4ae');halo.addColorStop(1,'#fff39d00');
  background(0,0,1366,768,halo);
  disk(1100,142,62,'#fff4be',null);
  repeat(415,176*t,(x,j)=>cloud(x+110,115+65*sin(j*7.8)+v*60*sin(a),.6+.21*cos(j*2)));
  for(let j=0;j<4;j++)group(368+78*j-124*t,95+45*sin(j*2.2)+v*32*sin(a),.11*sin(a+j),1,()=>{
   const beat=Math.round(10*sin(3*a+j));
   line('M-14 '+beat+'Q-4-6 0 2Q6-5 15 '+beat,'#2c687b',2.8)
  });
  mountains(horizon-39,1.3,270*t);
  repeat(360,470*t,(x,j)=>group(x,horizon,0,1,()=>{
   shape('M-280 20Q-64-217 135-71L280 25Z',j%2?'#3b8c87':'#337780',null);
   shape('M-171-26Q-62-165 73-105Q-20-112-76-59Z','#80b590',null)
  }));
  background(0,horizon-10,1366,768-horizon+10,grad(horizon,260,'#7fd8cc','#258eab','#147086'));
  for(let k=0;k<12;k++){
   const y=horizon+14+k*k*1.8;
   repeat(166+k*10,t*(416+93*k),(x,j)=>background(x+13*sin(k*5),y,39+28*cos(j+k),2+k*.16,k%3?'#ebfff674':'#195e8655'));
  }
  if(v){
   repeat(820,t*743,(x,j)=>group(x,horizon+60+38*cos(j),0,.75,()=>{
    oval(0,0,156,30,'#afe3c5',null);oval(0,0,142,25,'#e1cf92',null);
    shape('M-136-4Q-111-66-59-38Q-26-136 56-47Q98-57 136-2Q90 25-136-4Z','#348779',null);
    shape('M-113-18Q-104-51-65-39Q-42-116 40-65Q-18-76-29-14Z','#87bb76',null);
    itemBox(29,-81,23,62,2,white,ink,2);itemBox(29,-70,23,13,0,red,null);
    itemBox(25,-98,31,16,3,yellow,ink,2);shape('M21-98L41-112 60-98Z',red,ink,3)
   }));
   repeat(720,t*920,(x,j)=>cloud(x+150,300+90*sin(j*5.36)+90*sin(a-.2),1.18));
   return
  }
  repeat(44,610*t,(x,j)=>{
   const h=36+22*cos(j*12.9)+22*sin(j*51);
   const color=['#f4d59a','#83c0bb','#ffae74','#def0d4'][(j%4+4)%4];
   itemBox(x,horizon-h,43,h+2,3,color,'#376b79',2);
   shape('M'+(x-3)+' '+(horizon-h)+'l23-14 25 14Z',j%2?'#bb634a':'#38788a','#3b6364',2);
   for(let u=0;u<2;u++)for(let y=horizon-h+7;y<horizon-11;y+=17)background(x+7+u*17,y,9,10,'#458092');
  });
  repeat(820,t*904,(x,j)=>group(x,338,0,.85,()=>{
   shape('M-17 104L-10-31H10L21 104Z',white,'#31637a',3);
   itemBox(-14,16,27,23,0,'#c95e46',null);itemBox(-15,-21,30,20,4,yellow,ink,2);
   shape('M-21-22L0-37 21-22Z',red,ink,2);
   line('M0-36V-74',ink,3);shape('M1-74L46-62 1-51Z',red,null)
  }));
  repeat(448,t*1120,(x,j)=>group(x,horizon+47+8*sin(a+j),.06*sin(2*a+j),.85,()=>{
   shape('M-52 0H46L24 13H-33Z',j%2?'#ab4d36':'#19546a',null);
   line('M-6 0V-82','#346071',3);shape('M-10-78L-50-5H-9ZM-2-61L35-5H-2Z','#ffefd7',null)
  }))
 }
 function pilot(){
  // The body rests on the seat. The left hand follows the steering wheel or control stick.
  const rotationAngle=.26*sin(2*a-.8),breeze=sin(7*a);
  // Only the two playable vehicle frames share a wardrobe with the laboratory.
  const lab=typeof window!=='undefined'&&window.parent!==window?window.parent:null;
  const look=lab?.currentLook?.(),art=lab?.WardrobeArt;
  const clothes=look?.outfit?art?.swatches(look):null,style=clothes?look.outfit%10:0;
  const sleeve=style===1?clothes.shirt:style===3||style===7?white:clothes?.outfit;
  const gear=art&&(look?.hair||look?.accessory);
  group(-51,-86,0,1,()=>{
   itemBox(-85,-31,124,143,25,'#814538',ink,6);
   itemBox(-76,-24,105,122,21,'#b27349');
   line('M-64-12V78','#efb46e',5);
   group(25,55,rotationAngle*.2,1,()=>{
    shape('M-8-28Q11-46 28-22L78-5 74 21 8 15Z',sleeve||'#125368');
    disk(83,6,15,skin)
   });
   const coat=style===3||style===6||style===7?white:clothes?.outfit;
   shape('M-59 37Q-57-2-21-13L20-4Q59 8 55 116H-52Z',coat||grad(-10,125,'#3badb3','#207491','#133f63'),ink,6);
   switch(style){
    case 0:
     shape('M-28 9L-7 28 16 6 42 102H-15Z',clothes?.shirt||gold(0,92));
     line('M-2 28L21 104','#863f30',3);break;
    case 1:
     shape('M-20 2H17L23 32H-15Z',clothes.shirt);
     disk(30,32,6,clothes.accent,ink,2);break;
    case 2:
     line('M-10 11V32M19 11V30',white,5);
     shape('M10 22L1 45H13L9 67L35 36H21L29 22Z',clothes.accent,ink,3);break;
    case 3:
     itemBox(-3,23,42,27,5,clothes.shade);
     disk(9,36,5,clothes.accent,null);line('M20 32H32M20 40H32','#72ffeb',3);break;
    case 4:
     shape('M-13 0H15L24 67H-6Z',clothes.shirt);
     itemBox(21,28,21,24,3,clothes.accent,ink,3);break;
    case 5:
     disk(24,36,16,white);line('M19 32L25 27V45M19 45H31',ink,4);break;
    case 6:
     line('M-24 30H36M-17 47H42',clothes.outfit,9);
     shape('M-15 8H22L9 37Z',clothes.shade);break;
    case 7:
     shape('M-20 2H30L8 45Z',clothes.outfit);
     itemBox(24,32,18,19,1,clothes.accent,ink,2);break;
    case 8:
     shape('M18 15L25 29L41 31L30 42L32 58L18 50L4 58L7 42L-5 31L11 29Z',clothes.accent,ink,3);break;
    case 9:
     line('M10 24H34L18 57',white,8);break;
   }
   shape('M-49 2L34 83 27 95-61 19Z','#263d51');
   itemBox(-21,40,26,18,4,gold(40,18),ink,3);
   group(-29,5,-.12+breeze*.055,1,()=>{
    shape('M3-6Q-78 2-119 '+(-10-12*breeze)+'T-221-6L-201-26-224-37Q-133 '+(-52-9*breeze)+'-88-30T5-28Z','#f46038');
    line('M-196-29L-193-17M-186-31L-183-21','#ffce6d',4)
   });
   shape('M-48-13Q0-3 37-15L36 5-1 21-54 3Z',red,ink,5);
   line('M-44 0L-6 11 29-1','#ffb445',5);
   // The facial proportions and colors match the character in the lab.
   group(-5,-164+2.7*sin(a*4),.042*sin(2*a)-.018,1.85,()=>{
    const border='#352633';
    shape('M-31 47Q-33 21 5 24Q43 23 40 63Q39 89 11 91Q-22 91-28 74Z',grad(36,60,'#ffe7ad','#ffbc7a','#ef975d'),border,3);
    oval(-28,65,9,11,'#eb975e',border,3);
    line('M-32 63Q-28 60-26 67','#a04d35',2);
    if(gear)art.drawHeadGear(c,look);
    else{
     shape('M-31 63Q-45 45-33 30L-42 29Q-35 13-19 14L-21 6Q5 9 18 17L32 13Q50 18 44 35L49 40Q45 50 31 47L24 35Q16 46-8 46L-21 66Z',grad(5,60,'#753f2d','#4c2b25','#301d29'),border,3);
     line('M-30 26Q-16 15 2 22M22 24Q35 19 37 28','#ac6036',3.2);
     line('M-31 48Q-2 34 43 41','#2f4858',8);
    }
    const blink=Math.abs(t-(localPlane?.31:.6))<.021;
    for(const x of [-1,28]){
     if(!gear){
      oval(x,39,14,13,gold(26,26),border,3);
      oval(x,39,9,8,grad(30,18,'#41adbc','#155069'),border,2);
      line('M'+(x-5)+' 40l6-6','#abf8ff',3);
      disk(x+3,42,1.3,'#e0fdfb',null);
     }
     if(blink)line('M'+x+' 63q4-3 8 0',border,2.5);
     else{oval(x+4,63,4,7,border,null);oval(x+5,60,1.5,2,'white',null)}
    }
    oval(-6,73,7,3.5,'#ed875f',null);
    line('M9 75Q17 83 25 74','#8b3e2d',2.7);
    line('M15 66l4 3h-4','#bb6038',2)
   });
   const x=100+rotationAngle*22,y=(localPlane?26:34)+rotationAngle*22;
   if(localPlane){
    line('M135 114L'+x+' '+y,ink,17);
    line('M135 114L'+x+' '+y,'#87a9ae',8);
    line('M'+x+' '+(y-28)+'v42',ink,20);
    disk(x,y-21,14,coral(y-36,29));
    disk(x-4,y-26,4,white,null)
   }else{
    line('M113 39L175 80',ink,18);
    group(112,36,-.34+rotationAngle*.24,1,()=>{
     oval(0,0,21,42,null,black,10);line('M-18 2L16-3M1-38V37','#81a9b3',5);
     line('M-13-29Q-1-48 12-29','#cf984d',4);
     disk(0,0,8,yellow,ink,3)
    })
   }
   shape('M-52 21Q-31 5-8 34L16 59 '+(x-12)+' '+(y-10)+'l8 27Q24 101-5 93L-56 62Q-67 38-52 21Z',sleeve||grad(25,74,'#359eb2','#236b84','#134466'),ink,5);
   if(style===1||style===3||style===7)line('M-20 31L-41 69',clothes.outfit,12);
   else if(style===5||style===6||style===9)line('M-30 27L-50 61M-17 37L-37 70',white,6);
   else line('M-49 33Q-37 18-19 43',clothes?.accent||'#63c7c9',5);
   group(x,y,rotationAngle,1,()=>{
    shape('M-18-7Q-12-24-2-18Q9-21 15-10Q24 13 1 15L-20 16Z',skin,ink,4);
    line('M5-8l9 1M7 1h9','#b76540',2.6);
    shape('M-32-11L-15-13-10 20-27 23Z',clothes?.accent||yellow,ink,4)
   })
  })
 }
 function badge(x,y,s){
  group(x,y,0,s,()=>{
   disk(0,0,41,white,ink,4);disk(0,0,32,null,'#c47830',3);
   shape('M3-30L-23 3H-4L-11 28 23-9H5L15-30Z',gold(-30,55),ink,3)
  })
 }
 function windshield(){
  shape('M82-30L49-151Q68-154 89-124Q126-86 131-27Z',grad(-150,120,'#bffff8cc','#2b8499b5'),ink,5);
  line('M58-141L78-71','#f2ffed',5);
  line('M49-151L47-161 94-30',ink,8);
  line('M50-156L89-35','#f3c57b',4)
 }
 function wheel(x,y,rotation){
  group(x,y,0,1,()=>{
   disk(0,0,82,grad(-82,164,'#465464','#122e3e','#071b2b'),black,6);
   disk(0,0,63,black,'#536878',4);
   disk(0,0,55,steel(-55,110),white,6);
   disk(0,0,43,'#6a2b2c');
   group(0,0,rotation,1,()=>{
    for(let j=0;j<10;j++){
     c.rotate(tau/10);
     shape('M-3-10L-8-43H6L4-10Z',j%2?yellow:'#e9f2df',ink,2.2);
     line('M-4-78L4-70M11-75L19-69M26-72L32-63','#627682',3)
    }
    disk(0,0,19,yellow);disk(0,0,10,red,ink,3);
    for(let j=0;j<5;j++){c.rotate(tau/5);disk(0,14,1.8,ink,null)}
   });
   line('M-49-30Q-14-72 35-47','#fff9ca',4)
  })
 }
 function road(){
  const progressState=t*4630,pending=.025*sin(a*1.1),floor=628+12*cos(a*1.85),x=510+305*t+53*sin(a*1.25),scale=1.03+.12*sin(t*PI);
  group(x,floor,pending,1,()=>{
   background(-1600,-56,3100,365,grad(-56,280,'#667888','#405262','#233b4c'));
   background(-1600,-64,3100,13,'#99a3a2');background(-1600,-51,3100,7,white);
   repeat(155,progressState,(u,j)=>{
    const dx=u-x;
    itemBox(dx,-136,15,73,3,'#54818b',ink,3);
    background(dx,-65,78,11,j%2?'#ec6740':white);
    line('M'+dx+' 10h80','#849598',3)
   });
   background(-1600,-132,3100,21,ink);background(-1600,-129,3100,13,'#7a9ca5');background(-1600,-129,3100,5,'#d4ebd7');
   repeat(1240,progressState,(u,j)=>group(u-x,-177,0,1,()=>{
    itemBox(-7,-50,14,100,4,steel(-50,100),ink,3);
    group(0,-42,.785,1,()=>itemBox(-36,-36,72,72,6,yellow,ink,5));
    line('M-13-63L11-42-13-21',ink,10)
   }));
   repeat(351,progressState*1.16,(u,j)=>{
    const dx=u-x;shape('M'+dx+' 58h194l-6 13h-196Z',white,null);
    line('M'+(dx-70)+' 31h39M'+(dx+180)+' 90h138','#83969c',3)
   });
   background(-1600,107,3100,8,yellow);
   oval(0,0,410*scale,25,'#04152478',null);
   group(0,-133*scale,0,scale,()=>{
    for(let i=0;i<15;i++){
     const q=(i*.137+t*5.1)%1;
     oval(-268-q*301,119-(45+31*sin(i))*q,9+31*q,6+14*q,'rgba(255,229,172,'+(.43*(1-q))+')',null)
    }
    const jump=2.6*sin(a*7.1)+1.2*cos(a*19);
    group(0,jump,.006*sin(a*4),1,()=>{
     itemBox(-364,6,706,58,17,black,ink,6);
     itemBox(-150,-42,263,103,25,'#204452',black,7);
     pilot();windshield();
     shape('M-324-6L-382-104-342-105-260-12Z',steel(-110,110));
     shape('M-431-122Q-366-121-252-90L-263-71-425-94Z',coral(-125,50),ink,6);
     line('M-419-113L-279-88',white,5);
     shape('M-409-16Q-378-73-240-83L-150-93Q-130-94-124-74L-117-31Q-108-13-67-15L65-25Q80-60 127-63L303-64Q391-60 414-7L411 47Q380 58 308 62H-314L-403 45Z',coral(-95,165),ink,7);
     shape('M-397-19Q-339-49-143-48L-132-32Q-241-38-397-5Z',white,null);
     shape('M-147 5L411-36 415-18-129 24Z',white,null);
     line('M-381-40Q-323-72-160-81M95-49Q205-61 335-52','#ffd7a6',6);
     itemBox(-155,49,308,15,5,steel(49,15),ink,4);
     itemBox(-106,36,206,10,4,gold(36,10),'#9a3b23',2);
     for(let i=0;i<4;i++)line('M'+(68+i*17)+'-11l-9 30',ink,7);
     itemBox(-420,18,56,20,6,steel(18,20));
     itemBox(372,30,54,21,6,steel(30,21));
     itemBox(-409,-11,24,20,5,yellow);
     for(const x of [-260,260])group(x,48,0,1,()=>{
      shape('M-109 9C-100-139 98-147 109 8L89 8C76-110-77-106-90 8Z',coral(-111,115),ink,6);
      line('M-96-29Q-34-147 79-61','#fff2bc',6)
     });
     for(const x of [164,202,240]){
      itemBox(x,-89,25,34,5,steel(-89,34));itemBox(x-4,-93,34,13,4,gold(-93,13));oval(x+12,-93,14,4,black,ink,2)
     }
     badge(-32,1,1);
     oval(395,-13,21,24,gold(-35,45),ink,5);
     oval(400,-13,13,16,'#fff5c1',ink,2);
     line('M396-19l5-5','#fff',5);
     itemBox(338,-87,22,30,7,steel(-87,30));line('M343-81V-65M350-81V-65',ink,3);
    });
    for(const x of [-260,260])wheel(x,48,progressState/85);
   });
  });
 }
 function flight(){
  const x=535+244*t+30*sin(1.3*a),y=429-91*t+42*sin(a+1.2),bench=sin(1.3*a+.4);
  group(x,y,-.09+.16*cos(a+1.25),1.02+.10*sin(PI*t),()=>{
   // The far wingtip comes in and out of view as the plane banks.
   group(120,-9,0,1,()=>{
    c.scale(1,.53+.31*bench);
    shape('M-65-24L-164-198Q-164-235-117-236H-19L115-19Z',turquoise(-233,208),ink,6);
    shape('M-143-160L-162-197Q-167-225-142-229H-24L20-160Z',gold(-226,69),ink,4)
   });
   shape('M-425 7L-468-168Q-466-189-404-180L-253-8Z',turquoise(-180,185),ink,6);
   shape('M-448-99L-458-137-360-130-330-94Z',yellow,ink,4);
   line('M-413-160L-372-22','#155269',4);
   itemBox(-145,-71,247,83,35,black);
   pilot();windshield();
   shape('M-451-27Q-351-16-200-46L-134-55Q-109-10-13-17L68-30Q96-65 167-69L295-62L306 72Q167 138-103 75L-434 22Z',turquoise(-65,161),ink,7);
   shape('M-439-5Q-254-16-140-27Q-52 23 94-12L274-38V-6Q52 34-77 19Z',white,null);
   line('M-397-19Q-327-11-159-47M107-48L225-59','#a6fff1',5);
   shape('M-393-8L-465 20Q-487 35-456 39H-353L-288-1Z',gold(-10,55),ink,5);
   line('M-445 22L-371 19','#fff6cd',5);
   badge(-225,4,.88);
   for(let i=0;i<7;i++)screw(-190+24*i,37,3);
   group(34,33,.036*bench,1,()=>{
    c.scale(1,.68-.28*bench);
    shape('M-130-6L-230 211Q-238 244-212 251L-34 264Q-12 264 4 242L166 5Q181-8 161-14Q42-23-130-6Z',turquoise(-14,277),ink,7);
    shape('M-182 112L69 138 29 201-209 177Z',white,ink,4);
    shape('M-222 204L18 221 5 242Q-10 265-34 264L-211 252Q-237 247-230 219Z',gold(202,62),ink,5);
    line('M-118 17L-207 202','#b7f8df',7);
    line('M99 13L-31 210','#066171',4);
    itemBox(-58,-6,188,20,9,steel(-6,20));
   });
   itemBox(213,-76,130,166,45,coral(-76,164),ink,7);
   itemBox(205,-76,29,164,10,gold(-76,167),ink,5);
   for(let j=0;j<4;j++)itemBox(245+j*16,-38,9,81,4,black,ink,2);
   line('M250-60H302','#ffbf80',5);
   for(const y of [-54,-20,15,53])screw(220,y,4);
   itemBox(333,-16,40,45,8,steel(-16,45));
   group(372,5,.036+bench*.08,1,()=>{
    oval(0,0,34,165,'#fffde42c','#fffae880',3);
    for(let k=0;k<3;k++){
     const phase=19.4*a+tau*k/3;
     for(let j=4;j>=0;j--){
      const rotationAngle=phase-j*.115;
      c.save();c.globalAlpha=j?.12:.96;c.scale(.195,1);c.rotate(rotationAngle);
      shape('M-23 2Q-51-94-14-157Q0-169 20-145L27-60 21 4Z',j?white:yellow,j?null:ink,5);
      if(!j)line('M-25-130H19',red,15);
      c.restore()
     }
    }
    shape('M-20-26Q41-31 50 3Q36 32-20 25Z',coral(-26,52),ink,5);
    line('M-8-16Q15-18 28-6','#ffe9b8',5);
   });
  });
  repeat(810,t*2350,(x,j)=>cloud(x+211,789+52*cos(j*4),1.82));
 }
 c.save();c.lineCap='round';c.lineJoin='round';
 scenery();if(localPlane)flight();else road();
 c.restore();
}
