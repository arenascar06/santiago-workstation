'use strict';
// node verificar-reparto.cjs <juego.html> <informe.json>
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require(process.env.PW_PATH||'playwright');
const html=path.resolve(process.argv[2]||path.join(__dirname,'../../dist/El taller de los inventos de Santiago.html'));
const salida=path.resolve(process.argv[3]||path.join(__dirname,'../../dist/evidencia/reparto.json'));
if(!/\.json$/i.test(salida))throw Error('El informe debe terminar en .json');
const leer=nombre=>JSON.parse(fs.readFileSync(path.join(__dirname,nombre),'utf8'));
const piezas='RLUDJP';
const informe={juego:path.basename(html),version:'',motor:'',resoluciones:[],casos:[],errores:[],
 alcance:'Edge sin conexión con perfil nuevo por altura. Se eligen herramientas y casillas con los controles reales. Se acelera únicamente la espera entre movimientos. Se comparan la trayectoria, la recogida de paquetes, los fallos, las victorias y la partida tras recargar.'};
function ejemplos(){
 // Las tres primeras rutas también se pueden probar en una copia limpia, sin informes generados.
 const originales=[[32,'RRUURRRRR'],[24,'RUURRRDDDRRUURU'],[32,'RRUULLUURRRRDDDRRUUUR']].map(([inicio,pasos])=>{
  let i=inicio;
  const programa={};
  for(const v of pasos){
   if(i!==inicio)programa[i]=v;
   i+={R:1,L:-1,U:-8,D:8}[v]
  }
  return programa
 });
 const extras=leer('soluciones.json');
 assert.equal(originales.length,3);assert.equal(extras.length,47);
 return originales.concat(extras)
}
async function abrir(page,ganadas){
 await page.goto(pathToFileURL(html).href,{timeout:90000});
 informe.version=await page.locator('meta[name="taller-version"]').getAttribute('content');
 await page.waitForFunction(()=>typeof openGame==='function');
 await page.evaluate(()=>openGame(2));
 const marco=await page.locator('#game').elementHandle().then(h=>h.contentFrame());
 await marco.locator('#ruta').waitFor();
 assert.equal(await marco.locator('#ruta option').count(),50);
 assert.equal(await marco.locator('.tile').count(),40);
 const estado=await marco.evaluate(()=>{
  const esperar=window.setTimeout.bind(window);
  window.setTimeout=(fn,ms,...args)=>esperar(fn,fn?.name==='step'?0:ms,...args);
  return {ganadas:[...stars].sort((a,b)=>a-b),total:levels.length}
 });
 assert.equal(estado.total,50);
 assert.deepEqual(estado.ganadas,Array.from({length:ganadas},(_,i)=>i),'Estrellas recuperadas al cargar');
 return marco
}

// Modelo independiente por filas y columnas. Una respuesta anotada no basta si omite una parada.
function trazar(nivel,solucion){
 const {start,end,walls,boxes,portal,llave,orden,salto=[],puentes=[]}=nivel;
 const trayectoria=[],carga=[];
 let i=start,dx=1,dy=0;
 while(true){
  assert(!trayectoria.includes(i)&&!walls.includes(i),'Repetición o muro en '+i);
  trayectoria.push(i);
  if(boxes.includes(i))carga.push(i);
  if(i===end)break;
  if(i===portal?.[0]){i=portal[1];continue}
  if(i!==start){
   if(salto.includes(i))assert.equal(solucion[i],'J');
   else if(puentes.includes(i))assert.equal(solucion[i],'P');
   else{
    const dir={R:[1,0],L:[-1,0],U:[0,-1],D:[0,1]}[solucion[i]];
    assert(dir,'Falta una flecha en '+i);[dx,dy]=dir
   }
  }
  const x=i%8,y=Math.floor(i/8),pasos=salto.includes(i)?2:1;
  if(pasos===2)assert(walls.includes(i+dy*8+dx),'Resorte sin muro');
  const cx=x+dx*pasos,cy=y+dy*pasos;
  assert(cx>=0&&cx<8&&cy>=0&&cy<5,'Salida de la cuadrícula en '+i);
  i=cy*8+cx
 }
 assert.deepEqual(orden?carga:carga.sort(),orden?boxes:[...boxes].sort());
 for(const id of [...portal||[],...llave||[],...salto,...puentes])assert(trayectoria.includes(id),'Mecanismo omitido en '+id);
 if(llave)assert(trayectoria.indexOf(llave[0])<trayectoria.indexOf(llave[1]),'Faltaba la llave');
 return trayectoria
}

