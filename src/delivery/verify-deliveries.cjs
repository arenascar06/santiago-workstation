'use strict';
// node verify-deliveries.cjs <game.html> <report.json>
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require(process.env.PW_PATH||'playwright');
const html=path.resolve(process.argv[2]||path.join(__dirname,'../../dist/El taller de los inventos de Santiago.html'));
const output=path.resolve(process.argv[3]||path.join(__dirname,'../../dist/evidencia/reparto.json'));
const read=name=>JSON.parse(fs.readFileSync(path.join(__dirname,name),'utf8'));
const pieces='RLUDJP';
const report={juego:path.basename(html),version:'',motor:'',resoluciones:[],casos:[],errores:[],
 alcance:'Edge sin conexión con perfil nuevo por altura. Se eligen herramientas y casillas con los controles reales. Se acelera únicamente la espera entre movimientos. Se comparan la trayectoria, la recogida de paquetes, los fallos, las victorias y la partida tras recargar.'};
function examples(){
 // The first three routes can also run in a clean checkout without generated reports.
 const originals=[[32,'RRUURRRRR'],[24,'RUURRRDDDRRUURU'],[32,'RRUULLUURRRRDDDRRUUUR']].map(([startPoint,stepList])=>{
  let i=startPoint;
  const program={};
  for(const v of stepList){
   if(i!==startPoint)program[i]=v;
   i+={R:1,L:-1,U:-8,D:8}[v]
  }
  return program
 });
 const extras=read('solutions.json');
 assert.equal(originals.length,3);assert.equal(extras.length,47);
 return originals.concat(extras)
}
async function openPanel(page,winsList){
 await page.goto(pathToFileURL(html).href,{timeout:90000});
 report.version=await page.locator('meta[name="taller-version"]').getAttribute('content');
 await page.waitForFunction(()=>typeof openGame==='function');
 await page.evaluate(()=>openGame(2));
 const frame=await page.locator('#game').elementHandle().then(h=>h.contentFrame());
 await frame.locator('#ruta').waitFor();
 assert.equal(await frame.locator('#ruta option').count(),50);
 assert.equal(await frame.locator('.tile').count(),40);
 const state=await frame.evaluate(()=>{
  const wait=window.setTimeout.bind(window);
  window.setTimeout=(fn,ms,...args)=>wait(fn,fn?.name==='step'?0:ms,...args);
  return {ganadas:[...stars].sort((a,b)=>a-b),total:levels.length}
 });
 assert.equal(state.total,50);
 assert.deepEqual(state.ganadas,Array.from({length:winsList},(_,i)=>i),'Estrellas recuperadas al cargar');
 return frame
}

// Independent row and column model. Reject a recorded solution that skips a stop.
function tracePath(level,solution){
 const {start,end,walls,boxes,portal,llave:lookupKey,orden:order,salto:jump=[],puentes:bridges=[]}=level;
 const trajectory=[],cargo=[];
 let i=start,dx=1,dy=0;
 while(true){
  assert(!trajectory.includes(i)&&!walls.includes(i),'Repetición o muro en '+i);
  trajectory.push(i);
  if(boxes.includes(i))cargo.push(i);
  if(i===end)break;
  if(i===portal?.[0]){i=portal[1];continue}
  if(i!==start){
   if(jump.includes(i))assert.equal(solution[i],'J');
   else if(bridges.includes(i))assert.equal(solution[i],'P');
   else{
    const dir={R:[1,0],L:[-1,0],U:[0,-1],D:[0,1]}[solution[i]];
    assert(dir,'Falta una flecha en '+i);[dx,dy]=dir
   }
  }
  const x=i%8,y=Math.floor(i/8),stepList=jump.includes(i)?2:1;
  if(stepList===2)assert(walls.includes(i+dy*8+dx),'Resorte sin muro');
  const cx=x+dx*stepList,cy=y+dy*stepList;
  assert(cx>=0&&cx<8&&cy>=0&&cy<5,'Salida de la cuadrícula en '+i);
  i=cy*8+cx
 }
 assert.deepEqual(order?cargo:cargo.sort(),order?boxes:[...boxes].sort());
 for(const id of [...portal||[],...lookupKey||[],...jump,...bridges])assert(trajectory.includes(id),'Mecanismo omitido en '+id);
 if(lookupKey)assert(trajectory.indexOf(lookupKey[0])<trajectory.indexOf(lookupKey[1]),'Faltaba la llave');
 return trajectory
}

