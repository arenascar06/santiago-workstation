'use strict';
const {compilar,html,icono}=require('./crear.cjs');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'taller-prueba-'));
const exe=path.join(dir,'Instalar.exe');
const pagina=path.join(dir,'Juego','Santiago.html'),perfil=path.join(dir,'Partida');
const ejecutar=accion=>execFileSync(exe,[dir,accion],{windowsHide:true,stdio:'inherit',timeout:30000});
async function probar(){
 compilar(html,icono,exe,true);
 ejecutar('instalar');
 assert(fs.readFileSync(html).equals(fs.readFileSync(pagina)));
 assert(fs.readFileSync(icono).equals(fs.readFileSync(path.join(dir,'Juego','Taller.ico'))));
 const {chromium}=require(process.env.PW_PATH||'playwright');
 const abrir=async ()=>{
  const ctx=await chromium.launchPersistentContext(perfil,{channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true,offline:true,viewport:{width:1366,height:768}});
  await ctx.addInitScript(()=>{try{sessionStorage.setItem('tallerInventosRemake.intro.v2','1')}catch{}});
  const p=ctx.pages()[0]||await ctx.newPage();
  p.setDefaultTimeout(8000);
  await p.goto(require('node:url').pathToFileURL(pagina).href);
  await p.waitForSelector('#lab');
  await p.waitForFunction(()=>typeof readSession==='function');
  return {ctx,p}
 };
 let ctx,p;
 try{
  ({ctx,p}=await abrir());
  await p.click('[data-viaje="tren"]');
  const f=p.frameLocator('#game');
  await f.locator('#saltarPresentacion').click();
  await f.locator('[data-eleccion="TR01-A"]').click();
  await f.locator('#avanzarHistoria').click();
  await f.locator('[data-banco="R01"]').click();
  await p.frames()[1].evaluate(()=>poner(actualLibro.solucion));
  await ctx.close();ctx=null;
  ejecutar('actualizar');
  ({ctx,p}=await abrir());
  const leido=()=>p.evaluate(()=>readSession('tren.v1',{}).ganados);
  const guardado=await leido();
  assert.equal(guardado.length,1);
  assert(await p.evaluate(()=>readSession('tren.v1',{}).presentacionVista));
  await p.click('#disco');
  const copia=await p.evaluate(()=>Object.keys(localStorage).filter(k=>k==='tallerInventosRemake.manual'));
  assert(copia.length,'Falta la copia manual');
  await ctx.close();ctx=null;
  ejecutar('quitar');
  assert(!fs.existsSync(pagina));
  for(const lugar of ['Escritorio','Inicio'])assert.equal(fs.readdirSync(path.join(dir,lugar)).length,0);
  ejecutar('instalar');
  ({ctx,p}=await abrir());
  assert.deepEqual(await leido(),guardado);
  assert(await p.evaluate(k=>!!localStorage.getItem(k),copia[0]));
  await ctx.close();ctx=null;
  await require('./probar-actualizacion.cjs')(chromium,pagina,perfil);
  console.log('Accesos de escritorio e Inicio, instalación, autoguardado, copia manual, actualización y reinstalación en Edge sin conexión comprobados.');
 }finally{if(ctx)await ctx.close()}
}
probar().finally(()=>{
 const inicio=path.join(os.tmpdir(),'taller-prueba-');
 if(dir.startsWith(inicio)&&path.dirname(dir)===path.dirname(inicio))fs.rmSync(dir,{recursive:true,force:true,maxRetries:4,retryDelay:400})
}).catch(e=>{console.error(e.stack?.slice(0,900));process.exitCode=1});
