'use strict';
module.exports={
 duracion:36,personajes:['Vanessa','Germán','Carlos'],
 voces:[[2.55,'vanessa'],[9.94,'german'],[15.86,'carlos'],[22.84,'vanessa-voz-tr01-4']],
 musica({agregar:add,nota:note}){
  const tau=Math.PI*2;
  let noise=281;
  function friction(startPoint,spanLength,vol,tone=.79){
   let v=0;
   add(startPoint,spanLength,t=>{
    noise=(Math.imul(noise,1664525)+1013904223)>>>0;
    v=tone*v+(1-tone)*(noise/2147483648-1);
    return .34*vol*v*Math.sin(Math.PI*t/spanLength)
   })
  }
  // Bass and short offbeat notes follow the wheels. The theme returns at the choice.
  const chords=[[45,52,57,61,64],[42,49,57,61,66],[38,45,57,62,66],[40,47,56,59,62]];
  const low=[0,1,2,3,0,1,2,3,1,3,0,1,2,3,0,0,1,2,3,0];
  const phrase=[[69,73,76,81,76],[78,76,73],[],[71,68],[],[73,69],[74,78],[],[73,78,81],[80,76],[],[73,69],[],[68,71],[73,76],[81,76,73],[78,73],[69,74,78,81],[80,76,74],[73,69]];
  low.forEach((chord,m)=>{
   const [a,b,...triad]=chords[chord],v=m===18?.19:m===0||m>=17?1:m>=4&&m<=7?.18:.36;
   const s=m*1.8;
   note(s,a,.82,.115*v);
   if(m!==19)note(s+.9,b,.82,.092*v);
   for(const k of (m===19?[0]:[.45,1.35]))triad.forEach((n,i)=>note(s+k+i*.014,n,m===19?1.8:.33,.042*v));
   phrase[m].forEach((n,i)=>note(s+[0,.45,.675,.9,1.35][i],n,m===19?1.5:.64,.105*v,true))
  });
  // Steam, rattling and a two-tone whistle as the train arrives.
  for(const [startPoint,n] of [[0,6],[13.4,9],[34.95,2]])for(let k=0;k<n;k++){
   const a=startPoint+k*.45,v=startPoint===13.4?.28:1;
   friction(a,.2,.16*v);note(a,42,.16,.104*v);note(a+.16,51,.11,.12*v)
  }
  for(const [s,d,v] of [[.25,.32,.064],[.72,.68,.07],[14.76,.68,.039],[35,.65,.053]]){
   for(const hz of [440,554.37])add(s,d,t=>{
    const f=t/d,amp=Math.min(1,f*8,(1-f)*5);
    return v*amp*Math.sin(tau*hz*(t-.0016*Math.sin(3.5*f))+.18*Math.sin(32*t))
   });
   friction(s,d,v)
  }
  // Radio receiver, sheets of paper, flashes, jumps and the package's «ras, ras» sound.
  friction(2.35,.24,.22,.47);
  for(const s of [7.63,8.06,9.78,11.81,34.12]){
   const v=s>34?2.3:.65;
   friction(s,.29,.148*v,.68);friction(s+.16,.23,.089*v,.22)
  }
  for(const s of [2.31,9.66,13.19,16.66,22.44,30.61])friction(s,.29,.168,.91);
  for(const s of [12.16,14.38,25.46,27.49,30.75])[73,76,81,88].forEach((n,i)=>note(s+i*.08,n,.65,s===30.75?.058:.029,true));
  for(const s of [18.11,18.56,19.18]){
   note(s,53,.19,.115);note(s+.05,65,.13,.065)
  }
  for(const s of [19.74,20.94,22.33]){
   friction(s,.162,.203,.83);friction(s+.22,.19,.188,.86)
  }
  for(const s of [32.38,32.69]){
   add(s,.18,t=>Math.exp(-39*t)*(.46*Math.sin(tau*192*t)+.34*Math.sin(tau*415*t)+.22*Math.sin(tau*1300*t)));
   friction(s,.026,.62)
  }
 }
};