// Se ejecuta en el iframe. Solo se pulsa un botón si su centro está a la vista y admite el clic.
function tablero({n,programa,revisar}){
 const a=levels[n],q=s=>document.querySelector(s),tiles=[...document.querySelectorAll('.tile')];
 const exigir=(ok,m)=>{if(!ok)throw Error(m)};
 const ver=(b,m)=>{
  const r=b.getBoundingClientRect();
  exigir(r.width>0&&r.height>0&&r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,'Recorte en '+m);
  exigir(b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),'Control tapado en '+m)
 };
 const tocar=(b,m)=>{ver(b,m);exigir(!b.disabled,'Control desactivado '+m);b.click()};
 const herramienta=v=>q('#tools button[value="'+v+'"]');
 const ubicar=(i,v)=>{
  const b=herramienta(v);
  tocar(b,v);exigir(b.getAttribute('aria-pressed')==='true','Sin destacar '+v);
  tocar(tiles[i],'casilla '+i)
 };
 if(revisar){
  exigir(q('#ruta').value===String(n)&&q('#name').innerText.includes(a.name),'Ruta incorrecta');
  exigir(q('#goal').innerText.trim(),'Falta la consigna');
  for(const sel of ['#ruta','#goal','#play','#reset','#tip','#erase','#undo','#ayuda'])ver(q(sel),sel);
  const mecanismos=Object.keys(a).filter(k=>['orden','llave','portal','salto','puentes'].includes(k)&&a[k]);
  for(const v of 'RLUDJP'){
   const b=herramienta(v),visible=v==='J'?!!a.salto:v==='P'?!!a.puentes:true;
   exigir(!b.hidden===visible,'Disponibilidad de '+v);
   if(visible){ver(b,v);exigir(b.querySelector('svg'),'Falta dibujo en '+v)}
  }
  tiles.forEach((b,i)=>{
   ver(b,'casilla '+i);
   const fijo=i===a.start||i===a.end||a.walls.includes(i)||a.portal?.[0]===i;
   exigir(b.disabled===fijo,'Bloqueo incorrecto de '+i);
   const etiqueta=b.getAttribute('aria-label')||'';
   const especial=i===a.portal?.[0]?'Entrada':i===a.portal?.[1]?'Salida':i===a.llave?.[0]?'Llave':i===a.llave?.[1]?'Puerta':
    a.salto?.includes(i)?'salto':a.puentes?.includes(i)?'puente':a.boxes.includes(i)?'Paquete':'';
   if(especial)exigir(etiqueta.includes(especial),especial+' sin etiqueta en '+i);
   if(especial||fijo)exigir(b.querySelector('svg'), 'Falta dibujo en '+i);
   if(a.orden&&a.boxes.includes(i))exigir(b.textContent.includes(a.boxes.indexOf(i)+1),'Número de paquete en '+i)
  });
  tocar(q('#ayuda'),'Cómo jugar');
  exigir(q('#pistas').open&&q('#reglas').querySelectorAll('p svg').length===mecanismos.length+2,'Ayuda incompleta');
  tocar(q('#pistas button'),'Cerrar ayuda');
  return {nivel:a,mecanismos}
 }
 tocar(q('#reset'),'Reiniciar');
 const etiquetas={R:'Derecha',L:'Izquierda',U:'Subir',D:'Bajar',J:'Resorte',P:'Puente'};
 for(const [i,v] of Object.entries(programa)){
  ubicar(i,v);
  exigir(tiles[i].getAttribute('aria-label').endsWith(etiquetas[v])&&tiles[i].querySelector('svg'),'Pieza '+v+' ausente en '+i)
 }
 // Registrar el orden de las marcas en el tablero animado, sin leer la ruta del motor.
 const traza=[],apariciones=[],robot=q('#robot');
 const observador=new MutationObserver(registros=>{
  for(const {target,oldValue} of registros){
   if(target.classList.contains('visited')&&!oldValue?.split(' ').includes('visited'))traza.push(tiles.indexOf(target));
   if(target===robot&&robot.classList.contains('portal')){
    const r=robot.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
    apariciones.push(tiles.indexOf(document.elementFromPoint(x,y)?.closest('.tile')))
   }
  }
 });
 observador.observe(q('#board'),{subtree:true,attributes:true,attributeOldValue:true,attributeFilter:['class']});
 window.cerrarTrazaReparto=()=>{observador.disconnect();return {visitadas:traza,apariciones}};
 tocar(q('#play'),'Probar');
 exigir(q('#ruta').disabled&&tiles.every(t=>t.disabled),'Se puede editar durante la marcha')
}

