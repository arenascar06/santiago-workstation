/* Workshop remake. Original vector drawing for the assembly bench. In the 720 × 290 view, -1 leaves a part's anchor point empty. */
function drawCar(ctx, a, t=0, rot=0, exploded=0, assembly="", progressState=1, phasePilot=null) {
 const c=ctx, E=Math.max(0,Math.min(1,exploded)), A=a.chasis, B=a.cabina, M=a.motor, W=a.ruedas, K=a.carga, X=a.extra;
 const free=phasePilot!==null,roof=(free?[56,42,40,45]:[78,53,40,48])[B];
 const ink='#142f39', deep='#09232d', cream='#fff2ce', yellow='#ffc65b', rust='#8c4626', dark='#284753', sea='#097878', snow='#f9ffff';
 const hue=a.color||'#db4a32';
 function mix(k){let rgb=parseInt(hue.slice(1),16);return 'rgb('+[16,8,0].map(s=>{const a=rgb>>s&255;return Math.round(k<0?a*(1+k):a+(255-a)*k)}).join(',')+')'}
 const shade=mix(-.47), mid=mix(-.25), lit=mix(.38), hot=mix(.73);
 function grad(x,y,u,v,...ct){let g=c.createLinearGradient(x,y,u,v);ct.forEach((z,i)=>g.addColorStop(i/(ct.length-1),z));return g}
 const V=(y,h,...ct)=>grad(0,y,0,y+h,...ct), H=(x,w,...ct)=>grad(x,0,x+w,0,...ct);
 const paint=(y,h)=>V(y,h,hot,lit,hue,hue,mid,shade),brass=(y,h)=>V(y,h,'#fff3bb','#ffce68','#c4863d','#87522c'),steel=(y,h)=>V(y,h,'#f3f5d9','#b1ceca','#6b8a91','#395361'),copper=(y,h)=>V(y,h,'#ffd49e','#c27644','#8e4330'), glass=V(42,97,'#204453','#367283','#67a3ac','#c5ece0');
 function finish(p,f,s,w){if(f){c.fillStyle=f;p?c.fill(p):c.fill()}if(s&&w){c.strokeStyle=s;c.lineWidth=w;p?c.stroke(p):c.stroke()}}
 function P(d,f,s=ink,w=3){finish(new Path2D(d),f,s,w)}
 function L(d,s=ink,w=2){P(d,null,s,w)}
 function R(x,y,w,h,r,f,s=ink,l=2.5){c.beginPath();c.roundRect(x,y,w,h,r);finish(null,f,s,l)}
 function O(x,y,r,f,s=ink,w=2,h=r){c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);finish(null,f,s,w)}
 function local(x,y,fn,angle=0){c.save();c.translate(x,y);if(angle)c.rotate(angle);fn();c.restore()}
 function clip(d,fn){c.save();c.clip(new Path2D(d));fn();c.restore()}
 function text(v,x,y,size,f=cream){c.fillStyle=f;c.font='900 '+size+'px "Trebuchet MS",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(v,x,y)}
 function stud(x,y,r=3){O(x,y,r,'#e7c67f',ink,1.2);L('M'+(x-r*.5)+' '+(y+r*.3)+'l'+r+' '+(-r*.6),rust,1)}
 function bolts(x,y,n,dx,r=2.5){for(let i=0;i<n;i++)stud(x+i*dx,y,r)}
 function pipe(d,size=9){L(d,ink,size+4);L(d,'#8faeb0',size);L(d,'#e7ead5',size*.3)}
 function caution(x,y,w,h){R(x,y,w,h,2,yellow,ink,2);clip('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',()=>{for(let i=x-3;i<x+w+20;i+=21)L('M'+i+' '+(y-2)+'l-11 '+(h+4),ink,8)})}
 function lamp(x,y,r,f=yellow){O(x,y,r,brass(y-r,2*r),ink,2);O(x,y,r*.73,f,ink,1.6);O(x-r*.15,y-r*.27,r*.38,'#fffcef',null,0,r*.21)}
 function rivetPlate(x,y,w,h,cl,word){R(x,y,w,h,h*.35,cl,ink,2);text(word,x+w/2,y+h*.54,h*.59);stud(x+7,y+h/2,1.8);stud(x+w-7,y+h/2,1.8)}
 function grille(x,y,n,h,dx=9){for(let i=0;i<n;i++){R(x+i*dx,y,5,h,2,deep,null);R(x+i*dx,y+1,1.8,h-3,1,'#fffbdd70',null)}}
 function fan(x,y,r,n,spin){O(x,y,r,steel(y-r,r*2),ink,2.5);O(x,y,r*.81,deep,ink,1);local(x,y,()=>{for(let i=0;i<n;i++){c.rotate(Math.PI*2/n);P('M0 0Q'+(-r*.43)+' '+(-r*.74)+' 0 '+(-r*.75)+'Q'+(r*.52)+' '+(-r*.55)+' 0 0Z','#a5c4bb',null)}},spin);O(x,y,r*.22,yellow,ink,1.6)}
 function seat(x,y,w){local(x,y,()=>{R(-w/2,0,w,27,7,copper(0,27),ink,2);R(-w*.34,-7,w*.68,13,4,'#b46134',ink,2);L('M-6 10v12M0 10v12M6 10v12','#77392a',1.6)},-.09)}
 function pilot(x,y){
  local(x,y,()=>{
   R(-12,7,25,17,7,'#177d82',ink,2);
   O(0,0,12,'#e3a265',ink,2);
   P('M-13 1C-17-21 10-22 14-5L19-3H-5L-9 4Z',brass(-17,20),ink,2);
   L('M-2-15Q4-10 3-4',cream,3);
   O(-9,1,5,copper(-4,10),ink,1.6);O(6,0,1.8,ink,null);
   L('M4 6q3 3 6-1',rust,1.5);
  })
 }
 const axles=[[151,576],[127,608],[91,207,606],[84,204,604]][A]||[130,604];
 function frame(){
  if(A<0)return;
  const truck=A>=2;
  R(48,193,617,35,7,steel(193,35),ink,4);
  R(58,212,590,11,4,deep);
  for(let x of axles){pipe('M'+(x-48)+' 206q48 54 96 0',8);R(x-16,206,32,37,8,ink)}
  if(A===0){
   P('M21 182Q44 152 140 151L245 160Q302 174 346 173L628 176Q686 177 690 201L682 218 625 228H245Q178 213 97 215L30 205Z',paint(152,84),ink,4);
   L('M33 182Q94 145 267 174',hot,4);
   P('M34 181L249 191 266 202H39Z',cream,null);
   P('M229 192L527 192 493 218 243 217Z',mid,shade,2);
   for(let j=0;j<6;j++)L('M'+(243+j*12)+' 199l-7 12',deep,6);
   R(318,204,163,11,5,brass(204,11),shade,2);
   for(let i=0;i<5;i++)L('M'+(482+i*9)+' 197l-8 14',i%2?cream:yellow,5);
   R(19,203,39,11,5,steel(203,11));O(21,208,5,deep,ink,1,7);
  }else if(A===1){
   R(21,163,666,63,22,paint(162,69),ink,4);
   R(24,179,643,12,5,cream,shade,1.6);
   R(211,199,94,23,6,mid,shade,2);grille(222,204,8,13,10);
   R(316,212,216,16,7,steel(212,16));bolts(329,220,8,27);
  }else{
   R(20,175,666,31,6,A===2?paint(175,30):brass(175,30),ink,4);
   R(24,169,303,12,3,steel(169,12));
   R(29,200,644,13,3,steel(200,16));
   R(278,186,93,49,6,V(185,52,'#698083','#254354','#142930'));
   for(let x of [289,353])R(x,186,8,48,2,brass(186,48));
   R(395,187,118,44,9,steel(187,47));R(400,194,108,9,3,dark);
   for(let j=0;j<2;j++)R(396,205+j*17,115,7,3,brass(205+j*17,7));
   if(A===3){caution(28,181,239,15);caution(526,180,146,15)}
   else bolts(38,189,9,27);
  }
  R(10,198,45,17,6,steel(198,17));R(17,184,15,14,3,'#ff753b');
  R(661,199,43,20,6,steel(199,20));if(A===3)caution(664,202,37,12);
 }
 function filePath(x){local(x,0,()=>{
  if(A>=2){
   P('M-57 222V193L-32 174H35L58 196V222L49 221Q30 186 1 187Q-33 186-49 222Z',A===3?brass(171,49):paint(171,49),ink,3);
   L('M-49 194L-30 179H31L52 197',A===3?cream:lit,3);
   stud(-42,194);stud(41,194);
  }else{
   P('M-68 225C-63 154 52 152 68 223L56 225C42 174-41 171-57 225Z',paint(168,59),ink,3.4);
   L('M-56 200Q-21 155 37 185',hot,3);
   L('M-58 215Q-50 188-23 184',yellow,2.5);
  }
 })}
 function wheel(x,W){
  const r=[40,43,47,50][W],y=284-r;
  local(x,y,()=>{
   const rim=[.64,.57,.49,.49][W]*r,base=c.createRadialGradient(-r*.1,-r*.24,0,0,0,r);
   ['#425b64','#152934','#32434b','#101e27','#081b22'].forEach((k,j)=>base.addColorStop([0,.53,.73,.9,1][j],k));
   O(0,0,r-1.4,base,deep,2.8);
   local(0,0,()=>{
    let n=[38,26,20,16][W];for(let j=0;j<n;j++){c.rotate(Math.PI*2/n);
     if(W<2){L('M-2 '+(3-r)+'l'+(W===0?3:5)+' '+(W===0?2:4),'#516069',W===0?1.5:2.8)}
     else{R(-5,-r+1,10,W===2?7:9,1.8,'#233941','#081b22',1.8);L('M-4 '+(5-r)+'h7','#5b686b',1.8)}
    }
    O(0,0,rim+5,null,W===0?cream:W===1?yellow:'#55646a',W===0?4:2);
    O(0,0,rim,steel(-rim,rim*2),deep,2.8);O(0,0,rim-4,W===3?'#ad6028':shade,deep,1.5);
    const nn=[10,8,6,8][W];
    for(let j=0;j<nn;j++){c.rotate(2*Math.PI/nn);
     if(W===3)O(0,14,3,deep,'#e9a443',1.3);
     else P('M-3 -6L-2 '+(-rim+3)+'H3L4 -6Z',W===2?yellow:'#c4d6ce',ink,1.1)
    }
    O(0,0,10,brass(-10,20),ink,1.5);O(0,0,5.5,W===3?dark:hue,ink,1.5);
    for(let j=0;j<5;j++){c.rotate(2*Math.PI/5);O(0,8,1,ink,null)}
   },rot);
   c.beginPath();c.arc(0,0,rim-1,-2.65,-.8);c.strokeStyle='#fff9d9b0';c.lineWidth=2;c.stroke()
  })
 }
 function cabin(){
  if(B<0)return;
  const res=B===3;
  function driver(windowData,x,y){
   P(windowData,glass,null);
   clip(windowData,()=>local(x,y,()=>{
    c.scale(.28,.28);drawDriver(c,phasePilot)
   }));
   L(windowData,ink,3);
  }
  local(0,-E*32,()=>{
   if(B===0){
    if(free){
     P('M326 177Q336 122 362 96Q389 43 449 59Q481 68 501 132L525 149 524 192 323 192Z',paint(56,136),ink,4);
     driver('M360 134Q374 64 419 64Q467 61 488 134Z',437,136);
    }else{
     P('M326 177Q336 122 372 103Q404 61 449 81Q475 92 501 132L525 149 524 192 323 192Z',paint(75,120),ink,4);
     P('M372 134Q385 88 423 88Q453 84 487 134Z',glass,ink,3);
     seat(418,112,28);pilot(432,109);L('M456 128l10-10M459 114l12 11',ink,4);
     P('M411 94Q437 86 459 110L423 122Z','#cafff732',null);
    }
    L('M334 153Q419 127 511 146',cream,5);
    grille(341,160,6,18);O(435,165,23,cream,shade,2);text('1',435,166,30,ink);
    R(489,155,25,9,4,brass(155,9));
   }else{
    const shell='M325 182V'+(roof+16)+'Q325 '+roof+' 347 '+roof+'H436Q464 '+roof+' 475 '+(roof+22)+'L502 117Q520 122 520 148V192H328Z';
    P(shell,paint(roof,192-roof),ink,4);
    R(322,roof-2,145,11,5,res?cream:paint(roof,12),ink,3);
    L('M332 '+(roof+1)+'h123',hot,2.5);
    const y=roof+(free?12:16);
    const panes=B!==2?[[338,63],[408,80]]:free?[[337,30],[373,30],[409,80]]:[[337,42],[385,42],[433,56]];
    panes.forEach(([x,w],j)=>{
     let last=j===panes.length-1;
     let d=last?'M'+x+' '+(y+5)+'q0-5 6-5h11Q454 '+y+' 461 '+(y+8)+'L488 117Q490 123 482 123H'+(x+5)+'q-5 0-5-5Z':'M'+x+' '+(y+5)+'q0-5 5-5h'+(w-10)+'q5 0 5 5V118q0 5-5 5h-'+(w-10)+'q-5 0-5-5Z';
     if(free&&last){driver(d,450,127);return}
     P(d,glass,ink,3);
     clip(d,()=>{
      seat(x+w*.39,103,B===2?23:29);
      if(last)pilot(457,99);
      if(last)L('M472 122l4-11m-9-1l12 6',deep,4);
      P('M'+(x+18)+' '+y+'h10l-27 46h-10ZM'+(x+33)+' '+y+'h5l-30 47h-5Z','#d3fff880',null)
     });
    });
    R(331,128,166,8,3,res?'#f7dc55':cream,shade,1.4);
    R(337,141,60,41,6,mid,shade,2);grille(346,150,5,21);
    R(403,134,88,55,6,res?V(134,55,'#fff9ed','#e9e5ca'):paint(129,74),shade,2.2);
    R(410,141,20,6,3,brass(141,6),ink,1.6);
    if(res){
     P('M451 141h11v10h10v11h-10v10h-11v-10h-10v-11h10Z','#ce3b25',null);
     P('M425 176h43v-5l13 7-13 7v-5h-43Z',sea,null);
     R(481,139,7,16,2,steel(139,16),ink,1);
     R(343,33,67,12,4,ink);R(347,25,28,15,5,'#fc7344');R(378,25,28,15,5,'#59d3ec');L('M352 29h15m18 0h14',snow,2)
    }else rivetPlate(421,155,57,22,dark,B===2?'3':'2');
    pipe('M493 125l13-15',4);R(501,91,14,23,5,steel(91,23));
    if(B===2)for(let x of [343,380,417])R(x,32,16,7,3,yellow,ink,2)
   }
  })
 }
 function engine(){
  if(M<0)return;
  local(0,-E*68,()=>{
   if(M===0){
    P('M515 127C580 115 677 132 689 167V193H515Z',paint(121,75),ink,4);
    P('M522 145Q630 129 679 160L579 153 522 160Z',cream,null);
    L('M536 128Q592 123 651 143',hot,3);
    O(553,157,23,brass(133,49),ink,2.6);O(553,157,19,sea,deep,1.6);
    P('M541 165Q536 145 566 143Q569 172 541 165Z','#a6df7c',ink,1.5);
    L('M540 169l18-17',ink,2);
    grille(594,157,7,20,9);lamp(676,165,13,cream)
   }else if(M===1){
    P('M515 136L662 132Q690 140 690 165V195H514Z',paint(132,64),ink,4);
    P('M516 141L666 138 675 146 515 153Z',cream,null);
    for(let x of [534,563,592]){
     R(x,107,21,32,3,H(x,19,'#64828a','#d9e4cc','#67858b'),ink,2.5);
     R(x-4,103,29,10,3,brass(103,11));O(x+10,104,12,deep,ink,1,3);
     L('M'+(x+2)+' 120h16m-16 6h16',dark,3)
    }
    R(524,130,102,11,4,copper(130,12),ink,2.8);
    for(let x of [542,562,582])pipe('M'+x+' 148q0 24-17 24h-26',6);
    rivetPlate(600,151,54,26,shade,'V6');
    R(657,134,23,49,8,steel(134,50));grille(662,141,2,32,8);
    lamp(686,151,14,cream);
   }else if(M===2){
    R(530,84,16,63,4,H(530,17,'#495a61','#e6e6bf','#637a80'));R(526,79,24,9,3,brass(79,12));
    R(529,96,18,26,2,steel(96,30));grille(532,98,2,20);
    R(522,124,166,71,14,paint(121,73),ink,4);
    R(520,123,157,11,5,brass(123,11));
    R(648,127,41,56,9,steel(123,69));
    grille(654,135,4,39,8);
    pipe('M536 167V151Q536 142 552 142h32',9);
    pipe('M576 159h36q14 0 14-17',8);
    fan(577,150,29,9,.45*t+rot*1.8);
    R(606,138,33,13,5,shade,ink,1.7);text('TD',623,145,11);
    lamp(688,160,14,cream)
   }else{
    R(523,108,158,88,8,paint(110,88),ink,4);
    for(let x of [537,563]){
     R(x,70,18,46,4,H(x,18,'#55757b','#e6f3d1','#4e626b'));
     R(x-3,65,24,9,3,copper(65,10));R(x-1,83,20,19,2,steel(83,20));bolts(x+4,91,2,10,2)
    }
    R(586,91,42,24,6,dark);R(581,84,53,13,5,brass(84,14));
    R(517,105,157,12,3,steel(105,13));
    R(531,121,98,54,7,dark);fan(554,148,19,7,rot*1.2+t);fan(604,148,19,7,-rot*1.2-t);
    R(639,102,48,83,6,steel(103,89),ink,3);grille(645,112,5,56,8);
    caution(643,168,40,11);R(682,124,21,59,6,dark);
    lamp(692,139,10,cream);lamp(692,164,10,cream);
   }
   if(A<0)R(526,188,146,11,3,dark,ink,2);
  })
 }
 function rear(){
  if(K<=0)return;
  local(0,-E*18,()=>{
   if(K===1){
    P('M29 170V97Q29 63 78 59L302 55Q320 55 320 75V187H47Z',paint(54,139),ink,4);
    P('M32 89Q33 53 109 53L302 50Q321 50 321 62L104 65Q44 65 32 89Z',brass(50,39),ink,2.5);
    for(let x of [119,185,251]){
     R(x,73,58,52,7,glass,ink,3);seat(x+27,100,26);
     P('M'+(x+17)+' 76h8l-21 39v-15ZM'+(x+31)+' 76h5l-22 45h-6Z','#eafff978',null);
     R(x+4,144,49,25,5,mid,shade,1.7);R(x+19,147,17,5,2,cream,ink,1.4)
    }
    R(99,130,219,8,3,cream,shade,1.5);
    R(42,75,36,35,6,glass);R(85,73,23,53,6,glass);
    L('M41 119v-9q0-7 7-7h17q7 0 7 7v9',ink,5);
    R(23,114,80,62,10,copper(114,63),ink,3);
    L('M24 131h78',rust,4);
    for(let x of [33,80]){R(x,114,10,62,2,brass(114,62),ink,1.7);R(x-2,129,14,13,2,yellow,ink,1.7);stud(x+5,135,2)}
    R(58,139,15,9,3,'#ffdb86',shade,1.4);
   }else if(K===2){
    R(40,158,277,22,5,steel(158,23),ink,3);caution(51,162,255,13);
    R(178,139,117,22,5,dark);
    pipe('M162 154L145 77',13);L('M162 154L153 108','#e19a37',17);
    const swing=Math.sin(t*2)*.08;
    local(65,51,()=>{
     L('M-5 0V53M5 0V53',ink,2);
     R(-12,46,24,19,5,brass(46,19));stud(0,56,4);
     L('M0 66v6q-12 5-9 12q6 11 16 1l4-5',ink,7);
     L('M0 66v6q-12 5-9 12q6 11 16 1l4-5','#aec3b9',3)
    },swing);
    P('M205 152L49 58Q40 47 55 35L78 31 240 112Z',brass(35,118),ink,4);
    P('M84 54L197 110 184 115Z',dark,ink,1.5);
    L('M78 38L212 104','#fff0aa',4);
    O(64,48,14,steel(34,26),ink,3);stud(64,48,6);
    R(203,90,76,64,12,paint(89,68));O(225,121,25,brass(96,51));O(225,121,15,dark);stud(225,121,6);
    R(264,115,40,39,6,steel(115,42));grille(274,124,3,21);
    L('M70 32L245 66 258 90',ink,3.5);
    P('M225 94L239 59Q245 53 251 60L270 94Z',brass(59,37),ink,3);stud(245,66,4);
   }else if(K===3){
    R(132,37,67,21,8,steel(37,20));R(128,32,75,10,4,brass(32,10));
    R(44,159,248,20,6,dark);
    R(24,49,292,119,52,V(49,119,'#edfff5','#9fc6c8','#e1f3e0','#83a7ae','#416975'),ink,4);
    L('M55 66Q60 61 78 61H267',snow,4);
    for(let x of [79,252]){R(x,48,14,120,4,H(x,14,'#608883','#f3fee6','#638283'),ink,2.4);stud(x+7,65);stud(x+7,150)}
    R(99,78,148,64,21,V(78,65,'#1d9a9d','#086269'),ink,2.5);
    O(133,110,24,'#fc8a2e',cream,3);
    for(let j=0;j<8;j++)local(133,110,()=>L('M1 0v20','#ffe7a3',2),j*Math.PI/4);
    P('M132 88q7-23 28-14q-12 17-28 14Z','#81b454',ink,1.5);
    text('JUGO',194,101,21);text('FRÍO',194,124,17,'#bdeeff');
    for(let j=0;j<6;j++)local(285,109,()=>L('M0 0v-17M0-9l4-5M0-9l-4-5',snow,2.8),j*Math.PI/3);
    O(52,107,17,cream,ink,2.4);L('M41 105q11-16 22 0',sea,3);local(52,111,()=>L('M0 0v-12',ink,2),Math.sin(t*2)*.72);stud(52,111)
   }else if(K===4){
    const rocks=[[48,99,24],[80,72,33],[108,87,32],[135,54,26],[170,70,36],[196,56,23],[217,76,26],[257,71,40],[282,80,21]];
    for(let [x,y,r] of rocks)local(x,y,()=>{c.scale(r/29,r/29);
      P('M-30 14-24-10-6-23 13-19 28-1 19 24-20 26Z',V(-23,50,'#b5b2a5','#606e73','#455563'),ink,2.6);
      P('M-23-9-6-21 10-18-3-4Z','#e4d4b9',null);
      P('M-3-4 11-17 26-1 16 7Z','#87928c',null);
      P('M-3-4 16 7 17 22-20 24Z','#4a575c',null)
    });
    R(37,156,250,24,6,dark);pipe('M124 167L279 103',14);
    P('M21 84L280 80 305 37H323L295 155 62 164Z',brass(63,108),ink,4);
    P('M39 98L294 93 277 139 68 147Z',V(92,60,'#a4541f','#da8530'),rust,2);
    for(let x of [67,115,165,215,265])L('M'+x+' 93l8 51',yellow,9);
    P('M18 81L284 74 302 37H324V48H310L293 89 18 96Z',brass(74,26),ink,3);
    O(60,157,13,steel(146,24));stud(60,157,5);caution(187,140,89,15)
   }else if(K===5){
    R(33,135,267,42,12,paint(135,45),ink,4);R(40,142,254,7,2,cream,null);
    R(70,55,187,85,28,V(55,80,'#daf1dd','#75babc','#3f808f'),ink,3);
    let candy=(x,y,r,col,ang)=>local(x,y,()=>{
     L('M0 0v51',ink,7);L('M0 0v51',cream,4);
     O(0,0,r,col,ink,2.5);c.save();c.scale(r/24,r/24);
     L('M0 1c7 1 7-8 0-9-15-3-17 18-1 21 19 3 25-24 6-30-21-7-31 17-21 28',cream,4.8);c.restore()
    },ang+.045*Math.sin(t*4+x));
    candy(115,69,27,'#0f9e97',-.42);candy(163,54,30,'#ff9738',0);candy(213,70,28,'#b055a2',.5);
    candy(131,98,26,'#db4831',.16);candy(189,100,25,'#168cc4',-.3);
    P('M70 137V74C70 6 257 6 257 74V137Z','#e5ffff1d',ink,3.6);
    L('M82 73Q86 48 112 43M81 90v23',snow,5);
    R(61,126,205,17,7,brass(126,18));bolts(81,134,7,28);
    R(87,144,151,32,12,sea);text('CARAMELOS',161,161,16);
    R(267,93,35,70,8,brass(93,75),ink,3);
    pipe('M284 107V78l16-6',6);lamp(301,69,10,'#f94a3d');R(274,111,21,25,6,deep);
   }
  })
 }
 function extra(){
  if(X===1){
   const y=K>0?K===4?48:60:122;
   local(0,-E*22,()=>{
    P('M31 '+y+'L65 169H85L47 '+y+'Z',steel(y,170-y),ink,3);
    P('M7 '+(y-20)+'L142 '+(y-5)+' 129 '+(y+7)+' 13 '+(y-3)+'Z',paint(y-20,28),ink,3.4);
    L('M15 '+(y-15)+'l106 12',cream,3);stud(41,y-4);
    R(7,y-23,13,30,4,brass(y-23,32),ink,2)
   })
  }else if(X===2){
   local(E*9,0,()=>{
    R(657,194,46,24,4,steel(194,25));pipe('M677 201Q700 184 699 155Q696 131 689 123',7);
    P('M685 127L694 117 705 122 711 212 687 224 679 214Z',brass(121,104),ink,3);
    for(let j=0;j<5;j++)L('M689 '+(144+j*13)+'l12 4',ink,5);
    stud(695,130);stud(696,209);R(667,203,34,18,3,steel(203,20));bolts(676,212,2,15)
   })
  }else if(X===3){
   const anchor=free?roof:[79,53,40,48][B]||52;
   local(436,Math.max(20,anchor-22-34*E),()=>{
    R(-14,6,29,15,4,dark);R(-22,15,45,8,3,steel(15,8));
    const z=c.createRadialGradient(25,0,5,80,-4,110);z.addColorStop(0,'#fff5bd99');z.addColorStop(1,'#fff1c200');
    P('M19-10 165-20 166 56 19 11Z',z,null);
    P('M22-17H1Q-25-17-25 0Q-25 17 1 17H22Z',paint(-17,34),ink,3);
    O(20,0,11,brass(-18,36),ink,2.5,18);
    O(23,0,7,'#fff6ba',ink,1.8,14);
    O(24,-1,4,snow,null,0,8+2*Math.sin(t*5));stud(-4,0,4)
   })
  }
 }
 c.save();
 try{
  c.lineCap='round';c.lineJoin='round';

  const boost=(1-progressState)**2;
  function mount(k,fn){
   if(assembly!==k||progressState===1)return fn();
   c.save();
   const altitude=54*boost-7*Math.sin(progressState*Math.PI*2)*(1-progressState);
   c.translate(0,-altitude);c.globalAlpha*=1-boost*.65;
   fn();c.restore();
  }
  if(A>=0)mount('chasis',()=>local(0,-8*E,frame));
  mount('carga',rear);mount('motor',engine);mount('cabina',cabin);mount('extra',extra);
  if(A>=0)mount('chasis',()=>local(0,-8*E,()=>axles.forEach(filePath)));
  axles.forEach((x,j)=>{
   const model=j===axles.length-1?W:(a.traseras??W);
   if(model<0)return;
   local((j===axles.length-1?1:-1)*(assembly==='ruedas'?boost*65:0),0,()=>wheel(x,model));
  });
  if(assembly&&progressState<1){
   const point={cabina:[445,127],motor:[602,152],carga:[177,118],extra:X===3?[438,46]:X===2?[672,147]:[66,87],ruedas:[axles.at(-1),235],chasis:[401,210]};
   const [x,y]=point[assembly]||[386,196];
   const k=Math.sin(progressState*Math.PI);
   for(let j=0;j<7;j++){
    const d=37+progressState*59;
    local(x,y,()=>{L('M0 '+d+'v'+(24*k),deep,6*k);L('M0 '+d+'v'+(24*k),yellow,3.3*k)},2*Math.PI*j/7);
   }
  }
 }finally{c.restore()}
}
