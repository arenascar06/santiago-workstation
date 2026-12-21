'use strict';
// Ensayo completamente aislado. El HTML instalado, el perfil real y GitHub no se tocan.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PW_PATH||'playwright');
const {generateKeyPairSync}=require('node:crypto');
const {publica,empaquetar}=require('../scripts/publicar-portatil.cjs');
const {version}=require('../package.json'),anterior='1.8.0';
const dist=path.resolve(__dirname,'../dist'),capturas=path.join(dist,'evidencia-portatil');
const tmp=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'taller-portatil-')));
const archivo=path.join(tmp,'Santiago.html'),url=pathToFileURL(archivo).href;
const prefijo='https://api.github.com/repos/arenascar06/santiago-workstation/';
const releases=prefijo+'releases?per_page=100&page=1';
const contenido=f=>prefijo+'contents/'+f+'?ref=taller-portatil-v'+version;
const {privateKey,publicKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
const {kty,crv,x,y}=publicKey.export({format:'jwk'}),temporal={kty,crv,x,y};
function preparar(){
 const src=fs.readFileSync(path.join(dist,'El taller de los inventos de Santiago.html'),'utf8');
 const pin='const clavePortatil='+JSON.stringify(publica())+';';
 assert.equal(src.split(pin).length,2,'Vuelve a compilar');
 const conexiones=src.slice(0,2400).match(/connect-src ([^;]+);/)[1].split(' ');
 assert.deepEqual(conexiones,['http://127.0.0.1:*',prefijo+'releases',prefijo+'contents/indice.json',
  ...[1,2,3,4,5].map(n=>prefijo+'contents/parte'+n+'.bin')]);
 const html=src.replace(pin,()=>'const clavePortatil='+JSON.stringify(temporal)+';');
 const meta='<meta name="taller-version" content="'+version+'">';
 assert.ok(html.includes(meta));
 // Únicamente cambia el metadato de la copia de prueba para poder ejercer
 // el botón nuevo en una base de ensayo. La migración histórica se prueba aparte.
 fs.writeFileSync(archivo,html.replace(meta,meta.replace(version,anterior)));
 return empaquetar(Buffer.from(html),version,privateKey)
}
const {indice,partes}=preparar();
const nombre='Taller-Santiago-v'+version+'.html';
const oferta={draft:false,prerelease:false,tag_name:'v'+version,assets:[{name:nombre,state:'uploaded',
 browser_download_url:'https://github.com/arenascar06/santiago-workstation/releases/download/v'+version+'/'+nombre,
 size:indice.datos.bytes,digest:'sha256:'+indice.datos.sha256}]};
const intentos=[],fallos=[];
let modo='sin-red',guardado;
async function simular(route){
 const r=route.request(),u=r.url();
 intentos.push(u);
 if(modo==='sin-red'||r.method()!=='GET'||r.headers().cookie||r.headers().authorization||r.headers().referer||
    u!==releases&&r.headers().accept!=='application/vnd.github.raw+json'){
  fallos.push(u);return route.abort()
 }
 const headers={'access-control-allow-origin':'*'};
 if(u===releases){
  const resultado=structuredClone(oferta);
  if(modo==='huella')resultado.assets[0].digest='sha256:'+'0'.repeat(64);
  return route.fulfill({headers,json:[resultado]})
 }
 if(u===contenido('indice.json')){
  if(modo==='redireccion')return route.fulfill({status:302,headers:{...headers,location:'https://example.org/'},body:''});
  const copia=structuredClone(indice);
  if(modo==='firma')copia.firma=(copia.firma[0]==='a'?'b':'a')+copia.firma.slice(1);
  return route.fulfill({headers,json:copia})
 }
 const i=partes.findIndex((_,i)=>u===contenido('parte'+(i+1)+'.bin'));
 if(i<0){fallos.push(u);return route.abort()}
 if(modo==='interrumpir')return route.abort('connectionreset');
 const body=modo==='truncar'?partes[i].subarray(0,128):partes[i];
 return route.fulfill({headers,body,contentType:'application/vnd.github.raw+json'})
}
const comprobar=p=>p.evaluate(()=>Object.fromEntries(['misiones-garaje.v1','sala.diario.v1','misiones.v1','manual','expedicion.v1'].map(k=>[k,localStorage.getItem('tallerInventosRemake.'+k)])));
const foto=(p,n)=>p.screenshot({path:path.join(capturas,n+'.png'),timeout:20000});
async function arrancar(p,v){
 await p.waitForFunction(v=>window.actualizaciones?.version===v,v,{timeout:120000});
 assert.ok(await p.evaluate(()=>window.actualizaciones.portatil));
 assert.equal(await p.evaluate(()=>window.actualizaciones.listo()),true);
 assert.equal(await p.evaluate(()=>navigator.onLine),false);
 assert.equal(p.url(),url)
}
async function sesion(fn){
 const ctx=await chromium.launchPersistentContext(path.join(tmp,'perfil'),{
  channel:'msedge',executablePath:process.env.EDGE_PATH||undefined,chromiumSandbox:true,headless:true,
  offline:true,serviceWorkers:'block',viewport:{width:1366,height:768},args:['--mute-audio','--disable-background-networking','--no-first-run']
 });
 const p=ctx.pages()[0]||await ctx.newPage();
 try{
  p.setDefaultTimeout(25000);
  await ctx.route(/^https?:/,simular);
  p.on('pageerror',e=>{fallos.push(e.message.slice(0,130));console.error(fallos.at(-1))});
  p.on('download',()=>fallos.push('Descarga del navegador'));
  p.on('popup',()=>fallos.push('Ventana extra'));
  await p.goto(url,{timeout:120000});
  await fn(p);
  assert.deepEqual(fallos,[])
 }catch(e){
  console.error('Últimas solicitudes',intentos.slice(-5),'Errores',fallos);
  console.error(await p.frameLocator('#game').locator('#textoActualizacion').innerText({timeout:1000}).catch(()=>''));
  await foto(p,'error').catch(()=>{});
  throw e
 }finally{await ctx.close()}
}
async function prueba(){
 fs.mkdirSync(capturas,{recursive:true});
 await sesion(async p=>{
  await arrancar(p,anterior);
  if(await p.locator('#skip').isVisible())await p.click('#skip');
  await p.waitForFunction(()=>document.getElementById('intro').hidden&&!document.getElementById('lab').inert);
  await p.evaluate(()=>{
   openGame(7);award(7,0);home();
   saveSession('misiones-garaje.v1',[6,8]);
   saveSession('expedicion.v1',{ensayo:true});
   saveSession('sala.diario.v1',[{fecha:'2025-03-10',texto:'Hoy aprendí a volar con viento.'}]);
   guardarPartida();cerrarPanel()
  });
  guardado=await comprobar(p);
  assert.ok(Object.values(guardado).every(Boolean));
  await p.click('#consola');
  const f=p.frameLocator('#game');
  await f.locator('#actualizarJuego').click();
  assert.equal(intentos.length,0);
  await foto(p,'01-boton');
  const pulsar=()=>f.locator('#buscarActualizacion').click();
  for(const prueba of ['firma','huella','redireccion','interrumpir','truncar']){
   modo=prueba;const inicio=intentos.length;
   await pulsar();
   await f.locator('#buscarActualizacion:visible').waitFor();
   assert.deepEqual(intentos.slice(inicio),[releases,contenido('indice.json'),...(['firma','huella','redireccion'].includes(modo)?[]:[contenido('parte1.bin')])]);
   assert.deepEqual(await comprobar(p),guardado);
   assert.ok(await f.locator('#descargaManual').isHidden());
   assert.equal(await p.evaluate(()=>localStorage.getItem('TallerSantiago.actualizacionPendiente.v1')),null)
  }
  console.log('Firma o SHA-256 incorrectos, redirección, desconexión y truncamiento rechazados sin tocar la partida.');
  modo='correcto';const inicio=intentos.length;
  await pulsar();
  await f.locator('#progresoActualizacion').waitFor({timeout:20000});
  await foto(p,'02-descargando');
  await p.waitForFunction(v=>window.actualizaciones?.version===v,version,{timeout:200000});
  await arrancar(p,version);
  assert.equal(intentos.length-inicio,2+partes.length);
  assert.deepEqual(intentos.slice(inicio),[releases,contenido('indice.json'),...partes.map((_,i)=>contenido('parte'+(i+1)+'.bin'))]);
  assert.deepEqual(await comprobar(p),guardado);
  assert.equal(await p.evaluate(()=>localStorage.getItem('TallerSantiago.actualizacionPendiente.v1')),null);
  await foto(p,'03-confirmada');
  console.log('Actualización firmada verificada en Edge.',indice.datos.bytes,'bytes,',partes.length,'partes. Sin pestañas ni descarga externa.')
 });
 modo='sin-red';
 const solicitudes=intentos.length;
 await sesion(async p=>{
  await arrancar(p,version);
  assert.deepEqual(await comprobar(p),guardado);
  assert.equal(intentos.length,solicitudes);
  await p.evaluate(()=>openGame(0));await p.frameLocator('#game').locator('#items').waitFor();
  console.log('Arranque en frío offline en la nueva versión. Se conserva el progreso y abre el Garaje.');
  await p.evaluate(()=>new Promise((resolve,reject)=>{
   const req=indexedDB.open('TallerSantiago.portatil.v1');
   req.onsuccess=()=>{
    const tx=req.result.transaction('versiones','readwrite'),tabla=tx.objectStore('versiones'),consulta=tabla.get(location.pathname);
    consulta.onsuccess=()=>{
     const estado=consulta.result;estado.actual.archivo=new Blob(['copia dañada']);tabla.put(estado,location.pathname)
    };
    tx.oncomplete=()=>{req.result.close();resolve()};tx.onabort=()=>reject(Error('Ensayo de corrupción'))
   }
  }))
 });
 await sesion(async p=>{
  await arrancar(p,anterior);
  assert.deepEqual(await comprobar(p),guardado);
  assert.equal(intentos.length,solicitudes);
  console.log('Caché dañada. Regreso a la base de prueba sin tocar los datos y sin conexión.')
 })
}
prueba().catch(e=>{console.error(e.message,e.stack?.slice(0,550));process.exitCode=1}).finally(()=>{
 if(path.dirname(tmp)===fs.realpathSync(os.tmpdir())&&path.basename(tmp).startsWith('taller-portatil-')&&fs.realpathSync(tmp)===tmp)
  fs.rmSync(tmp,{recursive:true,force:true,maxRetries:4})
});
