'use strict';
const assert=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
module.exports=async(browser,dir)=>{
 const contexto=await browser.newContext({offline:true,viewport:{width:1366,height:600}});
 contexto.setDefaultTimeout(8000);
 contexto.setDefaultNavigationTimeout(40000);
 await contexto.addInitScript(()=>{
  if(location.protocol==='file:')sessionStorage.setItem('tallerInventosRemake.intro.v2','1')
 });
 const url=pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href;
 const errores=[];
 contexto.on('page',pagina=>pagina.on('pageerror',e=>errores.push(e.message)));
 const p=await contexto.newPage(),f=p.frameLocator('#game'),dialogo=f.locator('#dialog');
 const leer=k=>p.evaluate(k=>localStorage.getItem('tallerInventosRemake.'+k),k);
 const abrir=async()=>{
  await f.locator('#salirJuego').click();
  await f.locator('#dialog[open] #confirmarSalida').waitFor()
 };
 const intentos=()=>p.evaluate(()=>window.intentosCerrar);
 try{
  await p.goto(url);
  await p.waitForSelector('#estaciones [data-puerta="0"]');
  const historialInicial=await p.evaluate(()=>history.length);
  await p.click('#disco');await p.click('#diario .salir');
  const manual=await leer('manual');
  assert.ok(manual);
  await p.keyboard.press('ArrowLeft');
  await p.waitForFunction(x0=>!camino&&x!==x0,JSON.parse(manual).x);
  await p.click('[data-viaje="tren"]');await f.locator('#saltarPresentacion').click();
  await f.locator('[data-eleccion="TR01-B"]').click();
  await f.locator('button[onclick="volverTaller()"]').click();
  await p.click('#consola');
  await f.locator('#salirJuego').waitFor();
  assert.equal(await p.evaluate(()=>history.length),historialInicial,'Los cambios de juego no deben crear entradas en el historial');
  const viaje=await leer('aventura.v1');
  assert.notEqual(JSON.parse(viaje).x,JSON.parse(manual).x);
  await f.locator('[data-page="2"]').click();
  const campo=f.locator('#textoDiario'),texto='Hoy elegí el sonido de una hoja de papel.';
  await campo.fill('Hoy viajé en tren.');
  const anterior=await leer('sala.diario.v1');
  assert.ok(anterior);
  await p.evaluate(()=>{window.intentosCerrar=0;window.close=()=>window.intentosCerrar++});
  await abrir();
  await dialogo.getByRole('button',{name:'Cancelar'}).click();
  await abrir();await p.keyboard.press('Escape');await dialogo.waitFor({state:'hidden'});
  assert.equal(await campo.inputValue(),'Hoy viajé en tren.');
  assert.equal(await intentos(),0);

  // Si solo falla el diario, el viaje sí se guarda, pero cerrar perdería lo escrito.
  await p.evaluate(()=>{
   const original=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,v){
    if(k==='tallerInventosRemake.sala.diario.v1')throw new DOMException('Sin espacio','QuotaExceededError');
    return original.call(this,k,v)
   };
   window.restaurarEscritura=()=>{Storage.prototype.setItem=original}
  });
  // Al salir del campo se libera el permiso de escritura. Volver a enfocarlo
  // debe recuperarlo antes de aceptar la primera letra del nuevo texto.
  assert.equal(await campo.isEditable(),false);
  await campo.click();
  await campo.fill(texto);
  assert.equal(await campo.inputValue(),texto);
  await f.locator('#estadoDiario').getByText(/Guardado temporal/).waitFor();
  assert.equal(await leer('sala.diario.v1'),anterior);
  await abrir();
  await f.locator('#confirmarSalida').click();
  await dialogo.getByRole('button',{name:/reintentar|intentar de nuevo/i}).waitFor();
  assert.equal(await intentos(),0);
  assert.equal(await campo.inputValue(),texto);
  await p.evaluate(()=>window.restaurarEscritura());
  await f.locator('#confirmarSalida').click();
  await dialogo.getByText(/Partida guardada/i).first().waitFor();
  assert.match(await dialogo.getByRole('status').innerText(),/cierra|cerrar/i);
  assert.equal(await intentos(),1);
  await dialogo.getByRole('button',{name:'Volver a jugar'}).click();
  await dialogo.waitFor({state:'hidden'});
  assert.equal(await leer('manual'),manual);
  assert.equal(JSON.parse(await leer('sala.diario.v1'))[0].texto,texto);

  // Edge permite cerrar ventanas creadas por el juego. Aquí se usa su cierre real.
  const [ventana]=await Promise.all([p.waitForEvent('popup'),p.evaluate(url=>{window.open(url)},url)]);
  await ventana.waitForLoadState();
  await ventana.waitForSelector('#estaciones [data-puerta="0"]');
  await ventana.click('#consola');
  const sala=ventana.frameLocator('#game');
  await sala.locator('[data-page="2"]').click();
  assert.equal(await sala.locator('#textoDiario').inputValue(),texto);
  await sala.locator('#textoDiario').fill(texto+' ¡Mañana sigo!');
  await sala.locator('#salirJuego').click();
  await Promise.all([ventana.waitForEvent('close'),sala.locator('#confirmarSalida').click()]);
  await p.reload();await p.waitForSelector('#estaciones [data-puerta="0"]');
  assert.equal(JSON.parse(await leer('sala.diario.v1'))[0].texto,texto+' ¡Mañana sigo!');
  assert.equal(JSON.parse(await leer('tren.v1')).decisiones.TR01,'TR01-B');
  assert.equal(await leer('aventura.v1'),viaje);
  assert.equal(await leer('manual'),manual);
  await probarPanelFamiliar(p,url);
  assert.deepEqual(errores,[]);
  await probarCierreEnAplicacion(browser.browserType(),url);
  console.log('Salida · cancelar, Escape, error de escritura, reintento, cierre bloqueado y real, diario, viaje y copia manual.')
 }catch(e){if(!p.isClosed())await p.screenshot({path:join(dir,'fallo-salida.png')});throw e}
 finally{await contexto.close()}
}