// Run inside the iframe. Click a button only if its center is visible and accepts clicks.
function board({n,programa:program,revisar:review}){
 const a=levels[n],q=s=>document.querySelector(s),tiles=[...document.querySelectorAll('.tile')];
 const requireThat=(ok,m)=>{if(!ok)throw Error(m)};
 const see=(b,m)=>{
  const r=b.getBoundingClientRect();
  requireThat(r.width>0&&r.height>0&&r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,'Recorte en '+m);
  requireThat(b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),'Control tapado en '+m)
 };
 const tap=(b,m)=>{see(b,m);requireThat(!b.disabled,'Control desactivado '+m);b.click()};
 const tool=v=>q('#tools button[value="'+v+'"]');
 const locate=(i,v)=>{
  const b=tool(v);
  tap(b,v);requireThat(b.getAttribute('aria-pressed')==='true','Sin destacar '+v);
  tap(tiles[i],'casilla '+i)
 };
 if(review){
  requireThat(q('#ruta').value===String(n)&&q('#name').innerText.includes(a.name),'Ruta incorrecta');
  requireThat(q('#goal').innerText.trim(),'Falta la consigna');
  for(const sel of ['#ruta','#goal','#play','#reset','#tip','#erase','#undo','#ayuda'])see(q(sel),sel);
  const mechanisms=Object.keys(a).filter(k=>['orden','llave','portal','salto','puentes'].includes(k)&&a[k]);
  for(const v of 'RLUDJP'){
   const b=tool(v),visible=v==='J'?!!a.salto:v==='P'?!!a.puentes:true;
   requireThat(!b.hidden===visible,'Disponibilidad de '+v);
   if(visible){see(b,v);requireThat(b.querySelector('svg'),'Falta dibujo en '+v)}
  }
  tiles.forEach((b,i)=>{
   see(b,'casilla '+i);
   const fixed=i===a.start||i===a.end||a.walls.includes(i)||a.portal?.[0]===i;
   requireThat(b.disabled===fixed,'Bloqueo incorrecto de '+i);
   const label=b.getAttribute('aria-label')||'';
   const special=i===a.portal?.[0]?'Entrada':i===a.portal?.[1]?'Salida':i===a.llave?.[0]?'Llave':i===a.llave?.[1]?'Puerta':
    a.salto?.includes(i)?'salto':a.puentes?.includes(i)?'puente':a.boxes.includes(i)?'Paquete':'';
   if(special)requireThat(label.includes(special),special+' sin etiqueta en '+i);
   if(special||fixed)requireThat(b.querySelector('svg'), 'Falta dibujo en '+i);
   if(a.orden&&a.boxes.includes(i))requireThat(b.textContent.includes(a.boxes.indexOf(i)+1),'Número de paquete en '+i)
  });
  tap(q('#ayuda'),'Cómo jugar');
  requireThat(q('#pistas').open&&q('#reglas').querySelectorAll('p svg').length===mechanisms.length+2,'Ayuda incompleta');
  tap(q('#pistas button'),'Cerrar ayuda');
  return {nivel:a,mecanismos:mechanisms}
 }
 tap(q('#reset'),'Reiniciar');
 const labels={R:'Derecha',L:'Izquierda',U:'Subir',D:'Bajar',J:'Resorte',P:'Puente'};
 for(const [i,v] of Object.entries(program)){
  locate(i,v);
  requireThat(tiles[i].getAttribute('aria-label').endsWith(labels[v])&&tiles[i].querySelector('svg'),'Pieza '+v+' ausente en '+i)
 }
 // Record the order of marks on the animated board without reading the engine's route.
 const trace=[],appearances=[],robot=q('#robot');
 const observer=new MutationObserver(records=>{
  for(const {target,oldValue} of records){
   if(target.classList.contains('visited')&&!oldValue?.split(' ').includes('visited'))trace.push(tiles.indexOf(target));
   if(target===robot&&robot.classList.contains('portal')){
    const r=robot.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
    appearances.push(tiles.indexOf(document.elementFromPoint(x,y)?.closest('.tile')))
   }
  }
 });
 observer.observe(q('#board'),{subtree:true,attributes:true,attributeOldValue:true,attributeFilter:['class']});
 window.cerrarTrazaReparto=()=>{observer.disconnect();return {visitadas:trace,apariciones:appearances}};
 tap(q('#play'),'Probar');
 requireThat(q('#ruta').disabled&&tiles.every(t=>t.disabled),'Se puede editar durante la marcha')
}