async function simular(f,n,programa,exito){
 await f.evaluate(tablero,{n,programa});
 await f.locator('#tip.good,#tip.error').waitFor({timeout:4000});
 const r=await f.evaluate(()=>{
  const tip=document.querySelector('#tip'),tiles=[...document.querySelectorAll('.tile')];
  const marcas=nombre=>tiles.flatMap((b,i)=>b.classList.contains(nombre)?[i]:[]);
  return {clase:tip.className,texto:tip.innerText,...window.cerrarTrazaReparto(),marcadas:marcas('bad'),estrellas:stars.size,
   contador:document.querySelector('#count').innerText,opcion:document.querySelector('#ruta option:checked').innerText}
 });
 assert.equal(r.clase,exito?'good':'error',r.texto);
 assert.equal(r.estrellas,n+Number(exito));
 assert.equal(r.opcion.includes('✓'),exito);
 assert(r.texto.trim());
 if(!exito)assert(r.marcadas.length,'Sin casillas de error');
 return r
}

async function fallos(f,n,solucion,probados){
 // El planificador permite localizar ejemplos de error. Cada uno se reproduce con los controles.
 const ejemplos=await f.evaluate(({n,solucion,omitidos})=>{
  const a=levels[n],pruebas=new Map();
  const incluir=p=>{
   const {code}=plan(a,p);
   if(code!=='win'&&!pruebas.has(code)&&(!omitidos.includes(code)||!Object.keys(p).length)){
    const resultado=plan(a,p);
    const marcas=code==='miss'?a.boxes.filter(i=>!resultado.path.includes(i)):[resultado.mark];
    pruebas.set(code,{p,marcas})
   }
  };
  incluir({});
  for(const [i,v] of Object.entries(solucion)){
   const parcial={...solucion};delete parcial[i];incluir(parcial);
   if(v!=='J'&&v!=='P')for(const d of 'RLUD')if(v!==d)incluir({...solucion,[i]:d})
  }
  if(n===0)incluir({33:'R',34:'U',26:'R',27:'R',28:'U',20:'R',21:'R',22:'R'});
  return [...pruebas]
 },{n,solucion,omitidos:[...probados]});
 const registros=[];
 for(const [codigo,{p,marcas}] of ejemplos){
  const r=await simular(f,n,p,false);
  assert.deepEqual(r.marcadas,marcas.sort((a,b)=>a-b),'Casillas de aviso para '+codigo);
  registros.push({codigo,mensaje:r.texto,marcas:r.marcadas});
  probados.add(codigo)
 }
 return registros
}

async function probarPortal(f,n,nivel,solucion,trayectoria){
 const {portal:[entrada,salida],walls,start}=nivel;
 const hastaSalida=trayectoria.slice(0,trayectoria.indexOf(salida)+1);
 assert.equal(hastaSalida.at(-2),entrada);
 const resultado={entrada,salida,flecha:solucion[salida],direcciones:[],bloqueos:[]};
 // Comprueba cada borde o muro adyacente, incluso si el portal tiene una sola salida.
 for(const [d,paso] of Object.entries({R:1,L:-1,U:-8,D:8})){
  const j=salida+paso;
  const borde=j<0||j>=40||Math.abs(j%8-salida%8)>1;
  if(!borde&&!walls.includes(j)){
   if(j!==entrada&&j!==start)resultado.direcciones.push(d);
   continue
  }
  const r=await simular(f,n,{...solucion,[salida]:d},false);
  assert.deepEqual(r.apariciones,[salida]);
  assert.deepEqual(r.visitadas,hastaSalida);
  assert.deepEqual(r.marcadas,[salida]);
  assert.match(r.texto,borde?/borde|fuera/i:/bloque|muro/i);
  resultado.bloqueos.push({flecha:d,motivo:borde?'borde':'muro'})
 }
 // La captura de la ruta 18 usa 12 piezas y pasa por la esquina inferior derecha.
 const sinFlecha=n===17?{9:'R',10:'D',6:'L',5:'L',4:'D',12:'D',20:'D',28:'D',36:'R',37:'R',38:'U',30:'U'}:{...solucion};
 delete sinFlecha[salida];
 const automatica=resultado.direcciones.length===1;
 const r=await simular(f,n,sinFlecha,automatica);
 assert.deepEqual(r.apariciones,[salida],'El robot debe aparecer sobre la salida del portal');
 if(automatica){
  assert.deepEqual(r.visitadas,trazar(nivel,{...sinFlecha,[salida]:resultado.direcciones[0]}));
  assert(r.contador.includes(nivel.boxes.length+' de '+nivel.boxes.length),r.contador)
 }else{
  assert.deepEqual(r.visitadas,hastaSalida);
  assert.deepEqual(r.marcadas,[salida]);
  assert.match(r.texto,/portal/i);assert.match(r.texto,/flecha/i)
 }
 resultado.sinFlecha={automatica,piezas:Object.keys(sinFlecha).length,mensaje:r.texto,recorrido:r.visitadas};
 return resultado
}

