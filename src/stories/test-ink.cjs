'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const {juegos:games}=require('../../locales/es-419/stories/catalog.json');
const src=fs.readFileSync(path.join(__dirname,'ink.js'),'utf8');
const board=vm.runInNewContext(src+'\n;boardInk',{esc:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')});
const collection=games.filter(j=>['A','D'].includes(j.id[0]));
assert.equal(collection.length,20);
let cases=0,controls=0,choices=0;
const choicesFree={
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
// Visual oracle. Compare marks drawn on the canvas to the current save state.
// Control class names alone cannot prove that the motif was drawn.
function checkCanvas(e,a,html){
  const d=e.datos,id=e.id.slice(0,3),j=Number(e.id.slice(-2))-1;
  const paper=html.split('<div class="tiPapel">')[1].split('<div class="tiCaja">')[0];
  const count=(p,h=paper)=>[...h.matchAll(p)].length;
  const contains=(t,h=paper)=>assert.ok(h.includes(t),e.id+' · falta '+t);
  const howMany=(p,n,h)=>assert.equal(count(p,h),n,e.id+' · '+p);
  const cutouts=[...paper.matchAll(/data-recorte="([^"]+)"[^>]*><path d="M/g)].map(m=>m[1]);
  const figures=[...paper.matchAll(/data-figura="([^"]+)"/g)].map(m=>m[1]);
  const isRepeated=(name,n)=>assert.deepEqual(cutouts,Array(n).fill(name),e.id);
  const gray=x=>Array(3).fill(Math.round(255*x/9)).join(',');
  const text=t=>contains('>'+t+'</text>');
  const final=Object.keys(a).length>0;
  let checkedValue;
  switch(id){
    case 'D01':
      d.paradas.forEach(t=>{text(t);contains('data-ti="'+t+'"')});
      if(final)howMany(/stroke-width="8"/g,a.vías.length);
      checkedValue='Paradas '+d.paradas.join('→')+' y vías';break;
    case 'D02':{
      const stamps=a.sellos||d.impresos;
      const silhouettes=[...paper.matchAll(/data-sello="([^"]+)"/g)].map(m=>m[1]);
      const expected=d.guías.flatMap((g,i)=>[
        Object.keys(d.estuche).find(x=>d.estuche[x][0]===g.rectas&&d.estuche[x][1]===g.arcos),stamps[i]?.[0]
      ].filter(Boolean));
      assert.deepEqual(silhouettes,expected,e.id);
      d.guías.forEach(g=>text(g.medida+' pasos'));
      checkedValue='Huellas y sellos · '+expected.join(', ');break;
    }
    case 'D03':
      howMany(/data-ti=/g,d.puntos_desde_1.length);
      howMany(/stroke-width="6"/g,(a.líneas||d.tinta).length);
      if(e.id==='D03-17'){
        contains('data-recorte="taza"');
        contains(final?'fill="#ffca69"':'fill="#fff5d5"');
      }else if(final)contains('fill="#b2e0ce"');
      checkedValue='Silueta de '+d.puntos_desde_1.length+' esquinas y sus trazos';break;
    case 'D04':{
      const bars=a.brazos||[...d.fijos,...d.borrador];
      howMany(/aria-pressed="true"/g,bars.length);
      howMany(/<circle /g,bars.length,html);
      for(const [i,x] of bars)contains('Marca '+i+', distancia '+x+'" aria-pressed="true"');
      checkedValue='Reja '+d.eje+' y '+bars.length+' puntas';break;
    }
    case 'D05':
      text(d.modelo.join(' · '));text((a.copia||d.medidas).map(n=>n||'?').join(' · '));
      if(final)howMany(/fill="#f8c382"/g,2);
      checkedValue='Fachada modelo '+d.modelo.join('×')+' y copia';break;
    case 'D06':
      [...'ABCD'].forEach(text);contains('fill="#ffda86"');contains('fill="#d9bee9"');
      if(d.flecha)contains('data-flecha="'+d.flecha.join(',')+'"');
      howMany(/<circle /g,4+(a.desplazamientos||d.puntas).filter(Boolean).length);
      checkedValue='Caja de '+d.frente.join('×')+' con sus vértices y fondo';break;
    case 'D07':{
      const figures={álamos:'álamo',sombrillas:'sombrilla',farolas:'farol',bancos:'banco',macetas:'maceta',postes:'poste',
        glorietas:'glorieta',fuentes:'fuente',pinos:'pino',arcos:'arco',troncos:'tronco',bebederos:'fuente',
        pérgolas:'glorieta',estatuas:'estatua',sillas:'silla',árboles:'árbol',faroles:'farol',esculturas:'estatua',casetas:'quiosco'};
      isRepeated(figures[d.objeto],d.copias.length);
      if(final)a.orden.forEach((t,i)=>text(t+' · '+a.alturas[i]));
      checkedValue=d.copias.length+' '+d.objeto+' y orden de alturas';break;
    }
    case 'D08':
      howMany(/aria-label="Puesto /g,d.puestos);
      for(const [i,t] of a.tira||d.inicial)contains('Puesto '+i+', '+t+'"');
      if(d.muestra.length)text('Lupa');
      assert.deepEqual(cutouts,[...d.muestra,...Array(2).fill((a.tira||d.inicial).map(x=>x[1])).flat()],e.id);
      checkedValue='Textura · '+d.puestos+' puestos, salto de '+d.salto;break;
    case 'D09':{
      const name=d.objetivo.replace(/^(?:el|la) /,'').replace('otro ','').replace(' en vuelo','');
      isRepeated(({cuidador:'cartero',pompa:'burbuja'})[name]||name,1);
      contains('Perro con '+d.accesorio+' y '+d.objetivo);
      contains('M95 55 L108 '+(65-20*(a.pose||d.pose_inicial)[0]));
      checkedValue='Postura del perro ante '+d.objetivo;break;
    }
    case 'D10':{
      const name=d.objeto.slice(3),v=a.marcas||d.posiciones;
      isRepeated(({bote:'lata',balón:'pelota'})[name]||name,v.filter(Boolean).length);
      howMany(/class="tiParte"/g,d.fijas.length);
      if(final)howMany(/stroke="#563c85" stroke-width="3"/g,d.fijas.length-1);
      checkedValue=d.fijas.length+' viñetas · '+d.objeto;break;
    }
    case 'A01':{
      const inks=a.tintas||d.antes||d.soportes.map(()=>null);
      d.soportes.forEach((s,i)=>contains('aria-label="'+s+' · '+(inks[i]||'sin pintar')+'"'));
      if(final){
        const palette=['#ee6559','#ff983c','#ffda52','#63b7f0','#6dc698','#bd96ed'];
        for(const t of new Set(a.tintas))howMany(new RegExp('fill="'+palette[Object.keys(d.botes).indexOf(t)]+'"','g'),a.tintas.filter(c=>c===t).length);
      }
      checkedValue=d.soportes.join(', ')+' y pintura';break;
    }
    case 'A02':{
      const name=['perro','bigote','charco','antena','luna','humo','túnel','sol','patio','ventana','gorra','maleta','balcón','gato','puente','luciérnaga','vitrina','toldo','fuente','luna'][j];
      assert.deepEqual(figures,Array(typeof d.placas[0]==='number'?d.placas.length:1).fill(name),e.id);
      const v=a.valores||d.placas.map((_,i)=>d.fijas[i+1]??(i===1?d.inicioCentral:null)??d.fijas[1]??5);
      for(const [i,x] of v.entries()){
        contains('fill="rgb('+gray(x)+')"');
        if(d.fijas[i+1]==null)contains('data-gris="'+i+'-'+x+'"',html);
        if(i)contains((d.sentido?(x-v[i-1])*d.sentido:Math.abs(x-v[i-1]))+' / '+d.salto);
      }
      howMany(/data-gris=/g,10*(d.placas.length-Object.keys(d.fijas).length),html);
      checkedValue=name+' · grises '+v.join(', ')+' y diferencias';break;
    }
    case 'A03':{
      const object=['taza','sombrilla','poste','bici','banco','reloj','pájaro','farol','flor','hueso','árbol','banco','sombrilla','estatua','poste','árbol','arco','perro','estatua','glorieta'][j];
      isRepeated(object,final?2*d.cantidad:d.fijas.length);
      if(final)contains('Luz desde el '+a.foco);
      checkedValue='Sombras de '+object+' y foco';break;
    }
    case 'A04':{
      const g=a.ganchos||d.fijos,marks=Object.keys(d.pesos).filter(n=>g[n]);
      assert.deepEqual(cutouts,marks,e.id);
      for(const n of marks)contains('translate('+(234+40*g[n])+' 57)');
      checkedValue='Móvil · '+Object.keys(d.pesos).join(', ')+' y ganchos';break;
    }
    case 'A05':
      assert.deepEqual(cutouts,Array(2).fill((a.tira||d.inicio).filter(Boolean)).flat(),e.id);
      howMany(/aria-label="Puesto /g,d.inicio.length);
      checkedValue='Friso de '+d.inicio.length+' puestos, bloques de '+d.modulo;break;
    case 'A06':{
      const points=d.filtros.flatMap((f,i)=>{
        const o=(a.origenes||d.fijos)[i];
        return o?f.map(([x,y])=>[x+o[0],y+o[1]].join(',')):[];
      });
      for(const [x,y,z] of d.pedidos)text(points.filter(p=>p===x+','+y).length+'/'+z);
      howMany(/aria-label="Columna /g,25);
      checkedValue=d.filtros.length+' filtros, posiciones y capas pedidas';break;
    }
    case 'A07':{
      const order=a.orden||(d.base?[d.base,...d.bandeja.filter(t=>t!==d.base)]:d.bandeja);
      const view=Array.from({length:d.casillas},(_,i)=>order.findLast(k=>d.papeles[k].includes(i+1))).filter(Boolean);
      assert.deepEqual(cutouts,view.map(k=>k==='parque'?'árbol':k),e.id);
      checkedValue='Papeles visibles · '+view.join(', ');break;
    }
    case 'A08':
      howMany(/<circle /g,(a.piedras||d.inicio).length);
      howMany(/>◆<\/text>/g,d.fijas.length);
      checkedValue='Piedras y marcas fijas · '+d.modo;break;
    case 'A09':{
      assert.deepEqual(cutouts,Object.keys(d.motivos),e.id);
      const [x,y,w,h]=a.visor||d.inicio;
      contains('M'+(x*36-33)+' '+(y*36-31)+' h'+w*36+' v'+h*36);
      checkedValue='Nueve motivos y marco '+[x,y,w,h].join(', ');break;
    }
    case 'A10':
      assert.deepEqual(cutouts,Array.from(d.cupos,()=>['glorieta','árbol','teja','torre','fuente']).flat(),e.id);
      howMany(/>★<\/text>/g,d.marcas.flat().length);
      howMany(/aria-pressed="true"/g,(a.escenas||d.inicio).flat().length);
      checkedValue='Luces, zonas y estrellas de '+d.cupos.length+' escenas';break;
    default:assert.fail(e.id);
  }
  return checkedValue
}

const tours=[];
function actions(html){
  html=html.replace(/<select disabled[^>]*>[\s\S]*?<\/select>/g,'');
  return [...html.matchAll(/(?:onclick='(?:setValue|tiStep)\(([^']*)\)'|<option value='([^']*)')/g)].map(t=>JSON.parse((t[1]||t[2]).replaceAll('&#39;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&')));
}
// Use the actions emitted by buttons and selectors without injecting the answer.
function localPlay(e,goal){
  const id=e.id.slice(0,3),d=e.datos;
  const dif=(a,b)=>a.filter(x=>!b.includes(x)).length+b.filter(x=>!a.includes(x)).length;
  const pair=p=>p.join(','), segment=p=>[...p].sort().join(',');
  function missingCount(current){
    let n=0;
    for(const [k,v] of Object.entries(goal)){
      const t=current[k];
      if(k==='orden'){
        const ids=(t||(d.orden_inicial?.length?d.orden_inicial:d.bandeja||d.copias)).map(x=>v.indexOf(x));
        n+=ids.reduce((s,x,i)=>s+ids.slice(i+1).filter(y=>x>y).length,0)+(t?0:.1);
      }else if(k==='brazos'||k==='piedras'){
        n+=dif((t||d.inicio||[...d.fijos,...d.borrador]).map(pair),v.map(pair));
      }else if(k==='líneas'){
        const strokes=t||d.tinta, pendingItems=v.filter(p=>!strokes.map(segment).includes(segment(p)));
        n+=dif(strokes.map(segment),v.map(segment));
        if(current.punta&&(d.continuo?current.punta===1:pendingItems.some(p=>p.includes(current.punta))))n-=.1;
      }else if(k==='escenas'){
        n+=v.reduce((s,q,i)=>s+dif(q,(t||d.inicio)[i]),0);
      }else if(k==='tira'){
        const u=t||d.inicio||d.inicial;
        const missing=v.filter((x,i)=>id==='A05'?x!==u[i]:!u.some(y=>pair(y)===pair(x)));
        n+=id==='A05'?missing.length:dif(u.map(pair),v.map(pair));
        if(missing.some(x=>(id==='A05'?x:x[1])===current.pincel))n-=.1;
      }else if(k==='visor'){
        const u=t||d.inicio;
        n+=v.reduce((s,x,i)=>s+Math.abs(x-u[i])*(i>1?50:1),0);
      }else if(typeof v==='object'){
        if(id==='A01'&&d.antes&&Number.isInteger(current.foco)&&t?.[current.foco]!==v[current.foco])n-=.1;
        for(const [i,x] of Object.entries(v)){
          if(Array.isArray(x))n+=x.filter((y,j)=>y!==t?.[i]?.[j]).length;
          else n+=x!==t?.[i];
        }
      }else n+=v!==t;
    }
    if(current.alerta)return Infinity;
    if(id==='D01'){
      if(current.billete)n-=.1;
      if(current.punta)n-=.1;
      if(current.carril===goal.vías.find(t=>t[0]===current.punta)?.[2]&&current.carril)n-=.1;
    }
    if(id==='D03'&&!d.continuo&&current.punta&&(current.líneas||d.tinta).some(t=>t.includes(current.punta)&&!goal.líneas.map(segment).includes(segment(t))))n-=.2;
    return n;
  }
  let a={},trace=[];
  for(let step=0;step<60;step++){
    const r=board(e,a);
    if(r.ok)return {traza:trace,a};
    const options=actions(r.html);
    let best=Infinity,localNext;
    for(const t of options){
      const cost=missingCount(t);
      if(cost<best){best=cost;localNext=t}
    }
    if(step&&best>=missingCount(a))throw Error(`${e.id} sin avance en paso ${step} · ${JSON.stringify(a)} · ${r.mensaje}`);
    trace.push(options.indexOf(localNext));a=localNext;
  }
  throw Error(e.id+' excede 60 pasos');
}
let stepList=0;
for(const j of collection){
  assert.equal(j.escenarios.length,20);
  for(const original of j.escenarios){
    const {solucion:solution,...e}=original,before=JSON.stringify(original);
    const startPoint=board(e,{});
    assert.equal(startPoint.ok,false,e.id+' vacío');
    assert.match(startPoint.html,/class="tintaTab"/);
    assert.doesNotMatch(startPoint.html,/\b(?:NaN|undefined)\b/,e.id+' inicio');
    const options=actions(startPoint.html);
    assert.ok(options.length,e.id+' sin controles');
    controls+=options.length;
    const behind=board(e,options[0]);
    assert.ok(behind.mensaje,e.id+' tras una acción');
    const witness=board(e,solution);
    const {traza:trace,a}=localPlay(e,solution);
    stepList+=trace.length;
    const beforePlay=checkCanvas(e,{},startPoint.html);
    const after=checkCanvas(e,a,board(e,a).html);
    tours.push({id:e.id,nombre:e.nombre,traza:trace,antesDeJugar:beforePlay,despues:after});
    assert.equal(witness.ok,true,e.id+' '+witness.mensaje);
    assert.doesNotMatch(witness.html,/\b(?:NaN|undefined)\b/,e.id+' solución');
    const fieldKey=Object.keys(solution)[0],wrong={...solution,[fieldKey]:Array.isArray(solution[fieldKey])?[]:null};
    const error=board(e,wrong);
    assert.equal(error.ok,false,e.id+' debe rechazar borrador incompleto');
    assert.ok(error.mensaje,e.id);
    if(choicesFree[e.id]){
      const alt=choicesFree[e.id];
      assert.notDeepEqual(alt,solution,e.id);
      assert.equal(board(e,alt).ok,true,e.id+' alternativa');
      choices++;
    }
    assert.equal(JSON.stringify(original),before,e.id+' datos mutados');
    cases++;
  }
}
assert.equal(cases,400);
assert.equal(choices,20);
// A01 requires placement or mixing clues in addition to the correct color family.
const palettes=collection.find(j=>j.id==='A01').escenarios;
for(const e of palettes){
  const startPoint=board(e,{}).html;
  assert.doesNotMatch(startPoint,/<select/);
  assert.equal((startPoint.match(/<button type="button"/g)||[]).length,6);
  assert.equal((startPoint.match(/<g role="button"/g)||[]).length,e.datos.soportes.length);
}
const rooftop=palettes[2];
assert.match(board(rooftop,{tintas:['rojo','azul','rojo']}).html,/1\/3 colores distintos de la familia cálida/);
for(const inks of [['amarillo','rojo','naranja'],['naranja','rojo','amarillo']])assert.ok(board(rooftop,{tintas:inks}).ok);
const wrongOrder=board(rooftop,{tintas:['rojo','naranja','amarillo']});
assert.equal(wrongOrder.ok,false);
assert.match(wrongOrder.mensaje,/mezcla/i);
assert.equal(board(palettes[5],{tintas:['verde','rojo','verde']}).ok,false);
assert.equal(board(palettes[11],{tintas:['verde','violeta','azul','rojo','violeta']}).ok,false);
assert.equal(board(palettes[15],{tintas:['verde','rojo','verde','azul']}).ok,false);
assert.equal(board(palettes[15],{tintas:['rojo','azul','verde','azul']}).ok,true);
console.log(`Resueltos ${cases} escenarios mediante ${stepList} acciones de los tableros.`);
console.log(`Tinta · ${cases} soluciones, ${cases} inicios y ${cases} borradores incompletos, ${choices} alternativas, ${controls} acciones iniciales.`);

module.exports=tours;