async function simulate(f,n,program,success){
 await f.evaluate(board,{n,programa:program});
 await f.locator('#tip.good,#tip.error').waitFor({timeout:4000});
 const r=await f.evaluate(()=>{
  const tip=document.querySelector('#tip'),tiles=[...document.querySelectorAll('.tile')];
  const marks=name=>tiles.flatMap((b,i)=>b.classList.contains(name)?[i]:[]);
  return {clase:tip.className,texto:tip.innerText,...window.cerrarTrazaReparto(),marcadas:marks('bad'),estrellas:stars.size,
   contador:document.querySelector('#count').innerText,opcion:document.querySelector('#ruta option:checked').innerText}
 });
 assert.equal(r.clase,success?'good':'error',r.texto);
 assert.equal(r.estrellas,n+Number(success));
 assert.equal(r.opcion.includes('✓'),success);
 assert(r.texto.trim());
 if(!success)assert(r.marcadas.length,'Sin casillas de error');
 return r
}

async function failures(f,n,solution,tested){
 // The planner identifies sample errors. Replay each through the controls.
 const examples=await f.evaluate(({n,solucion:solution,omitidos:omitted})=>{
  const a=levels[n],tests=new Map();
  const include=p=>{
   const {code}=plan(a,p);
   if(code!=='win'&&!tests.has(code)&&(!omitted.includes(code)||!Object.keys(p).length)){
    const result=plan(a,p);
    const marks=code==='miss'?a.boxes.filter(i=>!result.path.includes(i)):[result.mark];
    tests.set(code,{p,marcas:marks})
   }
  };
  include({});
  for(const [i,v] of Object.entries(solution)){
   const partial={...solution};delete partial[i];include(partial);
   if(v!=='J'&&v!=='P')for(const d of 'RLUD')if(v!==d)include({...solution,[i]:d})
  }
  if(n===0)include({33:'R',34:'U',26:'R',27:'R',28:'U',20:'R',21:'R',22:'R'});
  return [...tests]
 },{n,solucion:solution,omitidos:[...tested]});
 const records=[];
 for(const [codeValue,{p,marcas:marks}] of examples){
  const r=await simulate(f,n,p,false);
  assert.deepEqual(r.marcadas,marks.sort((a,b)=>a-b),'Casillas de aviso para '+codeValue);
  records.push({codigo:codeValue,mensaje:r.texto,marcas:r.marcadas});
  tested.add(codeValue)
 }
 return records
}

async function testPortal(f,n,level,solution,trajectory){
 const {portal:[entry,output],walls,start}=level;
 const untilExit=trajectory.slice(0,trajectory.indexOf(output)+1);
 assert.equal(untilExit.at(-2),entry);
 const result={entrada:entry,salida:output,flecha:solution[output],direcciones:[],bloqueos:[]};
 // Check every adjacent boundary or wall even when a portal has only one exit.
 for(const [d,step] of Object.entries({R:1,L:-1,U:-8,D:8})){
  const j=output+step;
  const border=j<0||j>=40||Math.abs(j%8-output%8)>1;
  if(!border&&!walls.includes(j)){
   if(j!==entry&&j!==start)result.direcciones.push(d);
   continue
  }
  const r=await simulate(f,n,{...solution,[output]:d},false);
  assert.deepEqual(r.apariciones,[output]);
  assert.deepEqual(r.visitadas,untilExit);
  assert.deepEqual(r.marcadas,[output]);
  assert.match(r.texto,border?/borde|fuera/i:/bloque|muro/i);
  result.bloqueos.push({flecha:d,motivo:border?'borde':'muro'})
 }
 // The route 18 screenshot uses 12 pieces and passes through the bottom right corner.
 const withoutArrow=n===17?{9:'R',10:'D',6:'L',5:'L',4:'D',12:'D',20:'D',28:'D',36:'R',37:'R',38:'U',30:'U'}:{...solution};
 delete withoutArrow[output];
 const automatic=result.direcciones.length===1;
 const r=await simulate(f,n,withoutArrow,automatic);
 assert.deepEqual(r.apariciones,[output],'El robot debe aparecer sobre la salida del portal');
 if(automatic){
  assert.deepEqual(r.visitadas,tracePath(level,{...withoutArrow,[output]:result.direcciones[0]}));
  assert(r.contador.includes(level.boxes.length+' de '+level.boxes.length),r.contador)
 }else{
  assert.deepEqual(r.visitadas,untilExit);
  assert.deepEqual(r.marcadas,[output]);
  assert.match(r.texto,/portal/i);assert.match(r.texto,/flecha/i)
 }
 result.sinFlecha={automatica:automatic,piezas:Object.keys(withoutArrow).length,mensaje:r.texto,recorrido:r.visitadas};
 return result
}

