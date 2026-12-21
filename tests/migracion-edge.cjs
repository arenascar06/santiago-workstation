// node tests/migracion-edge.cjs ruta/Taller-Santiago-v1.8.0.html [ruta/al/juego-actual.html]
// Se usa el HTML oficial anterior, una copia de trabajo y perfiles de ensayo nuevos.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PW_PATH||'playwright');
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const huella=f=>hash(fs.readFileSync(f));
assert.ok(process.argv[2],'Se necesita el archivo oficial de la versión 1.5.0, 1.6.0, 1.7.0 o 1.8.0');
const originales={
 '1.5.0':'5b99cd6041514447583ce23533762d72934b351b361a5d4b523f0d80cabde375',
 '1.6.0':'42f6707bcf1ac57c947e5b945302364fabd5b8d94652d8bad19729e7491711bb',
 '1.7.0':'28fe636010eedbfbfff1c9a81f3f3f92922adf3973ddac230e782204f3478bdc',
 '1.8.0':'0c1a426f10470d24550a3405444176260a77ecaa607fb955a3169c40d341dcc8'
};
const suma=huella(process.argv[2]);
const anterior=Object.keys(originales).find(v=>originales[v]===suma);
assert.ok(anterior,'La huella del archivo no coincide con una versión oficial admitida.');
const destino=path.resolve(process.argv[3]||path.join(__dirname,'../dist/El taller de los inventos de Santiago.html'));
const fd=fs.openSync(destino,'r'),cabecera=Buffer.alloc(2048);
try{fs.readSync(fd,cabecera)}finally{fs.closeSync(fd)}
const actual=cabecera.toString().match(/<meta name="taller-version" content="(\d+\.\d+\.\d+)"/)?.[1];
assert.ok(actual&&actual!==anterior,'La compilación local debe tener una versión distinta de la original');
const origen={[anterior]:path.resolve(process.argv[2]),[actual]:destino};
const versiones={[anterior]:suma,[actual]:huella(destino)};
assert.equal(huella(origen[anterior]),versiones[anterior],'Revisar la descarga de '+anterior);
const temp=fs.realpathSync(fs.mkdtempSync(path.join(require('node:os').tmpdir(),'Taller-migracion-')));
fs.mkdirSync(path.join(temp,'Juego'));
const pagina=path.join(temp,'Juego','Santiago.html'),perfil=path.join(temp,'Partida');
const informe={fecha:new Date().toISOString(),huellas:versiones,red:[],errores:[],pruebas:[],ok:false};
const evidencia=path.join(temp,'resultados');
console.log('Evidencia de migración',evidencia);
fs.mkdirSync(evidencia,{recursive:true});
const test=nombre=>{console.log(nombre);informe.pruebas.push(nombre)};
function colocar(v) {
  assert.equal(fs.realpathSync(path.dirname(pagina)),path.join(temp,'Juego'));
  // Nunca se escribe sobre el HTML de origen. Cada cambio afecta solo a este ensayo.
  fs.copyFileSync(origen[v],pagina);
  assert.equal(huella(pagina),versiones[v]);
}
async function sesion(v,fn,recuperar=false) {
 const ctx=await chromium.launchPersistentContext(recuperar?path.join(temp,'Perfil de recuperación'):perfil,{
  channel:'msedge',executablePath:process.env.EDGE_PATH||undefined,chromiumSandbox:true,headless:true,
  offline:true,serviceWorkers:'block',viewport:{width:1366,height:768},timeout:90000,
  args:['--disable-background-networking','--mute-audio','--no-first-run','--autoplay-policy=no-user-gesture-required']
 });
 const p=ctx.pages()[0]||await ctx.newPage();
 try {
  p.on('pageerror',e=>informe.errores.push(String(e).slice(0,170)));
  ctx.on('request',r=>{if(/^https?:/i.test(r.url()))informe.red.push(new URL(r.url()).hostname)});
  p.setDefaultTimeout(60000);
  if(recuperar) {
   const texto=fs.readFileSync(path.join(temp,'solo-prueba.json'),'utf8');
   assert.equal(hash(texto),informe.respaldo.sha256);
   // Control de recuperación en un perfil vacío creado exclusivamente para la prueba.
   await p.addInitScript(({url,datos})=>{
    if(window.top!==window||location.href!==url)return;
    if(localStorage.length!==0)throw Error('Perfil de prueba no vacío');
    const filas=Object.entries(datos);
    if(filas.some(([k,v])=>typeof v!=='string'||!/^(?:tallerInventosRemake\.|TallerRemake\.garaje\.v1$|taller\.remake\.)/.test(k)))throw Error('Ámbito incorrecto');
    for(const [k,v] of filas)localStorage.setItem(k,v);
   },{url:pathToFileURL(pagina).href,datos:JSON.parse(texto)});
  }
  await p.goto(pathToFileURL(pagina).href,{timeout:120000});
  assert.equal(await p.locator('meta[name="taller-version"]').getAttribute('content'),v);
  assert.equal(await p.evaluate(()=>navigator.onLine),false);
  informe.edge=ctx.browser()?.version();
  await p.waitForFunction(()=>typeof readSession==='function');
  await p.locator('#skip:visible,#lab:visible').first().waitFor();
  if(await p.locator('#skip').isVisible())await p.click('#skip');
  await p.waitForFunction(()=>document.getElementById('intro').hidden&&document.getElementById('lab').inert===false);
  test('Edge sin conexión, inicio '+v);
  await fn(p,ctx);
 }catch(e){
  await p.screenshot({path:path.join(evidencia,'revisar.png'),timeout:12000}).catch(()=>{});
  throw e;
 }finally{await ctx.close()}
}
const foto=(p,n)=>p.screenshot({path:path.join(evidencia,n+'.png')});
async function volver(p){
 await p.evaluate(()=>window.home());
 await p.locator('#game').waitFor({state:'hidden'});
 if(await p.locator('#taller').isVisible())await p.click('#regreso');
 await p.locator('#lab').waitFor();
}
async function modulo(p,i,selector) {
 if(i==='sala')await p.click('#consola');
 else {await p.click('#mapa');await p.click('#cards [data-open="'+i+'"]')}
 const f=p.frameLocator('#game');
 await f.locator(selector).first().waitFor();
 return (await p.locator('#game').elementHandle()).contentFrame();
}
async function estado(p){
 const r=await p.evaluate(async()=>{
  const a=window.album();
  for(const f of a){const i=new Image();i.src=f.img;await i.decode()}
  const claves=['TallerRemake.garaje.v1','tallerInventosRemake.manual','tallerInventosRemake.album.v1','tallerInventosRemake.sala.notas.v1','tallerInventosRemake.misiones.v1','tallerInventosRemake.misiones-garaje.v1','tallerInventosRemake.tren.v1'];
  claves.push('tallerInventosRemake.sala.diario.v1','tallerInventosRemake.sala.bitacora.v1');
  const guardado=Object.fromEntries(claves.map(k=>[k,localStorage.getItem(k)]));
  const garaje=JSON.parse(guardado[claves[0]]);
  return {
   total:totalGanados(), logros:Array.from({length:8},(_,j)=>progress(j)),
   triunfo:progress(7)[0], fotos:a.length, auto:garaje?.fotos?.[0]?.nombre,
   garaje:readSession('misiones-garaje.v1',[]),
   notas:readSession('sala.notas.v1',[]).map(n=>n.q),
   tren:readSession('tren.v1',{}).ganados||[],guardado
  };
 });
 for(const [k,dato] of Object.entries(r.guardado)){assert.ok(dato,'No se encontró '+k);r.guardado[k]=hash(dato)}
 r.logros=hash(JSON.stringify(r.logros));
 return r;
}
async function crear(p) {
 const a=await modulo(p,7,'#run');
 for(const [pos,opcion] of [1,2,0].entries())await a.locator('[data-slot="'+pos+'"][data-choice="'+opcion+'"]').click();
 await a.click('#run');
 await p.waitForFunction(()=>window.progress(7)[0]);
 await a.click('#photo');
 await p.waitForFunction(()=>window.album().length===1);
 await volver(p);
 test('Victoria en Aparatos y foto guardada por los controles del juego');
 const g=await modulo(p,0,'#items');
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
 await volver(p);
 test('Motor del Garaje, misión 6 simulada y diseño en Mis autos');
 const s=await modulo(p,'sala','#actualizarJuego');
 await s.click('[data-page="2"]');
 await s.fill('#textoDiario','Hoy aprendí a usar la grúa.');
 await p.waitForFunction(()=>window.readSession('sala.diario.v1',[])[0]?.texto==='Hoy aprendí a usar la grúa.');
 await s.click('#pruebasDiario > summary');
 await s.fill('#question','¿Cómo afecta la nieve al agarre?');
 await s.fill('#guess','Comparar las ruedas');
 await s.click('#saveNote');
 await p.waitForFunction(()=>window.readSession('sala.notas.v1',[]).length===1);
 await volver(p);
 test('Texto del diario y nota de experimento guardados por sus controles');
 await p.click('[data-viaje="tren"]');
 const libro=p.frameLocator('#game');
 await libro.locator('#nombreLibro').waitFor();
 if(await libro.locator('#saltarPresentacion').isVisible())await libro.locator('#saltarPresentacion').click();
 const tren=await (await p.locator('#game').elementHandle()).contentFrame();
 await tren.evaluate(()=>{jugarReto('R01-01');poner(actualLibro.solucion)});
 await p.waitForFunction(()=>window.readSession('tren.v1',{}).ganados?.includes('R01-01'));
 await volver(p);
 await p.evaluate(()=>guardarPartida());
 await p.getByText('Partida guardada',{exact:true}).first().waitFor();
 await foto(p,'01-partida-antes');
 await p.evaluate(()=>cerrarPanel());
 const r=await estado(p);
 assert.ok(r.triunfo&&r.total===2&&r.garaje.includes(6)&&r.fotos===1&&r.notas.length===1&&r.auto==='Escarabajo azul');
 informe.antes=r;
 const copia=await p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort()
   .filter(k=>/^(?:tallerInventosRemake\.|TallerRemake\.garaje\.v1$|taller\.remake\.)/.test(k))
   .map(k=>[k,localStorage.getItem(k)])));
 const texto=JSON.stringify(copia);
 fs.writeFileSync(path.join(temp,'solo-prueba.json'),texto,{flag:'wx'});
 informe.respaldo={claves:Object.keys(copia).length,sha256:hash(texto)};
 test('Copia manual y reto R01-01 resuelto con la solución de referencia de El tren de papel');
}
async function probar(){
 colocar(anterior);
 await sesion(anterior,crear);
 test('Edge cerrado antes de sustituir la copia de ensayo');
 colocar(actual);
 await sesion(actual,async p=>{
   const r=informe.despues=await estado(p);
   assert.deepEqual(r,informe.antes,'El estado persistente cambió al pasar a '+actual);
   test('Tras actualizar, mismos logros, diseño, imagen, diario, datos heredados y copia manual');
   await p.click('#mapa');
   await p.waitForFunction(()=>document.getElementById('total').innerText.replace(/\s/g,'')==='2/400');
   await foto(p,'02-progreso-despues');
   await p.click('#regreso');
   const sala=await modulo(p,'sala','#actualizarJuego');
   await sala.click('[data-page="2"]');
   const fecha=await p.evaluate(()=>window.readSession('sala.diario.v1',[])[0].fecha);
   await sala.selectOption('#fechaDiario',fecha);
   assert.equal(await sala.locator('#textoDiario').inputValue(),'Hoy aprendí a usar la grúa.');
   assert.equal(await sala.locator('#pruebasDiario,#saveNote,#question').count(),0);
   assert(!(await sala.locator('#page').textContent()).includes(r.notas[0]));
   test('El diario conserva el texto y oculta las notas de experimentos de la versión anterior');
   await volver(p);
   const garage=await modulo(p,0,'#items');
   assert.ok(await garage.evaluate(()=>fotos[0]?.nombre==='Escarabajo azul'&&superada(6)));
   test('La nueva interfaz reconoce el diseño y la misión del Garaje');
   await volver(p);
   const novedades=await modulo(p,'sala','#misionesNuevas');
   await novedades.click('#misionesNuevas');
   await novedades.locator('#panelMisiones[data-fase="inicio"]').waitFor();
   assert.equal(await novedades.locator('#listaMisiones li').count(),0);
   await novedades.click('#cerrarMisiones');
   await volver(p);
   test('La colección nueva se abre sin conexión en una partida heredada');
 });
 await sesion(actual,async p=>{
   const d=informe.reapertura=await estado(p);
   for(const k of ['total','logros','triunfo','fotos','auto','garaje','notas','tren'])assert.deepEqual(d[k],informe.antes[k],k);
   for(const k of Object.keys(d.guardado))if(k!=='TallerRemake.garaje.v1')assert.equal(d.guardado[k],informe.antes.guardado[k],k);
   test('Reapertura en frío sin red y control del avance tras una segunda sesión');
 });
 await sesion(actual,async p=>{
   const recuperado=await estado(p);
   assert.deepEqual(recuperado,informe.antes);
   informe.recuperacionVerificada=true;
   test('Perfil de control vacío, reconstrucción desde las claves sintéticas de '+anterior);
 },true);
 assert.deepEqual(informe.red,[]);
 assert.deepEqual(informe.errores,[]);
 for(const v of Object.keys(versiones))assert.equal(huella(origen[v]),versiones[v]);
 informe.ok=true;
}
probar().catch(e=>{informe.fallo=String(e.stack||e).slice(0,1200);console.error(informe.fallo);process.exitCode=1}).finally(()=>{
 fs.writeFileSync(path.join(evidencia,'conservacion.json'),JSON.stringify(informe,null,2));
 console.log('Resultado',informe.ok,'Ensayo privado',path.basename(temp));
});
