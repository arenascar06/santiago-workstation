function avanceHistoria(nombre,estado){
 const tren=nombre==='tren', codigo=tren?'TR':'CI';
 const ganados=new Set(estado?.ganados||[]), conteo={},series=[],piezas=[],logros=[];
 let areas=0;
 for(const letra of tren?'RL':'DA'){
  let num=0;
  for(let n=1;n<=10;n++){
   const id=letra+String(n).padStart(2,'0');
   let total=0;
   for(let k=0;k<4;k++){
    let tanda=0;
    for(let i=1;i<=5;i++)if(ganados.has(id+'-'+String(5*k+i).padStart(2,'0')))tanda++;
    if(tanda===5)series.push(id+'-S'+(k+1));
    total+=tanda
   }
   if(total>=5)piezas.push(id);
   if(total===20)logros.push('T-'+id);
   conteo[id]=total;num+=total
  }
  if(num===200)logros.push('Z-'+letra);
  if(num)areas++;
 }
 const capitulos=Object.keys(estado?.decisiones||{}).filter(k=>k.startsWith(codigo)).length;
 const retos=Object.values(conteo).reduce((n,k)=>n+k,0);
 [retos>0,areas===2,series.length>0,estado?.conPista,estado?.repetido,piezas.length===20,capitulos===12,retos===400].forEach((ok,i)=>{if(ok)logros.push(codigo+'-G0'+(i+1))});
 return {retos,series,piezas,conteo,capitulos,logros,puntos:10*retos+25*series.length}
}