async function recorrer(browser,height,soluciones){
 const ctx=await browser.newContext({viewport:{width:1366,height},offline:true,reducedMotion:'reduce'});
 const resumen={height,width:1366,completadas:0,recargas:[],erroresProvocados:[],herramientas:{},mecanismos:{}};
 informe.resoluciones.push(resumen);
 try{
  await ctx.addInitScript(()=>{try{sessionStorage.setItem('tallerInventosRemake.intro.v2','1')}catch{}});
  const page=await ctx.newPage(),probados=new Set();
  page.setDefaultTimeout(7000);
  page.on('pageerror',e=>informe.errores.push(e.message.slice(0,220)));
  page.on('console',m=>{if(m.type()==='error')informe.errores.push(m.text().slice(0,220))});
  let f=await abrir(page,0);
  for(const [n,solucion] of soluciones.entries()){
   const caso={height,ruta:n+1,ok:false};
   informe.casos.push(caso);
   await f.locator('#ruta').selectOption(String(n));
   const {nivel,mecanismos}=await f.evaluate(tablero,{n,revisar:true});
   const trayectoria=trazar(nivel,solucion);
   Object.assign(caso,{nombre:nivel.name,mecanismos,paquetes:nivel.boxes,trayectoria});
   caso.fallos=await fallos(f,n,solucion,probados);
   if(nivel.portal)caso.portal=await probarPortal(f,n,nivel,solucion,trayectoria);
   const r=await simular(f,n,solucion,true);
   assert.deepEqual(r.visitadas,trayectoria,'Casillas recorridas');
   assert.deepEqual(r.apariciones,nivel.portal?[nivel.portal[1]]:[],'Posición del robot al salir del portal');
   assert(r.contador.includes(nivel.boxes.length+' de '+nivel.boxes.length),r.contador);
   assert(!r.marcadas.length);
   caso.piezas=Object.keys(solucion).length;
   for(const v of Object.values(solucion))resumen.herramientas[v]=(resumen.herramientas[v]||0)+1;
   for(const k of mecanismos)resumen.mecanismos[k]=(resumen.mecanismos[k]||0)+1;
   caso.ok=true;resumen.completadas++;
   if([3,25,50].includes(n+1)){
    f=await abrir(page,n+1);
    assert.equal(await f.locator('#ruta option').filter({hasText:'✓'}).count(),n+1);
    resumen.recargas.push(n+1);console.log(height,'px · recarga tras',n+1,'entregas OK')
   }
  }
  resumen.erroresProvocados=[...probados];
  const portales=informe.casos.filter(c=>c.height===height&&c.portal);
  assert.equal(portales.length,22);
  assert.deepEqual(portales.filter(c=>c.portal.sinFlecha.automatica).map(c=>c.ruta),[18,42,47]);
  console.log(height,'px ·',portales.length,'portales con y sin flecha,',portales.reduce((s,c)=>s+c.portal.bloqueos.length,0),'bloqueos OK');
  for(const p of piezas)assert(resumen.herramientas[p]>0,'Herramienta ausente '+p);
  for(const k of ['orden','llave','portal','salto','puentes'])assert(resumen.mecanismos[k]>0,'Mecanismo sin uso '+k);
  for(const k of ['empty','loop','wall','miss','edge','jump','bridge','order','lock','angle','skip'])assert(probados.has(k),'Fallo sin probar '+k)
 }catch(e){
  const fallo=height+' px · después de '+resumen.completadas+' rutas · '+(e.stack||e.message).slice(0,1400);
  informe.errores.push(fallo);console.error(fallo)
 }finally{await ctx.close()}
}
async function probar(){
 const soluciones=ejemplos();
 const browser=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true,args:['--disable-background-networking','--disable-component-update']});
 try{
  informe.motor=browser.version();
  for(const height of [600,768])await recorrer(browser,height,soluciones)
 }finally{
  await browser.close();
  fs.mkdirSync(path.dirname(salida),{recursive:true});
  fs.writeFileSync(salida,JSON.stringify(informe,null,2)+'\n');
  console.log(salida)
 }
 if(informe.errores.length)throw Error(informe.errores.length+' fallos de reparto')
}
probar().catch(e=>{console.error(e);process.exitCode=1});
