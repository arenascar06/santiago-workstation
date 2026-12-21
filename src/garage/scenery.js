/* Garage remake. Six original dioramas in logical pixels. Precompute layers for the active area without external resources. */
var paintZone = (function () {
  'use strict';
  const W=1600,H=430,TAU=Math.PI*2;
  let c,z,seed,cache;
  const terrain=[
    null,
    ['#45b6db','#ffebbc','#fff7d9','#89bfc0','#598f94','#347b76','#326562'],
    ['#54bccc','#fff3b9','#ffefba','#77aea4','#46877d','#2b685b','#164b47'],
    ['#36a8da','#f9eac0','#fff1c6','#88b3be','#597f93','#527e71','#215960'],
    ['#63acda','#ffe4d5','#fff4eb','#94aed5','#647da1','#477696','#254665'],
    ['#5cbddb','#fff0b7','#fff4d1','#9dbb91','#799f6e','#bcac45','#456e4f'],
    ['#82bcd2','#ffe4aa','#ffedc8','#df9d72','#b66e50','#925745','#693e39']
  ];
  const mod=x=>((x%W)+W)%W, rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  function many(n,f){for(let i=0;i<n;i++)f(i)}
  function rect(k,x,y,w,h){c.fillStyle=k;c.fillRect(x,y,w,h)}
  function grad(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g
  }
  function oval(k,x,y,w,h=w,a=0){c.fillStyle=k;c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fill()}
  function path(points){c.beginPath();c.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])}
  function poly(k,...p){path(p);c.closePath();c.fillStyle=k;c.fill()}
  function line(k,b,...p){path(p);c.lineWidth=b;c.strokeStyle=k;c.stroke()}
  function place(x,y,s,draw,rot=0){c.save();c.translate(x,y);c.scale(s,s);if(rot)c.rotate(rot);draw();c.restore()}
  function tile(x,y,s,draw,margin=170){
    x=mod(x);place(x,y,s,draw);
    if(x<margin)place(x+W,y,s,draw);if(x>W-margin)place(x-W,y,s,draw)
  }
  function animated(x,y,s,draw){x=mod(x);if(x<1440)place(x,y,s,draw);if(x>1440)place(x-W,y,s,draw)}
  function layer(top,bottom,draw){
    const img=typeof OffscreenCanvas==='function'?new OffscreenCanvas(W,bottom-top):document.createElement('canvas');
    img.width=W;img.height=bottom-top;c=img.getContext('2d');c.translate(0,-top);
    c.lineJoin='round';c.lineCap='round';draw();return [img,top]
  }
  function scroll(a,x=0){
    const left=-mod(x);c.drawImage(a[0],left,a[1]);
    if(left+W<=1281)c.drawImage(a[0],left+W,a[1])
  }
  function sky(){
    const K=terrain[z],x=[0,905,337,951,1014,360,954][z],y=[0,83,80,72,70,68,80][z];
    rect(grad(0,275,K[0],K[1]),0,0,W,325);
    const g=c.createRadialGradient(x,y,22,x,y,166);g.addColorStop(0,'#ffffc990');g.addColorStop(1,'#fff3ca00');
    oval(g,x,y,166);oval('#fff6cc70',x,y,46);oval('#fffbda',x,y,40);
    if(z===2||z===5)for(let i=0;i<3;i++)poly('#fffbc720',x-16+i*27,y,x+6+i*22,y,320+i*123,310,250+i*128,310);
  }
  function clouds(){
    const k=terrain[z][2];
    for(let i=0;i<10;i++){
      const y=40+rand()*91,s=.38+rand()*.79;
      tile(179*i+rand()*65,y,s,()=>{
        c.globalAlpha=.88;oval(k,0,0,83,6);rect(k,-58,-11,122,12);
        oval(k,-39,-8,24,15);oval(k,-12,-14,29,26);oval(k,18,-10,19,20);oval(k,44,-8,24,11);
        c.globalAlpha=.43;rect('#fffefa',-52,10,72,2);rect('#fffefa',29,7,57,2)
      })
    }
  }
  function rolling(k,base,amp,phase){
    const p=[0,325];for(let x=0;x<=W;x+=10){let f=TAU*x/W;p.push(x,base+amp*(.68*Math.sin(4*f+phase)+.29*Math.sin(7*f+2*phase)+.16*Math.cos(11*f-phase)))}
    poly(k,...p,W,325)
  }
  function mountain(x,y,s,k,l,snow){
    tile(x,y,s,()=>{
      poly(k,-214,174,-109,74,-72,64,-48,36,-36,37,0,0,48,38,61,37,115,99,154,125,230,174,230,300,-214,300);
      poly(l,0,0,48,38,61,37,115,99,154,125,230,174,118,152,55,94,70,128,-18,58,12,61,-8,31);
      poly(l,-48,36,-72,64,-110,113,-38,73,-59,80,-27,54);
      if(snow){
        poly('#f5f5de',-63,54,-48,36,-36,37,0,0,48,38,61,37,96,76,56,57,51,67,24,41,4,47,14,67,-19,41,-35,62,-38,45);
        poly('#c0d9e5',0,0,48,38,61,37,96,76,56,57,51,67,24,41,4,47,12,35,-3,24,7,24)
      }
    },355)
  }
  function benchView(x,y,s,k,l){
    tile(x,y,s,()=>{
      poly(k,-155,162,-96,89,-76,86,-67,42,-42,37,-38,5,12,0,47,6,51,41,70,48,88,101,113,116,155,183,155,230,-155,230);
      poly(l,22,5,47,6,51,41,70,48,88,101,113,116,155,183,69,153,34,76,45,79,10,28);
      poly(l,-68,43,-28,37,-47,59,-59,83,-83,86);
      line('#ffdb9d7a',5,-36,5,7,2,46,6);line('#f8b87f8f',3,-68,43,-42,41,25,43);
      poly('#ffc28280',-79,95,-6,76,46,80,-30,91,-84,108)
    },220)
  }
  function far(){
    const K=terrain[z];
    if(z===6){
      for(let i=0;i<9;i++)benchView(i*201+17,72+rand()*68,.8+rand()*.4,'#df9e72','#c8876b');
      rolling('#ce865a',218,19,4);return
    }
    if(z===1||z===5){
      rolling(K[3],196,33,2);rolling(K[4],215,24,5);
      if(z===1){
        for(let i=0;i<90;i++){
          let x=i*18,y=183+rand()*31;rect(i%2?'#69979d':'#5e9399',x,y,15,49);
          rect('#b1d1c0',x,y,4,39);if(i%3===1)rect('#669399',x+7,y-8,2,9)
        }
        rect(grad(213,107,'#319cac','#59c6bf','#228c9e'),0,213,W,110);
        many(248,i=>{let x=rand()*W,y=rand()*96+215;rect(i%3?'#d5fbda87':'#136a8859',x,y,6+rand()*28,.8+rand()*1.3)});
        many(49,i=>rect('#fff8cb90',888+Math.sin(i*83)*(24+i*2),216+i*1.8,17+rand()*35,1.7))
      }return
    }
    for(let i=0;i<11;i++)mountain(i*154+26,(z===2?112:69)+rand()*48,1.18,K[3],z===4?'#7e9ac0':'#6695a6',z!==2);
    for(let i=0;i<7;i++)mountain(i*234+100,(z===2?145:115)+rand()*71,1.04,K[4],z===4?'#516e96':z===2?'#427571':'#486e85',z!==2);
    rolling(z===4?'#6689a7':K[5],225,35,2)
  }
  function pine(){
    rect('#574234',-3,-27,6,30);
    const snow=z===4;
    for(let i=0;i<4;i++){
      let y=-78-i*15,w=33-i*5.7,b=-10-i*24;
      poly(i%2?'#20605a':'#235553',0,y,w,b,6,b-4,0,b+1,-w,b);
      poly(i%2?'#367c64':'#39705e',0,y,0,b,-w,b);
      if(snow)poly('#eff7f9',0,y-2,w-3,b-7,11,b-12,6,b-8,-2,b-16,-8,b-8,-w+3,b-7)
    }
  }
  function cabin(){
    const snow=z===4;
    rect('#9b4b2b',-41,-46,88,47);
    rect('#c76c35',-41,-46,48,46);
    for(let i=1;i<6;i++)rect('#753c2a80',-41,-i*7,87,1.4);
    rect('#72513d',26,-78,10,33);rect('#45414a',23,-80,16,6);
    poly('#87442c',-49,-44,-15,-76,17,-44);
    poly('#503733',-15,-76,24,-76,56,-44,15,-44);
    line(snow?'#fffdf3':'#e89651',snow?8:4,-49,-44,-15,-76,17,-44,56,-44);
    if(snow)poly('#c8e5ed',-15,-76,26,-77,57,-47,17,-47);
    rect('#56312b',-26,-30,18,30);oval('#ffcd64',-13,-13,1.7);
    for(const x of [12,30]){
      rect('#583429',x,-33,14,20);rect('#ffce69',x+2,-31,10,16);
      rect('#9c5c32',x+6,-31,2,16);rect('#9c5c32',x+2,-24,10,2)
    }
    if(snow){oval('#f6ffff',17,-1,41,5);oval('#f6ffff',-41,-1,18,7)}
  }
  function port(){
    for(let i=0;i<6;i++){
      const x=i*272+90,y=232+(i%3)*16;
      tile(x,y,.7+i%2*.4,()=>{
        line('#445b5f',2,0,0,0,-54);poly('#fff8df',-2,-51,-2,-5,-26,-5);
        poly('#fff4c8',3,-43,3,-5,23,-5);poly(i%2?'#dd5e42':'#244f71',-32,-3,29,-3,18,5,-19,5);
        line('#fffadb',1.6,-37,6,39,6)
      })
    }
    tile(1074,266,1,()=>{
      for(let i=0;i<3;i++)oval('#fff3dc76',-4,5+i*5,91-i*20,1.4);
      poly('#3e6665',-112,0,-81,-21,-32,-25,38,-18,91,1);
      poly('#8dae5f',-90,-15,-43,-29,36,-18,68,-9);
      poly('#fff3d9',-22,-17,-12,-118,12,-118,22,-17);poly('#d7c8aa',5,-118,12,-118,22,-17,9,-17);
      for(let y of [-101,-61])poly('#e74e37',-14-(101+y)*.1,y,14+(101+y)*.1,y,16+(101+y)*.1,y+19,-16-(101+y)*.1,y+19);
      rect('#214453',-19,-122,38,6);rect('#324954',-12,-146,24,24);rect('#ffe396',-8,-141,16,16);rect('#935235',-2,-143,3,18);
      poly('#b63c28',-20,-145,0,-159,20,-145);line('#373c40',2,0,-155,0,-172);poly('#ef6636',0,-172,19,-167,0,-161)
    });
    tile(249,290,.92,()=>{
      rect('#636b64',-161,-13,327,14);
      for(let i=-4;i<=4;i++)rect('#385465',i*38,-1,7,17);
      for(let i=0;i<2;i++)place(i?69:-94,-14,i?.75:1,()=>{
        line('#684a37',9,-26,0,0,-89,28,0);line('#eba846',6,-26,0,0,-89,28,0);
        line('#584d36',1,-43,-70,0,-90,95,-69);line('#eca947',8,-43,-70,99,-70);
        rect('#d27e2c',-26,-72,34,20);rect('#285260',-21,-68,15,9);line('#405257',1,82,-65,82,-25);rect('#644937',77,-26,10,6)
      });
      for(let i=0;i<7;i++){
        let x=-160+i*46,y=-34-(i===5?21:0);
        rect(['#bd4935','#d9802e','#3e7080'][i%3],x,y,45,-13-y);many(6,j=>rect('#ffdb9c4a',x+4+j*7,y+2,2,17))
      }
    },210)
  }
  function orchard(){
    rolling('#d1b653',203,30,4);
    rolling('#7da354',227,34,3);
    rolling('#d4b559',254,30,5);
    for(let x=0;x<W;x+=36)poly('#c7843c85',x,303,x+20,302,Math.floor(x/400)*400+190,218);
    rolling('#839e41',278,19,1);
    for(let i=0;i<36;i++){
      const x=i*44+15,y=200+25*Math.sin(.33*i)+rand()*22;
      rect('#625032',x,y-16,3,20);oval('#317156',x,y-26,6,19);oval('#53914e',x-2,y-27,3,16)
    }
    tile(999,276,1,()=>{
      rect('#bd5f37',73,-92,37,86);rect('#cbccc0',78,-89,27,80);
      oval('#697578',91,-89,19,16);rect('#d9d5bf',73,-89,37,83);rect('#b1b7a8',98,-89,12,83);
      for(let y=0;y<6;y++)rect('#687779',72,-84+y*13,39,2);
      rect('#983322',-53,-47,143,45);rect('#c85032',-53,-48,77,46);
      poly('#b53c28',-58,-45,-43,-77,-14,-91,8,-77,24,-45);
      poly('#854236',-14,-91,51,-91,80,-77,94,-45,24,-45,8,-77);
      line('#ffebbb',4,-58,-45,-43,-77,-14,-91,8,-77,24,-45,94,-45);
      rect('#7a2d29',-31,-39,32,37);line('#ffdfaa',3,-31,-4,1,-39,-31,-39,1,-4);
      rect('#fff2c8',-24,-69,18,16);rect('#385469',-21,-66,12,10);
      many(3,i=>rect('#ffc976',32+i*19,-35,11,13))
    })
  }
  function viaduct(){
    rolling('#468c86',236,37,4);rolling('#367873',268,27,5);
    for(let x=0;x<W;x+=100){
      c.beginPath();c.moveTo(x,191);c.lineTo(x+100,191);c.lineTo(x+100,313);c.lineTo(x+91,313);
      c.lineTo(x+91,249);c.arc(x+50,249,41,0,-Math.PI,true);
      c.lineTo(x+9,313);c.lineTo(x,313);c.fillStyle='#a97d5d';c.fill();
      c.beginPath();c.arc(x+49,249,45,Math.PI,2*Math.PI);c.lineWidth=8;c.strokeStyle='#e2bf8d';c.stroke();
      rect('#795d4c',x,246,12,64);rect('#d4ae7c',x+88,247,12,65);
      rect('#735943',x+86,245,14,7);rect('#e8c08b',x,245,13,6)
    }
    rect('#724839',0,185,W,11);rect('#ffc277',0,186,W,4);
    for(let x=0;x<W;x+=16)rect('#405960',x,178,2,7);rect('#354f57',0,178,W,2);
    rolling('#73a45f',285,18,3)
  }
  function quarry(){
    for(let i=0;i<6;i++)benchView(i*285+50,155+rand()*60,.94,'#bf7147','#98503e');
    for(let j=0;j<4;j++){
      let k=193+j*30;
      for(let i=0;i<10;i++){
        let x=i*160;
        poly(j%2?'#a75d3f':'#b26c4b',x,k,x+160,k,x+160,k+42,x,k+42);
        poly('#864636',x,k,x+45,k+8,x+66,k+34,x+4,k+40);
        line('#d69259',6,x,k,x+98,k-2,x+160,k);
        line('#7b4735',2,x+79,k+7,x+110,k+9,x+149,k+6);
        poly('#d2814c',x+61,k+34,x+99,k+4,x+128,k+33)
      }
    }
    for(let j=0;j<2;j++)tile(234+j*800,292,1,()=>{
      for(let x=-160;x<170;x+=80){
        let y=-112+x*.39;
        line('#46474b',7,x,0,x,y,x+36,0);line('#efae3e',3,x,0,x,y,x+36,0);
        line('#494c4b',4,x,y,x+40,y+30,x+80,y+31);
      }
      line('#664737',17,-185,-185,236,-20);line('#262f39',10,-185,-190,236,-25);
      line('#fac34e',3,-185,-194,236,-29);
      rect('#523a30',-215,-203,60,31);rect('#e8a42b',-207,-202,49,23);rect('#315567',-202,-199,27,12);
      line('#ffc64b',4,-215,-206,-148,-206);
      for(let i=0;i<8;i++)oval('#3c4140',-154+i*49,-166+i*19,6)
    },250)
  }
  function middle(){
    if(z===1)return port();
    if(z===5)return orchard();
    if(z===6)return quarry();
    if(z===3)return viaduct();
    for(let j=0;j<2;j++)for(let i=0;i<100;i++){
      const y=251+j*36+Math.sin(i*.24)*13+rand()*12;
      tile(i*16+rand()*8,y,.29+rand()*.46,pine,40)
    }
    rolling(z===4?'#afcee4':'#78a75c',267,18,3);
    for(let i=0;i<6;i++)tile(145+i*262,284,.6+rand()*.45,cabin);
    if(z===4){
      rect('#ebf8ff',0,293,W,23);
      for(let x=0;x<W;x+=400){
        let y=x%800?80:153;
        line('#465369',2,x,y,x+400,233-y);
        line('#405361',6,x,y,x,255);rect('#324d60',x,y,15,7);rect('#324d60',x+385,233-y,15,7)
      }
    }
  }
  function windmill(t){
    poly('#ffefcf',-21,82,-11,-4,11,-4,21,82);poly('#d69d68',4,0,11,-4,21,82,7,81);
    poly('#b83d2d',-16,-1,0,-22,16,-1);rect('#62382e',-5,62,10,20);
    rect('#49717b',-4,38,8,11);
    for(let j=0;j<4;j++)place(0,0,1,()=>{
      line('#774928',3,0,0,0,-61);poly('#fff6ce',1,-19,13,-20,14,-60,1,-60);
      for(let i=0;i<4;i++)rect('#c89051',1,-58+i*11,13,2)
    },t*.72+j*Math.PI/2);
    oval('#8e4731',0,0,7);oval('#ffc451',-1,-1,4)
  }
  function balloon(k){
    line('#553f3d',1.3,-11,15,-5,32,5,32,11,15);
    oval(k,0,0,20,23);oval('#ffe7a4',0,0,12,23);oval(k,0,0,5,23);rect('#85512f',-6,31,12,8)
  }
  function motion(x,t){
    if(z===1){
      for(let j=0;j<6;j++){
        let u=mod(204+j*38-x+12*t),y=75+Math.cos(j*1.23)*20+Math.sin(t+j)*4,flap=Math.sin(t*4+j)*4;
        line('#345769',1.85,u-9,y-flap,u-4,y-2,u,y+2,u+4,y-2,u+9,y-flap)
      }
    }
    if(z===3){
      animated(289-x+t*5,85+Math.sin(t*.6)*5,.92,()=>balloon('#d64935'));
      animated(1000-x+t*6,113+Math.cos(t)*5,.58,()=>balloon('#2a7798'));
      for(let i=0;i<5;i++)animated(1090-i*74-x+t*38,181,1,()=>{
        rect('#56382e',-35,-6,70,5);rect('#b53024',-35,-22,70,17);
        rect('#fbab40',-35,-9,70,4);rect('#3e4855',-35,-25,70,5);
        for(let j=0;j<6;j++)rect('#ffdda2',-31+j*11,-18,7,7);
        oval('#393136',-24,0,5);oval('#393136',24,0,5);
        if(!i){rect('#40404b',12,-36,9,12);rect('#3a3437',10,-38,14,4)}
      })
    }
    if(z===4){
      for(let i=0;i<6;i++){
        const xx=mod(i*W/6+24*t),y=80+Math.abs(xx%800-400)*73/400;
        animated(xx-x,y,1,()=>{
          rect('#33495c',-2,0,4,13);rect('#a02e24',-16,12,32,23);rect('#e85630',-14,12,23,20);
          rect('#25546e',-14,15,28,11);rect('#ffca71',-2,15,2,11);rect('#ffefd4',-16,11,32,3)
        })
      }
    }
    if(z===5)for(let i=0;i<2;i++)animated(295+887*i-x,172+i*25,1-i*.16,()=>windmill(t+i))
  }
  function rock(){
    poly('#734638',-39,0,-23,-32,5,-40,35,-20,45,2);
    poly('#b16b46',-39,0,-23,-32,5,-40,-8,-5);poly('#ebac6c',-23,-32,5,-40,35,-20,3,-26);
    poly('#895642',3,-26,35,-20,45,2,21,-8)
  }
  function flower(){
    line('#426439',3,0,0,1,-30);oval('#658435',5,-11,8,3,-.6);oval('#436c3b',-4,-18,7,3,.5);
    many(10,i=>oval('#f6a81d',Math.sin(i*TAU/10)*7,-31+Math.cos(i*TAU/10)*7,4));
    oval('#6b4221',0,-31,6)
  }
  function near(){
    const snow=z===4,k=terrain[z];
    if(z===1){
      rect('#b88b60',0,304,W,20);rect('#8c6546',0,310,W,6);rect('#fbce8d',0,304,W,4);
      for(let i=0;i<20;i++){
        let u=i*80;
        line('#6d6351',3,u,266,u+20,279,u+40,282,u+60,279,u+80,266);
        rect('#765034',u-6,260,13,45);rect('#db9c62',u,260,6,45);rect('#664c3a',u-7,255,15,6);
        rect('#ffe0a0',u-5,262,11,4)
      }
      return
    }
    if(z===6){
      rect('#b37b53',0,306,W,18);
      for(let i=0;i<54;i++)tile(i*31,311,.5+rand(),rock);
      for(let i=0;i<8;i++)tile(80+200*i,320,1,()=>{
        rect('#574441',-23,-42,5,42);rect('#574441',18,-42,5,42);rect('#f8b838',-37,-42,74,23);
        for(let j=-31;j<21;j+=19)poly('#373b3e',j,-42,j+10,-42,j+21,-19,j+11,-19)
      });
      return
    }
    if(z===2||z===3||z===4){
      for(let i=0;i<11;i++){
        let x=69+i*156;
        for(let j=0;j<(i%3?1:3);j++)tile(x+j*34,310,.38+rand()*(z===3?.46:1.07),pine)
      }
    }
    rolling(snow?'#e6f4fb':z===3?'#718f52':'#95aa4e',302,9,3);
    if(z===2){
      for(let i=0;i<3;i++)tile(246+i*553,310,1,()=>{
        for(let j=0;j<6;j++){
          let dx=[-28,0,28,-14,14,0][j],dy=-14-(j<3?0:j<5?23:46);
          rect('#723d27',dx,dy-14,76,28);rect('#ae6441',dx,dy-14,76,6);
          oval('#643c26',dx,dy,15);oval('#efbe75',dx,dy,12);oval('#b3783b',dx,dy,8);oval('#f7ce8e',dx,dy,6);oval('#ad632f',dx,dy,2)
        }
      });
    }
    if(z===2||z===5){
      rect('#b57945',0,285,W,8);rect('#f7c17b',0,285,W,2);
      rect('#99603a',0,305,W,7);
      for(let i=0;i<20;i++){let u=i*80+21;rect('#875332',u,276,10,45);rect('#dc9653',u,276,6,43);rect('#ffdd9d',u,275,10,4)}
      if(z===5)for(let i=0;i<95;i++)tile(17*i,317,.65+rand()*.76,flower,30)
    }
    if(snow){
      for(let i=0;i<49;i++)tile(i*33,314,.77+rand()*.5,()=>oval('#f6fbfa',0,0,43,13));
      for(let x=45;x<W;x+=160){rect('#a65438',x,259,6,54);rect('#f06831',x,262,6,36);rect('#fff2d7',x,273,6,8);oval('#ffb74f',x+3,259,5)}
    }
    if(z===3){
      for(let x=23;x<W;x+=80)rect('#405967',x,285,7,35);
      rect('#425e65',0,284,W,12);rect('#bdcfc4',0,284,W,7);rect('#f9ecd0',0,284,W,3);
      for(let x=31;x<W;x+=240){rect('#334a50',x,242,5,48);rect('#ffbf46',x-14,239,33,31);line('#223945',6,x-5,244,x+9,254,x-5,265)}
    }
    rect(snow?'#b2d4ea':'#627c41',0,318,W,6)
  }
  function surface(x,w,k){
    const cols=[
      ['#758789','#566872','#394f59','#fff8d4','#1e3743'],
      ['#efbf7f','#d49d62','#a5653c','#fbe3a0','#8c4a28'],
      ['#eaf8ff','#d0e5f0','#9fc3df','#ffffff','#698cab'],
      ['#e4ae7a','#c48758','#98583b','#ffdba4','#6c3c2e']
    ][k];
    c.save();c.beginPath();c.rect(x,324,w,106);c.clip();
    rect(grad(324,106,cols[0],cols[1],cols[2]),x,324,w,106);
    rect(cols[4],x,324,w,3);
    if(!k){
      for(let i=x;i<x+w;i+=50){
        poly(i%100?'#e3663f':'#fff4d5',i+4,327,i+54,327,i+50,334,i,334)
      }
      rect('#33484f',x,334,w,2);rect('#fff4df',x,396,w,3);
      for(let i=x;i<x+w;i+=160)rect('#efe3bf',i+23,385,86,5);
      rect('#2a404b',x,405,w,25);rect('#6d8687',x,405,w,2);
    }else{
      for(const y of [347,373]){
        rect(cols[4]+'31',x,y,w,11);rect(cols[3]+'61',x,y+11,w,2);
        for(let a=x;a<x+w;a+=16)line(cols[4]+'40',1.5,a,y,a+5,y+5,a,y+10)
      }
      if(k===2){
        many(28,i=>oval('#ffffff77',x+rand()*w,328+rand()*10,22+rand()*18,3+rand()*4));
        many(85,i=>rect('#f8fdffab',x+rand()*w,339+rand()*74,6+rand()*39,1.7))
      }
    }
    many(Math.floor(w*.45),i=>{
      let a=x+rand()*w,b=334+rand()*96,l=2+rand()*(k===3?16:9);
      if(k===3&&i%6===1)poly('#885539',a,b,a+l*.3,b-5,a+l*.8,b-3,a+l,b,a+2,b+2);
      else rect((i%2?cols[3]:cols[4])+(k?'58':'39'),a,b,l,.5+rand()*1.7)
    });
    c.restore()
  }
  function road(){
    if(z===5){surface(0,800,0);surface(800,800,1);return}
    surface(0,W,[0,0,1,0,2,0,3][z])
  }
  function closeup(){
    if(z===1||z===3){
      rect('#a4997e',0,419,W,11);rect('#ffe4b3',0,418,W,4);
      for(let x=13;x<W;x+=80)rect('#425461',x,418,4,12);
    }else if(z===6){
      many(58,i=>tile(28*i,443,.4+rand()*.4,rock,52))
    }else if(z===4){
      many(62,i=>tile(26*i,436,.52+rand(),()=>oval('#ecf6ff',0,0,47,16),76))
    }else{
      rect('#536b39',0,424,W,6);
      many(700,i=>{
        let x=rand()*W;poly(i%2?'#7c953f':'#577937',x-5,431,x-10+rand()*16,406+rand()*21,x+5,431);
        if(i%8===0)oval('#ffcf69',x,418+rand()*9,2.7)
      })
    }
  }
  function build(n){
    z=n;seed=n*17963+31;
    return [layer(0,326,sky),layer(0,161,clouds),layer(46,325,far),layer(26,325,middle),layer(105,324,near),layer(324,430,road),layer(397,430,closeup)]
  }
  function finish(x,t){
    if(!Number.isFinite(x)||x<-130||x>1300)return;
    place(x,324,1,()=>{
      for(let i=0;i<4;i++)for(let j=0;j<15;j++){
        let dx=(i-2)*9,dy=j*7;
        rect((i+j)%2?'#fcf9e9':'#163744',dx,dy,9.2,7.2)
      }
      rect('#233d46',-4,-176,8,176);rect('#ffc263',-3,-176,3,176);
      oval('#ad622b',0,-176,7);oval('#ffca69',-1,-178,5);
      const y=d=>-166+Math.sin(d*.055-t*4)*Math.min(5,d*.26);
      for(let i=0;i<8;i++)for(let j=0;j<5;j++){
        let l=i*13,r=l+13,a=y(l)+j*12,b=y(r)+j*12;
        poly((i+j)%2?'#183442':'#fffbe9',l,a,r+.4,b,r+.4,b+12.5,l,a+12.5)
      }
    })
  }
  return function paintZone(ctx,zone,progressState,t,targetValue){
    ctx.save();
    try{
      const n=Math.max(1,Math.min(6,zone|0)),x=Number.isFinite(progressState)?progressState:0,s=Number.isFinite(t)?t:0;
      if(!cache||n!==z)cache=build(n);
      c=ctx;c.globalAlpha=1;c.globalCompositeOperation='source-over';c.lineJoin='round';c.lineCap='round';
      c.beginPath();c.rect(0,0,1280,H);c.clip();
      scroll(cache[0],0);scroll(cache[1],x*.023+s*3.1);scroll(cache[2],x*.083);
      scroll(cache[3],x*.246);motion(x*.246,s);
      scroll(cache[4],x*.635);scroll(cache[5],x);
      finish(targetValue,s);scroll(cache[6],x*1.09);
      if(z===4){
        for(let j=0;j<38;j++){
          let u=mod(j*381.9-x*.7-s*12);if(u<1282)oval('#fffef6b5',u,(j*137+s*(19+j%4*7))%404,1.1+j%3*.35)
        }
      }
    }finally{c=null;ctx.restore()}
  };
})();
