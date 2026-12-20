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
// Oráculo visual. Contrasta las marcas dibujadas en el lienzo con el estado de la partida.
// No usa los nombres de las clases de los controles como prueba de que aparezca el motivo.
function comprobarLienzo(e,a,html){
  const d=e.datos,id=e.id.slice(0,3),j=Number(e.id.slice(-2))-1;
  const papel=html.split('<div class="tiPapel">')[1].split('<div class="tiCaja">')[0];
  const count=(p,h=papel)=>[...h.matchAll(p)].length;
  const contiene=(t,h=papel)=>assert.ok(h.includes(t),e.id+' · falta '+t);
  const cuantos=(p,n,h)=>assert.equal(count(p,h),n,e.id+' · '+p);
  const recortes=[...papel.matchAll(/data-recorte="([^"]+)"[^>]*><path d="M/g)].map(m=>m[1]);
  const figuras=[...papel.matchAll(/data-figura="([^"]+)"/g)].map(m=>m[1]);
  const repetida=(nombre,n)=>assert.deepEqual(recortes,Array(n).fill(nombre),e.id);
  const gris=x=>Array(3).fill(Math.round(255*x/9)).join(',');
  const texto=t=>contiene('>'+t+'</text>');
  const final=Object.keys(a).length>0;
  let comprobado;
  switch(id){
    case 'D01':
      d.paradas.forEach(t=>{texto(t);contiene('data-ti="'+t+'"')});
      if(final)cuantos(/stroke-width="8"/g,a.vías.length);
      comprobado='Paradas '+d.paradas.join('→')+' y vías';break;
    case 'D02':{
      const sellos=a.sellos||d.impresos;
      const siluetas=[...papel.matchAll(/data-sello="([^"]+)"/g)].map(m=>m[1]);
      const esperado=d.guías.flatMap((g,i)=>[
        Object.keys(d.estuche).find(x=>d.estuche[x][0]===g.rectas&&d.estuche[x][1]===g.arcos),sellos[i]?.[0]
      ].filter(Boolean));
      assert.deepEqual(siluetas,esperado,e.id);
      d.guías.forEach(g=>texto(g.medida+' pasos'));
      comprobado='Huellas y sellos · '+esperado.join(', ');break;
    }
    case 'D03':
      cuantos(/data-ti=/g,d.puntos_desde_1.length);
      cuantos(/stroke-width="6"/g,(a.líneas||d.tinta).length);
      if(e.id==='D03-17'){
        contiene('data-recorte="taza"');
        contiene(final?'fill="#ffca69"':'fill="#fff5d5"');
      }else if(final)contiene('fill="#b2e0ce"');
      comprobado='Silueta de '+d.puntos_desde_1.length+' esquinas y sus trazos';break;
    case 'D04':{
      const barras=a.brazos||[...d.fijos,...d.borrador];
      cuantos(/aria-pressed="true"/g,barras.length);
      cuantos(/<circle /g,barras.length,html);
      for(const [i,x] of barras)contiene('Marca '+i+', distancia '+x+'" aria-pressed="true"');
      comprobado='Reja '+d.eje+' y '+barras.length+' puntas';break;
    }
    case 'D05':
      texto(d.modelo.join(' · '));texto((a.copia||d.medidas).map(n=>n||'?').join(' · '));
      if(final)cuantos(/fill="#f8c382"/g,2);
      comprobado='Fachada modelo '+d.modelo.join('×')+' y copia';break;
    case 'D06':
      [...'ABCD'].forEach(texto);contiene('fill="#ffda86"');contiene('fill="#d9bee9"');
      if(d.flecha)contiene('data-flecha="'+d.flecha.join(',')+'"');
      cuantos(/<circle /g,4+(a.desplazamientos||d.puntas).filter(Boolean).length);
      comprobado='Caja de '+d.frente.join('×')+' con sus vértices y fondo';break;
    case 'D07':{
      const figuras={álamos:'álamo',sombrillas:'sombrilla',farolas:'farol',bancos:'banco',macetas:'maceta',postes:'poste',
        glorietas:'glorieta',fuentes:'fuente',pinos:'pino',arcos:'arco',troncos:'tronco',bebederos:'fuente',
        pérgolas:'glorieta',estatuas:'estatua',sillas:'silla',árboles:'árbol',faroles:'farol',esculturas:'estatua',casetas:'quiosco'};
      repetida(figuras[d.objeto],d.copias.length);
      if(final)a.orden.forEach((t,i)=>texto(t+' · '+a.alturas[i]));
      comprobado=d.copias.length+' '+d.objeto+' y orden de alturas';break;
    }
    case 'D08':
      cuantos(/aria-label="Puesto /g,d.puestos);
      for(const [i,t] of a.tira||d.inicial)contiene('Puesto '+i+', '+t+'"');
      if(d.muestra.length)texto('Lupa');
      assert.deepEqual(recortes,[...d.muestra,...Array(2).fill((a.tira||d.inicial).map(x=>x[1])).flat()],e.id);
      comprobado='Textura · '+d.puestos+' puestos, salto de '+d.salto;break;
    case 'D09':{
      const nombre=d.objetivo.replace(/^(?:el|la) /,'').replace('otro ','').replace(' en vuelo','');
      repetida(({cuidador:'cartero',pompa:'burbuja'})[nombre]||nombre,1);
      contiene('Perro con '+d.accesorio+' y '+d.objetivo);
      contiene('M95 55 L108 '+(65-20*(a.pose||d.pose_inicial)[0]));
      comprobado='Postura del perro ante '+d.objetivo;break;
    }
    case 'D10':{
      const nombre=d.objeto.slice(3),v=a.marcas||d.posiciones;
      repetida(({bote:'lata',balón:'pelota'})[nombre]||nombre,v.filter(Boolean).length);
      cuantos(/class="tiParte"/g,d.fijas.length);
      if(final)cuantos(/stroke="#563c85" stroke-width="3"/g,d.fijas.length-1);
      comprobado=d.fijas.length+' viñetas · '+d.objeto;break;
    }
    case 'A01':{
      const tintas=a.tintas||d.antes||d.soportes.map(()=>null);
      d.soportes.forEach((s,i)=>contiene('aria-label="'+s+' · '+(tintas[i]||'sin pintar')+'"'));
      if(final){
        const paleta=['#ee6559','#ff983c','#ffda52','#63b7f0','#6dc698','#bd96ed'];
        for(const t of new Set(a.tintas))cuantos(new RegExp('fill="'+paleta[Object.keys(d.botes).indexOf(t)]+'"','g'),a.tintas.filter(c=>c===t).length);
      }
      comprobado=d.soportes.join(', ')+' y pintura';break;
    }
    case 'A02':{
      const nombre=['perro','bigote','charco','antena','luna','humo','túnel','sol','patio','ventana','gorra','maleta','balcón','gato','puente','luciérnaga','vitrina','toldo','fuente','luna'][j];
      assert.deepEqual(figuras,Array(typeof d.placas[0]==='number'?d.placas.length:1).fill(nombre),e.id);
      const v=a.valores||d.placas.map((_,i)=>d.fijas[i+1]??(i===1?d.inicioCentral:null)??d.fijas[1]??5);
      for(const [i,x] of v.entries()){
        contiene('fill="rgb('+gris(x)+')"');
        if(d.fijas[i+1]==null)contiene('data-gris="'+i+'-'+x+'"',html);
        if(i)contiene((d.sentido?(x-v[i-1])*d.sentido:Math.abs(x-v[i-1]))+' / '+d.salto);
      }
      cuantos(/data-gris=/g,10*(d.placas.length-Object.keys(d.fijas).length),html);
      comprobado=nombre+' · grises '+v.join(', ')+' y diferencias';break;
    }
    case 'A03':{
      const objeto=['taza','sombrilla','poste','bici','banco','reloj','pájaro','farol','flor','hueso','árbol','banco','sombrilla','estatua','poste','árbol','arco','perro','estatua','glorieta'][j];
      repetida(objeto,final?2*d.cantidad:d.fijas.length);
      if(final)contiene('Luz desde el '+a.foco);
      comprobado='Sombras de '+objeto+' y foco';break;
    }
    case 'A04':{
      const g=a.ganchos||d.fijos,marcas=Object.keys(d.pesos).filter(n=>g[n]);
      assert.deepEqual(recortes,marcas,e.id);
      for(const n of marcas)contiene('translate('+(234+40*g[n])+' 57)');
      comprobado='Móvil · '+Object.keys(d.pesos).join(', ')+' y ganchos';break;
    }
    case 'A05':
      assert.deepEqual(recortes,Array(2).fill((a.tira||d.inicio).filter(Boolean)).flat(),e.id);
      cuantos(/aria-label="Puesto /g,d.inicio.length);
      comprobado='Friso de '+d.inicio.length+' puestos, bloques de '+d.modulo;break;
    case 'A06':{
      const puntos=d.filtros.flatMap((f,i)=>{
        const o=(a.origenes||d.fijos)[i];
        return o?f.map(([x,y])=>[x+o[0],y+o[1]].join(',')):[];
      });
      for(const [x,y,z] of d.pedidos)texto(puntos.filter(p=>p===x+','+y).length+'/'+z);
      cuantos(/aria-label="Columna /g,25);
      comprobado=d.filtros.length+' filtros, posiciones y capas pedidas';break;
    }
    case 'A07':{
      const orden=a.orden||(d.base?[d.base,...d.bandeja.filter(t=>t!==d.base)]:d.bandeja);
      const vista=Array.from({length:d.casillas},(_,i)=>orden.findLast(k=>d.papeles[k].includes(i+1))).filter(Boolean);
      assert.deepEqual(recortes,vista.map(k=>k==='parque'?'árbol':k),e.id);
      comprobado='Papeles visibles · '+vista.join(', ');break;
    }
    case 'A08':
      cuantos(/<circle /g,(a.piedras||d.inicio).length);
      cuantos(/>◆<\/text>/g,d.fijas.length);
      comprobado='Piedras y marcas fijas · '+d.modo;break;
    case 'A09':{
      assert.deepEqual(recortes,Object.keys(d.motivos),e.id);
      const [x,y,w,h]=a.visor||d.inicio;
      contiene('M'+(x*36-33)+' '+(y*36-31)+' h'+w*36+' v'+h*36);
      comprobado='Nueve motivos y marco '+[x,y,w,h].join(', ');break;
    }
    case 'A10':
      assert.deepEqual(recortes,Array.from(d.cupos,()=>['glorieta','árbol','teja','torre','fuente']).flat(),e.id);
      cuantos(/>★<\/text>/g,d.marcas.flat().length);
      cuantos(/aria-pressed="true"/g,(a.escenas||d.inicio).flat().length);
      comprobado='Luces, zonas y estrellas de '+d.cupos.length+' escenas';break;
    default:assert.fail(e.id);
  }
  return comprobado
}

const recorridos=[];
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
  let a={},traza=[];
  for(let paso=0;paso<60;paso++){
    const r=tablero(e,a);
    if(r.ok)return {traza,a};
    const opciones=acciones(r.html);
    let mejor=Infinity,siguiente;
    for(const t of opciones){
      const coste=faltan(t);
      if(coste<mejor){mejor=coste;siguiente=t}
    }
    if(paso&&mejor>=faltan(a))throw Error(`${e.id} sin avance en paso ${paso} · ${JSON.stringify(a)} · ${r.mensaje}`);
    traza.push(opciones.indexOf(siguiente));a=siguiente;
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
    const {traza,a}=jugar(e,solucion);
    pasos+=traza.length;
    const antesDeJugar=comprobarLienzo(e,{},inicio.html);
    const despues=comprobarLienzo(e,a,tablero(e,a).html);
    recorridos.push({id:e.id,nombre:e.nombre,traza,antesDeJugar,despues});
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

module.exports=recorridos;
