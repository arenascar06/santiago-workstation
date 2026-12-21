// Badges for the games menu and the choice between workshop and story.
function badge(type){
 const stroke=(d,fill='none',line='#0b2636',g=2.8)=>`<path d="${d}" fill="${fill}" stroke="${line}" stroke-width="${g}"/>`;
 const disk=(x,y,r,color,b='#0b2636',g=2.6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${b}" stroke-width="${g}"/>`;
 const gold='#ffcb54',white='#fff6d9',red='#ef644d',mint='#54e3cf',ink='#11293c',copper='#fc9655',blue='#6097d7',pink='#ff947e';
 const dash=(d,color=white,g=3)=>stroke(d,'none',color,g);
 const wheel=(x,y,r)=>disk(x,y,r,'#303c4d')+disk(x,y,r*.52,'#b5e4e1',ink,2);
 const wing=stroke('M25 42L48 16l9 1-10 29',gold);
 const lamp=disk(40,32,17,gold)+dash('M30 33q-1-9 8-11',white,4)+dash('M37 49l-3-13 6 4 6-4-4 13',copper,2.5)+stroke('M31 48h18l-2 12-5 5h-5l-5-5Z','#91c9d0')+dash('M35 53h10m-9 5h8',ink,2.2);
 const figures={
  0:stroke('M10 46q1-10 12-12l9-12q11-5 23 0l8 14q9 1 10 14v5H9Z',red)+stroke('M28 34l7-10h9v10Zm19 0V24h5l6 10Z','#b7f1ff')+dash('M14 42h15m7 0h6',white,2)+disk(66,43,4,gold)+wheel(24,54,10)+wheel(57,54,10),
  5:wing+stroke('M10 36l8-3 7 5 33-8 9 8-3 8-34 2L10 36',mint)+stroke('M21 38l-9-4 1-13 6-1 9 17',gold)+stroke('M33 43l14 1 9 19-10 1Z',gold)+stroke('M35 35q2-12 15-5l2 2Z',white)+dash('M64 23l6 29',white,4)+disk(65,37,5,red),
  6:dash('M22 52Q4 54 10 39',pink,4)+stroke('M14 49q5-19 23-20 13-4 21 5l13 10q-6 14-39 12-14-1-18-7',white)+disk(51,26,8,pink)+disk(36,29,12,white)+disk(36,29,7,pink,pink,1)+disk(55,39,3,ink)+disk(54,38,1,white,white,1)+disk(69,45,3.7,red)+dash('M52 48l9-1m-9 3 9 2',ink,1.6)+dash('M25 59h8m8 0h7',pink,3)+dash('M13 65h51',mint),
  7:dash('M40 6v4M14 35l-4 1m56-1 4 1M18 14l5 5m35 0 5-5M19 51l-6 4m49-5 5 4',gold,4)+lamp,
  4:dash('M23 18L14 62',ink,7)+dash('M23 18L14 62',white,3)+`<g transform="translate(23 17) skewY(8) skewX(-10)">`+stroke('M0 0h43v31H0Z',white)+stroke('M0 0h11v10H0zm21 0h11v10H21zM11 10h10v10H11zm21 0h11v10H32zM0 20h11v11H0zm21 0h11v11H21z',ink,ink,1)+'</g>'+dash('M29 61h31M35 54h34',gold,3),
  1:dash('M12 62h54M27 55h6m7 0h6m7 0h6',gold,3)+`<g transform="rotate(-20 40 40)">`+stroke('M11 26h9l7 9h31q10 0 13 8l-5 3H22q-6-1-11-20Z',white)+stroke('M33 36l-8-19h9l17 19M34 44l-7 12h9l16-12',blue)+dash('M55 39h5',ink,2)+disk(26,41,2,red,red,1)+'</g>',
  2:dash('M21 48q-9 7 4 12t21-4',gold,4)+stroke('M13 23q0-6 6-6h19q6 0 6 6v15q0 5-6 5H19q-6 0-6-5Z',mint)+stroke('M18 25h21v10H18Z',ink)+disk(23,30,2,white,white,1)+disk(33,30,2,white,white,1)+dash('M28 17v-5',white)+disk(28,10,3,gold)+stroke('M44 43l12-6 13 5v17l-13 7-12-6Z',copper)+dash('M45 44l11 5 12-6M56 49v15',ink,2)+dash('M51 41l11 5v6',gold),
  3:dash('M21 21h36v35H21Z',mint,5)+stroke('M14 30h14v23H14Z',red)+dash('M17 37h8m-4-4v8M18 48h6',white,2)+disk(57,27,11,gold)+stroke('M58 19l-7 10h5l-1 5 8-10h-6Z',ink,ink,1)+disk(21,20,4,white)+disk(57,56,4,white),
  tren:stroke('M16 47h50v10H16Z',gold)+stroke('M14 20h26v29H14ZM40 29h18v9h7v11H40Z',red)+stroke('M19 25h15v12H19ZM48 14h13l-3 15h-8Z',white)+dash('M15 18h25',gold,5)+wheel(27,55,9)+wheel(52,55,7)+dash('M26 55h26',gold,3),
  tinta:stroke('M15 37Q12 8 41 11T67 40Q64 53 49 54C34 54 54 69 37 68Q13 63 15 37Z',white)+disk(26,31,6,red)+disk(41,22,6,gold)+disk(55,33,6,mint)+disk(27,48,6,blue)+stroke('M38 59l23-17 5 4-24 19Z',copper),
  cielo:disk(42,40,28,'#3b427d')+stroke('M39 12l8 18 20 2-15 14 4 20-17-11-18 11 4-20-14-14 20-2Z',gold)+dash('M29 36l6-1 4-9',white),
  libre:stroke('M12 22h52v38H12Z',blue)+dash('M19 28v26m9-26v26m9-26v26m9-26v26m9-26v26M17 34h41M17 42h41M17 50h41','#bbe8f5',1.5)+stroke('M22 42h19V30h11v22H22Z',gold),
  sala:stroke('M10 20h58v38H10ZM30 66h20l-5-8H35Z','#95bfc1')+stroke('M16 26h46v26H16Z',ink)+dash('M20 42h11l5-10 6 14 6-8h9',mint)
 };
 return '<svg class="simbolo" data-juego="'+type+'" aria-hidden="true" viewBox="0 0 80 80" stroke-linecap="round" stroke-linejoin="round">'+figures[type]+'</svg>'
}

// Route and contract badges. The drawing shows the assignment and the background shows its setting.
function stampDelivery(air,i){
 const gold='#ffcb54',red='#fa7359',mint='#53d8bb',white='#fff2cb',blue='#69b7ec',coffee='#b37349';
 const p=(d,c=gold)=>`<path d="${d}" fill="${c}"/>`;
 const o=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const r=d=>p(d,'none');
 const itemBox=p('M11 22 31 12 52 21V43L32 53 11 44Z',coffee)+r('M11 22 32 32 52 21M32 32V53')+p('M20 18 26 15 46 24V35L40 38V28Z',white);
 const people=p('M9 49Q8 26 27 30Q47 26 46 49Z',mint)+o(27,22,11,white)+p('M32 50Q29 36 43 35Q57 36 55 50Z',red)+o(43,31,8,gold);
 const wave=r('M11 42q5 6 11 0t11 0t11 0t10 0M13 49q4 6 10 0t11 0t11 0t8 0');
 const radio=p('M23 50 32 20 42 50Z',white)+r('M28 38h9M23 15q-9 8 0 15M41 15q9 8 0 15M16 10q-14 13 0 25M48 10q14 13 0 25')+o(32,21,5,red);
 const snow=r('M32 9v46M12 21l40 22M12 43l40-22M25 13l7 6 7-6M25 51l7-6 7 6M12 29l9-3-1-9M44 47l-1-9 9-3M12 35l9 3-1 9M44 17l-1 9 9 3')+o(32,32,6,white);
 const camera=p('M10 22h11l4-7h15l4 7h10v26H10Z',red)+o(32,34,11,white)+o(32,34,7,blue)+r('M45 27h4');
 const duck=p('M11 32q8 6 19 0-7-17 6-18 13-1 10 15L42 34Q58 51 29 51 8 51 11 32Z')+p('M46 23l10 3-11 4Z',red)+o(39,22,1,'#192837')+r('M21 41q7 6 14-1');
 const tree=p('M29 44h6v11h-6Z',coffee)+p('M32 8 17 30h6L11 46h42L41 30h6Z',mint);
 const ray=p('M33 8 15 36h14l-4 20L51 25H36L46 8Z');
 const lighthouse=p('M22 52 27 23h10l6 29Z',white)+p('M22 22V14h20v8ZM25 35h15l1 7H24Z',red)+p('M11 14v10l11-5ZM53 14v10l-11-5Z');
 const theater=p('M10 15h44v34H10Z',red)+p('M11 48q24-10 14-32h14q-10 21 14 32Z',white)+r('M9 14h46M8 50h48');
 const mini=(s,x,y,k)=>`<g transform="translate(${x},${y}) scale(${k})">${s}</g>`;
 const double=s=>mini(s,1,1,.69)+mini(s,20,19,.67);
 const lookupKey=p('M29 17a13 13 0 1 0 8 19L49 48h8v-8h-6v-6h-6l-8-9Z')+o(23,26,5,white);
 const house=p('M14 29 32 11 50 29V50H14Z',red)+p('M26 51V36h12v15Z',white)+r('M9 31 32 9 55 31');
 const sun=o(32,32,15,gold)+r('M32 9v4m0 38v4M9 32h4m38 0h4M15 15l4 4m26 26 4 4M15 49l4-4m26-26 4-4');
 const items=air?[
  p('M13 42 20 17h9l3 17 3-17h9l7 25Z',mint)+o(21,41,11,blue)+o(43,41,11,blue),radio,
  o(32,32,21,mint)+o(32,32,14,blue)+r('M32 32 50 17M10 32h44M32 10v44')+o(39,24,4,red),
  p('M10 33h44l-9 10H18Z',red)+p('M31 11 14 32h17ZM34 15v17h14Z',white)+wave,double(itemBox),people,
  theater,mini(theater,5,1,.8)+mini(people,15,21,.68),duck,mini(snow,15,0,.85)+mini(camera,0,16,.8),camera,
  p('M11 21h25v24H11ZM36 29l17-8v24l-17-8Z',blue)+o(23,30,5,gold),
  mini(sun,12,3,.62)+wave,itemBox+mini(radio,22,1,.61),mini(snow,0,0,.8)+mini(radio,16,11,.87),
  r('M8 45h48M12 49V21m40 28V21M12 21q18 25 40 0')+[12,32,52].map((x,k)=>o(x,k===1?33:21,5,gold)).join(''),double(duck),theater+mini(snow,14,12,.61)
 ]:[
  itemBox,tree,ray,p('M32 8 Q6 40 23 50 Q32 57 43 49 Q57 39 32 8Z',blue)+r('M24 34q-3 8 4 10'),people,snow,
  double(p('M10 19h44v29H10Z',white)+r('M10 19 32 36 54 19')),lighthouse,
  p('M25 11h14v14h14v14H39v14H25V39H11V25h14Z',red),
  p('M15 20h34l-5 32H20Z')+r('M32 33 39 9h10')+o(19,22,9,red),
  mini(house,5,2,.83)+mini(sun,25,2,.58),
  p('M8 48 26 15 35 31 43 20 56 48Z',blue)+p('M17 31 26 15 35 31 27 27Z',white),
  mini(sun,22,1,.57)+p('M9 26Q30 46 55 28L48 40H16Z',mint)+wave,
  p('M9 48 25 19 36 38 47 26 55 48Z',coffee)+mini(radio,11,0,.81),double(people),
  itemBox+mini(tree,21,12,.76),lookupKey,double(p('M10 19H39V28H48L55 38V45H10Z',red)+o(20,45,6,white)+o(44,45,6,white))
 ];
 return `<svg aria-hidden="true" class="selloEntrega" viewBox="0 0 64 64" stroke="#123247" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.7"><circle cx="32" cy="32" r="30" fill="${air?'#caeef0':'#ffdf9a'}"/>${items[i]}</svg>`
}