async function traverse(browser,height,solutions){
 const ctx=await browser.newContext({viewport:{width:1366,height},offline:true,reducedMotion:'reduce'});
 const summary={height,width:1366,completadas:0,recargas:[],erroresProvocados:[],herramientas:{},mecanismos:{}};
 report.resoluciones.push(summary);
 try{
  await ctx.addInitScript(()=>{try{sessionStorage.setItem('tallerInventosRemake.intro.v2','1')}catch{}});
  const page=await ctx.newPage(),tested=new Set();
  page.setDefaultTimeout(7000);
  page.on('pageerror',e=>report.errores.push(e.message.slice(0,220)));
  page.on('console',m=>{if(m.type()==='error')report.errores.push(m.text().slice(0,220))});
  let f=await openPanel(page,0);
  for(const [n,solution] of solutions.entries()){
   const caseData={height,ruta:n+1,ok:false};
   report.casos.push(caseData);
   await f.locator('#ruta').selectOption(String(n));
   const {nivel:level,mecanismos:mechanisms}=await f.evaluate(board,{n,revisar:true});
   const trajectory=tracePath(level,solution);
   Object.assign(caseData,{nombre:level.name,mecanismos:mechanisms,paquetes:level.boxes,trayectoria:trajectory});
   caseData.fallos=await failures(f,n,solution,tested);
   if(level.portal)caseData.portal=await testPortal(f,n,level,solution,trajectory);
   const r=await simulate(f,n,solution,true);
   assert.deepEqual(r.visitadas,trajectory,'Casillas recorridas');
   assert.deepEqual(r.apariciones,level.portal?[level.portal[1]]:[],'Posición del robot al salir del portal');
   assert(r.contador.includes(level.boxes.length+' de '+level.boxes.length),r.contador);
   assert(!r.marcadas.length);
   caseData.piezas=Object.keys(solution).length;
   for(const v of Object.values(solution))summary.herramientas[v]=(summary.herramientas[v]||0)+1;
   for(const k of mechanisms)summary.mecanismos[k]=(summary.mecanismos[k]||0)+1;
   caseData.ok=true;summary.completadas++;
   if([3,25,50].includes(n+1)){
    f=await openPanel(page,n+1);
    assert.equal(await f.locator('#ruta option').filter({hasText:'✓'}).count(),n+1);
    summary.recargas.push(n+1);console.log(height,'px · recarga tras',n+1,'entregas OK')
   }
  }
  summary.erroresProvocados=[...tested];
  const portals=report.casos.filter(c=>c.height===height&&c.portal);
  assert.equal(portals.length,22);
  assert.deepEqual(portals.filter(c=>c.portal.sinFlecha.automatica).map(c=>c.ruta),[18,42,47]);
  console.log(height,'px ·',portals.length,'portales con y sin flecha,',portals.reduce((s,c)=>s+c.portal.bloqueos.length,0),'bloqueos OK');
  for(const p of pieces)assert(summary.herramientas[p]>0,'Herramienta ausente '+p);
  for(const k of ['orden','llave','portal','salto','puentes'])assert(summary.mecanismos[k]>0,'Mecanismo sin uso '+k);
  for(const k of ['empty','loop','wall','miss','edge','jump','bridge','order','lock','angle','skip'])assert(tested.has(k),'Fallo sin probar '+k)
 }catch(e){
  const failure=height+' px · después de '+summary.completadas+' rutas · '+(e.stack||e.message).slice(0,1400);
  report.errores.push(failure);console.error(failure)
 }finally{await ctx.close()}
}
async function tryOut(){
 if(!/\.json$/i.test(output))throw Error('El informe debe terminar en .json');
 const solutions=examples();
 const browser=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true,args:['--disable-background-networking','--disable-component-update']});
 try{
  report.motor=browser.version();
  for(const height of [600,768])await traverse(browser,height,solutions)
 }finally{
  await browser.close();
  fs.mkdirSync(path.dirname(output),{recursive:true});
  fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
  console.log(output)
 }
 if(report.errores.length)throw Error(report.errores.length+' fallos de reparto')
}
module.exports={examples,simulate,tracePath};
if(require.main===module)tryOut().catch(e=>{console.error(e);process.exitCode=1});
