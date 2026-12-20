'use strict';
module.exports={
 duracion:36,personajes:['Vanessa','Germán','Carlos'],
 voces:[[2.55,'vanessa'],[9.94,'german'],[15.86,'carlos'],[22.84,'vanessa-voz-tr01-4']],
 musica({agregar,nota}){
  const tau=Math.PI*2;
  let ruido=281;
  function roce(inicio,largo,vol,tono=.79){
   let v=0;
   agregar(inicio,largo,t=>{
    ruido=(Math.imul(ruido,1664525)+1013904223)>>>0;
    v=tono*v+(1-tono)*(ruido/2147483648-1);
    return .34*vol*v*Math.sin(Math.PI*t/largo)
   })
  }
  // El bajo y las notas cortas a contratiempo siguen las ruedas. El tema regresa en la elección.
  const acordes=[[45,52,57,61,64],[42,49,57,61,66],[38,45,57,62,66],[40,47,56,59,62]];
  const bajo=[0,1,2,3,0,1,2,3,1,3,0,1,2,3,0,0,1,2,3,0];
  const frase=[[69,73,76,81,76],[78,76,73],[],[71,68],[],[73,69],[74,78],[],[73,78,81],[80,76],[],[73,69],[],[68,71],[73,76],[81,76,73],[78,73],[69,74,78,81],[80,76,74],[73,69]];
  bajo.forEach((acorde,m)=>{
   const [a,b,...triada]=acordes[acorde],v=m===18?.19:m===0||m>=17?1:m>=4&&m<=7?.18:.36;
   const s=m*1.8;
   nota(s,a,.82,.115*v);
   if(m!==19)nota(s+.9,b,.82,.092*v);
   for(const k of (m===19?[0]:[.45,1.35]))triada.forEach((n,i)=>nota(s+k+i*.014,n,m===19?1.8:.33,.042*v));
   frase[m].forEach((n,i)=>nota(s+[0,.45,.675,.9,1.35][i],n,m===19?1.5:.64,.105*v,true))
  });
  // Vapor, traqueteo y silbato a dos voces en la entrada del tren.
  for(const [inicio,n] of [[0,6],[13.4,9],[34.95,2]])for(let k=0;k<n;k++){
   const a=inicio+k*.45,v=inicio===13.4?.28:1;
   roce(a,.2,.16*v);nota(a,42,.16,.104*v);nota(a+.16,51,.11,.12*v)
  }
  for(const [s,d,v] of [[.25,.32,.064],[.72,.68,.07],[14.76,.68,.039],[35,.65,.053]]){
   for(const hz of [440,554.37])agregar(s,d,t=>{
    const f=t/d,amp=Math.min(1,f*8,(1-f)*5);
    return v*amp*Math.sin(tau*hz*(t-.0016*Math.sin(3.5*f))+.18*Math.sin(32*t))
   });
   roce(s,d,v)
  }
  // Receptor, hojas, destellos, saltos y el «ras, ras» del paquete.
  roce(2.35,.24,.22,.47);
  for(const s of [7.63,8.06,9.78,11.81,34.12]){
   const v=s>34?2.3:.65;
   roce(s,.29,.148*v,.68);roce(s+.16,.23,.089*v,.22)
  }
  for(const s of [2.31,9.66,13.19,16.66,22.44,30.61])roce(s,.29,.168,.91);
  for(const s of [12.16,14.38,25.46,27.49,30.75])[73,76,81,88].forEach((n,i)=>nota(s+i*.08,n,.65,s===30.75?.058:.029,true));
  for(const s of [18.11,18.56,19.18]){
   nota(s,53,.19,.115);nota(s+.05,65,.13,.065)
  }
  for(const s of [19.74,20.94,22.33]){
   roce(s,.162,.203,.83);roce(s+.22,.19,.188,.86)
  }
  for(const s of [32.38,32.69]){
   agregar(s,.18,t=>Math.exp(-39*t)*(.46*Math.sin(tau*192*t)+.34*Math.sin(tau*415*t)+.22*Math.sin(tau*1300*t)));
   roce(s,.026,.62)
  }
 }
};
