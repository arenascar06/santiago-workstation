'use strict';
// Run Edge in a disposable profile with mock GitHub responses. No network, installation or keys on disk.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {generateKeyPairSync}=require('node:crypto'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{chromium}=require(process.env.PW_PATH||'playwright');
const {signData}=require('../scripts/missions.cjs');
const startPoint=require('../misiones/catalogo.json').misiones.find(m=>m.id==='faro-nevado');
const second={...startPoint,id:'nieve-dos',titulo:'Otra luz en la nieve',segundos:27};
const dist=path.resolve(__dirname,'../dist');
const evidence=path.join(dist,'evidencia-misiones');
const url='https://api.github.com/repos/arenascar06/santiago-workstation/releases?per_page=100&page=';
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'taller-prueba-'));
const game=path.join(folder,'Santiago.html'),profile=path.join(folder,'Edge');
const {privateKey,publicKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
const pub=publicKey.export({format:'jwk'});
const bundle=(revision,...missions)=>signData({revision,misiones:missions},privateKey,pub);
const attempts=[],errors=[];
let channel,before,marker;
const capture=(p,n)=>p.screenshot({path:path.join(evidence,n+'.png'),timeout:15000});
const state=p=>p.evaluate(()=>misionesExtra.estado());
const gameSave=p=>p.evaluate(()=>[totalWon(),...['misiones-garaje.v1','sala.diario.v1','expedicion.v1','manual','misiones.v1'].map(k=>localStorage.getItem('tallerInventosRemake.'+k))]);
async function openPanel(p){
 await p.click('#consola');
 const room=p.frameLocator('#game');
 await room.locator('#misionesNuevas').click();
 await room.locator('#panelMisiones[data-fase=inicio]').waitFor();
 return room
}
async function session(fn){
 const ctx=await chromium.launchPersistentContext(profile,{channel:'msedge',executablePath:process.env.EDGE_PATH||undefined,
  chromiumSandbox:true,headless:true,offline:true,serviceWorkers:'block',viewport:{width:1366,height:768},
  args:['--disable-background-networking','--mute-audio','--no-first-run']});
 const p=ctx.pages()[0]||await ctx.newPage();
 p.setDefaultTimeout(30000);
 p.on('pageerror',e=>errors.push(String(e).slice(0,180)));
 try{
  await ctx.route(/^https?:/,async r=>{
   const queryRequest=r.request(),destination=queryRequest.url();
   attempts.push(destination);
   if(![url+1,url+2].includes(destination)||queryRequest.method()!=='GET'||queryRequest.headers().cookie||queryRequest.headers().referer){
    errors.push('Solicitud inesperada');return r.abort()
   }
   if(!channel)return r.abort('internetdisconnected');
   const json=destination===url+1?Array(100).fill({draft:true}):[channel];
   await r.fulfill({json,headers:{'access-control-allow-origin':'*'}})
  });
  await p.goto(pathToFileURL(game).href,{timeout:120000});
  await p.waitForFunction(()=>window.actualizaciones?.portatil===true);
  assert.equal(await p.evaluate(()=>window.actualizaciones.listo()),true);
  await p.locator('#skip:visible,#lab:visible').first().waitFor();
  if(await p.locator('#skip').isVisible())await p.click('#skip');
  await p.waitForFunction(()=>document.getElementById('intro').hidden&&!document.getElementById('lab').inert);
  assert.equal(await p.evaluate(()=>navigator.onLine),false);
  await fn(p);
  assert.deepEqual(errors,[])
 }catch(e){
  console.error(errors,await p.frameLocator('#game').locator('body').innerText({timeout:1000}).then(t=>t.slice(-500)).catch(()=>''));
  await capture(p,'error').catch(()=>{});
  throw e
 }finally{await ctx.close()}
}
async function tryOut(){
 fs.mkdirSync(evidence,{recursive:true});
 const html=fs.readFileSync(path.join(dist,'El taller de los inventos de Santiago.html'),'utf8');
 const original='const publica='+JSON.stringify(require('../scripts/public-key.cjs')())+';';
 assert.equal(html.split(original).length,2,'Compila antes de probar.');
 const previous='const clavePortatil='+JSON.stringify(require('../scripts/publish-portable.cjs').publicKey())+';';
 assert.equal(html.split(previous).length,2);
 const fieldKey=generateKeyPairSync('ec',{namedCurve:'prime256v1'}).publicKey.export({format:'jwk'});
 fs.writeFileSync(game,html.replace(original,()=>'const publica='+JSON.stringify(pub)+';')
  .replace(previous,()=>'const clavePortatil='+JSON.stringify(fieldKey)+';'));
 const one=await bundle(1,startPoint),two=await bundle(2,startPoint,second);
 await session(async p=>{
  await p.evaluate(()=>{
   openGame(7);award(7,0);home();
   saveSession('misiones-garaje.v1',[6,8]);
   saveSession('expedicion.v1',{prueba:'expedición'});
   saveSession('sala.diario.v1',[{fecha:'2025-03-10',texto:'Hoy probé mis ruedas en la nieve.'}]);
   saveGame();closePanel()
  });
  before=await gameSave(p);
  assert.equal(before[0],3);assert.ok(before.slice(1).every(Boolean));
  const s=await openPanel(p);
  assert.deepEqual(attempts,[]);
  const phase=f=>s.locator('#panelMisiones[data-fase="'+f+'"]').waitFor();
  channel={...one,body:one.body.replace(/^TALLER1\../,'TALLER1.Z')};
  await s.locator('#buscarMisiones').click();await phase('error');
  assert.equal((await state(p)).revision,0);
  channel=one;
  await s.locator('#buscarMisiones').click();await phase('oferta');
  await s.locator('#cancelarMisiones').click();await phase('inicio');
  assert.equal((await state(p)).revision,0);
  await s.locator('#buscarMisiones').click();await phase('oferta');
  await s.locator('#descargarMisiones').click();await phase('guardadas');
  assert.deepEqual(attempts,[url+1,url+2,url+1,url+2,url+1,url+2]);
  assert.deepEqual(await gameSave(p),before);
  await capture(p,'01-sala');
  console.log('Catálogo simulado, paginación, rechazo de alteraciones, cancelación y descarga verificados.');
  await s.locator('#buscarMisiones').click();await phase('alDia');
  channel=null;
  await s.locator('#buscarMisiones').click();await phase('error');
  await s.locator('[data-mision-extra="faro-nevado"]').click();
  const g=p.frameLocator('#game');
  await g.locator('#app[data-extra="faro-nevado"]').waitFor();
  assert.equal(await g.locator('#expedicion').count(),0);
  for(const [family,i] of [['cabina',1],['ruedas',2],['extra',3]]){
   await g.locator('.tab[data-familia="'+family+'"]').click();
   await g.locator('.item[data-indice="'+i+'"]').click()
  }
  await capture(p,'02-garaje');
  await g.locator('#test').click();
  await g.locator('.zone[data-act=ir4]').click();
  await g.locator('#guardadoExtra[data-estado="guardado"]').waitFor({timeout:90000});
  await capture(p,'03-meta');
  await g.locator('[data-act="inicioExtra"]').click();
  await p.locator('#game').waitFor({state:'hidden'});
  assert.equal((await state(p)).misiones[0].completada,true);
  assert.deepEqual(await gameSave(p),before);
  console.log('Misión jugada en el Garaje sin red. Guardado independiente y partida original intacta.');
  const room=await openPanel(p);
  const importData=record=>room.locator('#archivoMisiones').setInputFiles({name:'taller-misiones.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(record))});
  await importData(two);await phase('oferta');
  await room.locator('#descargarMisiones').click();await phase('guardadas');
  await importData(one);await phase('error');
  await importData(await bundle(3,second));await phase('error');
  assert.equal((await state(p)).revision,2);
  assert.ok(await p.evaluate(()=>saveJourney()&&retrySaved()));
  marker=await p.evaluate(()=>backup.preparar(actualizaciones.version,actualizaciones.version));
  assert.ok(marker);
  assert.equal(await p.evaluate(()=>localStorage.getItem('TallerSantiago.actualizacionPendiente.v1')),marker);
  console.log('Importación local, revisión anterior, catálogo recortado y copia previa comprobados.')
 });
 const n=attempts.length;
 await session(async p=>{
  // On startup with a portable key, listo() validates the save and clears the marker.
  assert.equal(await p.evaluate(()=>localStorage.getItem('TallerSantiago.actualizacionPendiente.v1')),null);
  assert.equal(await p.evaluate(()=>backup.comprobar(actualizaciones.version)),null);
  assert.equal((await p.evaluate(()=>backup.estado())).disponible,true);
  const s=await openPanel(p);
  assert.equal(await s.locator('#avanceMisiones').textContent(),'1 de 2 superadas');
  await capture(p,'04-reapertura');
  assert.deepEqual(await gameSave(p),before);
  assert.equal(attempts.length,n);
  console.log('Segundo inicio de Edge sin conexión, logros, diario y misiones conservados. Cero solicitudes al reabrir.')
  await s.locator('#cerrarMisiones').click();
  await p.evaluate(()=>saveSession('misiones-garaje.v1',[6,8,11]));
  await s.locator('#actualizarJuego').click();
  await s.locator('#mostrarRespaldo').click();
  await s.locator('#cancelarRespaldo').click();
  assert.equal((await gameSave(p))[1],'[6,8,11]');
  await s.locator('#mostrarRespaldo').click();
  await Promise.all([p.waitForEvent('load',{timeout:120000}),s.locator('#confirmarRespaldo').click()]);
  await p.waitForFunction(()=>window.actualizaciones?.portatil===true);
  assert.equal(await p.evaluate(()=>window.actualizaciones.listo()),true);
  assert.deepEqual(await gameSave(p),before);
  assert.equal((await state(p)).misiones[0].completada,true);
  assert.equal(attempts.length,n);
  console.log('Recuperación cancelada y luego confirmada desde la Sala. La copia manual y la victoria adicional siguen disponibles.')
 })
}
tryOut().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{
 const temporary=path.resolve(os.tmpdir());
 if(path.dirname(folder)===temporary&&path.basename(folder).startsWith('taller-prueba-')&&fs.realpathSync(folder)===folder)
  fs.rmSync(folder,{recursive:true,force:true,maxRetries:4})
});
