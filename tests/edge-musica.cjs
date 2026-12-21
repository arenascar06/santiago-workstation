async function pruebaMusica(browser,dir){
 const assert=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
 const contexto=await browser.newContext({offline:true,viewport:{width:1366,height:768}});
 await contexto.addInitScript(()=>{try{sessionStorage.setItem('tallerInventosRemake.intro.v2','1')}catch{}});
 const p=await contexto.newPage(),err=[],f=p.frameLocator('#game');
 p.on('pageerror',e=>err.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))err.push('Conexión externa')});
 p.setDefaultTimeout(9000);
 const boton=s=>f.locator(s).first(),clic=s=>boton(s).click();
 const abrir=async k=>{await p.click(`[data-viaje="${k}"]`);await boton('#nombreLibro').waitFor();await clic('#saltarPresentacion')};
 const tiempo=()=>boton('#pistaDisco').evaluate(a=>a.currentTime);
 const pausa=async()=>{
  await p.frames()[1].waitForFunction(()=>document.querySelector('#pistaDisco').paused);
  const t=await tiempo();
  await p.waitForTimeout(225);
  assert.ok(Math.abs(await tiempo()-t)<.025,'La pista sigue avanzando en pausa');
  return t;
 };
 const discos=[
  ['Boleto al viento',108,4,36.56],
  ['Una semilla despierta',96,3,31],
  ['El andén florece',112,4,35.29]
 ];
 try{
  await p.goto(pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href,{timeout:30000});
  await p.waitForSelector('#estaciones [data-puerta="0"]');await abrir('tren');
  await clic('#abrirCanciones');await boton('#tocadiscos[open]').waitFor();
  const marco=p.frames()[1],lista=f.locator('#listaDiscos button');
  assert.equal(await lista.count(),3);
  for(const [i,[nombre,bpm,compas,duracion]] of discos.entries()){
   if(i)await lista.nth(i).click();
   await marco.waitForFunction(segundos=>{
    const a=document.querySelector('#pistaDisco');
    return a.readyState>=1&&Math.abs(a.duration-segundos)<.15;
   },duracion);
   assert.equal(await lista.nth(i).getAttribute('aria-pressed'),'true');
   assert.equal(await boton('#nombreDisco').innerText(),nombre);
   assert.ok((await boton('#tipoDisco').innerText()).includes(bpm+' pulsos por minuto'));
   assert.equal(await f.locator('#cuentaDisco span').count(),compas);
   assert.ok(await boton('#pistaDisco').evaluate(a=>a.paused&&a.currentTime<.05&&!a.error&&a.src.startsWith('data:audio/mpeg;base64,')));
   await clic('#tocarDisco');
   await marco.waitForFunction(()=>{
    const a=document.querySelector('#pistaDisco');
    return !a.paused&&a.volume>0&&!a.muted&&a.currentTime>.4&&document.querySelector('#avanceDisco').value>.3;
   });
   assert.equal(await f.locator('#cuentaDisco .destello').count(),1);
   if(i===0){
    await clic('#tocarDisco');
    const desde=await pausa();
    await clic('#tocarDisco');
    assert.ok(await tiempo()>=desde-.025,'Reanudar volvió al inicio');
    await marco.waitForFunction(t=>document.querySelector('#pistaDisco').currentTime>t+.2,desde);
    // Seguir el reloj del MP3 real. Un segundo toque sobre el mismo pulso no debe sumar.
    await marco.waitForFunction(bpm=>{
     const t=document.querySelector('#pistaDisco').currentTime*bpm/60;
     const tambor=document.querySelector('#tocadiscos button[onclick*="tocarTambor"]');
     if(Math.abs(t-Math.round(t))<.08){tambor.click();tambor.click()}
     return document.querySelector('#pulsosBien').textContent.includes('Marcaste 8 pulsos');
    },bpm);
    assert.ok(await tiempo()>7*60/bpm,'Se contaron dos toques en un solo pulso');
    assert.ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('tallerInventosRemake.tren.v1')).discos.boleto));
    await p.screenshot({path:join(dir,'musica.png')});
   }
  }
  await clic('#tocadiscos header button');
  await boton('#tocadiscos').waitFor({state:'hidden'});await pausa();
  await clic('.barraLibro button');await p.waitForSelector('#lab:visible');await abrir('tinta');
  assert.ok(await boton('#abrirCanciones').isHidden());
  assert.ok(await boton('#tocadiscos').isHidden());
  assert.deepEqual(err,[]);
  console.log('Tocadiscos sin conexión · 3 MP3, avance, pausa, reanudación, cambio, 8 pulsos, cierre y ausencia en La ciudad de tinta.');
 }finally{await contexto.close()}
}
module.exports=pruebaMusica;
