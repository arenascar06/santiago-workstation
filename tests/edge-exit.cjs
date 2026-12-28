'use strict';
const assert=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
module.exports=async(browser,dir)=>{
 const context=await browser.newContext({offline:true,viewport:{width:1366,height:600}});
 context.setDefaultTimeout(8000);
 context.setDefaultNavigationTimeout(40000);
 await context.addInitScript(()=>{
  if(location.protocol==='file:')sessionStorage.setItem('tallerInventosRemake.intro.v2','1')
 });
 const url=pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href;
 const errors=[];
 context.on('page',pageData=>pageData.on('pageerror',e=>errors.push(e.message)));
 const p=await context.newPage(),f=p.frameLocator('#game'),dialogue=f.locator('#dialog');
 const read=k=>p.evaluate(k=>localStorage.getItem('tallerInventosRemake.'+k),k);
 const openPanel=async()=>{
  await f.locator('#salirJuego').click();
  await f.locator('#dialog[open] #confirmarSalida').waitFor()
 };
 const attempts=()=>p.evaluate(()=>window.closeAttempts);
 try{
  await p.goto(url);
  await p.waitForSelector('#estaciones [data-puerta="0"]');
  const historyInitial=await p.evaluate(()=>history.length);
  await p.click('#disco');await p.click('#diario .salir');
  const manual=await read('manual');
  assert.ok(manual);
  await p.keyboard.press('ArrowLeft');
  await p.waitForFunction(x0=>!pathway&&x!==x0,JSON.parse(manual).x);
  await p.click('[data-viaje="tren"]');await f.locator('#saltarPresentacion').click();
  await f.locator('[data-eleccion="TR01-B"]').click();
  await f.locator('button[onclick="backToWorkshop()"]').click();
  await p.click('#consola');
  await f.locator('#salirJuego').waitFor();
  assert.equal(await p.evaluate(()=>history.length),historyInitial,'Los cambios de juego no deben crear entradas en el historial');
  const journeyData=await read('aventura.v1');
  assert.notEqual(JSON.parse(journeyData).x,JSON.parse(manual).x);
  await f.locator('[data-page="2"]').click();
  const localField=f.locator('#textoDiario'),text='Hoy elegí el sonido de una hoja de papel.';
  await localField.fill('Hoy viajé en tren.');
  const previous=await read('sala.diario.v1');
  assert.ok(previous);
  await p.evaluate(()=>{window.closeAttempts=0;window.close=()=>window.closeAttempts++});
  await openPanel();
  await dialogue.getByRole('button',{name:'Cancelar'}).click();
  await openPanel();await p.keyboard.press('Escape');await dialogue.waitFor({state:'hidden'});
  assert.equal(await localField.inputValue(),'Hoy viajé en tren.');
  assert.equal(await attempts(),0);

  // If only the diary fails, the journey is saved but closing would lose the entry.
  await p.evaluate(()=>{
   const original=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,v){
    if(k==='tallerInventosRemake.sala.diario.v1')throw new DOMException('Sin espacio','QuotaExceededError');
    return original.call(this,k,v)
   };
   window.restoreStorageWrite=()=>{Storage.prototype.setItem=original}
  });
  // Leaving the field releases the write lock. Refocusing the field
  // must reacquire it before accepting the first letter of the new text.
  assert.equal(await localField.isEditable(),false);
  await localField.click();
  await localField.fill(text);
  assert.equal(await localField.inputValue(),text);
  await f.locator('#estadoDiario').getByText(/Guardado temporal/).waitFor();
  assert.equal(await read('sala.diario.v1'),previous);
  await openPanel();
  await f.locator('#confirmarSalida').click();
  await dialogue.getByRole('button',{name:/reintentar|intentar de nuevo/i}).waitFor();
  assert.equal(await attempts(),0);
  assert.equal(await localField.inputValue(),text);
  await p.evaluate(()=>window.restoreStorageWrite());
  await f.locator('#confirmarSalida').click();
  await dialogue.getByText(/Partida guardada/i).first().waitFor();
  assert.match(await dialogue.getByRole('status').innerText(),/cierra|cerrar/i);
  assert.equal(await attempts(),1);
  await dialogue.getByRole('button',{name:'Volver a jugar'}).click();
  await dialogue.waitFor({state:'hidden'});
  assert.equal(await read('manual'),manual);
  assert.equal(JSON.parse(await read('sala.diario.v1'))[0].texto,text);

  // Edge allows windows opened by the game to close. Test the real close operation here.
  const [windowData]=await Promise.all([p.waitForEvent('popup'),p.evaluate(url=>{window.open(url)},url)]);
  await windowData.waitForLoadState();
  await windowData.waitForSelector('#estaciones [data-puerta="0"]');
  await windowData.click('#consola');
  const room=windowData.frameLocator('#game');
  await room.locator('[data-page="2"]').click();
  assert.equal(await room.locator('#textoDiario').inputValue(),text);
  await room.locator('#textoDiario').fill(text+' ¡Mañana sigo!');
  await room.locator('#salirJuego').click();
  await Promise.all([windowData.waitForEvent('close'),room.locator('#confirmarSalida').click()]);
  await p.reload();await p.waitForSelector('#estaciones [data-puerta="0"]');
  assert.equal(JSON.parse(await read('sala.diario.v1'))[0].texto,text+' ¡Mañana sigo!');
  assert.equal(JSON.parse(await read('tren.v1')).decisiones.TR01,'TR01-B');
  assert.equal(await read('aventura.v1'),journeyData);
  assert.equal(await read('manual'),manual);
  await testPanelFamily(p,url);
  assert.deepEqual(errors,[]);
  await testExitInApp(browser.browserType(),url);
  console.log('Salida · cancelar, Escape, error de escritura, reintento, cierre bloqueado y real, diario, viaje y copia manual.')
 }catch(e){if(!p.isClosed())await p.screenshot({path:join(dir,'fallo-salida.png')});throw e}
 finally{await context.close()}
}

