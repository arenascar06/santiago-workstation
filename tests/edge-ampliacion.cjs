'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
async function probar(browser,dir){
 fs.mkdirSync(dir,{recursive:true});
 const viewport={width:1366,height:768};
 const context=await browser.newContext({viewport,deviceScaleFactor:1,offline:true});
 await context.addInitScript(()=>{try{sessionStorage.setItem('tallerInventosRemake.intro.v2','1')}catch{}});
 const page=await context.newPage();
 const pruebas=[],errores=[],muestras=[];
 const evidencia={viewport,navegador:browser.version(),pruebas,errores,muestras,
  limites:'Muestras de requestAnimationFrame de cuatro segundos durante una simulación del juego en este navegador. Miden oportunidades de dibujo. No cuentan cuadros físicos presentados ni validan otra GPU, otro equipo o partidas completas.'};
 const registrar=()=>fs.writeFileSync(path.join(dir,'ampliacion.json'),JSON.stringify(evidencia,null,2));
 page.on('pageerror',e=>errores.push(e.message.slice(0,300)));
 page.on('request',req=>{if(/^https?:/.test(req.url()))errores.push('Se intentó abrir '+req.url().slice(0,125))});
 const foto=nombre=>page.screenshot({path:path.join(dir,nombre+'.png')});
 async function abrir(j){
  await page.waitForFunction(()=>typeof window.openGame==='function');
  await page.evaluate(indice=>new Promise((resolve,reject)=>{
   const limite=setTimeout(()=>reject(Error('No se abrió la actividad '+indice)),16000);
   const game=document.getElementById('game');
   function cargado(){
    if(game.contentDocument?.URL==='about:srcdoc'&&game.contentDocument?.body?.childElementCount){
     game.removeEventListener('load',cargado);clearTimeout(limite);resolve(true);
    }
   }
   game.addEventListener('load',cargado);
   window.openGame(indice);
  }),j);
  const f=await (await page.locator('#game').elementHandle()).contentFrame();
  assert.ok(f);
  await f.evaluate(async()=>{await document.fonts.ready});
  return f;
 }
 async function medir(frame,actividad,selector,indicador){
  const muestra=await frame.evaluate(({selector,indicador})=>new Promise((resolve,reject)=>{
   const deltas=[];
   let t0,prev,visible=true,activo=true;
   const inicio=document.querySelector(indicador)?.textContent;
   const timeout=setTimeout(()=>reject(Error('No se completó la medición de animación')),14000);
   function avanzar(t){
    visible=visible&&!document.hidden;
    activo=activo&&!!document.querySelector(selector);
    if(prev!=null)deltas.push(t-prev);
    else t0=t;
    prev=t;
    if(t-t0<4200){requestAnimationFrame(avanzar);return}
    clearTimeout(timeout);
    deltas.sort((a,b)=>a-b);
    const ms=t-t0,n=deltas.length,p95=deltas[Math.ceil(n*.95)-1];
    resolve({visible,activo,duracionMs:+ms.toFixed(1),intervalos:n,fps:+(1000*n/ms).toFixed(2),
     p95Ms:+p95.toFixed(2),maxMs:+deltas.at(-1).toFixed(2),
     intervalosSobre34ms:deltas.filter(v=>v>34).length,inicio,fin:document.querySelector(indicador)?.textContent});
   }
   requestAnimationFrame(avanzar);
  }),{selector,indicador});
  muestras.push({actividad,...muestra});
  registrar();
  assert.ok(muestra.visible&&muestra.activo,actividad+' debe seguir activa y visible durante toda la muestra');
 }
 try{
  const url=pathToFileURL(path.join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href;
  await page.goto(url,{waitUntil:'load',timeout:90000});
  await page.bringToFront();
  evidencia.agente=await page.evaluate(()=>navigator.userAgent);
  const progreso=j=>page.evaluate(i=>window.progress(i),j);
  for(const j of [3,6,7]){
   const f=await abrir(j);
   const boton=f.locator(j===6?'#howard':'#voice');
   await boton.locator('.retratoHoward').waitFor({timeout:4000});
   assert(await boton.locator('.retratoHoward').evaluate(async img=>{await img.decode();return img.naturalWidth>0}),'Falta la imagen de Howard en la mesa '+j);
   await boton.click();
   await page.waitForFunction(()=>!grabacion.paused&&grabacion.currentTime>.06&&Number(guiaEnMesa.dataset.gesto)>0,null,{timeout:4500});
   const clave=await page.evaluate(()=>Object.keys(pistasHoward).find(k=>grabacion.src.endsWith(pistasHoward[k][1])));
   assert.match(clave,j===6?/^mq-/:/^ap-/);
   await page.evaluate(()=>callar());
   assert.equal(await boton.locator('.retratoHoward').getAttribute('data-gesto'),'0');
   await page.evaluate(()=>home())
  }
  pruebas.push('Voz de Howard y retrato sincronizado en ambos tableros de Aparatos y en Máquinas');
  const aparatos=await abrir(7);
  const premios=await progreso(7);
  assert.match(await aparatos.locator('#tip').textContent(),/Santiago|pieza/i);
  await foto('tutor-aparatos');
  await aparatos.locator('#example').click();
  assert.match(await aparatos.locator('#title').textContent(),/Howard/);
  for(const [slot,choice] of [1,0,0].entries()){
   await aparatos.locator(`[data-slot="${slot}"][data-choice="${choice}"]`).click();
  }
  await aparatos.locator('#run').click();
  await aparatos.locator('#result').filter({hasText:'Práctica superada'}).waitFor({timeout:15000});
  await foto('practica-aparatos');
  assert.deepEqual(await progreso(7),premios);
  await aparatos.locator('#example').click();
  assert.doesNotMatch(await aparatos.locator('#title').textContent(),/Howard/);
  assert.equal(await aparatos.locator('[data-slot][aria-pressed="true"]').count(),0);
  pruebas.push('Aparatos · práctica de Howard sin premio ni cambios de piezas');
  const circuitos=await abrir(3);
  const sellos=await progreso(3);
  assert.match(await circuitos.locator('#coachText').textContent(),/Santiago|pieza/i);
  await circuitos.locator('#example').click();
  assert.match(await circuitos.locator('#level').textContent(),/Howard/);
  await circuitos.locator('#help').click();
  assert.ok((await circuitos.locator('#hint p').textContent()).trim().length>5);
  await foto('ayuda-circuitos');
  await circuitos.locator('#example').click();
  assert.doesNotMatch(await circuitos.locator('#level').textContent(),/Howard/);
  assert.deepEqual(await progreso(3),sellos);
  pruebas.push('Circuitos · ayuda, ejemplo y regreso sin premio');
  const hangar=await abrir(5);
  await hangar.locator('#contracts').click();
  assert.equal(await hangar.locator('[data-contract]').count(),18);
  assert.ok(await hangar.locator('[data-contract="1"]').isDisabled());
  await foto('contratos-hangar');
  const modelos=['0010100000','1121210210','0102020000'];
  for(const [i,modelo] of modelos.entries()){
   await hangar.locator(`[data-contract="${i}"]`).click();
   for(const [n,valor] of [...modelo].entries()){
    await hangar.locator('#parts button').nth(n).click();
    await hangar.locator('#choices button').nth(Number(valor)).click();
   }
   if(i===0)await hangar.locator('#photo').click();
   await hangar.locator('#run').click();
   if(i===0){
    await medir(hangar,'Hangar · Exploradores','#skip:not([hidden])','#badge');
    assert.notEqual(muestras.at(-1).inicio,muestras.at(-1).fin);
    await foto('simulacion-hangar');
   }
   await hangar.locator('#skip').click();
   await hangar.locator('#contractsDialog[open]').waitFor();
   assert.match(await hangar.locator('#brief').textContent(),/Entrega completada/);
   assert.ok(await hangar.locator(`[data-contract="${i+1}"]`).isEnabled());
  }
  await foto('contrato-1-completo');
  await hangar.locator('#closeBoard').click();
  assert.equal((await progreso(5)).some(Boolean),false);
  pruebas.push('Hangar · primer contrato completo con tres diseños y tres entregas sin alterar las misiones');
  const maquinas=await abrir(6);
  await maquinas.locator('#journey').click();
  assert.match(await maquinas.locator('#number').textContent(),/Etapa 1 de 12/);
  await maquinas.locator('[data-part="cinta"]').click();
  await maquinas.locator('[data-part="camara"]').click();
  await maquinas.locator('#play').click();
  await maquinas.locator('#next').waitFor({timeout:14000});
  assert.match(await maquinas.locator('#journey').textContent(),/1\/12/);
  await foto('campana-maquinas');
  await maquinas.locator('#next').click();
  assert.match(await maquinas.locator('#number').textContent(),/Etapa 2 de 12/);
  assert.equal((await progreso(6)).some(Boolean),false);
  pruebas.push('Máquinas · La primera chispa desbloquea Control de tráfico sin alterar los retos clásicos');
  // La primera etapa dura menos de cuatro segundos. El lavado de cinco ratones mantiene la máquina en marcha.
  await maquinas.locator('#mission').selectOption('0');
  for(let i=0;i<2;i++)await maquinas.locator('[data-part="cinta"]').click();
  await maquinas.locator('#play').click();
  await medir(maquinas,'Máquinas · Lavado y secado','#mission:disabled','#position');
  assert.notEqual(muestras.at(-1).inicio,muestras.at(-1).fin);
  await foto('simulacion-maquinas');
  await maquinas.locator('#reset').click();
  let sala=await abrir(9);
  const secciones=['Mis aventuras','Crear una idea','Diario',null,'Tus capturas','Glosario','Inventos reales','Fichas de inventos','Máquinas en acción'];
  const ver=async i=>{
   const pagina=[0,8,2,null,4,4,4,8,8][i];
   await sala.locator(`[data-page="${pagina}"]`).click();
   if(pagina!==i)await sala.locator(`[data-sub="${i}"]`).click()
  };
  assert.equal(await sala.locator('[data-page]').count(),4);
  assert.equal(await sala.locator('[data-page="3"]').count(),0);
  async function comprobarControles(selectores){
   const fuera=await sala.evaluate(selectores=>{
    const inicio=document.getElementById('main');
    const errores=[];
    if(inicio.scrollWidth>inicio.clientWidth+1)errores.push('desborde horizontal');
    for(const selector of ['#home','#actualizarJuego','[data-page]',...selectores]){
     const nodos=document.querySelectorAll(selector);
     if(!nodos.length)errores.push('falta '+selector);
     for(const nodo of nodos){
      const {left,right,top,bottom,width,height}=nodo.getBoundingClientRect();
      const centro=document.elementFromPoint(left+width/2,top+height/2);
      if(!width||!height||left<0||right>innerWidth||top<0||bottom>innerHeight||!nodo.contains(centro))errores.push(selector+' a '+top+'…'+bottom);
     }
    }
    return errores;
   },selectores);
   assert.deepEqual(fuera,[],'Controles inaccesibles en la Sala a '+page.viewportSize().height+' px · '+fuera.join(', '));
  }
  const diario='Probé con tres aviones.\n¿Cuál llegará más lejos mañana?';
  const certificado={name:'Lámpara de bolsillo',problem:'Alumbrar el camino',how:'Un sensor abre el circuito con luz.',novel:'Ajuste para leer en la feria'};
  const controlesPrueba=['[data-experimento]','.escogerReto button','[data-ajuste]'];
  const controlesAnimacion=['#play','#reiniciarExperimento','#timeline'];
  for(const [i,nombre] of secciones.entries()){
   if(!nombre)continue;
   await ver(i);
   assert.ok((await sala.locator('#page').innerText()).toLowerCase().includes(nombre.toLowerCase()),nombre);
   if(i===0){
    assert.equal(await sala.locator('[data-room]').count(),8);
    assert.equal(await sala.locator('[data-aventura]').count(),3);
    assert.ok(await sala.locator('[data-aventura]').last().evaluate(n=>n.getBoundingClientRect().bottom<=innerHeight))
   }
   if(i===8){
    assert.equal(await sala.locator('[data-experimento]').count(),3);
    assert.equal(await sala.locator('[data-pronostico],#step').count(),0);
    await comprobarControles(controlesPrueba);
    await sala.click('[data-experimento="1"]');
    assert.equal(await sala.locator('#play').isVisible(),false);
    await sala.click('[data-ajuste="0"]');
    await comprobarControles(controlesAnimacion);
    await sala.locator('#timeline').press('End');
    assert.match(await sala.locator('#resultado').innerText(),/Prueba otra vez/);
    assert.equal(await sala.locator('#siguienteReto').count(),0);
    await sala.click('[data-ajuste="1"]');
    await sala.waitForFunction(()=>document.getElementById('timeline').value==='240',null,{timeout:15000});
    assert.match(await sala.locator('#resultado').innerText(),/La caja subió 16 cm/);
    assert.equal(await sala.locator('#anotarExperimento').count(),0);
    await foto('sala-experimento');
    await sala.click('#reiniciarExperimento');
    assert.equal(await sala.locator('#timeline').inputValue(),'0');
   }
   if(i===1){
    const idea=await sala.locator('#challenge').textContent();
    await sala.getByRole('button',{name:/Cambiar/}).first().click();
    assert.notEqual(await sala.locator('#challenge').textContent(),idea);
    assert.equal(await sala.getByRole('button',{name:/Llevar al diario/i}).count(),0);
   }
   if(i===2){
    assert.equal(await sala.locator('#pruebasDiario,#saveNote').count(),0);
    await comprobarControles(['#fechaDiario','#textoDiario']);
    const registro=await sala.locator('#accionesDiario').innerText();
    assert.match(registro,/Hangar/);
    assert.match(registro,/Circuito de ratones/);
    await sala.locator('#textoDiario').fill(diario);
   }
   if(i===4){
    await sala.locator('.files img').first().waitFor();
    assert.equal(await sala.locator('[data-experimento]').count(),0);
   }
   if(i===5){
    await sala.locator('#search').fill('energia');
    assert.match(await sala.locator('#terms').textContent(),/Energía/);
   }
   if(i===6){
    assert.equal(await sala.locator('[data-periodo]').count(),6);
    for(let anio=2000;anio<=2025;anio+=5){
     await sala.click('[data-periodo="'+anio+'"]');
     const fechas=await sala.locator('[data-anio]').evaluateAll(xs=>xs.map(n=>Number(n.dataset.anio)));
     assert(fechas.length>=4&&fechas.every(y=>y>=anio&&y<anio+5&&y<=2026));
    }
    assert.equal(await sala.getByText(/investigar en (mi|el) diario/i).count(),0)
   }
   if(i===7){
    for(const [k,v] of Object.entries(certificado))await sala.locator('#'+k).fill(v);
    await sala.locator('#stamp').click();
    await sala.locator('#dialog[open]').waitFor();
    assert.equal(await sala.locator('#dialog h2').textContent(),certificado.name);
    await foto('sala-certificado');
    await sala.locator('#dialog').getByRole('button',{name:'Cerrar'}).click();
   }
   await foto('sala-'+i);
  }
  await page.setViewportSize({width:1366,height:600});
  await ver(8);
  await sala.click('[data-experimento="0"]');
  // La polea se reprodujo en tiempo real. Avanzar con el teclado en el resto.
  for(const [lab,soluciones] of [[1,0,2],[1,2,0],[1,0]].entries()){
   for(const [reto,opcion] of soluciones.entries()){
    assert.deepEqual(await sala.evaluate(()=>[lab,reto,ajuste]),[lab,reto,-1]);
    await comprobarControles(controlesPrueba);
    await sala.click('[data-ajuste="'+opcion+'"]');
    await sala.locator('#timeline').press('End');
    assert.match(await sala.locator('#resultado').innerText(),/¡Lo lograste!/);
    await comprobarControles([...controlesPrueba,...controlesAnimacion,'#siguienteReto']);
    if(!reto)await foto('sala-experimentos-'+lab+'-600');
    await sala.click('#siguienteReto');
   }
  }
  assert.deepEqual(await sala.evaluate(()=>[lab,reto,ajuste]),[0,0,-1]);
  await ver(2);
  await comprobarControles(['#fechaDiario','#textoDiario']);
  assert.equal(await sala.locator('#textoDiario').inputValue(),diario);
  assert.match(await sala.locator('#accionesDiario').innerText(),/Experimentos/);
  assert.equal(await sala.locator('#pruebasDiario,#saveNote').count(),0);
  assert.deepEqual(await page.evaluate(()=>['notas','borradorNota'].map(k=>localStorage.getItem('tallerInventosRemake.sala.'+k+'.v1'))),[null,null]);
  await foto('sala-diario-600');
  await page.setViewportSize(viewport);
  pruebas.push('Sala · cuatro secciones, actividad automática y diario, idea, álbum, simulación, biblioteca, glosario y ficha');
  await page.reload({waitUntil:'load',timeout:90000});
  sala=await abrir(9);
  await ver(2);
  assert.equal(await sala.locator('#textoDiario').inputValue(),diario);
  assert.match(await sala.locator('#accionesDiario').innerText(),/Experimentos/);
  await ver(7);
  await sala.locator('button.frame').first().click();
  const leido=await sala.locator('#dialog').textContent();
  for(const v of Object.values(certificado))assert.ok(leido.includes(v));
  await sala.locator('#dialog').getByRole('button',{name:'Cerrar'}).click();
  const recarga=await abrir(6);
  assert.match(await recarga.locator('#journey').textContent(),/1\/12/);
  const sellado=await abrir(5);
  assert.match(await sellado.locator('#contracts').textContent(),/3\/18/);
  assert.deepEqual(await progreso(3),sellos);
  assert.deepEqual(await progreso(7),premios);
  pruebas.push('Recarga · diario, actividad de experimentos y ficha conservados, avances separados y prácticas sin premios');
  assert.deepEqual(errores,[]);
  console.log('Edge · ampliación y sala de control',JSON.stringify(muestras));
 }catch(err){
  errores.push(err.message.slice(0,450));
  await foto('fallo-ampliacion').catch(()=>{});
  throw err;
 }finally{
  registrar();await context.close();
 }
}
module.exports=probar;
