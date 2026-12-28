'use strict';
const assert=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const url=pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href;

module.exports=async(browser,dir)=>{
 for(const height of [600,768]){
  const p=await browser.newPage({offline:true,viewport:{width:1366,height},reducedMotion:height===600?'reduce':'no-preference'});
  const errors=[],f=p.frameLocator('#game'),dome=p.locator('#observatorio');
  const cards=dome.locator('[data-proxima]'),telescope=p.locator('[data-puerta="4"]');
  const keyPress=k=>p.keyboard.press(k);
  const progress=()=>p.evaluate(()=>[isActive,...['aventuraActiva.v1','tren.v1','cielo.v1','tinta.v1'].map(k=>readSession(k,null))]);
  const focusArea=()=>cards.evaluateAll(itemList=>itemList.indexOf(document.activeElement));
  const back=async output=>{
   if(output==='boton')await p.click('#seguir');else await keyPress(output);
   await dome.waitFor({state:'hidden'});
   await telescope.waitFor();
   assert.ok(await p.evaluate(()=>recording.paused&&cur===-1&&!lab.inert));
  };
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(8000);
  try{
   await p.goto(url,{timeout:60000});
   await p.click('#skip');
   // Cover the first welcome and a return visit with a previously saved choice.
   if(height===600){
    await p.click('[data-viaje="tren"]');
    await f.locator('#saltarPresentacion').click();
    await f.locator('[data-eleccion="TR01-B"]').click();
    await f.locator('button[onclick="backToWorkshop()"]').click();
    await telescope.waitFor();
   }
   if(height===768){
    // Two consecutive gestures before the first walking frame.
    await p.evaluate(()=>{document.querySelector('[data-puerta="4"]').click();$('plan').click()});
    assert.ok(await p.evaluate(()=>panel.open&&!pathway&&!enDome));
    await p.click('#diario .salir')
   }
   const before=await progress();
   await keyPress('ArrowUp');
   await dome.waitFor();
   await p.waitForFunction(()=>!pathway);
   assert.equal(await cards.count(),5);
   assert.equal(await cards.filter({hasText:/próximamente/i}).count(),4);
   assert.ok(await cards.nth(2).evaluate(b=>b.classList.contains('actual')));
   assert.match(await p.locator('#seguir').innerText(),/volver al laboratorio/i);
   const outside=await p.locator('[data-proxima],#guia,#parlamento,#seguir,#santiago').evaluateAll(itemList=>itemList.filter(el=>{
    const r=el.getBoundingClientRect();
    return !r.width||!r.height||r.x<0||r.y<0||r.right>innerWidth+1||r.bottom>innerHeight+1
   }).map(el=>el.id||el.innerText));
   assert.deepEqual(outside,[],'Controles fuera de pantalla');
   const phrase=await p.evaluate(()=>{
    window.avisosOidos=0;
    recording.addEventListener('playing',()=>{
     if(recording.src.endsWith(howardHints.observatorio[1]))avisosOidos++
    });
    return howardHints.observatorio[0]
   });
   assert.match(phrase,/pronto.*historias.*misiones/i);
   const heard=()=>p.evaluate(()=>avisosOidos);
   const listen=async action=>{
    const startPoint=await heard();
    await action();
    await p.waitForFunction(n=>avisosOidos>n&&!recording.paused&&recording.currentTime>.08,startPoint);
    assert.equal((await p.locator('#parlamento').innerText()).trim(),phrase);
    assert.ok(await dome.isVisible());
    assert.ok(await p.evaluate(()=>cur===-1&&!panel.open));
    assert.deepEqual(await progress(),before)
   };
   for(const i of [0,1,3,4])await listen(()=>cards.nth(i).click());
   await p.screenshot({path:join(dir,'observatorio-'+height+'.png')});
   await listen(()=>p.click('#guia'));
   await back('boton');
   await telescope.click();
   await dome.waitFor();
   await keyPress('ArrowRight');const right=await focusArea();
   await keyPress('ArrowLeft');const left=await focusArea();
   assert.ok(right>=0&&left>=0&&right!==left,'Las flechas deben cambiar de tarjeta');
   await keyPress('Enter');
   await f.locator('body[data-page="map"]').waitFor();
   await f.locator('#exit').click();
   await dome.waitFor();
   await keyPress('ArrowRight');
   await listen(()=>keyPress('Enter'));
   await back('Escape');
   await p.click('#charla');
   const notices=await heard();
   await keyPress('ArrowUp');await dome.waitFor();
   await cards.first().click();
   assert.equal((await p.locator('#parlamento').innerText()).trim(),phrase);
   assert.ok(await p.evaluate(()=>!activeVoice&&recording.paused));
   await back('ArrowDown');
   assert.equal(await heard(),notices);
   assert.deepEqual(await progress(),before);
   // The previous door remains available. The player can enter and leave a game.
   await p.click('[data-puerta="0"] span');
   await p.click('[data-modo="libre"]');
   await f.locator('#free.active').waitFor();
   await f.locator('header #inicio,header #home').first().click();
   await telescope.waitFor();
   assert.deepEqual(errors,[]);
   console.log('Observatorio · 1366×'+height+', teclado, telescopio, Puerto espacial, 4 anuncios, repetición, silencio, progreso y regreso al Garaje.')
  }finally{await p.close()}
 }
};
