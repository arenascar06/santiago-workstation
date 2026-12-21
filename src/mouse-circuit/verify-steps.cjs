'use strict';
// node mouse-circuit/verify-steps.cjs <game.html> <report.json>
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||'playwright');
const [game,destination]=process.argv.slice(2);
assert(path.isAbsolute(game)&&path.isAbsolute(destination),'Indica dos rutas absolutas.');
assert(/\.html$/i.test(game)&&/\.json$/i.test(destination));
const pieces='ascensor muelle bajada tunel tubo corte helio canon ducha camara'.split(' ');
const names='Ascensor Muelle Bajada Túnel Tubo Peluquería Helio Cañón Lavado Cámara'.split(' ');
const costs=[5,8,8,11,16,19,23,29,31,33];
const report={juego:path.basename(game),resoluciones:[],
 metodo:'Edge sin conexión. Clics en la interfaz y observación por fotograma del ratón, la cámara, los efectos y las estaciones del SVG superior. El reloj del juego corre a velocidad normal.'};

// Observe the track rendering without calling the simulator or overriding its clock.
function observe(){
 const el=k=>document.getElementById(k);
 window.tramos=[];
 function measure(){
  requestAnimationFrame(measure);
  const fx=el('effect'),i=Number(fx?.dataset.index);
  if(!Number.isInteger(i))return;
  const traveler=el('traveller'),m=traveler.transform.baseVal.getItem(0).matrix;
  const x=m.e,y=m.f,camera=el('viaCircuito').transform.baseVal.getItem(0).matrix.e;
  const r=traveler.getBoundingClientRect();
  const t=window.tramos[i]??={nombre:el('sceneName').textContent,raton:el('sceneMouse').textContent,
   inicio:x,fin:x,alto:y,camara:camera,visible:true,posiciones:1,efecto:0};
  if(Math.abs(t.fin-x)>.01)t.posiciones++;
  t.visible&&=r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&x+camera>=93.9&&x+camera<=674.1&&x>=t.fin-.01;
  t.fin=x;t.alto=Math.min(y,t.alto);t.camara=camera;
  t.efecto=Math.max(t.efecto,Number(fx.getAttribute('opacity')));
 }
 measure();
}
async function tour(f,mice,names){
 const segments=await f.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>res(window.tramos))));
 const n=names.length,step=n>5?132:580/n;
 assert.equal(segments.length,n*mice);
 for(const [i,t] of segments.entries()){
  const destination=94+(i%n+1)*step;
  assert.equal(t.nombre,names[i%n]);
  assert.equal(t.raton,'RATÓN '+(Math.floor(i/n)+1)+' DE '+mice);
  assert.ok(t.visible&&t.posiciones>=5&&t.efecto>.8,'Falta animación en la estación '+(i+1));
  assert.ok(Math.abs(t.fin-destination)<.1&&t.inicio<destination-step*.7,'Tramo incompleto en '+(i+1));
  assert.ok(Math.abs(t.fin+t.camara-(94+580*(i%n+1)/n))<.1,'La cámara no siguió la estación '+(i+1));
 }
 if(n===10)assert.ok(segments[0].alto<70,'El ascensor no elevó al ratón');
 return segments;
}
async function tryOut(browser,height){
 const ctx=await browser.newContext({offline:true,viewport:{width:1366,height},reducedMotion:'no-preference'});
 const data={width:1366,height,errores:[],ok:false};report.resoluciones.push(data);
 try{
  await ctx.addInitScript(()=>sessionStorage.setItem('tallerInventosRemake.intro.v2','1'));
  const p=await ctx.newPage();
  p.on('pageerror',e=>data.errores.push(e.message.slice(0,180)));
  p.on('request',r=>{if(/^https?:/.test(r.url()))data.errores.push('Petición externa')});
  await p.goto(pathToFileURL(game).href,{timeout:90000});
  await p.locator('#lab:visible,#taller:visible').first().waitFor();
  if(!await p.locator('#taller').isVisible())await p.click('#mapa');
  await p.click('[data-open="6"]');
  const f=await (await p.locator('#game').elementHandle()).contentFrame();
  await f.waitForSelector('#step');
  const click=k=>f.locator('#'+k).click();
  const end=()=>f.waitForFunction(()=>document.getElementById('play').textContent!=='Pausar');
  const text=k=>f.locator('#'+k).textContent();
  await f.selectOption('#mission','-1');
  for(const k of pieces)await f.locator('[data-part="'+k+'"]').click();
  for(const k of ['m','b'])await f.locator('[data-adjust="'+k+'"][data-delta="1"]').click();
  assert.equal(await text('energy'),'33 / 60');
  assert.equal(await text('capacity'),'10 / 16');
  for(const k of ['#step','#play','#reset','#traveller']){
   const rect=await f.locator(k).boundingBox();
   assert.ok(rect&&rect.y>=0&&rect.y+rect.height<=height,k+' fuera de pantalla');
  }
  await f.evaluate(observe);
  for(let i=0;i<10;i++){
   await click('step');await end();
   assert.equal(await text('play'),i===9?'Probar':'Seguir');
   assert.equal(await text('energy'),costs[i]+' / 60');
   assert.equal(await text('sceneName'),names[i]);
  }
  data.individuales=await tour(f,1,names);
  await click('reset');
  for(let i=0;i<3;i++)await click('step');
  await f.waitForFunction(()=>Number(document.getElementById('effect').getAttribute('opacity'))>.35);
  await click('play');
  const position=()=>f.locator('#traveller').getAttribute('transform');
  const stopPoint=await position();
  await p.waitForTimeout(180);assert.equal(await position(),stopPoint);
  assert.equal(await text('play'),'Seguir');
  await click('step');await end();assert.equal(await text('energy'),'5 / 60');
  await click('step');await click('step');await click('reset');
  await p.waitForTimeout(800);
  assert.equal(await text('play'),'Probar');
  assert.equal(await f.locator('#effect').getAttribute('data-index'),null);
  data.pausaYReinicio=true;
  await f.evaluate(()=>window.tramos=[]);
  await click('step');await end();await click('play');await end();
  data.seguir=await tour(f,1,names);
  assert.equal(await text('energy'),'33 / 60');
  await f.selectOption('#mission','0');
  for(let i=0;i<2;i++)await f.locator('[data-part="cinta"]').click();
  await f.evaluate(()=>window.tramos=[]);
  for(let i=0;i<25;i++)await click('step');
  await f.locator('#next').waitFor({timeout:30000});
  data.rapidos=await tour(f,5,['Lavado','Cinta','Cinta','Cinta','Cinta']);
  assert.equal(await text('energy'),'30 / 30');
  assert.equal(await p.evaluate(()=>progress(6)[0]),true);
  assert.deepEqual(data.errores,[]);
  data.ok=true;console.log('1366 × '+height+' · 10 pasos, pausa y reinicio, 10 con Seguir, 25 rápidos.');
 }catch(e){data.errores.push(e.message.slice(0,400));throw e}
 finally{await ctx.close()}
}
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge',executablePath:process.env.EDGE_PATH});
 try{
  report.edge=browser.version();
  for(const height of [600,768])await tryOut(browser,height);
 }finally{
  await browser.close();
  fs.mkdirSync(path.dirname(destination),{recursive:true});
  fs.writeFileSync(destination,JSON.stringify(report,null,2)+'\n');
 }
})().catch(e=>{console.error(e.stack.slice(0,1000));process.exitCode=1});
