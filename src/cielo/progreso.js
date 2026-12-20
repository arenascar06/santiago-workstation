const juegos=Object.values(guion.juegos),salas=Object.keys(guion.salas),misiones=juegos.flatMap(b=>b.misiones);
const niveles=new Map(misiones.flatMap(m=>m.retos.map(e=>[e.id,e])));
const grupos=['resueltos','con_pista','sin_ayuda','comparados','leidos','repetidos','aplazados','demostrados'];
function perfil(p){
 const base={version:1,estreno:false,abierto:false,opciones:{},borradores:{},ultimo:'M01-01',intento:0};
 grupos.forEach(k=>base[k]=[]);
 if(!p||p.version!==1||!grupos.every(k=>Array.isArray(p[k])&&p[k].every(id=>niveles.has(id))))return base;
 for(const k of grupos)base[k]=[...new Set(p[k])];
 base.estreno=p.estreno===true&&resumen(base).modulos.length===salas.length;base.abierto=p.abierto===true;
 if(niveles.has(p.ultimo))base.ultimo=p.ultimo;
 if(Number.isSafeInteger(p.intento))base.intento=p.intento;
 for(const s of salas)if(p.opciones?.[s]===1)base.opciones[s]=1;
 if(p.opciones?.rincon===1)base.opciones.rincon=1;
 for(const [k,v] of Object.entries(p.borradores||{})){
  if(!niveles.has(k)||!v?.a||typeof v.a!=='object'||!Array.isArray(v.variantes))continue;
  base.borradores[k]=v
 }
 return base
}
function resumen(p){
 const r=new Set(p.resueltos),cerradas=misiones.filter(m=>m.escenarios.every(id=>r.has(id))).map(m=>m.id);
 const modulos=salas.filter(s=>cerradas.some(id=>id.startsWith(s)));
 const m={resueltos:r.size,salas_visitadas:new Set([...r].map(x=>x[0])).size,con_pista:p.con_pista.length,comparados:p.comparados.length,relecturas:p.leidos.length,repetidos:p.repetidos.length,estreno:Number(p.estreno)};
 for(const s of salas)m['misiones_'+s]=cerradas.filter(id=>id[0]===s).length;
 for(const b of juegos)m['resueltos_'+b.id]=b.misiones.reduce((v,x)=>v+x.escenarios.filter(id=>r.has(id)).length,0);
 const piezas=juegos.filter(b=>m['resueltos_'+b.id]>=5).map(b=>b.id);m.piezas=piezas.length;
 const logros=premios.filter(x=>m[x.metrica]>=x.umbral).map(x=>x.id);
 return {m,cerradas,piezas,modulos,logros,puntos:r.size*10+cerradas.length*25}
}
function agregar(p,k,id){if(!p[k].includes(id))p[k].push(id)}
function resolver(p,id,f){
 if(!niveles.has(id)||f.cerrado)return;
 f.cerrado=true;
 if(p.resueltos.includes(id))agregar(p,'repetidos',id);
 agregar(p,'resueltos',id);
 p.aplazados=p.aplazados.filter(x=>x!==id);
 if(f.pista)agregar(p,'con_pista',id);
 else if(!f.demo)agregar(p,'sin_ayuda',id);
 if(f.variantes.length>=2)agregar(p,'comparados',id)
}
function confirmarEstreno(p){
 if(resumen(p).modulos.length===salas.length)p.estreno=true
}
function proximo(p,id,ids=[...niveles.keys()],averiados=[]){
 ids=[...new Set(ids)].filter(x=>niveles.has(x));
 const i=ids.indexOf(id)+1;
 return ids.slice(i).concat(ids.slice(0,i)).find(x=>x!==id&&!averiados.includes(x)&&!p.resueltos.includes(x)&&!p.aplazados.includes(x))
}