async function probarPanelFamiliar(p,url){
 const abrir=async pagina=>{
  await pagina.click('#consola');
  const sala=pagina.frameLocator('#game');
  await sala.locator('[data-page="2"]').click();
  return sala
 };
 const sala=await abrir(p);
 for(let i=0;i<3;i++){
  await sala.locator('#textoDiario:not([readonly])').waitFor();
  await sala.locator('[data-page="2"]').click()
 }
 await sala.locator('#textoDiario').fill('Texto de la primera ventana');
 const otra=await p.context().newPage();
 await otra.goto(url);
 const segunda=await abrir(otra);
 await segunda.getByText(/Otra ventana está editando/).waitFor();
 assert.equal(await segunda.locator('#textoDiario').isEditable(),false);
 await segunda.locator('#familia').click();
 await segunda.locator('#borrarPartida').click();
 assert(await segunda.locator('#confirmarBorrado').isDisabled());
 await segunda.locator('#palabraBorrado').fill('BORRAR');
 await segunda.locator('#confirmarBorrado').click();
 await segunda.getByText(/Cierra las otras ventanas/).waitFor();
 await otra.close();
 await sala.locator('#familia').click();
 await sala.locator('#ajusteDiario').click();
 await sala.locator('#dialog').getByRole('button',{name:'Cerrar'}).click();
 assert.equal(await sala.locator('#textoDiario').count(),0);
 await sala.locator('#familia').click();
 await sala.locator('#ajusteDiario').click();
 await sala.locator('#dialog').getByRole('button',{name:'Cerrar'}).click();
 assert.equal(await sala.locator('#textoDiario').inputValue(),'Texto de la primera ventana');
 await p.evaluate(async()=>{
  localStorage.setItem('tallerInventosRemake.otraAplicacion','ajeno');
  photo('Foto','data:image/png;base64,AA==');
  const sello=await respaldo.preparar('1.8.0','1.9.0');
  await respaldo.cerrar(sello)
 });
 await sala.locator('#familia').click();
 await sala.locator('#borrarPartida').click();
 await sala.locator('#cancelarBorrado').click();
 assert(await p.evaluate(()=>!!localStorage.getItem('tallerInventosRemake.manual')));
 await sala.locator('#borrarPartida').click();
 await sala.locator('#palabraBorrado').fill('BORRAR');
 await Promise.all([p.waitForEvent('load'),sala.locator('#confirmarBorrado').click()]);
 await p.waitForSelector('#estaciones [data-puerta="0"]');
 const estado=await p.evaluate(async()=>({
  copia:(await respaldo.estado()).disponible,diario:readSession('sala.diario.v1',[]),fotos:album(),
  manual:localStorage.getItem('tallerInventosRemake.manual'),otra:localStorage.getItem('tallerInventosRemake.otraAplicacion')
 }));
 assert.deepEqual(estado,{copia:false,diario:[],fotos:[],manual:null,otra:'ajeno'});
 console.log('Panel familiar · diario simultáneo, pausa, reactivación, cancelación y borrado con dos ventanas y copia de actualización.')
}

// Una ventana abierta por script siempre se puede cerrar. El lanzador de Santiago
// abre una aplicación independiente, donde también importa el historial de cada iframe.
async function probarCierreEnAplicacion(edge,url){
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
  await f.locator('button[onclick="volverTaller()"]').click();
  await p.click('#consola');
  await f.locator('#home').click();
  await p.click('#consola');
  await f.locator('#salirJuego').click();
  assert.equal(await p.evaluate(()=>history.length),1);
  await Promise.all([p.waitForEvent('close',{timeout:5000}),f.locator('#confirmarSalida').click()]);
 }finally{await ctx.close()}
}
