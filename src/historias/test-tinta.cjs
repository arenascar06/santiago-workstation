'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const {juegos}=require('./catalogo.json');
const src=fs.readFileSync(path.join(__dirname,'tinta.js'),'utf8');
const tablero=vm.runInNewContext(src+'\n;tableroTinta',{esc:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')});
const coleccion=juegos.filter(j=>['A','D'].includes(j.id[0]));
assert.equal(coleccion.length,20);
let casos=0,controles=0,alternativas=0;
const alternativasLibres={
  'D01-16':{vías:[['A','B','arriba'],['B','C','arriba']]},
  'D02-16':{sellos:[['semicírculo',4,'derecha'],['círculo',5,'fija']]},
  'D03-16':{líneas:[[1,6],[6,5],[5,4],[4,3],[3,2],[2,1]]},
  'D04-16':{brazos:[[3,2],[3,-2],[5,3],[5,-3]]},
  'D05-16':{copia:[12,9,6]},
  'D06-16':{desplazamientos:[[3,2],[3,2],[3,2],[3,2]]},
  'D07-16':{orden:['C','B','A'],alturas:[2,3,9]},
  'D08-16':{tira:[[1,'punto'],[2,'arco'],[3,'punto'],[4,'arco']]},
  'D09-16':{perfil:'derecha',accesorio:'pañuelo',pose:[1,0,1]},
  'D10-16':{marcas:[1,2,3,4],rayas:['izquierda','izquierda','izquierda'],accesorios:Array(4).fill('gorra')},
  'A01-01':{tintas:['amarillo','rojo']},
  'A02-01':{valores:[1,9]},
  'A03-16':{figuras:[[2,2],[4,2]],foco:'sur',pasos:1},
  'A04-06':{ganchos:{luna:-4,hoja:2}},
  'A05-16':{tira:Array(3).fill(['sol','pez','copa']).flat()},
  'A06-16':{origenes:[[2,2],[2,2]]},
  'A07-16':{orden:['nube','parque','cartel','teja']},
  'A08-16':{piedras:[[1,1],[5,5],[3,3],[1,5],[5,1]]},
  'A09-01':{visor:[2,1,4,3]},
  'A10-01':{escenas:[['la plaza','la torre']]}
};
function acciones(html){
  html=html.replace(/<select disabled[^>]*>[\s\S]*?<\/select>/g,'');
  return [...html.matchAll(/(?:onclick='(?:poner|tiPaso)\(([^']*)\)'|<option value='([^']*)')/g)].map(t=>JSON.parse((t[1]||t[2]).replaceAll('&#39;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&')));
}
// Ejecuta las mismas acciones que emiten los botones y selectores, sin inyectar la respuesta.
function jugar(e,meta){
  const id=e.id.slice(0,3),d=e.datos;
  const dif=(a,b)=>a.filter(x=>!b.includes(x)).length+b.filter(x=>!a.includes(x)).length;
  const par=p=>p.join(','), segment=p=>[...p].sort().join(',');
  function faltan(actual){
    let n=0;
    for(const [k,v] of Object.entries(meta)){
      const t=actual[k];
      if(k==='orden'){
        const ids=(t||(d.orden_inicial?.length?d.orden_inicial:d.bandeja||d.copias)).map(x=>v.indexOf(x));
        n+=ids.reduce((s,x,i)=>s+ids.slice(i+1).filter(y=>x>y).length,0)+(t?0:.1);
      }else if(k==='brazos'||k==='piedras'){
        n+=dif((t||d.inicio||[...d.fijos,...d.borrador]).map(par),v.map(par));
      }else if(k==='líneas'){
        const trazos=t||d.tinta, pendientes=v.filter(p=>!trazos.map(segment).includes(segment(p)));
        n+=dif(trazos.map(segment),v.map(segment));
        if(actual.punta&&(d.continuo?actual.punta===1:pendientes.some(p=>p.includes(actual.punta))))n-=.1;
      }else if(k==='escenas'){
        n+=v.reduce((s,q,i)=>s+dif(q,(t||d.inicio)[i]),0);
      }else if(k==='tira'){
        const u=t||d.inicio||d.inicial;
        const falta=v.filter((x,i)=>id==='A05'?x!==u[i]:!u.some(y=>par(y)===par(x)));
        n+=id==='A05'?falta.length:dif(u.map(par),v.map(par));
        if(falta.some(x=>(id==='A05'?x:x[1])===actual.pincel))n-=.1;
      }else if(k==='visor'){
        const u=t||d.inicio;
        n+=v.reduce((s,x,i)=>s+Math.abs(x-u[i])*(i>1?50:1),0);
      }else if(typeof v==='object'){
        if(id==='A01'&&d.antes&&Number.isInteger(actual.foco)&&t?.[actual.foco]!==v[actual.foco])n-=.1;
        for(const [i,x] of Object.entries(v)){
          if(Array.isArray(x))n+=x.filter((y,j)=>y!==t?.[i]?.[j]).length;
          else n+=x!==t?.[i];
        }
      }else n+=v!==t;
    }
    if(actual.alerta)return Infinity;
    if(id==='D01'){
      if(actual.billete)n-=.1;
      if(actual.punta)n-=.1;
      if(actual.carril===meta.vías.find(t=>t[0]===actual.punta)?.[2]&&actual.carril)n-=.1;
    }
    if(id==='D03'&&!d.continuo&&actual.punta&&(actual.líneas||d.tinta).some(t=>t.includes(actual.punta)&&!meta.líneas.map(segment).includes(segment(t))))n-=.2;
    return n;
  }
  let a={};
  for(let paso=0;paso<60;paso++){
    const r=tablero(e,a);
    if(r.ok)return paso;
    const opciones=acciones(r.html);
    let mejor=Infinity,siguiente;
    for(const t of opciones){
      const coste=faltan(t);
      if(coste<mejor){mejor=coste;siguiente=t}
    }
    if(paso&&mejor>=faltan(a))throw Error(`${e.id} sin avance en paso ${paso} · ${JSON.stringify(a)} · ${r.mensaje}`);
    a=siguiente;
  }
  throw Error(e.id+' excede 60 pasos');
}
let pasos=0;
for(const j of coleccion){
  assert.equal(j.escenarios.length,20);
  for(const original of j.escenarios){
    const {solucion,...e}=original,antes=JSON.stringify(original);
    const inicio=tablero(e,{});
    assert.equal(inicio.ok,false,e.id+' vacío');
    assert.match(inicio.html,/class="tintaTab"/);
    assert.doesNotMatch(inicio.html,/\b(?:NaN|undefined)\b/,e.id+' inicio');
    const opciones=acciones(inicio.html);
    assert.ok(opciones.length,e.id+' sin controles');
    controles+=opciones.length;
    const tras=tablero(e,opciones[0]);
    assert.ok(tras.mensaje,e.id+' tras una acción');
    const testigo=tablero(e,solucion);
    pasos+=jugar(e,solucion);
    assert.equal(testigo.ok,true,e.id+' '+testigo.mensaje);
    assert.doesNotMatch(testigo.html,/\b(?:NaN|undefined)\b/,e.id+' solución');
    const clave=Object.keys(solucion)[0],mal={...solucion,[clave]:Array.isArray(solucion[clave])?[]:null};
    const error=tablero(e,mal);
    assert.equal(error.ok,false,e.id+' debe rechazar borrador incompleto');
    assert.ok(error.mensaje,e.id);
    if(alternativasLibres[e.id]){
      const alt=alternativasLibres[e.id];
      assert.notDeepEqual(alt,solucion,e.id);
      assert.equal(tablero(e,alt).ok,true,e.id+' alternativa');
      alternativas++;
    }
    assert.equal(JSON.stringify(original),antes,e.id+' datos mutados');
    casos++;
  }
}
assert.equal(casos,400);
assert.equal(alternativas,20);
// A01 obliga a leer las pistas de posición o mezcla además de acertar la familia.
const paletas=coleccion.find(j=>j.id==='A01').escenarios;
for(const e of paletas){
  const inicio=tablero(e,{}).html;
  assert.doesNotMatch(inicio,/<select/);
  assert.equal((inicio.match(/<button type="button"/g)||[]).length,6);
  assert.equal((inicio.match(/<g role="button"/g)||[]).length,e.datos.soportes.length);
}
const azotea=paletas[2];
assert.match(tablero(azotea,{tintas:['rojo','azul','rojo']}).html,/1\/3 colores distintos de la familia cálida/);
for(const tintas of [['amarillo','rojo','naranja'],['naranja','rojo','amarillo']])assert.ok(tablero(azotea,{tintas}).ok);
const malOrden=tablero(azotea,{tintas:['rojo','naranja','amarillo']});
assert.equal(malOrden.ok,false);
assert.match(malOrden.mensaje,/mezcla/i);
assert.equal(tablero(paletas[5],{tintas:['verde','rojo','verde']}).ok,false);
assert.equal(tablero(paletas[11],{tintas:['verde','violeta','azul','rojo','violeta']}).ok,false);
assert.equal(tablero(paletas[15],{tintas:['verde','rojo','verde','azul']}).ok,false);
assert.equal(tablero(paletas[15],{tintas:['rojo','azul','verde','azul']}).ok,true);
console.log(`Resueltos ${casos} escenarios mediante ${pasos} acciones de los tableros.`);
console.log(`Tinta · ${casos} soluciones, ${casos} inicios y ${casos} borradores incompletos, ${alternativas} alternativas, ${controles} acciones iniciales.`);
