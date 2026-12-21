'use strict';
const {build,html,icon}=require('./build.cjs');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {execFileSync,spawnSync}=require('node:child_process');
const {generateKeyPairSync}=require('node:crypto');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'workshop-test-'));
const exe=path.join(dir,'Instalar.exe');
const pagePath=path.join(dir,'Juego','Santiago.html'),profile=path.join(dir,'Partida');
const run=action=>execFileSync(exe,[dir,action],{windowsHide:true,stdio:'inherit',timeout:30000});
function testWindowsSigning(){
 // A failed signing request must not replace the previous installer.
 fs.writeFileSync(exe,'previous');
 const script='const {build,html,icon}=require(process.argv[1]);build(html,icon,process.argv[2])';
 for(const [thumbprint,error] of [['invalid',/Configura TALLER_CERTIFICADO/],['0'.repeat(40),/Falta un certificado/]]){
  const r=spawnSync(process.execPath,['-e',script,require.resolve('./build.cjs'),exe],{
   cwd:dir,windowsHide:true,timeout:30000,encoding:'utf8',
   env:{...process.env,TALLER_CERTIFICADO:thumbprint,TALLER_SELLO_TIEMPO:''}
  });
  assert.ifError(r.error);
  assert.equal(r.status,1);
  assert.match(r.stderr,error);
  assert.equal(fs.readFileSync(exe,'utf8'),'previous');
  assert.deepEqual(fs.readdirSync(dir),[path.basename(exe)])
 }
 console.log('Authenticode · invalid thumbprint or missing certificate preserves the previous installer.')
}
async function testInstallation(){
 testWindowsSigning();
 const {publicKey,privateKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
 build(html,icon,exe,publicKey.export({format:'jwk'}));
 run('install');
 assert(fs.readFileSync(html).equals(fs.readFileSync(pagePath)));
 assert(fs.readFileSync(icon).equals(fs.readFileSync(path.join(dir,'Juego','Taller.ico'))));
 const {chromium}=require(process.env.PW_PATH||'playwright');
 const openGame=async ()=>{
  const ctx=await chromium.launchPersistentContext(profile,{channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true,offline:true,viewport:{width:1366,height:768}});
  await ctx.addInitScript(()=>{try{sessionStorage.setItem('tallerInventosRemake.intro.v2','1')}catch{}});
  const p=ctx.pages()[0]||await ctx.newPage();
  p.setDefaultTimeout(8000);
  await p.goto(require('node:url').pathToFileURL(pagePath).href);
  await p.waitForSelector('#lab');
  await p.waitForFunction(()=>typeof readSession==='function');
  return {ctx,p}
 };
 let ctx,p;
 try{
  ({ctx,p}=await openGame());
  await p.click('[data-viaje="tren"]');
  const f=p.frameLocator('#game');
  await f.locator('#saltarPresentacion').click();
  await f.locator('[data-eleccion="TR01-A"]').click();
  await f.locator('#avanzarHistoria').click();
  await f.locator('[data-banco="R01"]').click();
  await p.frames()[1].evaluate(()=>setValue(currentBook.solucion));
  await ctx.close();ctx=null;
  run('update');
  ({ctx,p}=await openGame());
  const readWins=()=>p.evaluate(()=>readSession('tren.v1',{}).ganados);
  const saved=await readWins();
  assert.equal(saved.length,1);
  assert(await p.evaluate(()=>readSession('tren.v1',{}).presentacionVista));
  await p.click('#disco');
  const backup=await p.evaluate(()=>Object.keys(localStorage).filter(k=>k==='tallerInventosRemake.manual'));
  assert(backup.length,'Missing manual backup');
  await ctx.close();ctx=null;
  run('remove');
  assert(!fs.existsSync(pagePath));
  for(const location of ['Desktop','StartMenu'])assert.equal(fs.readdirSync(path.join(dir,location)).length,0);
  run('install');
  ({ctx,p}=await openGame());
  assert.deepEqual(await readWins(),saved);
  assert(await p.evaluate(k=>!!localStorage.getItem(k),backup[0]));
  await ctx.close();ctx=null;
  await require('./test-update.cjs')(chromium,pagePath,profile,privateKey);
  console.log('Verified desktop and Start shortcuts, installation, autosave, manual backup, update and reinstallation in Edge offline.');
 }finally{if(ctx)await ctx.close()}
}
testInstallation().finally(()=>{
 const start=path.join(os.tmpdir(),'workshop-test-');
 if(dir.startsWith(start)&&path.dirname(dir)===path.dirname(start))fs.rmSync(dir,{recursive:true,force:true,maxRetries:4,retryDelay:400})
}).catch(e=>{console.error(e.stack?.slice(0,900));process.exitCode=1});
