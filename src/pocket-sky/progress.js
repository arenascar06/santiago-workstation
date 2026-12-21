const games=Object.values(scriptData.juegos),rooms=Object.keys(scriptData.salas),missions=games.flatMap(b=>b.misiones);
const levels=new Map(missions.flatMap(m=>m.retos.map(e=>[e.id,e])));
const groups=['resueltos','con_pista','sin_ayuda','comparados','leidos','repetidos','aplazados','demostrados'];
function profile(p){
 const base={version:1,estreno:false,abierto:false,opciones:{},borradores:{},ultimo:'M01-01',intento:0};
 groups.forEach(k=>base[k]=[]);
 if(!p||p.version!==1||!groups.every(k=>Array.isArray(p[k])&&p[k].every(id=>levels.has(id))))return base;
 for(const k of groups)base[k]=[...new Set(p[k])];
 base.estreno=p.estreno===true&&summary(base).modulos.length===rooms.length;base.abierto=p.abierto===true;
 if(levels.has(p.ultimo))base.ultimo=p.ultimo;
 if(Number.isSafeInteger(p.intento))base.intento=p.intento;
 for(const s of rooms)if(p.opciones?.[s]===1)base.opciones[s]=1;
 if(p.opciones?.rincon===1)base.opciones.rincon=1;
 for(const [k,v] of Object.entries(p.borradores||{})){
  if(!levels.has(k)||!v?.a||typeof v.a!=='object'||!Array.isArray(v.variantes))continue;
  base.borradores[k]=v
 }
 return base
}
function summary(p){
 const r=new Set(p.resueltos),closed=missions.filter(m=>m.escenarios.every(id=>r.has(id))).map(m=>m.id);
 const modules=rooms.filter(s=>closed.some(id=>id.startsWith(s)));
 const m={resueltos:r.size,salas_visitadas:new Set([...r].map(x=>x[0])).size,con_pista:p.con_pista.length,comparados:p.comparados.length,relecturas:p.leidos.length,repetidos:p.repetidos.length,estreno:Number(p.estreno)};
 for(const s of rooms)m['misiones_'+s]=closed.filter(id=>id[0]===s).length;
 for(const b of games)m['resueltos_'+b.id]=b.misiones.reduce((v,x)=>v+x.escenarios.filter(id=>r.has(id)).length,0);
 const pieces=games.filter(b=>m['resueltos_'+b.id]>=5).map(b=>b.id);m.piezas=pieces.length;
 const achievements=rewards.filter(x=>m[x.metrica]>=x.umbral).map(x=>x.id);
 return {m,cerradas:closed,piezas:pieces,modulos:modules,logros:achievements,puntos:r.size*10+closed.length*25}
}
function add(p,k,id){if(!p[k].includes(id))p[k].push(id)}
function solve(p,id,f){
 if(!levels.has(id)||f.cerrado)return;
 f.cerrado=true;
 if(p.resueltos.includes(id))add(p,'repetidos',id);
 add(p,'resueltos',id);
 p.aplazados=p.aplazados.filter(x=>x!==id);
 if(f.pista)add(p,'con_pista',id);
 else if(!f.demo)add(p,'sin_ayuda',id);
 if(f.variantes.length>=2)add(p,'comparados',id)
}
function confirmPremiere(p){
 if(summary(p).modulos.length===rooms.length)p.estreno=true
}
function upcoming(p,id,ids=[...levels.keys()],damaged=[]){
 ids=[...new Set(ids)].filter(x=>levels.has(x));
 const i=ids.indexOf(id)+1;
 return ids.slice(i).concat(ids.slice(0,i)).find(x=>x!==id&&!damaged.includes(x)&&!p.resueltos.includes(x)&&!p.aplazados.includes(x))
}
