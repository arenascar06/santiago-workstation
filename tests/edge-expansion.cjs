'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
async function tryOut(browser,dir){
 fs.mkdirSync(dir,{recursive:true});
 const viewport={width:1366,height:768};
 const context=await browser.newContext({viewport,deviceScaleFactor:1,offline:true});
 await context.addInitScript(()=>{try{sessionStorage.setItem('tallerInventosRemake.intro.v2','1')}catch{}});
 const page=await context.newPage();
 const tests=[],errors=[],samples=[];
 const evidence={viewport,navegador:browser.version(),pruebas:tests,errores:errors,muestras:samples,
  limites:'Muestras de requestAnimationFrame de cuatro segundos durante una simulación del juego en este navegador. Miden oportunidades de dibujo. No cuentan cuadros físicos presentados ni validan otra GPU, otro equipo o partidas completas.'};
 const register=()=>fs.writeFileSync(path.join(dir,'ampliacion.json'),JSON.stringify(evidence,null,2));
 page.on('pageerror',e=>errors.push(e.message.slice(0,300)));
 page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('Se intentó abrir '+req.url().slice(0,125))});
 const photo=name=>page.screenshot({path:path.join(dir,name+'.png')});
 async function openPanel(j){
  await page.waitForFunction(()=>typeof window.openGame==='function');
  await page.evaluate(index=>new Promise((resolve,reject)=>{
   const limit=setTimeout(()=>reject(Error('No se abrió la actividad '+index)),16000);
   const game=document.getElementById('game');
   function loaded(){
    if(game.contentDocument?.URL==='about:srcdoc'&&game.contentDocument?.body?.childElementCount){
     game.removeEventListener('load',loaded);clearTimeout(limit);resolve(true);
    }
   }
   game.addEventListener('load',loaded);
   window.openGame(index);
  }),j);
  const f=await (await page.locator('#game').elementHandle()).contentFrame();
  assert.ok(f);
  await f.evaluate(async()=>{await document.fonts.ready});
  return f;
 }
 async function measure(frame,activity,selector,indicator){
  const sample=await frame.evaluate(({selector,indicator})=>new Promise((resolve,reject)=>{
   const deltas=[];
   let t0,prev,visible=true,localActive=true;
   const startPoint=document.querySelector(indicator)?.textContent;
   const timeout=setTimeout(()=>reject(Error('No se completó la medición de animación')),14000);
   function localAdvance(t){
    visible=visible&&!document.hidden;
    localActive=localActive&&!!document.querySelector(selector);
    if(prev!=null)deltas.push(t-prev);
    else t0=t;
    prev=t;
    if(t-t0<4200){requestAnimationFrame(localAdvance);return}
    clearTimeout(timeout);
    deltas.sort((a,b)=>a-b);
    const ms=t-t0,n=deltas.length,p95=deltas[Math.ceil(n*.95)-1];
    resolve({visible,activo:localActive,duracionMs:+ms.toFixed(1),intervalos:n,fps:+(1000*n/ms).toFixed(2),
     p95Ms:+p95.toFixed(2),maxMs:+deltas.at(-1).toFixed(2),
     intervalosSobre34ms:deltas.filter(v=>v>34).length,inicio:startPoint,fin:document.querySelector(indicator)?.textContent});
   }
   requestAnimationFrame(localAdvance);
  }),{selector,indicator});
  samples.push({actividad:activity,...sample});
  register();
  assert.ok(sample.visible&&sample.activo,activity+' debe seguir activa y visible durante toda la muestra');
 }
 try{
  const url=pathToFileURL(path.join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href;
  await page.goto(url,{waitUntil:'load',timeout:90000});
  await page.bringToFront();
  evidence.agente=await page.evaluate(()=>navigator.userAgent);
  const progress=j=>page.evaluate(i=>window.progress(i),j);
  for(const j of [3,6,7]){
   const f=await openPanel(j);
   const button=f.locator(j===6?'#howard':'#voice');
   await button.locator('.retratoHoward').waitFor({timeout:4000});
   assert(await button.locator('.retratoHoward').evaluate(async img=>{await img.decode();return img.naturalWidth>0}),'Falta la imagen de Howard en la mesa '+j);
   await button.click();
   await page.waitForFunction(()=>!recording.paused&&recording.currentTime>.06&&Number(tableGuide.dataset.gesto)>0,null,{timeout:4500});
   const fieldKey=await page.evaluate(()=>Object.keys(howardHints).find(k=>recording.src.endsWith(howardHints[k][1])));
   assert.match(fieldKey,j===6?/^mq-/:/^ap-/);
   await page.evaluate(()=>muteVoice());
   assert.equal(await button.locator('.retratoHoward').getAttribute('data-gesto'),'0');
   await page.evaluate(()=>home())
  }
  tests.push('Voz de Howard y retrato sincronizado en ambos tableros de Aparatos y en Máquinas');
  const devices=await openPanel(7);
  const rewards=await progress(7);
  assert.match(await devices.locator('#tip').textContent(),/Santiago|pieza/i);
  await photo('tutor-aparatos');
  await devices.locator('#example').click();
  assert.match(await devices.locator('#title').textContent(),/Howard/);
  for(const [slot,choice] of [1,0,0].entries()){
   await devices.locator(`[data-slot="${slot}"][data-choice="${choice}"]`).click();
  }
  await devices.locator('#run').click();
  await devices.locator('#result').filter({hasText:'Práctica superada'}).waitFor({timeout:15000});
  await photo('practica-aparatos');
  assert.deepEqual(await progress(7),rewards);
  await devices.locator('#example').click();
  assert.doesNotMatch(await devices.locator('#title').textContent(),/Howard/);
  assert.equal(await devices.locator('[data-slot][aria-pressed="true"]').count(),0);
  tests.push('Aparatos · práctica de Howard sin premio ni cambios de piezas');
  const circuits=await openPanel(3);
  const stamps=await progress(3);
  assert.match(await circuits.locator('#coachText').textContent(),/Santiago|pieza/i);
  await circuits.locator('#example').click();
  assert.match(await circuits.locator('#level').textContent(),/Howard/);
  await circuits.locator('#help').click();
  assert.ok((await circuits.locator('#hint p').textContent()).trim().length>5);
  await photo('ayuda-circuitos');
  await circuits.locator('#example').click();
  assert.doesNotMatch(await circuits.locator('#level').textContent(),/Howard/);
  assert.deepEqual(await progress(3),stamps);
  tests.push('Circuitos · ayuda, ejemplo y regreso sin premio');
  const hangar=await openPanel(5);
  await hangar.locator('#contracts').click();
  assert.equal(await hangar.locator('[data-contract]').count(),18);
  assert.ok(await hangar.locator('[data-contract="1"]').isDisabled());
  await photo('contratos-hangar');
  const models=['0010100000','1121210210','0102020000'];
  for(const [i,model] of models.entries()){
   await hangar.locator(`[data-contract="${i}"]`).click();
   for(const [n,value] of [...model].entries()){
    await hangar.locator('#parts button').nth(n).click();
    await hangar.locator('#choices button').nth(Number(value)).click();
   }
   if(i===0)await hangar.locator('#photo').click();
   await hangar.locator('#run').click();
   if(i===0){
    await measure(hangar,'Hangar · Exploradores','#skip:not([hidden])','#badge');
    assert.notEqual(samples.at(-1).inicio,samples.at(-1).fin);
    await photo('simulacion-hangar');
   }
   await hangar.locator('#skip').click();
   await hangar.locator('#contractsDialog[open]').waitFor();
   assert.match(await hangar.locator('#brief').textContent(),/Entrega completada/);
   assert.ok(await hangar.locator(`[data-contract="${i+1}"]`).isEnabled());
  }
  await photo('contrato-1-completo');
  await hangar.locator('#closeBoard').click();
  assert.equal((await progress(5)).some(Boolean),false);
  tests.push('Hangar · primer contrato completo con tres diseños y tres entregas sin alterar las misiones');
  const machines=await openPanel(6);
  await machines.locator('#journey').click();
  assert.match(await machines.locator('#number').textContent(),/Etapa 1 de 12/);
  await machines.locator('[data-part="cinta"]').click();
  await machines.locator('[data-part="camara"]').click();
  await machines.locator('#play').click();
  await machines.locator('#next').waitFor({timeout:14000});
  assert.match(await machines.locator('#journey').textContent(),/1\/12/);
  await photo('campana-maquinas');
  await machines.locator('#next').click();
  assert.match(await machines.locator('#number').textContent(),/Etapa 2 de 12/);
  assert.equal((await progress(6)).some(Boolean),false);
  tests.push('Máquinas · La primera chispa desbloquea Control de tráfico sin alterar los retos clásicos');
  // The first stage takes less than four seconds. Washing five mice keeps the machine running.
  await machines.locator('#mission').selectOption('0');
  for(let i=0;i<2;i++)await machines.locator('[data-part="cinta"]').click();
  await machines.locator('#play').click();
  await measure(machines,'Máquinas · Lavado y secado','#mission:disabled','#position');
  assert.notEqual(samples.at(-1).inicio,samples.at(-1).fin);
  await photo('simulacion-maquinas');
  await machines.locator('#reset').click();
  let room=await openPanel(9);
  const sections=['Mis aventuras','Crear una idea','Diario',null,'Tus capturas','Glosario','Inventos reales','Fichas de inventos','Máquinas en acción'];
  const see=async i=>{
   const pageData=[0,8,2,null,4,4,4,8,8][i];
   await room.locator(`[data-page="${pageData}"]`).click();
   if(pageData!==i)await room.locator(`[data-sub="${i}"]`).click()
  };
  assert.equal(await room.locator('[data-page]').count(),4);
  assert.equal(await room.locator('[data-page="3"]').count(),0);
  async function checkControls(selectors){
   const outside=await room.evaluate(selectors=>{
    const startPoint=document.getElementById('main');
    const errors=[];
    if(startPoint.scrollWidth>startPoint.clientWidth+1)errors.push('desborde horizontal');
    for(const selector of ['#home','#actualizarJuego','[data-page]',...selectors]){
     const nodes=document.querySelectorAll(selector);
     if(!nodes.length)errors.push('falta '+selector);
     for(const node of nodes){
      const {left,right,top,bottom,width,height}=node.getBoundingClientRect();
      const center=document.elementFromPoint(left+width/2,top+height/2);
      if(!width||!height||left<0||right>innerWidth||top<0||bottom>innerHeight||!node.contains(center))errors.push(selector+' a '+top+'…'+bottom);
     }
    }
    return errors;
   },selectors);
   assert.deepEqual(outside,[],'Controles inaccesibles en la Sala a '+page.viewportSize().height+' px · '+outside.join(', '));
  }
  const journal='Probé con tres aviones.\n¿Cuál llegará más lejos mañana?';
  const certificate={name:'Lámpara de bolsillo',problem:'Alumbrar el camino',how:'Un sensor abre el circuito con luz.',novel:'Ajuste para leer en la feria'};
  const controlsTest=['[data-experimento]','.escogerReto button','[data-ajuste]'];
  const controlsAnimation=['#play','#reiniciarExperimento','#timeline'];
  for(const [i,name] of sections.entries()){
   if(!name)continue;
   await see(i);
   assert.ok((await room.locator('#page').innerText()).toLowerCase().includes(name.toLowerCase()),name);
   if(i===0){
    assert.equal(await room.locator('[data-room]').count(),8);
    assert.equal(await room.locator('[data-aventura]').count(),3);
    assert.ok(await room.locator('[data-aventura]').last().evaluate(n=>n.getBoundingClientRect().bottom<=innerHeight))
   }
   if(i===8){
    assert.equal(await room.locator('[data-experimento]').count(),3);
    assert.equal(await room.locator('[data-pronostico],#step').count(),0);
    await checkControls(controlsTest);
    await room.click('[data-experimento="1"]');
    assert.equal(await room.locator('#play').isVisible(),false);
    await room.click('[data-ajuste="0"]');
    await checkControls(controlsAnimation);
    await room.locator('#timeline').press('End');
    assert.match(await room.locator('#resultado').innerText(),/Prueba otra vez/);
    assert.equal(await room.locator('#siguienteReto').count(),0);
    await room.click('[data-ajuste="1"]');
    await room.waitForFunction(()=>document.getElementById('timeline').value==='240',null,{timeout:15000});
    assert.match(await room.locator('#resultado').innerText(),/La caja subió 16 cm/);
    assert.equal(await room.locator('#anotarExperimento').count(),0);
    await photo('sala-experimento');
    await room.click('#reiniciarExperimento');
    assert.equal(await room.locator('#timeline').inputValue(),'0');
   }
   if(i===1){
    const idea=await room.locator('#challenge').textContent();
    await room.getByRole('button',{name:/Cambiar/}).first().click();
    assert.notEqual(await room.locator('#challenge').textContent(),idea);
    assert.equal(await room.getByRole('button',{name:/Llevar al diario/i}).count(),0);
   }
   if(i===2){
    assert.equal(await room.locator('#pruebasDiario,#saveNote').count(),0);
    await checkControls(['#fechaDiario','#textoDiario']);
    const record=await room.locator('#accionesDiario').innerText();
    assert.match(record,/Hangar/);
    assert.match(record,/Circuito de ratones/);
    await room.locator('#textoDiario').fill(journal);
   }
   if(i===4){
    await room.locator('.files img').first().waitFor();
    assert.equal(await room.locator('[data-experimento]').count(),0);
   }
   if(i===5){
    await room.locator('#search').fill('energia');
    assert.match(await room.locator('#terms').textContent(),/Energía/);
   }
   if(i===6){
    assert.equal(await room.locator('[data-periodo]').count(),6);
    for(let year=2000;year<=2025;year+=5){
     await room.click('[data-periodo="'+year+'"]');
     const dates=await room.locator('[data-anio]').evaluateAll(xs=>xs.map(n=>Number(n.dataset.anio)));
     assert(dates.length>=4&&dates.every(y=>y>=year&&y<year+5&&y<=2026));
    }
    assert.equal(await room.getByText(/investigar en (mi|el) diario/i).count(),0)
   }
   if(i===7){
    for(const [k,v] of Object.entries(certificate))await room.locator('#'+k).fill(v);
    await room.locator('#stamp').click();
    await room.locator('#dialog[open]').waitFor();
    assert.equal(await room.locator('#dialog h2').textContent(),certificate.name);
    await photo('sala-certificado');
    await room.locator('#dialog').getByRole('button',{name:'Cerrar'}).click();
   }
   await photo('sala-'+i);
  }
  await page.setViewportSize({width:1366,height:600});
  await see(8);
  await room.click('[data-experimento="0"]');
  // The pulley ran in real time. Use the keyboard to advance through the rest.
  for(const [lab,solutions] of [[1,0,2],[1,2,0],[1,0]].entries()){
   for(const [localChallenge,option] of solutions.entries()){
    assert.deepEqual(await room.evaluate(()=>[lab,localChallenge,setting]),[lab,localChallenge,-1]);
    await checkControls(controlsTest);
    await room.click('[data-ajuste="'+option+'"]');
    await room.locator('#timeline').press('End');
    assert.match(await room.locator('#resultado').innerText(),/¡Lo lograste!/);
    await checkControls([...controlsTest,...controlsAnimation,'#siguienteReto']);
    if(!localChallenge)await photo('sala-experimentos-'+lab+'-600');
    await room.click('#siguienteReto');
   }
  }
  assert.deepEqual(await room.evaluate(()=>[lab,localChallenge,setting]),[0,0,-1]);
  await see(2);
  await checkControls(['#fechaDiario','#textoDiario']);
  assert.equal(await room.locator('#textoDiario').inputValue(),journal);
  assert.match(await room.locator('#accionesDiario').innerText(),/Experimentos/);
  assert.equal(await room.locator('#pruebasDiario,#saveNote').count(),0);
  assert.deepEqual(await page.evaluate(()=>['notas','borradorNota'].map(k=>localStorage.getItem('tallerInventosRemake.sala.'+k+'.v1'))),[null,null]);
  await photo('sala-diario-600');
  await page.setViewportSize(viewport);
  tests.push('Sala · cuatro secciones, actividad automática y diario, idea, álbum, simulación, biblioteca, glosario y ficha');
  await page.reload({waitUntil:'load',timeout:90000});
  room=await openPanel(9);
  await see(2);
  assert.equal(await room.locator('#textoDiario').inputValue(),journal);
  assert.match(await room.locator('#accionesDiario').innerText(),/Experimentos/);
  await see(7);
  await room.locator('button.frame').first().click();
  const readValue=await room.locator('#dialog').textContent();
  for(const v of Object.values(certificate))assert.ok(readValue.includes(v));
  await room.locator('#dialog').getByRole('button',{name:'Cerrar'}).click();
  const reload=await openPanel(6);
  assert.match(await reload.locator('#journey').textContent(),/1\/12/);
  const sealed=await openPanel(5);
  assert.match(await sealed.locator('#contracts').textContent(),/3\/18/);
  assert.deepEqual(await progress(3),stamps);
  assert.deepEqual(await progress(7),rewards);
  tests.push('Recarga · diario, actividad de experimentos y ficha conservados, avances separados y prácticas sin premios');
  assert.deepEqual(errors,[]);
  console.log('Edge · ampliación y sala de control',JSON.stringify(samples));
 }catch(err){
  errors.push(err.message.slice(0,450));
  await photo('fallo-ampliacion').catch(()=>{});
  throw err;
 }finally{
  register();await context.close();
 }
}
module.exports=tryOut;
