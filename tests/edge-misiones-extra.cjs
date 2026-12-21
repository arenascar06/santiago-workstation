'use strict';
// Edge en un perfil desechable, con GitHub simulado. Sin red, instalación ni claves en disco.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {generateKeyPairSync}=require('node:crypto'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{chromium}=require(process.env.PW_PATH||'playwright');
const {firmar}=require('../scripts/misiones.cjs');
const inicio=require('../misiones/catalogo.json').misiones.find(m=>m.id==='faro-nevado');
const segundo={...inicio,id:'nieve-dos',titulo:'Otra luz en la nieve',segundos:27};
const dist=path.resolve(__dirname,'../dist');
const evidencia=path.join(dist,'evidencia-misiones');
const url='https://api.github.com/repos/arenascar06/santiago-workstation/releases?per_page=100&page=';
const carpeta=fs.mkdtempSync(path.join(os.tmpdir(),'taller-prueba-'));
const juego=path.join(carpeta,'Santiago.html'),perfil=path.join(carpeta,'Edge');
const {privateKey,publicKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
const pub=publicKey.export({format:'jwk'});
const paquete=(revision,...misiones)=>firmar({revision,misiones},privateKey,pub);
const intentos=[],errores=[];
let canal,antes,marca;
const captura=(p,n)=>p.screenshot({path:path.join(evidencia,n+'.png'),timeout:15000});
const estado=p=>p.evaluate(()=>misionesExtra.estado());
const partida=p=>p.evaluate(()=>[totalGanados(),...['misiones-garaje.v1','sala.diario.v1','expedicion.v1','manual','misiones.v1'].map(k=>localStorage.getItem('tallerInventosRemake.'+k))]);
async function abrir(p){
 await p.click('#consola');
 const sala=p.frameLocator('#game');
 await sala.locator('#misionesNuevas').click();
 await sala.locator('#panelMisiones[data-fase=inicio]').waitFor();
 return sala
}
async function sesion(fn){
 const ctx=await chromium.launchPersistentContext(perfil,{channel:'msedge',executablePath:process.env.EDGE_PATH||undefined,
  chromiumSandbox:true,headless:true,offline:true,serviceWorkers:'block',viewport:{width:1366,height:768},
  args:['--disable-background-networking','--mute-audio','--no-first-run']});
 const p=ctx.pages()[0]||await ctx.newPage();
 p.setDefaultTimeout(30000);
 p.on('pageerror',e=>errores.push(String(e).slice(0,180)));
 try{
  await ctx.route(/^https?:/,async r=>{
   const peticion=r.request(),destino=peticion.url();
   intentos.push(destino);
   if(![url+1,url+2].includes(destino)||peticion.method()!=='GET'||peticion.headers().cookie||peticion.headers().referer){
    errores.push('Solicitud inesperada');return r.abort()
   }
   if(!canal)return r.abort('internetdisconnected');
   const json=destino===url+1?Array(100).fill({draft:true}):[canal];
   await r.fulfill({json,headers:{'access-control-allow-origin':'*'}})
  });
  await p.goto(pathToFileURL(juego).href,{timeout:120000});
  await p.waitForFunction(()=>window.actualizaciones?.portatil===true);
  assert.equal(await p.evaluate(()=>window.actualizaciones.listo()),true);
  await p.locator('#skip:visible,#lab:visible').first().waitFor();
  if(await p.locator('#skip').isVisible())await p.click('#skip');
  await p.waitForFunction(()=>document.getElementById('intro').hidden&&!document.getElementById('lab').inert);
  assert.equal(await p.evaluate(()=>navigator.onLine),false);
  await fn(p);
  assert.deepEqual(errores,[])
 }catch(e){
  console.error(errores,await p.frameLocator('#game').locator('body').innerText({timeout:1000}).then(t=>t.slice(-500)).catch(()=>''));
  await captura(p,'error').catch(()=>{});
  throw e
 }finally{await ctx.close()}
}
async function probar(){
 fs.mkdirSync(evidencia,{recursive:true});
 const html=fs.readFileSync(path.join(dist,'El taller de los inventos de Santiago.html'),'utf8');
 const original='const publica='+JSON.stringify(require('../scripts/clave-publica.cjs')())+';';
 assert.equal(html.split(original).length,2,'Compila antes de probar.');
 const anterior='const clavePortatil='+JSON.stringify(require('../scripts/publicar-portatil.cjs').publica())+';';
 assert.equal(html.split(anterior).length,2);
 const clave=generateKeyPairSync('ec',{namedCurve:'prime256v1'}).publicKey.export({format:'jwk'});
 fs.writeFileSync(juego,html.replace(original,()=>'const publica='+JSON.stringify(pub)+';')
  .replace(anterior,()=>'const clavePortatil='+JSON.stringify(clave)+';'));
 const uno=await paquete(1,inicio),dos=await paquete(2,inicio,segundo);
 await sesion(async p=>{
  await p.evaluate(()=>{
   openGame(7);award(7,0);home();
   saveSession('misiones-garaje.v1',[6,8]);
   saveSession('expedicion.v1',{prueba:'expedición'});
   saveSession('sala.diario.v1',[{fecha:'2025-03-10',texto:'Hoy probé mis ruedas en la nieve.'}]);
   guardarPartida();cerrarPanel()
  });
  antes=await partida(p);
  assert.equal(antes[0],3);assert.ok(antes.slice(1).every(Boolean));
  const s=await abrir(p);
  assert.deepEqual(intentos,[]);
  const fase=f=>s.locator('#panelMisiones[data-fase="'+f+'"]').waitFor();
  canal={...uno,body:uno.body.replace(/^TALLER1\../,'TALLER1.Z')};
  await s.locator('#buscarMisiones').click();await fase('error');
  assert.equal((await estado(p)).revision,0);
  canal=uno;
  await s.locator('#buscarMisiones').click();await fase('oferta');
  await s.locator('#cancelarMisiones').click();await fase('inicio');
  assert.equal((await estado(p)).revision,0);
  await s.locator('#buscarMisiones').click();await fase('oferta');
  await s.locator('#descargarMisiones').click();await fase('guardadas');
  assert.deepEqual(intentos,[url+1,url+2,url+1,url+2,url+1,url+2]);
  assert.deepEqual(await partida(p),antes);
  await captura(p,'01-sala');
  console.log('Catálogo simulado, paginación, rechazo de alteraciones, cancelación y descarga verificados.');
  await s.locator('#buscarMisiones').click();await fase('alDia');
  canal=null;
  await s.locator('#buscarMisiones').click();await fase('error');
  await s.locator('[data-mision-extra="faro-nevado"]').click();
  const g=p.frameLocator('#game');
  await g.locator('#app[data-extra="faro-nevado"]').waitFor();
  assert.equal(await g.locator('#expedicion').count(),0);
  for(const [familia,i] of [['cabina',1],['ruedas',2],['extra',3]]){
   await g.locator('.tab[data-familia="'+familia+'"]').click();
   await g.locator('.item[data-indice="'+i+'"]').click()
  }
  await captura(p,'02-garaje');
  await g.locator('#test').click();
  await g.locator('.zone[data-act=ir4]').click();
  await g.locator('#guardadoExtra[data-estado="guardado"]').waitFor({timeout:90000});
  await captura(p,'03-meta');
  await g.locator('[data-act="inicioExtra"]').click();
  await p.locator('#game').waitFor({state:'hidden'});
  assert.equal((await estado(p)).misiones[0].completada,true);
  assert.deepEqual(await partida(p),antes);
  console.log('Misión jugada en el Garaje sin red. Guardado independiente y partida original intacta.');
  const sala=await abrir(p);
  const importar=registro=>sala.locator('#archivoMisiones').setInputFiles({name:'taller-misiones.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(registro))});
  await importar(dos);await fase('oferta');
  await sala.locator('#descargarMisiones').click();await fase('guardadas');
  await importar(uno);await fase('error');
  await importar(await paquete(3,segundo));await fase('error');
  assert.equal((await estado(p)).revision,2);
  assert.ok(await p.evaluate(()=>guardarViaje()&&reintentarGuardado()));
  marca=await p.evaluate(()=>respaldo.preparar(actualizaciones.version,actualizaciones.version));
  assert.ok(marca);
  assert.equal(await p.evaluate(()=>localStorage.getItem('TallerSantiago.actualizacionPendiente.v1')),marca);
  console.log('Importación local, revisión anterior, catálogo recortado y copia previa comprobados.')
 });
 const n=intentos.length;
 await sesion(async p=>{
  // Al iniciar con clave portátil, listo() valida la partida y cierra la marca.
  assert.equal(await p.evaluate(()=>localStorage.getItem('TallerSantiago.actualizacionPendiente.v1')),null);
  assert.equal(await p.evaluate(()=>respaldo.comprobar(actualizaciones.version)),null);
  assert.equal((await p.evaluate(()=>respaldo.estado())).disponible,true);
  const s=await abrir(p);
  assert.equal(await s.locator('#avanceMisiones').textContent(),'1 de 2 superadas');
  await captura(p,'04-reapertura');
  assert.deepEqual(await partida(p),antes);
  assert.equal(intentos.length,n);
  console.log('Segundo inicio de Edge sin conexión, logros, diario y misiones conservados. Cero solicitudes al reabrir.')
  await s.locator('#cerrarMisiones').click();
  await p.evaluate(()=>saveSession('misiones-garaje.v1',[6,8,11]));
  await s.locator('#actualizarJuego').click();
  await s.locator('#mostrarRespaldo').click();
  await s.locator('#cancelarRespaldo').click();
  assert.equal((await partida(p))[1],'[6,8,11]');
  await s.locator('#mostrarRespaldo').click();
  await Promise.all([p.waitForEvent('load',{timeout:120000}),s.locator('#confirmarRespaldo').click()]);
  await p.waitForFunction(()=>window.actualizaciones?.portatil===true);
  assert.equal(await p.evaluate(()=>window.actualizaciones.listo()),true);
  assert.deepEqual(await partida(p),antes);
  assert.equal((await estado(p)).misiones[0].completada,true);
  assert.equal(intentos.length,n);
  console.log('Recuperación cancelada y luego confirmada desde la Sala. La copia manual y la victoria adicional siguen disponibles.')
 })
}
probar().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{
 const temporal=path.resolve(os.tmpdir());
 if(path.dirname(carpeta)===temporal&&path.basename(carpeta).startsWith('taller-prueba-')&&fs.realpathSync(carpeta)===carpeta)
  fs.rmSync(carpeta,{recursive:true,force:true,maxRetries:4})
});
