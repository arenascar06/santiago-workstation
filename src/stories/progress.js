function storyProgress(name,state){
 const train=name==='tren', codeValue=train?'TR':'CI';
 const won=new Set(state?.ganados||[]), tally={},series=[],pieces=[],achievements=[];
 let areas=0;
 for(const letter of train?'RL':'DA'){
  let num=0;
  for(let n=1;n<=10;n++){
   const id=letter+String(n).padStart(2,'0');
   let total=0;
   for(let k=0;k<4;k++){
    let groupBatch=0;
    for(let i=1;i<=5;i++)if(won.has(id+'-'+String(5*k+i).padStart(2,'0')))groupBatch++;
    if(groupBatch===5)series.push(id+'-S'+(k+1));
    total+=groupBatch
   }
   if(total>=5)pieces.push(id);
   if(total===20)achievements.push('T-'+id);
   tally[id]=total;num+=total
  }
  if(num===200)achievements.push('Z-'+letter);
  if(num)areas++;
 }
 const chapterList=Object.keys(state?.decisiones||{}).filter(k=>k.startsWith(codeValue)).length;
 const challenges=Object.values(tally).reduce((n,k)=>n+k,0);
 [challenges>0,areas===2,series.length>0,state?.conPista,state?.repetido,pieces.length===20,chapterList===12,challenges===400].forEach((ok,i)=>{if(ok)achievements.push(codeValue+'-G0'+(i+1))});
 return {retos:challenges,series,piezas:pieces,conteo:tally,capitulos:chapterList,logros:achievements,puntos:10*challenges+25*series.length}
}
