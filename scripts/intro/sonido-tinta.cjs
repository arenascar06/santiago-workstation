'use strict';
// Un vals para la plaza y dos ritmos de patitas. Los parlamentos son los del capítulo 1.
module.exports={
 duracion:32, personajes:['Gabriela','Alí'],
 voces:[[3.1,'gabriela'],[10.8,'gabriela-voz-ci01-4'],[16.85,'ali']],
 musica({agregar,nota}){
  const acordes={
   D:[38,57,62,66],G:[43,59,62,67],A:[45,57,61,64],Bm:[47,59,62,66],
   Em:[40,59,64,67],F:[42,58,61,66],A7:[45,55,61,64]
  };
  // 20 compases a 112,5 pulsos por minuto.
  const vals=[
   ['D',74,78,81,86],['G',83,81,79],['D',78,76,74],['Bm',71,66,69],
   ['F',70],['Bm',71,74,78],['A',76,73,69],['G',71,74],
   ['D',69,66,69],['Em',67,71,76],['A7',73,76,79],['D',78,74,69],
   ['Bm',71,74],['G',71,74,79],['A',76,73,69],['Bm',71,74,78,81],
   ['G',83,81,79],['D',78,76,74],['A7',73,76,79,81],['D',86]
  ];
  vals.forEach(([nombre,...frase],i)=>{
   const s=i*1.6,p=1.6/3,v=i<2||i>=15?1:.31,[bajo,...cuerpo]=acordes[nombre];
   nota(s,bajo,1.4,.133*v);
   for(const k of [1,2])cuerpo.forEach((n,j)=>nota(s+p*k+j*.013,n,p*.92,.055*v));
   frase.forEach((n,j)=>{
    const a=frase.length===4?[0,.5,1,2][j]:j;
    nota(s+a*p,n,frase.length===1?1.65:.84,.079*v,true);
    nota(s+a*p+.011,n-12,.62,.044*v)
   })
  });
  // Ruido filtrado reproducible para la lluvia, las hojas del álbum y el pincel.
  let semilla=144;
  const azar=()=>((semilla=(1664525*semilla+1013904223)>>>0)/4294967296-.5);
  function soplo(s,d,v,f){
   let z=0;
   agregar(s,d,t=>{
    z=f*z+(1-f)*azar();
    return z*v*Math.sin(Math.PI*t/d)
   })
  }
  soplo(5.1,2.6,.25,.83);soplo(5.1,2.42,.33,.997);
  for(let i=0;i<30;i++)nota(5.32+i*.063,76+(i*53)%17,.091,.014,true);
  for(const s of [0,.39,2.72,7.39,10.51,16.42,24.19,28.72])soplo(s,.38,.34,.95);
  for(let i=0;i<15;i++){
   const s=7.51+i*.159;
   nota(s,i%2?52:47,.115,.063);
   nota(s+.07,i%2?59:64,.08,.048)
  }
  for(const s of [6.76,7.08,12.35,18.64,19.92,25.34,27.44,29.16,29.52]){
   const v=s<24?.033:.061;
   nota(s,81,.44,v,true);nota(s+.097,88,.6,v,true)
  }
 }
};
