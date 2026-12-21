// Opening sequence. The game only plays the finished MP4 file.
function sceneIntro(c,images,second){
 const {PI,sin,cos}=Math,width=1366,height=768,blue='#102b42',gold='#ffcc62',ivory='#fff3cf',border='#102435';
 const clampValue=v=>Math.max(0,Math.min(1,v)),soft=x=>clampValue(x)**2*(3-2*clampValue(x));
 const group=(x,y,size,rotationAngle,draw)=>{
  c.save();c.translate(x,y);c.scale(size,size);c.rotate(rotationAngle);draw();c.restore()
 };
 const color=(f,b=border,w=4)=>{
  if(f){c.fillStyle=f;c.fill()}
  if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}
 };
 function pathway(d,f,b,w){c.beginPath();d.forEach(([x,y],k)=>k?c.lineTo(x,y):c.moveTo(x,y));color(f,b,w)}
 function rect(x,y,w,h,r,f,b=null,l=4){c.beginPath();c.roundRect(x,y,w,h,r);color(f,b,l)}
 function disk(x,y,r,f,b=null,l=3){c.beginPath();c.arc(x,y,r,0,2*PI);color(f,b,l)}
 function light(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');disk(x,y,r,g)
 }
 function star(x,y,r,angle,col=gold){
  group(x,y,r,angle,()=>{
   const p=Array.from({length:11},(_,i)=>{const a=i*PI/5,L=i%2?.47:1;return [L*sin(a),-L*cos(a)]});
   pathway(p,col,'#fff3bc',.055)
  })
 }
 function letters(text,x,y,size,f=ivory,b=blue,widthBorder=9){
  c.save();c.font='900 '+size+'px "Segoe UI Black", "Arial Black", sans-serif';
  c.textAlign='center';c.lineWidth=widthBorder;c.strokeStyle=b;
  if(b)c.strokeText(text,x,y);
  c.fillStyle=f;c.fillText(text,x,y);c.restore()
 }
 function sky(t){
  const grad=c.createLinearGradient(0,0,0,768);grad.addColorStop(0,'#0d1c43');grad.addColorStop(.5,'#364d83');grad.addColorStop(1,'#ec9361');
  rect(0,0,1366,768,0,grad);
  for(let i=0;i<120;i++){
   const x=(i*279.4+t*35)%1390,y=(i**2*3.83)%650;
   disk(x,y,1.7+1.3*sin(i+t*9),'#ffefbb')
  }
 }
 function background(t){
  const w=images.lab.width,h=images.lab.height;
  c.drawImage(images.lab,0,0,w,h,-70-44*t,-45-25*t,1506+88*t,858+50*t)
 }
 function santiago(x,y,size,t){
  drawSantiago(0,t*17,!!t,1);
  c.drawImage(document.getElementById('santiago'),x-82*size,y-194*size,164*size,204*size)
 }
 function houses(t,gray){
  for(let i=-1;i<12;i++){
   const x=i*143-t*102,h=167+i*i*23%176,y=572-h;
   const f=gray?'#e6d9bc':['#ed8259','#43b6a2','#f6bd53','#88afdb','#d65663'][(i+5)%5];
   rect(x,y,144,h+170,3,f,blue);
   pathway([[x-8,y],[x+69,y-58],[x+152,y],[x-8,y]],gray?'#b6ada2':'#305174',blue,5);
   for(let k=0;k<2;k++)for(let j=0;j<2;j++){
    const a=x+18+k*61,b=y+21+j*83;
    rect(a,b,45,63,[20,20,0,0],gray?'#f3e5c8':'#ffeba4',blue,3);
    pathway([[a+22,b],[a+22,b+62],[a+22,b+23],[a,b+23],[a+45,b+23]],null,blue,2.5)
   }
   rect(x+42,y+h-4,60,113,[26,26,0,0],gray?'#b6ada2':'#704550',blue,5);
   disk(x+89,y+h+54,5,gold)
  }
 }
 function paper(t){
  sky(t);disk(1080-t*25,234,96,'#ffdd8e');houses(t,false);
  rect(0,605,1366,210,0,'#15334a');
  for(let i=0;i<18;i++)rect(i*90-t*900%90-75,636,54,64,5,'#8a4b35',border);
  rect(0,632,1366,16,0,'#ffd88b',blue);rect(0,683,1366,11,0,'#88bcbe');
  const pos=-770+2110*t;
  for(let i=0;i<17;i++){
   const u=(t*2+i*.13)%1;
   disk(pos+758-u*415,314-u*217,18+61*u,'rgba(255,244,209,'+(.75*(1-u))+')')
  }
  group(pos,545+sin(t*36)*3,1,0,()=>{
   pathway([[836,-33],[1610,-223],[1610,76],[830,26]],'#fff39c52',null);
   for(let z=-3;z<=0;z++){
    const a=z*319;
    rect(a,-107,300,130,9,z%2?'#f7d693':'#e9a456',border,7);
    pathway([[a,-107],[a+150,-10],[a+300,-107]],ivory,blue,5);
    disk(a+150,-12,24,'#c84246',blue);star(a+150,-12,15,t);
    rect(a+296,-17,27,25,2,gold,blue)
   }
   rect(524,-131,302,146,57,'#1e838b',border,8);
   rect(719,-212,66,122,12,'#e75038',border,7);rect(702,-234,103,39,9,gold,border,6);
   rect(313,-243,246,269,17,'#da513c',border,8);rect(290,-255,292,36,12,gold,border,7);
   rect(344,-193,171,131,21,blue,border,7);
   group(414,-76,.69,0,()=>{santiago(0,65,1.19,0)});
   rect(320,-69,242,77,12,'#e6583d',border,6);
   disk(812,-71,42,gold,border,7);disk(812,-71,26,ivory);
   rect(308,-7,574,43,8,'#ee9340',border,7);
   for(const x of [-898,-709,-592,-397,-261,-70,58,239,392,555,702,822]){
    const r=x>315&&x<620?60:46;
    group(x,90-r,1,t*24,()=>{
     disk(0,0,r,border);disk(0,0,r-9,'#b74838',gold);
     for(let i=0;i<6;i++){c.rotate(PI/3);rect(-3,0,6,r-12,2,gold)}
     disk(0,0,12,'#92dad6',border)
    })
   }
  });
  for(let i=0;i<8;i++){
   const a=(i*211+t*490)%1580-100,b=146+(i*101)%304;
   group(a,b+36*sin(i+t*8),.8+.35*sin(i),-.38+.4*sin(t*5+i),()=>{
    rect(-42,-24,84,48,3,ivory,border,3);pathway([[-42,-24],[0,6],[42,-24]],null,'#9b5539',3)
   })
  }
 }
 function ink(t){
  const x=-140+1690*soft(t);
  rect(0,0,1366,768,0,'#f2dfba');
  houses(t,true);c.save();c.beginPath();
  for(let i=0;i<10;i++){c.moveTo(x-55,90*i);c.arc(x-55+42*sin(i*54+t*6),90*i,92,0,2*PI)}
  c.rect(-500,0,x+417,768);c.clip();
  rect(0,0,1366,768,0,'#69cbcf');disk(1140,191,104,'#ffdf72');houses(t,false);
  c.restore();rect(0,674,1366,94,0,'#133d50');
  for(let i=0;i<18;i++){
   const k=i%4;
   disk(x-23+(i*29%151),i*41+20*sin(i+t*6),7+(i*325%18),['#245275','#ffcd59','#dc574c','#4ca29e'][k])
  }
  const y=364+192*sin(t*8);
  group(x,y,1,.52,()=>{
   rect(-30,-520,60,456,27,'#c8533c',border,6);rect(-38,-137,76,102,6,'#ffce71',border,5);
   pathway([[-36,-34],[36,-34],[41,23],[-43,23],[-36,-34]],blue,border);
   pathway([[-41,0],[2,12],[40,-2],[41,23],[-43,23]],'#53c5c8',null)
  });
 }
 function pocket(t){
  sky(t);
  const route=[[253,259],[418,359],[550,281],[685,408],[863,315],[1015,195],[1148,334]];
  for(let i=0;i<route.length;i++){
   const [x,y]=route[i],esc=soft(t*12-i);
   if(i){const [a,b]=route[i-1];pathway([[a,b],[a+(x-a)*esc,b+(y-b)*esc]],null,'#ffdf91',4)}
   light(x,y,105*esc,'#ffb53b9c');star(x,y,esc*(29+sin(i+t*7)*7),t+i)
  }
  for(let i=0;i<18;i++){
   const x=i*85-42,y=663-102*(.5+.5*sin(i*5));
   rect(x,y,91,235,0,'#132740');pathway([[x-8,y],[x+42,y-48],[x+98,y]],'#132740',null);
   for(let j=0;j<4;j++)rect(x+14+j%2*40,y+16+Math.floor(j/2)*45,19,27,3,(i+j)%3?'#23465d':'#ffce71')
  }
  group(370,663,1,0,()=>{
   pathway([[0,-49],[985,-640],[486,-645]],'#fff5ae2e',null);
   pathway([[-60,110],[0,-34],[80,110]],null,blue,25);
   group(0,-51,1,-.58,()=>{
    rect(-34,-48,223,96,20,'#357f8e',border,8);rect(140,-56,39,112,11,gold,border,7);
    light(184,0,139,'#ffd479ee');disk(173,0,16,ivory)
   })
  });
  santiago(244,773,1.86,0);
 }
 function stamp(t){
  background(1);rect(0,0,1366,768,0,'#071630aa');
  const z=soft(t*4.1);
  group(683,380,.72+.28*z+.027*sin(t*16)*Math.exp(-3*t),-.048,()=>{
   c.globalAlpha=z;
   for(const side of [-1,1]){
    group(side*480,0,1,side*t*.8,()=>{
     for(let i=0;i<16;i++){c.rotate(PI/8);rect(-18,-160,36,82,6,'#e38932',border,6)}
     disk(0,0,130,'#fac153',border,8);disk(0,0,93,'#254559',border,6);
     for(let j=0;j<12;j++){c.rotate(PI/6);disk(0,111,7,'#ffed9f',border,2)}
    })
   }
   rect(-496,-156,992,316,74,'#9e5226',border,12);rect(-496,-172,992,316,74,gold,border,9);
   rect(-475,-151,950,274,55,'#133a50',border,5);rect(-458,-134,916,240,39,null,'#378788',3);
   for(const side of [-1,1])for(let j=-1;j<=1;j++)disk(side*484,j*73,6,ivory,'#844930',2);
   letters('El taller de los',0,-63,66,ivory,border,7);
   const grad=c.createLinearGradient(0,-47,0,92);grad.addColorStop(0,'#fffbba');grad.addColorStop(1,'#f9a02f');
   letters('inventos',0,85,173,'#9d4c25',border,17);letters('inventos',0,74,173,grad,border,10);
   group(0,192+72*(1-soft(t*5-1)),1,.017,()=>{
    pathway([[-303,-25],[-472,-25],[-431,18],[-472,68],[-303,68],[-303,-25]],'#ae402b',border,8);
    pathway([[303,-25],[472,-25],[431,18],[472,68],[303,68],[303,-25]],'#ae402b',border,8);
    rect(-352,-53,704,112,16,'#e35b34',border,8);rect(-343,-44,686,94,14,null,'#ffb35b',3);
    letters('de Santiago',0,29,83,ivory,'#822923',6)
   });
   star(0,-201,61,t*.37);star(-111,-191,29,-.3);star(111,-191,29,.3)
  });
  for(let i=0;i<46;i++){
   const u=(i*13.132+t)%1;
   star((i*317)%1380,768-u*805,3+(i%9),u*7,'#ffde86')
  }
 }
 c.save();c.lineJoin='round';c.lineCap='round';
 if(second<1.6){
  const t=second/1.6;
  background(t);santiago(223+361*t,720,1.48,t);
  const x=348+725*t,y=471-215*sin(t*PI);light(x,y,173,'#ffb543cf');star(x,y,53,t*5);
  for(let i=1;i<18;i++)star(x-i*24,y+i*5+12*sin(i+t*4),10-i*.5,t)
 }else if(second<3.8)paper((second-1.6)/2.2);
 else if(second<5.9)ink((second-3.8)/2.1);
 else if(second<8)pocket((second-5.9)/2.1);
 else if(second<16)takeVehicle(c,(second%4)/4,second>=12);
 else stamp((second-16)/4);
 const frame=c.createRadialGradient(683,368,338,683,368,825);
 frame.addColorStop(0,'#07153200');frame.addColorStop(1,'#06133387');rect(0,0,1366,768,0,frame);
 for(const cut of [1.6,3.8,5.9,8,12,16]){
  const t=(second-cut)/.17;
  if(Math.abs(t)>=1)continue;
  const x=t*1010+680;
  group(x,388,1,.32,()=>{
   for(const [i,col] of ['#0c3446','#ffbc4d','#ffe6a9'].entries())rect(115-i*128-80,-900,150,1800,0,col)
  })
 }
 c.globalAlpha=Math.max(1-soft(second*4),soft((second-19.72)*3.6));rect(0,0,width,height,0,'#071826');c.restore()
}