async function testPanelFamily(p,url){
 const openPanel=async pageData=>{
  await pageData.click('#consola');
  const room=pageData.frameLocator('#game');
  await room.locator('[data-page="2"]').click();
  return room
 };
 const room=await openPanel(p);
 for(let i=0;i<3;i++){
  await room.locator('#textoDiario:not([readonly])').waitFor();
  await room.locator('[data-page="2"]').click()
 }
 await room.locator('#textoDiario').fill('Texto de la primera ventana');
 const another=await p.context().newPage();
 await another.goto(url);
 const secondEntry=await openPanel(another);
 await secondEntry.getByText(/Otra ventana está editando/).waitFor();
 assert.equal(await secondEntry.locator('#textoDiario').isEditable(),false);
 await secondEntry.locator('#familia').click();
 await secondEntry.locator('#ajusteDiario').click();
 await room.locator('#textoDiario').waitFor({state:'detached'});
 await secondEntry.locator('#ajusteDiario').click();
 await room.locator('#textoDiario').waitFor();
 assert.equal(await room.locator('#textoDiario').inputValue(),'Texto de la primera ventana');
 await secondEntry.locator('#borrarPartida').click();
 assert(await secondEntry.locator('#confirmarBorrado').isDisabled());
 await secondEntry.locator('#palabraBorrado').fill('BORRAR');
 await secondEntry.locator('#confirmarBorrado').click();
 await secondEntry.getByText(/Cierra las otras ventanas/).waitFor();
 await another.close();
 await room.locator('#familia').click();
 await room.locator('#ajusteDiario').click();
 await room.locator('#dialog').getByRole('button',{name:'Cerrar'}).click();
 assert.equal(await room.locator('#textoDiario').count(),0);
 await room.locator('#familia').click();
 await room.locator('#ajusteDiario').click();
 await room.locator('#dialog').getByRole('button',{name:'Cerrar'}).click();
 assert.equal(await room.locator('#textoDiario').inputValue(),'Texto de la primera ventana');
 await p.evaluate(async()=>{
  localStorage.setItem('tallerInventosRemake.otraAplicacion','ajeno');
  photo('Foto','data:image/png;base64,AA==');
  const stamp=await backup.preparar('1.8.0','1.9.0');
  await backup.cerrar(stamp)
 });
 await room.locator('#familia').click();
 await room.locator('#borrarPartida').click();
 await room.locator('#cancelarBorrado').click();
 assert(await p.evaluate(()=>!!localStorage.getItem('tallerInventosRemake.manual')));
 await room.locator('#borrarPartida').click();
 await room.locator('#palabraBorrado').fill('BORRAR');
 await Promise.all([p.waitForEvent('load'),room.locator('#confirmarBorrado').click()]);
 await p.waitForSelector('#estaciones [data-puerta="0"]');
 const state=await p.evaluate(async()=>({
  copia:(await backup.estado()).disponible,diario:readSession('sala.diario.v1',[]),fotos:album(),
  manual:localStorage.getItem('tallerInventosRemake.manual'),otra:localStorage.getItem('tallerInventosRemake.otraAplicacion')
 }));
 assert.deepEqual(state,{copia:false,diario:[],fotos:[],manual:null,otra:'ajeno'});
 console.log('Panel familiar · diario simultáneo, pausa, reactivación, cancelación y borrado con dos ventanas y copia de actualización.')
}

// A script can always close a window it opened. Santiago's launcher
// opens a standalone app where each iframe's history also matters.
async function testExitInApp(edge,url){
 const ctx=await edge.launchPersistentContext('',{
  channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true,offline:true,
  viewport:{width:1366,height:600},ignoreDefaultArgs:['about:blank'],
  args:['--app='+url,'--no-first-run','--no-default-browser-check','--disable-background-mode','--autoplay-policy=no-user-gesture-required']
 });
 try{
  const p=ctx.pages()[0]||await ctx.waitForEvent('page'),f=p.frameLocator('#game');
  await p.click('#skip');
  await p.click('[data-viaje="tren"]');
  await f.locator('#saltarPresentacion').click();
  await f.locator('[data-eleccion="TR01-B"]').click();
  await f.locator('button[onclick="backToWorkshop()"]').click();
  await p.click('#consola');
  await f.locator('#home').click();
  await p.click('#consola');
  await f.locator('#salirJuego').click();
  assert.equal(await p.evaluate(()=>history.length),1);
  await Promise.all([p.waitForEvent('close',{timeout:5000}),f.locator('#confirmarSalida').click()]);
 }finally{await ctx.close()}
}
