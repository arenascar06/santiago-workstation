async function testMusic(browser,dir){
 const assert=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
 const context=await browser.newContext({offline:true,viewport:{width:1366,height:768}});
 await context.addInitScript(()=>{try{sessionStorage.setItem('tallerInventosRemake.intro.v2','1')}catch{}});
 const p=await context.newPage(),err=[],f=p.frameLocator('#game');
 p.on('pageerror',e=>err.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))err.push('Conexión externa')});
 p.setDefaultTimeout(9000);
 const button=s=>f.locator(s).first(),click=s=>button(s).click();
 const openPanel=async k=>{await p.click(`[data-viaje="${k}"]`);await button('#nombreLibro').waitFor();await click('#saltarPresentacion')};
 const elapsedTime=()=>button('#pistaDisco').evaluate(a=>a.currentTime);
 const pause=async()=>{
  await p.frames()[1].waitForFunction(()=>document.querySelector('#pistaDisco').paused);
  const t=await elapsedTime();
  await p.waitForTimeout(225);
  assert.ok(Math.abs(await elapsedTime()-t)<.025,'La pista sigue avanzando en pausa');
  return t;
 };
 const disks=[
  ['Boleto al viento',108,4,36.56],
  ['Una semilla despierta',96,3,31],
  ['El andén florece',112,4,35.29]
 ];
 try{
  await p.goto(pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href,{timeout:30000});
  await p.waitForSelector('#estaciones [data-puerta="0"]');await openPanel('tren');
  await click('#abrirCanciones');await button('#tocadiscos[open]').waitFor();
  const frame=p.frames()[1],itemList=f.locator('#listaDiscos button');
  assert.equal(await itemList.count(),3);
  for(const [i,[name,bpm,barLength,duration]] of disks.entries()){
   if(i)await itemList.nth(i).click();
   await frame.waitForFunction(seconds=>{
    const a=document.querySelector('#pistaDisco');
    return a.readyState>=1&&Math.abs(a.duration-seconds)<.15;
   },duration);
   assert.equal(await itemList.nth(i).getAttribute('aria-pressed'),'true');
   assert.equal(await button('#nombreDisco').innerText(),name);
   assert.ok((await button('#tipoDisco').innerText()).includes(bpm+' pulsos por minuto'));
   assert.equal(await f.locator('#cuentaDisco span').count(),barLength);
   assert.ok(await button('#pistaDisco').evaluate(a=>a.paused&&a.currentTime<.05&&!a.error&&a.src.startsWith('data:audio/mpeg;base64,')));
   await click('#tocarDisco');
   await frame.waitForFunction(()=>{
    const a=document.querySelector('#pistaDisco');
    return !a.paused&&a.volume>0&&!a.muted&&a.currentTime>.4&&document.querySelector('#avanceDisco').value>.3;
   });
   assert.equal(await f.locator('#cuentaDisco .destello').count(),1);
   if(i===0){
    await click('#tocarDisco');
    const from=await pause();
    await click('#tocarDisco');
    assert.ok(await elapsedTime()>=from-.025,'Reanudar volvió al inicio');
    await frame.waitForFunction(t=>document.querySelector('#pistaDisco').currentTime>t+.2,from);
    // Follow the real MP3 playback clock. A second tap on the same beat must not count.
    await frame.waitForFunction(bpm=>{
     const t=document.querySelector('#pistaDisco').currentTime*bpm/60;
     const drum=document.querySelector('#tocadiscos button[onclick*="tapDrum"]');
     if(Math.abs(t-Math.round(t))<.08){drum.click();drum.click()}
     return document.querySelector('#pulsosBien').textContent.includes('Marcaste 8 pulsos');
    },bpm);
    assert.ok(await elapsedTime()>7*60/bpm,'Se contaron dos toques en un solo pulso');
    assert.ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('tallerInventosRemake.tren.v1')).discos.boleto));
    await p.screenshot({path:join(dir,'musica.png')});
   }
  }
  await click('#tocadiscos header button');
  await button('#tocadiscos').waitFor({state:'hidden'});await pause();
  await click('.barraLibro button');await p.waitForSelector('#lab:visible');await openPanel('tinta');
  assert.ok(await button('#abrirCanciones').isHidden());
  assert.ok(await button('#tocadiscos').isHidden());
  assert.deepEqual(err,[]);
  console.log('Tocadiscos sin conexión · 3 MP3, avance, pausa, reanudación, cambio, 8 pulsos, cierre y ausencia en La ciudad de tinta.');
 }finally{await context.close()}
}
module.exports=testMusic;
