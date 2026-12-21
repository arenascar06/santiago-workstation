// node tests/migration-edge.cjs path/Taller-Santiago-v1.8.0.html [path/to/current-game.html]
// Use the previous official HTML, a working copy and fresh test profiles.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PW_PATH||'playwright');
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const localHash=f=>hash(fs.readFileSync(f));
assert.ok(process.argv[2],'Se necesita el archivo oficial de la versión 1.5.0, 1.6.0, 1.7.0 o 1.8.0');
const originals={
 '1.5.0':'5b99cd6041514447583ce23533762d72934b351b361a5d4b523f0d80cabde375',
 '1.6.0':'42f6707bcf1ac57c947e5b945302364fabd5b8d94652d8bad19729e7491711bb',
 '1.7.0':'28fe636010eedbfbfff1c9a81f3f3f92922adf3973ddac230e782204f3478bdc',
 '1.8.0':'0c1a426f10470d24550a3405444176260a77ecaa607fb955a3169c40d341dcc8'
};
const sum=localHash(process.argv[2]);
const previous=Object.keys(originals).find(v=>originals[v]===sum);
assert.ok(previous,'La huella del archivo no coincide con una versión oficial admitida.');
const destination=path.resolve(process.argv[3]||path.join(__dirname,'../dist/El taller de los inventos de Santiago.html'));
const fd=fs.openSync(destination,'r'),header=Buffer.alloc(2048);
try{fs.readSync(fd,header)}finally{fs.closeSync(fd)}
const current=header.toString().match(/<meta name="taller-version" content="(\d+\.\d+\.\d+)"/)?.[1];
assert.ok(current&&current!==previous,'La compilación local debe tener una versión distinta de la original');
const sourceOrigin={[previous]:path.resolve(process.argv[2]),[current]:destination};
const versions={[previous]:sum,[current]:localHash(destination)};
assert.equal(localHash(sourceOrigin[previous]),versions[previous],'Revisar la descarga de '+previous);
const temp=fs.realpathSync(fs.mkdtempSync(path.join(require('node:os').tmpdir(),'Taller-migracion-')));
fs.mkdirSync(path.join(temp,'Juego'));
const pageData=path.join(temp,'Juego','Santiago.html'),profile=path.join(temp,'Partida');
const report={fecha:new Date().toISOString(),huellas:versions,red:[],errores:[],pruebas:[],ok:false};
const evidence=path.join(temp,'resultados');
console.log('Evidencia de migración',evidence);
fs.mkdirSync(evidence,{recursive:true});
const test=name=>{console.log(name);report.pruebas.push(name)};
function placeItem(v) {
  assert.equal(fs.realpathSync(path.dirname(pageData)),path.join(temp,'Juego'));
  // Never overwrite the original HTML. All changes are local to this test.
  fs.copyFileSync(sourceOrigin[v],pageData);
  assert.equal(localHash(pageData),versions[v]);
}
async function session(v,fn,recover=false) {
 const ctx=await chromium.launchPersistentContext(recover?path.join(temp,'Perfil de recuperación'):profile,{
  channel:'msedge',executablePath:process.env.EDGE_PATH||undefined,chromiumSandbox:true,headless:true,
  offline:true,serviceWorkers:'block',viewport:{width:1366,height:768},timeout:90000,
  args:['--disable-background-networking','--mute-audio','--no-first-run','--autoplay-policy=no-user-gesture-required']
 });
 const p=ctx.pages()[0]||await ctx.newPage();
 try {
  p.on('pageerror',e=>report.errores.push(String(e).slice(0,170)));
  ctx.on('request',r=>{if(/^https?:/i.test(r.url()))report.red.push(new URL(r.url()).hostname)});
  p.setDefaultTimeout(60000);
  if(recover) {
   const text=fs.readFileSync(path.join(temp,'solo-prueba.json'),'utf8');
   assert.equal(hash(text),report.respaldo.sha256);
   // Check recovery in a clean profile created solely for this test.
   await p.addInitScript(({url,datos:data})=>{
    if(window.top!==window||location.href!==url)return;
    if(localStorage.length!==0)throw Error('Perfil de prueba no vacío');
    const rows=Object.entries(data);
    if(rows.some(([k,v])=>typeof v!=='string'||!/^(?:tallerInventosRemake\.|TallerRemake\.garaje\.v1$|taller\.remake\.)/.test(k)))throw Error('Ámbito incorrecto');
    for(const [k,v] of rows)localStorage.setItem(k,v);
   },{url:pathToFileURL(pageData).href,datos:JSON.parse(text)});
  }
  await p.goto(pathToFileURL(pageData).href,{timeout:120000});
  assert.equal(await p.locator('meta[name="taller-version"]').getAttribute('content'),v);
  assert.equal(await p.evaluate(()=>navigator.onLine),false);
  report.edge=ctx.browser()?.version();
  await p.waitForFunction(()=>typeof readSession==='function');
  await p.locator('#skip:visible,#lab:visible').first().waitFor();
  if(await p.locator('#skip').isVisible())await p.click('#skip');
  await p.waitForFunction(()=>document.getElementById('intro').hidden&&document.getElementById('lab').inert===false);
  test('Edge sin conexión, inicio '+v);
  await fn(p,ctx);
 }catch(e){
  await p.screenshot({path:path.join(evidence,'revisar.png'),timeout:12000}).catch(()=>{});
  throw e;
 }finally{await ctx.close()}
}
const photo=(p,n)=>p.screenshot({path:path.join(evidence,n+'.png')});
async function back(p){
 await p.evaluate(()=>window.home());
 await p.locator('#game').waitFor({state:'hidden'});
 if(await p.locator('#taller').isVisible())await p.click('#regreso');
 await p.locator('#lab').waitFor();
}
async function moduleData(p,i,selector) {
 if(i==='sala')await p.click('#consola');
 else {await p.click('#mapa');await p.click('#cards [data-open="'+i+'"]')}
 const f=p.frameLocator('#game');
 await f.locator(selector).first().waitFor();
 return (await p.locator('#game').elementHandle()).contentFrame();
}
async function state(p,legacy=false){
 const r=await p.evaluate(async isLegacy=>{
  const a=window.album();
  for(const f of a){const i=new Image();i.src=f.img;await i.decode()}
  const keys=['TallerRemake.garaje.v1','tallerInventosRemake.manual','tallerInventosRemake.album.v1','tallerInventosRemake.sala.notas.v1','tallerInventosRemake.misiones.v1','tallerInventosRemake.misiones-garaje.v1','tallerInventosRemake.tren.v1'];
  keys.push('tallerInventosRemake.sala.diario.v1','tallerInventosRemake.sala.bitacora.v1');
  const saved=Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]));
  const garage=JSON.parse(saved[keys[0]]);
  return {
   total:isLegacy?totalGanados():totalWon(), logros:Array.from({length:8},(_,j)=>progress(j)),
   triunfo:progress(7)[0], fotos:a.length, auto:garage?.fotos?.[0]?.nombre,
   garaje:readSession('misiones-garaje.v1',[]),
   notas:readSession('sala.notas.v1',[]).map(n=>n.q),
   tren:readSession('tren.v1',{}).ganados||[],guardado:saved
  };
 },legacy);
 for(const [k,datum] of Object.entries(r.guardado)){assert.ok(datum,'No se encontró '+k);r.guardado[k]=hash(datum)}
 r.logros=hash(JSON.stringify(r.logros));
 return r;
}
// This fixture runs inside the official 1.5–1.8 HTML, which still exposes Spanish names.
async function create(p) {
 const a=await moduleData(p,7,'#run');
 for(const [pos,option] of [1,2,0].entries())await a.locator('[data-slot="'+pos+'"][data-choice="'+option+'"]').click();
 await a.click('#run');
 await p.waitForFunction(()=>window.progress(7)[0]);
 await a.click('#photo');
 await p.waitForFunction(()=>window.album().length===1);
 await back(p);
 test('Victoria en Aparatos y foto guardada por los controles del juego');
 const g=await moduleData(p,0,'#items');
 await g.evaluate(()=>{
   cambiarMision(6);
   auto={...presets[6]};
   const r=simular(auto,misiones[6].zonas[0]);
   if(!evaluar(r,6,{}).ok)throw Error('El vehículo no es válido');
   ganarMision(6);guardar(0);
 });
 await g.fill('#design','Escarabajo azul');
 await g.locator('#design').press('Enter');
 await g.waitForFunction(()=>JSON.parse(localStorage.getItem('TallerRemake.garaje.v1'))?.fotos?.[0]?.nombre==='Escarabajo azul');
 await back(p);
 test('Motor del Garaje, misión 6 simulada y diseño en Mis autos');
 const s=await moduleData(p,'sala','#actualizarJuego');
 await s.click('[data-page="2"]');
 await s.fill('#textoDiario','Hoy aprendí a usar la grúa.');
 await p.waitForFunction(()=>window.readSession('sala.diario.v1',[])[0]?.texto==='Hoy aprendí a usar la grúa.');
 await s.click('#pruebasDiario > summary');
 await s.fill('#question','¿Cómo afecta la nieve al agarre?');
 await s.fill('#guess','Comparar las ruedas');
 await s.click('#saveNote');
 await p.waitForFunction(()=>window.readSession('sala.notas.v1',[]).length===1);
 await back(p);
 test('Texto del diario y nota de experimento guardados por sus controles');
 await p.click('[data-viaje="tren"]');
 const book=p.frameLocator('#game');
 await book.locator('#nombreLibro').waitFor();
 if(await book.locator('#saltarPresentacion').isVisible())await book.locator('#saltarPresentacion').click();
 const train=await (await p.locator('#game').elementHandle()).contentFrame();
 await train.evaluate(()=>{jugarReto('R01-01');poner(actualLibro.solucion)});
 await p.waitForFunction(()=>window.readSession('tren.v1',{}).ganados?.includes('R01-01'));
 await back(p);
 await p.evaluate(()=>guardarPartida());
 await p.getByText('Partida guardada',{exact:true}).first().waitFor();
 await photo(p,'01-partida-antes');
 await p.evaluate(()=>cerrarPanel());
 const r=await state(p,true);
 assert.ok(r.triunfo&&r.total===2&&r.garaje.includes(6)&&r.fotos===1&&r.notas.length===1&&r.auto==='Escarabajo azul');
 report.antes=r;
 const copy=await p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort()
   .filter(k=>/^(?:tallerInventosRemake\.|TallerRemake\.garaje\.v1$|taller\.remake\.)/.test(k))
   .map(k=>[k,localStorage.getItem(k)])));
 const text=JSON.stringify(copy);
 fs.writeFileSync(path.join(temp,'solo-prueba.json'),text,{flag:'wx'});
 report.respaldo={claves:Object.keys(copy).length,sha256:hash(text)};
 test('Copia manual y reto R01-01 resuelto con la solución de referencia de El tren de papel');
}
async function tryOut(){
 placeItem(previous);
 await session(previous,create);
 test('Edge cerrado antes de sustituir la copia de ensayo');
 placeItem(current);
 await session(current,async p=>{
   const r=report.despues=await state(p);
   assert.deepEqual(r,report.antes,'El estado persistente cambió al pasar a '+current);
   test('Tras actualizar, mismos logros, diseño, imagen, diario, datos heredados y copia manual');
   await p.click('#mapa');
   await p.waitForFunction(()=>document.getElementById('total').innerText.replace(/\s/g,'')==='2/400');
   await photo(p,'02-progreso-despues');
   await p.click('#regreso');
   const room=await moduleData(p,'sala','#actualizarJuego');
   await room.click('[data-page="2"]');
   const date=await p.evaluate(()=>window.readSession('sala.diario.v1',[])[0].fecha);
   await room.selectOption('#fechaDiario',date);
   assert.equal(await room.locator('#textoDiario').inputValue(),'Hoy aprendí a usar la grúa.');
   assert.equal(await room.locator('#pruebasDiario,#saveNote,#question').count(),0);
   assert(!(await room.locator('#page').textContent()).includes(r.notas[0]));
   test('El diario conserva el texto y oculta las notas de experimentos de la versión anterior');
   await back(p);
   const garage=await moduleData(p,0,'#items');
   assert.ok(await garage.evaluate(()=>photos[0]?.nombre==='Escarabajo azul'&&passed(6)));
   test('La nueva interfaz reconoce el diseño y la misión del Garaje');
   await back(p);
   const updates=await moduleData(p,'sala','#misionesNuevas');
   await updates.click('#misionesNuevas');
   await updates.locator('#panelMisiones[data-fase="inicio"]').waitFor();
   assert.equal(await updates.locator('#listaMisiones li').count(),0);
   await updates.click('#cerrarMisiones');
   await back(p);
   test('La colección nueva se abre sin conexión en una partida heredada');
 });
 await session(current,async p=>{
   const d=report.reapertura=await state(p);
   for(const k of ['total','logros','triunfo','fotos','auto','garaje','notas','tren'])assert.deepEqual(d[k],report.antes[k],k);
   for(const k of Object.keys(d.guardado))if(k!=='TallerRemake.garaje.v1')assert.equal(d.guardado[k],report.antes.guardado[k],k);
   test('Reapertura en frío sin red y control del avance tras una segunda sesión');
 });
 await session(current,async p=>{
   const recovered=await state(p);
   assert.deepEqual(recovered,report.antes);
   report.recuperacionVerificada=true;
   test('Perfil de control vacío, reconstrucción desde las claves sintéticas de '+previous);
 },true);
 assert.deepEqual(report.red,[]);
 assert.deepEqual(report.errores,[]);
 for(const v of Object.keys(versions))assert.equal(localHash(sourceOrigin[v]),versions[v]);
 report.ok=true;
}
tryOut().catch(e=>{report.fallo=String(e.stack||e).slice(0,1200);console.error(report.fallo);process.exitCode=1}).finally(()=>{
 fs.writeFileSync(path.join(evidence,'conservacion.json'),JSON.stringify(report,null,2));
 console.log('Resultado',report.ok,'Ensayo privado',path.basename(temp));
});
