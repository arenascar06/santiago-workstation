'use strict';
const assert=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const url=pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href;

module.exports=async(browser,dir)=>{
 for(const height of [600,768]){
  const p=await browser.newPage({offline:true,viewport:{width:1366,height},reducedMotion:height===600?'reduce':'no-preference'});
  const errores=[],f=p.frameLocator('#game'),cupula=p.locator('#observatorio');
  const tarjetas=cupula.locator('[data-proxima]'),telescopio=p.locator('[data-puerta="4"]');
  const tecla=k=>p.keyboard.press(k);
  const progreso=()=>p.evaluate(()=>[activa,...['aventuraActiva.v1','tren.v1','cielo.v1','tinta.v1'].map(k=>readSession(k,null))]);
  const foco=()=>tarjetas.evaluateAll(lista=>lista.indexOf(document.activeElement));
  const volver=async salida=>{
   if(salida==='boton')await p.click('#seguir');else await tecla(salida);
   await cupula.waitFor({state:'hidden'});
   await telescopio.waitFor();
   assert.ok(await p.evaluate(()=>grabacion.paused&&cur===-1&&!lab.inert));
  };
  p.on('pageerror',e=>errores.push(e.message));
  p.setDefaultTimeout(8000);
  try{
   await p.goto(url,{timeout:60000});
   await p.click('#skip');
   // Cubrir la bienvenida inicial y otra visita con una elección ya guardada.
   if(height===600){
    await p.click('[data-viaje="tren"]');
    await f.locator('#saltarPresentacion').click();
    await f.locator('[data-eleccion="TR01-B"]').click();
    await f.locator('button[onclick="volverTaller()"]').click();
    await telescopio.waitFor();
   }
   if(height===768){
    // Dos gestos seguidos antes del primer cuadro de la caminata.
    await p.evaluate(()=>{document.querySelector('[data-puerta="4"]').click();$('plan').click()});
    assert.ok(await p.evaluate(()=>panel.open&&!camino&&!enCupula));
    await p.click('#diario .salir')
   }
   const antes=await progreso();
   await tecla('ArrowUp');
   await cupula.waitFor();
   await p.waitForFunction(()=>!camino);
   assert.equal(await tarjetas.count(),5);
   assert.equal(await tarjetas.filter({hasText:/próximamente/i}).count(),5);
   assert.ok(await tarjetas.nth(2).evaluate(b=>b.classList.contains('actual')));
   assert.match(await p.locator('#seguir').innerText(),/volver al laboratorio/i);
   const fuera=await p.locator('[data-proxima],#guia,#parlamento,#seguir,#santiago').evaluateAll(lista=>lista.filter(el=>{
    const r=el.getBoundingClientRect();
    return !r.width||!r.height||r.x<0||r.y<0||r.right>innerWidth+1||r.bottom>innerHeight+1
   }).map(el=>el.id||el.innerText));
   assert.deepEqual(fuera,[],'Controles fuera de pantalla');
   const frase=await p.evaluate(()=>{
    window.avisosOidos=0;
    grabacion.addEventListener('playing',()=>{
     if(grabacion.src.endsWith(pistasHoward.observatorio[1]))avisosOidos++
    });
    return pistasHoward.observatorio[0]
   });
   assert.match(frase,/pronto.*historias.*misiones/i);
   const oidos=()=>p.evaluate(()=>avisosOidos);
   const escuchar=async accion=>{
    const inicio=await oidos();
    await accion();
    await p.waitForFunction(n=>avisosOidos>n&&!grabacion.paused&&grabacion.currentTime>.08,inicio);
    assert.equal((await p.locator('#parlamento').innerText()).trim(),frase);
    assert.ok(await cupula.isVisible());
    assert.ok(await p.evaluate(()=>cur===-1&&!panel.open));
    assert.deepEqual(await progreso(),antes)
   };
   for(let i=0;i<5;i++)await escuchar(()=>tarjetas.nth(i).click());
   await p.screenshot({path:join(dir,'observatorio-'+height+'.png')});
   await escuchar(()=>p.click('#guia'));
   await volver('boton');
   await telescopio.click();
   await cupula.waitFor();
   await tecla('ArrowRight');const derecha=await foco();
   await tecla('ArrowLeft');const izquierda=await foco();
   assert.ok(derecha>=0&&izquierda>=0&&derecha!==izquierda,'Las flechas deben cambiar de tarjeta');
   await escuchar(()=>tecla('Enter'));
   await volver('Escape');
   await p.click('#charla');
   const avisos=await oidos();
   await tecla('ArrowUp');await cupula.waitFor();
   await tarjetas.first().click();
   assert.equal((await p.locator('#parlamento').innerText()).trim(),frase);
   assert.ok(await p.evaluate(()=>!vozActiva&&grabacion.paused));
   await volver('ArrowDown');
   assert.equal(await oidos(),avisos);
   assert.deepEqual(await progreso(),antes);
   // La puerta anterior sigue disponible y se puede entrar y volver de un juego.
   await p.click('[data-puerta="0"] span');
   await p.click('[data-modo="libre"]');
   await f.locator('#free.active').waitFor();
   await f.locator('header #inicio,header #home').first().click();
   await telescopio.waitFor();
   assert.deepEqual(errores,[]);
   console.log('Observatorio · 1366×'+height+', teclado, telescopio, 5 anuncios, repetición, silencio, progreso y regreso al Garaje.')
  }finally{await p.close()}
 }
};
