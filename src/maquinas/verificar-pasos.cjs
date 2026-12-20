'use strict';
// node maquinas/verificar-pasos.cjs <juego.html> <informe.json>
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||'playwright');
const [juego,destino]=process.argv.slice(2);
assert(path.isAbsolute(juego)&&path.isAbsolute(destino),'Indica dos rutas absolutas.');
assert(/\.html$/i.test(juego)&&/\.json$/i.test(destino));
const piezas='ascensor muelle bajada tunel tubo corte helio canon ducha camara'.split(' ');
const nombres='Ascensor Muelle Bajada Túnel Tubo Peluquería Helio Cañón Lavado Cámara'.split(' ');
const gastos=[5,8,8,11,16,19,23,29,31,33];
const informe={juego:path.basename(juego),resoluciones:[],
 metodo:'Edge sin conexión. Clics en la interfaz y observación por fotograma del ratón, la cámara, los efectos y las estaciones del SVG superior. El reloj del juego corre a velocidad normal.'};

// Solo observa el dibujo de la vía. No llama al simulador ni sustituye su reloj.
function observar(){
 const el=k=>document.getElementById(k);
 window.tramos=[];
 function medir(){
  requestAnimationFrame(medir);
  const fx=el('effect'),i=Number(fx?.dataset.index);
  if(!Number.isInteger(i))return;
  const viajero=el('traveller'),m=viajero.transform.baseVal.getItem(0).matrix;
  const x=m.e,y=m.f,camara=el('viaCircuito').transform.baseVal.getItem(0).matrix.e;
  const r=viajero.getBoundingClientRect();
  const t=window.tramos[i]??={nombre:el('sceneName').textContent,raton:el('sceneMouse').textContent,
   inicio:x,fin:x,alto:y,camara,visible:true,posiciones:1,efecto:0};
  if(Math.abs(t.fin-x)>.01)t.posiciones++;
  t.visible&&=r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&x+camara>=93.9&&x+camara<=674.1&&x>=t.fin-.01;
  t.fin=x;t.alto=Math.min(y,t.alto);t.camara=camara;
  t.efecto=Math.max(t.efecto,Number(fx.getAttribute('opacity')));
 }
 medir();
}
async function recorrido(f,ratones,nombres){
 const tramos=await f.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>res(window.tramos))));
 const n=nombres.length,paso=n>5?132:580/n;
 assert.equal(tramos.length,n*ratones);
 for(const [i,t] of tramos.entries()){
  const destino=94+(i%n+1)*paso;
  assert.equal(t.nombre,nombres[i%n]);
  assert.equal(t.raton,'RATÓN '+(Math.floor(i/n)+1)+' DE '+ratones);
  assert.ok(t.visible&&t.posiciones>=5&&t.efecto>.8,'Falta animación en la estación '+(i+1));
  assert.ok(Math.abs(t.fin-destino)<.1&&t.inicio<destino-paso*.7,'Tramo incompleto en '+(i+1));
  assert.ok(Math.abs(t.fin+t.camara-(94+580*(i%n+1)/n))<.1,'La cámara no siguió la estación '+(i+1));
 }
 if(n===10)assert.ok(tramos[0].alto<70,'El ascensor no elevó al ratón');
 return tramos;
}
async function probar(browser,height){
 const ctx=await browser.newContext({offline:true,viewport:{width:1366,height},reducedMotion:'no-preference'});
 const datos={width:1366,height,errores:[],ok:false};informe.resoluciones.push(datos);
 try{
  await ctx.addInitScript(()=>sessionStorage.setItem('tallerInventosRemake.intro.v2','1'));
  const p=await ctx.newPage();
  p.on('pageerror',e=>datos.errores.push(e.message.slice(0,180)));
  p.on('request',r=>{if(/^https?:/.test(r.url()))datos.errores.push('Petición externa')});
  await p.goto(pathToFileURL(juego).href,{timeout:90000});
  await p.locator('#lab:visible,#taller:visible').first().waitFor();
  if(!await p.locator('#taller').isVisible())await p.click('#mapa');
  await p.click('[data-open="6"]');
  const f=await (await p.locator('#game').elementHandle()).contentFrame();
  await f.waitForSelector('#step');
  const clic=k=>f.locator('#'+k).click();
  const fin=()=>f.waitForFunction(()=>document.getElementById('play').textContent!=='Pausar');
  const texto=k=>f.locator('#'+k).textContent();
  await f.selectOption('#mission','-1');
  for(const k of piezas)await f.locator('[data-part="'+k+'"]').click();
  for(const k of ['m','b'])await f.locator('[data-adjust="'+k+'"][data-delta="1"]').click();
  assert.equal(await texto('energy'),'33 / 60');
  assert.equal(await texto('capacity'),'10 / 16');
  for(const k of ['#step','#play','#reset','#traveller']){
   const rect=await f.locator(k).boundingBox();
   assert.ok(rect&&rect.y>=0&&rect.y+rect.height<=height,k+' fuera de pantalla');
  }
  await f.evaluate(observar);
  for(let i=0;i<10;i++){
   await clic('step');await fin();
   assert.equal(await texto('play'),i===9?'Probar':'Seguir');
   assert.equal(await texto('energy'),gastos[i]+' / 60');
   assert.equal(await texto('sceneName'),nombres[i]);
  }
  datos.individuales=await recorrido(f,1,nombres);
  await clic('reset');
  for(let i=0;i<3;i++)await clic('step');
  await f.waitForFunction(()=>Number(document.getElementById('effect').getAttribute('opacity'))>.35);
  await clic('play');
  const posicion=()=>f.locator('#traveller').getAttribute('transform');
  const parada=await posicion();
  await p.waitForTimeout(180);assert.equal(await posicion(),parada);
  assert.equal(await texto('play'),'Seguir');
  await clic('step');await fin();assert.equal(await texto('energy'),'5 / 60');
  await clic('step');await clic('step');await clic('reset');
  await p.waitForTimeout(800);
  assert.equal(await texto('play'),'Probar');
  assert.equal(await f.locator('#effect').getAttribute('data-index'),null);
  datos.pausaYReinicio=true;
  await f.evaluate(()=>window.tramos=[]);
  await clic('step');await fin();await clic('play');await fin();
  datos.seguir=await recorrido(f,1,nombres);
  assert.equal(await texto('energy'),'33 / 60');
  await f.selectOption('#mission','0');
  for(let i=0;i<2;i++)await f.locator('[data-part="cinta"]').click();
  await f.evaluate(()=>window.tramos=[]);
  for(let i=0;i<25;i++)await clic('step');
  await f.locator('#next').waitFor({timeout:30000});
  datos.rapidos=await recorrido(f,5,['Lavado','Cinta','Cinta','Cinta','Cinta']);
  assert.equal(await texto('energy'),'30 / 30');
  assert.equal(await p.evaluate(()=>progress(6)[0]),true);
  assert.deepEqual(datos.errores,[]);
  datos.ok=true;console.log('1366 × '+height+' · 10 pasos, pausa y reinicio, 10 con Seguir, 25 rápidos.');
 }catch(e){datos.errores.push(e.message.slice(0,400));throw e}
 finally{await ctx.close()}
}
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge',executablePath:process.env.EDGE_PATH});
 try{
  informe.edge=browser.version();
  for(const alto of [600,768])await probar(browser,alto);
 }finally{
  await browser.close();
  fs.mkdirSync(path.dirname(destino),{recursive:true});
  fs.writeFileSync(destino,JSON.stringify(informe,null,2)+'\n');
 }
})().catch(e=>{console.error(e.stack.slice(0,1000));process.exitCode=1});
