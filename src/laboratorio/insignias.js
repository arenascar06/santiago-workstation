// Insignias de Juegos y de la elección entre taller e historia.
function insignia(tipo){
 const trazo=(d,relleno='none',linea='#0b2636',g=2.8)=>`<path d="${d}" fill="${relleno}" stroke="${linea}" stroke-width="${g}"/>`;
 const disco=(x,y,r,color,b='#0b2636',g=2.6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${b}" stroke-width="${g}"/>`;
 const oro='#ffcb54',blanco='#fff6d9',rojo='#ef644d',menta='#54e3cf',tinta='#11293c',cobre='#fc9655',azul='#6097d7',rosa='#ff947e';
 const raya=(d,color=blanco,g=3)=>trazo(d,'none',color,g);
 const rueda=(x,y,r)=>disco(x,y,r,'#303c4d')+disco(x,y,r*.52,'#b5e4e1',tinta,2);
 const ala=trazo('M25 42L48 16l9 1-10 29',oro);
 const lampara=disco(40,32,17,oro)+raya('M30 33q-1-9 8-11',blanco,4)+raya('M37 49l-3-13 6 4 6-4-4 13',cobre,2.5)+trazo('M31 48h18l-2 12-5 5h-5l-5-5Z','#91c9d0')+raya('M35 53h10m-9 5h8',tinta,2.2);
 const figuras={
  0:trazo('M10 46q1-10 12-12l9-12q11-5 23 0l8 14q9 1 10 14v5H9Z',rojo)+trazo('M28 34l7-10h9v10Zm19 0V24h5l6 10Z','#b7f1ff')+raya('M14 42h15m7 0h6',blanco,2)+disco(66,43,4,oro)+rueda(24,54,10)+rueda(57,54,10),
  5:ala+trazo('M10 36l8-3 7 5 33-8 9 8-3 8-34 2L10 36',menta)+trazo('M21 38l-9-4 1-13 6-1 9 17',oro)+trazo('M33 43l14 1 9 19-10 1Z',oro)+trazo('M35 35q2-12 15-5l2 2Z',blanco)+raya('M64 23l6 29',blanco,4)+disco(65,37,5,rojo),
  6:raya('M22 52Q4 54 10 39',rosa,4)+trazo('M14 49q5-19 23-20 13-4 21 5l13 10q-6 14-39 12-14-1-18-7',blanco)+disco(51,26,8,rosa)+disco(36,29,12,blanco)+disco(36,29,7,rosa,rosa,1)+disco(55,39,3,tinta)+disco(54,38,1,blanco,blanco,1)+disco(69,45,3.7,rojo)+raya('M52 48l9-1m-9 3 9 2',tinta,1.6)+raya('M25 59h8m8 0h7',rosa,3)+raya('M13 65h51',menta),
  7:raya('M40 6v4M14 35l-4 1m56-1 4 1M18 14l5 5m35 0 5-5M19 51l-6 4m49-5 5 4',oro,4)+lampara,
  4:raya('M23 18L14 62',tinta,7)+raya('M23 18L14 62',blanco,3)+`<g transform="translate(23 17) skewY(8) skewX(-10)">`+trazo('M0 0h43v31H0Z',blanco)+trazo('M0 0h11v10H0zm21 0h11v10H21zM11 10h10v10H11zm21 0h11v10H32zM0 20h11v11H0zm21 0h11v11H21z',tinta,tinta,1)+'</g>'+raya('M29 61h31M35 54h34',oro,3),
  1:raya('M12 62h54M27 55h6m7 0h6m7 0h6',oro,3)+`<g transform="rotate(-20 40 40)">`+trazo('M11 26h9l7 9h31q10 0 13 8l-5 3H22q-6-1-11-20Z',blanco)+trazo('M33 36l-8-19h9l17 19M34 44l-7 12h9l16-12',azul)+raya('M55 39h5',tinta,2)+disco(26,41,2,rojo,rojo,1)+'</g>',
  2:raya('M21 48q-9 7 4 12t21-4',oro,4)+trazo('M13 23q0-6 6-6h19q6 0 6 6v15q0 5-6 5H19q-6 0-6-5Z',menta)+trazo('M18 25h21v10H18Z',tinta)+disco(23,30,2,blanco,blanco,1)+disco(33,30,2,blanco,blanco,1)+raya('M28 17v-5',blanco)+disco(28,10,3,oro)+trazo('M44 43l12-6 13 5v17l-13 7-12-6Z',cobre)+raya('M45 44l11 5 12-6M56 49v15',tinta,2)+raya('M51 41l11 5v6',oro),
  3:raya('M21 21h36v35H21Z',menta,5)+trazo('M14 30h14v23H14Z',rojo)+raya('M17 37h8m-4-4v8M18 48h6',blanco,2)+disco(57,27,11,oro)+trazo('M58 19l-7 10h5l-1 5 8-10h-6Z',tinta,tinta,1)+disco(21,20,4,blanco)+disco(57,56,4,blanco),
  tren:trazo('M16 47h50v10H16Z',oro)+trazo('M14 20h26v29H14ZM40 29h18v9h7v11H40Z',rojo)+trazo('M19 25h15v12H19ZM48 14h13l-3 15h-8Z',blanco)+raya('M15 18h25',oro,5)+rueda(27,55,9)+rueda(52,55,7)+raya('M26 55h26',oro,3),
  tinta:trazo('M15 37Q12 8 41 11T67 40Q64 53 49 54C34 54 54 69 37 68Q13 63 15 37Z',blanco)+disco(26,31,6,rojo)+disco(41,22,6,oro)+disco(55,33,6,menta)+disco(27,48,6,azul)+trazo('M38 59l23-17 5 4-24 19Z',cobre),
  cielo:disco(42,40,28,'#3b427d')+trazo('M39 12l8 18 20 2-15 14 4 20-17-11-18 11 4-20-14-14 20-2Z',oro)+raya('M29 36l6-1 4-9',blanco),
  libre:trazo('M12 22h52v38H12Z',azul)+raya('M19 28v26m9-26v26m9-26v26m9-26v26m9-26v26M17 34h41M17 42h41M17 50h41','#bbe8f5',1.5)+trazo('M22 42h19V30h11v22H22Z',oro),
  sala:trazo('M10 20h58v38H10ZM30 66h20l-5-8H35Z','#95bfc1')+trazo('M16 26h46v26H16Z',tinta)+raya('M20 42h11l5-10 6 14 6-8h9',menta)
 };
 return '<svg class="simbolo" data-juego="'+tipo+'" aria-hidden="true" viewBox="0 0 80 80" stroke-linecap="round" stroke-linejoin="round">'+figuras[tipo]+'</svg>'
}

// Sellos de las rutas y los contratos. El dibujo representa el encargo, el fondo su entorno.
function selloEntrega(aire,i){
 const oro='#ffcb54',rojo='#fa7359',menta='#53d8bb',blanco='#fff2cb',azul='#69b7ec',cafe='#b37349';
 const p=(d,c=oro)=>`<path d="${d}" fill="${c}"/>`;
 const o=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const r=d=>p(d,'none');
 const caja=p('M11 22 31 12 52 21V43L32 53 11 44Z',cafe)+r('M11 22 32 32 52 21M32 32V53')+p('M20 18 26 15 46 24V35L40 38V28Z',blanco);
 const personas=p('M9 49Q8 26 27 30Q47 26 46 49Z',menta)+o(27,22,11,blanco)+p('M32 50Q29 36 43 35Q57 36 55 50Z',rojo)+o(43,31,8,oro);
 const onda=r('M11 42q5 6 11 0t11 0t11 0t10 0M13 49q4 6 10 0t11 0t11 0t8 0');
 const radio=p('M23 50 32 20 42 50Z',blanco)+r('M28 38h9M23 15q-9 8 0 15M41 15q9 8 0 15M16 10q-14 13 0 25M48 10q14 13 0 25')+o(32,21,5,rojo);
 const nieve=r('M32 9v46M12 21l40 22M12 43l40-22M25 13l7 6 7-6M25 51l7-6 7 6M12 29l9-3-1-9M44 47l-1-9 9-3M12 35l9 3-1 9M44 17l-1 9 9 3')+o(32,32,6,blanco);
 const camara=p('M10 22h11l4-7h15l4 7h10v26H10Z',rojo)+o(32,34,11,blanco)+o(32,34,7,azul)+r('M45 27h4');
 const pato=p('M11 32q8 6 19 0-7-17 6-18 13-1 10 15L42 34Q58 51 29 51 8 51 11 32Z')+p('M46 23l10 3-11 4Z',rojo)+o(39,22,1,'#192837')+r('M21 41q7 6 14-1');
 const arbol=p('M29 44h6v11h-6Z',cafe)+p('M32 8 17 30h6L11 46h42L41 30h6Z',menta);
 const rayo=p('M33 8 15 36h14l-4 20L51 25H36L46 8Z');
 const faro=p('M22 52 27 23h10l6 29Z',blanco)+p('M22 22V14h20v8ZM25 35h15l1 7H24Z',rojo)+p('M11 14v10l11-5ZM53 14v10l-11-5Z');
 const teatro=p('M10 15h44v34H10Z',rojo)+p('M11 48q24-10 14-32h14q-10 21 14 32Z',blanco)+r('M9 14h46M8 50h48');
 const mini=(s,x,y,k)=>`<g transform="translate(${x},${y}) scale(${k})">${s}</g>`;
 const doble=s=>mini(s,1,1,.69)+mini(s,20,19,.67);
 const llave=p('M29 17a13 13 0 1 0 8 19L49 48h8v-8h-6v-6h-6l-8-9Z')+o(23,26,5,blanco);
 const casa=p('M14 29 32 11 50 29V50H14Z',rojo)+p('M26 51V36h12v15Z',blanco)+r('M9 31 32 9 55 31');
 const sol=o(32,32,15,oro)+r('M32 9v4m0 38v4M9 32h4m38 0h4M15 15l4 4m26 26 4 4M15 49l4-4m26-26 4-4');
 const cosas=aire?[
  p('M13 42 20 17h9l3 17 3-17h9l7 25Z',menta)+o(21,41,11,azul)+o(43,41,11,azul),radio,
  o(32,32,21,menta)+o(32,32,14,azul)+r('M32 32 50 17M10 32h44M32 10v44')+o(39,24,4,rojo),
  p('M10 33h44l-9 10H18Z',rojo)+p('M31 11 14 32h17ZM34 15v17h14Z',blanco)+onda,doble(caja),personas,
  teatro,mini(teatro,5,1,.8)+mini(personas,15,21,.68),pato,mini(nieve,15,0,.85)+mini(camara,0,16,.8),camara,
  p('M11 21h25v24H11ZM36 29l17-8v24l-17-8Z',azul)+o(23,30,5,oro),
  mini(sol,12,3,.62)+onda,caja+mini(radio,22,1,.61),mini(nieve,0,0,.8)+mini(radio,16,11,.87),
  r('M8 45h48M12 49V21m40 28V21M12 21q18 25 40 0')+[12,32,52].map((x,k)=>o(x,k===1?33:21,5,oro)).join(''),doble(pato),teatro+mini(nieve,14,12,.61)
 ]:[
  caja,arbol,rayo,p('M32 8 Q6 40 23 50 Q32 57 43 49 Q57 39 32 8Z',azul)+r('M24 34q-3 8 4 10'),personas,nieve,
  doble(p('M10 19h44v29H10Z',blanco)+r('M10 19 32 36 54 19')),faro,
  p('M25 11h14v14h14v14H39v14H25V39H11V25h14Z',rojo),
  p('M15 20h34l-5 32H20Z')+r('M32 33 39 9h10')+o(19,22,9,rojo),
  mini(casa,5,2,.83)+mini(sol,25,2,.58),
  p('M8 48 26 15 35 31 43 20 56 48Z',azul)+p('M17 31 26 15 35 31 27 27Z',blanco),
  mini(sol,22,1,.57)+p('M9 26Q30 46 55 28L48 40H16Z',menta)+onda,
  p('M9 48 25 19 36 38 47 26 55 48Z',cafe)+mini(radio,11,0,.81),doble(personas),
  caja+mini(arbol,21,12,.76),llave,doble(p('M10 19H39V28H48L55 38V45H10Z',rojo)+o(20,45,6,blanco)+o(44,45,6,blanco))
 ];
 return `<svg aria-hidden="true" class="selloEntrega" viewBox="0 0 64 64" stroke="#123247" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.7"><circle cx="32" cy="32" r="30" fill="${aire?'#caeef0':'#ffdf9a'}"/>${cosas[i]}</svg>`
}
