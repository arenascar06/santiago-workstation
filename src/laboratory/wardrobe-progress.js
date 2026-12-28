'use strict';
window.WardrobeProgress=(()=>{
 const categories=['outfit','hair','accessory'];
 const stories=['cielo','tren','tinta'];
 const list=value=>Array.isArray(value)?value:[];
 const challengeId=/^[MFQPIRLDA](?:0[1-9]|10)-(?:0[1-9]|1\d|20)$/;
 const validChallenge=id=>typeof id==='string'&&challengeId.test(id);

 function skyPercent(save){
  // The projector needs one complete row of five per room, not five unrelated wins.
  const best={M:0,F:0,Q:0,P:0,I:0};
  const rows=new Map();
  for(const id of new Set(list(save?.resueltos))){
   if(!validChallenge(id)||!Object.hasOwn(best,id[0]))continue;
   const row=id.slice(0,3)+Math.floor((Number(id.slice(-2))-1)/5);
   const count=(rows.get(row)||0)+1;
   rows.set(row,count);
   best[id[0]]=Math.max(best[id[0]],count);
  }
  const wins=Object.values(best).reduce((n,x)=>n+x,0);
  const letter=save?.abierto===true||wins>0;
  const premiere=wins===25&&save?.estreno===true;
  return Math.floor(100*(Number(letter)+wins+Number(premiere))/27);
 }

 function bookPercent(save,prefix,stations){
  // Count consecutive choices. Old saves may have choices but no challenge log.
  const mural=list(save?.obra?.marcas).length>0||save?.obra?.vacia===true;
  let done=0;
  while(done<12){
   const id=prefix+String(done+1).padStart(2,'0');
   const choice=save?.decisiones?.[id];
   if(choice!==id+'-A'&&choice!==id+'-B')break;
   if(prefix==='CI'&&done===11&&!mural)break;
   done++;
  }
  let partial=0;
  if(done>=1&&done<=10){
   // Chapters 2 through 11 each have two workshop tasks and one choice.
   const benches=new Set(list(save?.ganados).filter(validChallenge).map(id=>id.slice(0,3)));
   const number=String(done).padStart(2,'0');
   partial=stations.filter(station=>benches.has(station+number)).length/3;
  }else if(done===11&&prefix==='CI'&&mural){
   partial=0.5;
  }
  return Math.floor(100*(done+partial)/12);
 }

 function read(){
  const cases=new Set(list(readSession('central.v1',null)?.casos)
   .filter(n=>Number.isInteger(n)&&n>=0&&n<12));
  let missions=totalWon()+cases.size;
  // Each destination stores its five mission stamps in a bit mask.
  for(const mask of list(readSession('space.v1',null)?.stamps).slice(0,10)){
   if(Number.isInteger(mask)&&mask>=0&&mask<=31){
    missions+=[1,2,4,8,16].filter(bit=>mask&bit).length;
   }
  }
  return {missions,stories:[
   skyPercent(readSession('cielo.v1',null)),
   bookPercent(readSession('tren.v1',null),'TR',['R','L']),
   bookPercent(readSession('tinta.v1',null),'CI',['D','A'])
  ]};
 }

 function combine(next,previous){
  const best=(n,old,max)=>Number.isInteger(old)&&old<=max?Math.max(n,old):n;
  return {
   missions:best(next.missions,previous?.missions,462),
   stories:next.stories.map((n,i)=>best(n,previous?.stories?.[i],100))
  }
 }

 function requirement(category,id){
  const index=categories.indexOf(category);
  if(index<0||!Number.isInteger(id)||id<0||id>=100)return null;
  if(id<3)return {type:'free',value:0};
  if(id<80){
   // 77 per category. Start with one prize per mission, then space them out to 400.
   const rank=(id-3)*3+index;
   return {type:'missions',value:rank+1+Math.round(169*(rank/230)**2)};
  }
  // Rotate categories so every 5% of each story gives one item.
  const step=id-80;
  return {type:stories[(index+3-step%3)%3],value:(step+1)*5};
 }

 function unlocked(category,id,progress){
  const rule=requirement(category,id);
  if(!rule)return false;
  if(rule.type==='free')return true;
  const value=rule.type==='missions'?progress.missions:progress.stories[stories.indexOf(rule.type)];
  return value>=rule.value;
 }

 return Object.freeze({read,combine,requirement,unlocked});
})();
