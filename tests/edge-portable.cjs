'use strict';
// Fully isolated test. Leave the installed HTML, the real profile and GitHub untouched.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PW_PATH||'playwright');
const {generateKeyPairSync}=require('node:crypto');
const {publicKey:readPublicKey,pack}=require('../scripts/publish-portable.cjs');
const {version}=require('../package.json'),previous='1.8.0';
const dist=path.resolve(__dirname,'../dist'),captures=path.join(dist,'evidencia-portatil');
const tmp=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'taller-portatil-')));
const sourceFile=path.join(tmp,'Santiago.html'),url=pathToFileURL(sourceFile).href;
const prefix='https://api.github.com/repos/arenascar06/santiago-workstation/';
const releases=prefix+'releases?per_page=100&page=1';
const content=f=>prefix+'contents/'+f+'?ref=taller-portatil-v'+version;
const {privateKey,publicKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
const {kty,crv,x,y}=publicKey.export({format:'jwk'}),temporary={kty,crv,x,y};
function prepare(){
 const src=fs.readFileSync(path.join(dist,'El taller de los inventos de Santiago.html'),'utf8');
 const pin='const clavePortatil='+JSON.stringify(readPublicKey())+';';
 assert.equal(src.split(pin).length,2,'Vuelve a compilar');
 const connections=src.slice(0,2400).match(/connect-src ([^;]+);/)[1].split(' ');
 assert.deepEqual(connections,['http://127.0.0.1:*',prefix+'releases',prefix+'contents/indice.json',
  ...[1,2,3,4,5].map(n=>prefix+'contents/parte'+n+'.bin')]);
 const html=src.replace(pin,()=>'const clavePortatil='+JSON.stringify(temporary)+';');
 const goal='<meta name="taller-version" content="'+version+'">';
 assert.ok(html.includes(goal));
 // Only the test copy's metadata changes so the new button can be tested
 // on a baseline build. A separate test covers migration from earlier releases.
 fs.writeFileSync(sourceFile,html.replace(goal,goal.replace(version,previous)));
 return pack(Buffer.from(html),version,privateKey)
}
const {indice:index,partes:parts}=prepare();
const name='Taller-Santiago-v'+version+'.html';
const offer={draft:false,prerelease:false,tag_name:'v'+version,assets:[{name:name,state:'uploaded',
 browser_download_url:'https://github.com/arenascar06/santiago-workstation/releases/download/v'+version+'/'+name,
 size:index.datos.bytes,digest:'sha256:'+index.datos.sha256}]};
const attempts=[],failures=[];
let mode='sin-red',saved;
async function simulate(route){
 const r=route.request(),u=r.url();
 attempts.push(u);
 if(mode==='sin-red'||r.method()!=='GET'||r.headers().cookie||r.headers().authorization||r.headers().referer||
    u!==releases&&r.headers().accept!=='application/vnd.github.raw+json'){
  failures.push(u);return route.abort()
 }
 const headers={'access-control-allow-origin':'*'};
 if(u===releases){
  const result=structuredClone(offer);
  if(mode==='huella')result.assets[0].digest='sha256:'+'0'.repeat(64);
  return route.fulfill({headers,json:[result]})
 }
 if(u===content('indice.json')){
  if(mode==='redireccion')return route.fulfill({status:302,headers:{...headers,location:'https://example.org/'},body:''});
  const copy=structuredClone(index);
  if(mode==='firma')copy.firma=(copy.firma[0]==='a'?'b':'a')+copy.firma.slice(1);
  return route.fulfill({headers,json:copy})
 }
 const i=parts.findIndex((_,i)=>u===content('parte'+(i+1)+'.bin'));
 if(i<0){failures.push(u);return route.abort()}
 if(mode==='interrumpir')return route.abort('connectionreset');
 const body=mode==='truncar'?parts[i].subarray(0,128):parts[i];
 return route.fulfill({headers,body,contentType:'application/vnd.github.raw+json'})
}
const check=p=>p.evaluate(()=>Object.fromEntries(['misiones-garaje.v1','sala.diario.v1','misiones.v1','manual','expedicion.v1'].map(k=>[k,localStorage.getItem('tallerInventosRemake.'+k)])));
const photo=(p,n)=>p.screenshot({path:path.join(captures,n+'.png'),timeout:20000});
async function boot(p,v){
 await p.waitForFunction(v=>window.actualizaciones?.version===v,v,{timeout:120000});
 assert.ok(await p.evaluate(()=>window.actualizaciones.portatil));
 assert.equal(await p.evaluate(()=>window.actualizaciones.listo()),true);
 assert.equal(await p.evaluate(()=>navigator.onLine),false);
 assert.equal(p.url(),url)
}
async function session(fn){
 const ctx=await chromium.launchPersistentContext(path.join(tmp,'perfil'),{
  channel:'msedge',executablePath:process.env.EDGE_PATH||undefined,chromiumSandbox:true,headless:true,
  offline:true,serviceWorkers:'block',viewport:{width:1366,height:768},args:['--mute-audio','--disable-background-networking','--no-first-run']
 });
 const p=ctx.pages()[0]||await ctx.newPage();
 try{
  p.setDefaultTimeout(25000);
  await ctx.route(/^https?:/,simulate);
  p.on('pageerror',e=>{failures.push(e.message.slice(0,130));console.error(failures.at(-1))});
  p.on('download',()=>failures.push('Descarga del navegador'));
  p.on('popup',()=>failures.push('Ventana extra'));
  await p.goto(url,{timeout:120000});
  await fn(p);
  assert.deepEqual(failures,[])
 }catch(e){
  console.error('Últimas solicitudes',attempts.slice(-5),'Errores',failures);
  console.error(await p.frameLocator('#game').locator('#textoActualizacion').innerText({timeout:1000}).catch(()=>''));
  await photo(p,'error').catch(()=>{});
  throw e
 }finally{await ctx.close()}
}
async function trialRun(){
 fs.mkdirSync(captures,{recursive:true});
 await session(async p=>{
  await boot(p,previous);
  if(await p.locator('#skip').isVisible())await p.click('#skip');
  await p.waitForFunction(()=>document.getElementById('intro').hidden&&!document.getElementById('lab').inert);
  await p.evaluate(()=>{
   openGame(7);award(7,0);home();
   saveSession('misiones-garaje.v1',[6,8]);
   saveSession('expedicion.v1',{ensayo:true});
   saveSession('sala.diario.v1',[{fecha:'2025-03-10',texto:'Hoy aprendí a volar con viento.'}]);
   saveGame();closePanel()
  });
  saved=await check(p);
  assert.ok(Object.values(saved).every(Boolean));
  await p.click('#consola');
  const f=p.frameLocator('#game');
  await f.locator('#actualizarJuego').click();
  assert.equal(attempts.length,0);
  await photo(p,'01-boton');
  const press=()=>f.locator('#buscarActualizacion').click();
  for(const trialRun of ['firma','huella','redireccion','interrumpir','truncar']){
   mode=trialRun;const startPoint=attempts.length;
   await press();
   await f.locator('#buscarActualizacion:visible').waitFor();
   assert.deepEqual(attempts.slice(startPoint),[releases,content('indice.json'),...(['firma','huella','redireccion'].includes(mode)?[]:[content('parte1.bin')])]);
   assert.deepEqual(await check(p),saved);
   assert.ok(await f.locator('#descargaManual').isHidden());
   assert.equal(await p.evaluate(()=>localStorage.getItem('TallerSantiago.actualizacionPendiente.v1')),null)
  }
  console.log('Firma o SHA-256 incorrectos, redirección, desconexión y truncamiento rechazados sin tocar la partida.');
  mode='correcto';const startPoint=attempts.length;
  await press();
  await f.locator('#progresoActualizacion').waitFor({timeout:20000});
  await photo(p,'02-descargando');
  await p.waitForFunction(v=>window.actualizaciones?.version===v,version,{timeout:200000});
  await boot(p,version);
  assert.equal(attempts.length-startPoint,2+parts.length);
  assert.deepEqual(attempts.slice(startPoint),[releases,content('indice.json'),...parts.map((_,i)=>content('parte'+(i+1)+'.bin'))]);
  assert.deepEqual(await check(p),saved);
  assert.equal(await p.evaluate(()=>localStorage.getItem('TallerSantiago.actualizacionPendiente.v1')),null);
  await photo(p,'03-confirmada');
  console.log('Actualización firmada verificada en Edge.',index.datos.bytes,'bytes,',parts.length,'partes. Sin pestañas ni descarga externa.')
 });
 mode='sin-red';
 const requests=attempts.length;
 await session(async p=>{
  await boot(p,version);
  assert.deepEqual(await check(p),saved);
  assert.equal(attempts.length,requests);
  await p.evaluate(()=>openGame(0));await p.frameLocator('#game').locator('#items').waitFor();
  console.log('Arranque en frío offline en la nueva versión. Se conserva el progreso y abre el Garaje.');
  await p.evaluate(()=>new Promise((resolve,reject)=>{
   const req=indexedDB.open('TallerSantiago.portatil.v1');
   req.onsuccess=()=>{
    const tx=req.result.transaction('versiones','readwrite'),table=tx.objectStore('versiones'),query=table.get(location.pathname);
    query.onsuccess=()=>{
     const state=query.result;state.actual.archivo=new Blob(['copia dañada']);table.put(state,location.pathname)
    };
    tx.oncomplete=()=>{req.result.close();resolve()};tx.onabort=()=>reject(Error('Ensayo de corrupción'))
   }
  }))
 });
 await session(async p=>{
  await boot(p,previous);
  assert.deepEqual(await check(p),saved);
  assert.equal(attempts.length,requests);
  console.log('Caché dañada. Regreso a la base de prueba sin tocar los datos y sin conexión.')
 })
}
trialRun().catch(e=>{console.error(e.message,e.stack?.slice(0,550));process.exitCode=1}).finally(()=>{
 if(path.dirname(tmp)===fs.realpathSync(os.tmpdir())&&path.basename(tmp).startsWith('taller-portatil-')&&fs.realpathSync(tmp)===tmp)
  fs.rmSync(tmp,{recursive:true,force:true,maxRetries:4})
});
