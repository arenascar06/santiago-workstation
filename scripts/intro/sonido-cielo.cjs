'use strict';
// Campanillas y bajo pulsado para la carta de Amanda.
module.exports={
 duracion:28,personajes:['Amanda','Carmen'],
 voces:[[3.91,'amanda-sobre'],[11.31,'amanda-carta']],
 musica({agregar,nota}){
 const acordes=[
  [48,55,64,67],[43,55,59,62],[45,52,60,64],[41,53,57,60],
  [48,55,64,67],[43,50,59,62],[41,53,57,60],[48,55,60,64],
  [45,52,60,64],[41,53,57,60],[43,50,59,62],[41,53,57,60],
  [43,55,59,62],[48,55,60,64]
 ];
 const frase=[
  [76,79,84,83,81],[79,74,76,79],[69,72],[69,72,76],
  [76,79],[74,71],[72,76,77],[76,79],[76,72],
  [69,72,76],[74,79],[81,84,81],[79,74,76,79,83],[84]
 ];
 acordes.forEach(([bajo,...notas],m)=>{
  const v=m>=2&&m<=10?.44:1;
  nota(m*2,bajo,1.9,.115*v);
  notas.forEach((n,j)=>nota(m*2+.04*j,n,1.95,.038*v));
  if(m<13)for(let i=1;i<4;i++)nota(m*2+i*.5,notas[(i+1)%3],.63,.052*v);
  frase[m].forEach((n,i)=>nota(m*2+[0,.5,1,1.25,1.5][i],n,i===0?1.7:1.1,.065*v,true))
 });
 for(const s of [1.02,11.78,18.84,22.5,25.13])
  [79,84,88,91].forEach((n,i)=>nota(s+i*.108,n,.86,s>11&&s<21?.026:.05,true));
 for(const s of [3.27,3.56]){
  nota(s,59,.2,.32);nota(s,74,.14,.17);
 }
 let semilla=42,anterior=0;
 for(const inicio of [3.1,6.1,11.15,14.69,21.26,24.77]){
  agregar(inicio-.2,.4,t=>{
   semilla=(1664525*semilla+1013904223)>>>0;
   anterior=anterior*.83+(semilla/4294967296-.5)*.17;
   return anterior*Math.sin(t*Math.PI/.4)*(inicio===6.1?.24:.115)
  })
 }
 }
};
