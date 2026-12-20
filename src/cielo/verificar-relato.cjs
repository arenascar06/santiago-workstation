'use strict';
// node verificar-relato.cjs <juego.html> <informe.json>
// Dos perfiles nuevos por altura. Ninguna ruta escribe una partida ni llama al motor del juego.
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||'playwright');
const invitados=require('../laboratorio/pistas-invitados.json');
const html=path.resolve(process.argv[2]||path.join(__dirname,'../../dist/El taller de los inventos de Santiago.html'));
const salida=path.resolve(process.argv[3]||path.join(__dirname,'../../dist/evidencia/relato-cielo.json'));
if(!/\.json$/i.test(salida))throw Error('El informe debe terminar en .json');
const informe={juego:path.basename(html),version:'',motor:'',recorridos:[],errores:[],
 alcance:'Edge sin conexión. Una partida por camino y altura. Acciones sobre controles visibles, lectura del guardado y del estado de la pantalla. Sin modificar respuestas ni simular el regreso al laboratorio.'};

async function enPantalla(control){
 await control.waitFor();
 const b=await control.boundingBox(),v=control.page().viewportSize();
 assert(b&&b.x>=-1&&b.y>=-1&&b.x+b.width<=v.width+1&&b.y+b.height<=v.height+1,'Control fuera de la pantalla '+control+' '+JSON.stringify(b));
}
async function fila(page,caso,grupo,feria=false){
 const f=page.frameLocator('#game');
 for(let i=0;i<5;i++){
  const id=grupo+'-0'+(i+1);
  caso.paso=id;
  await f.locator('.barra h3',{hasText:id}).waitFor();
  const elegir=async nombre=>{
   await f.locator(grupo==='P01'?'#montaje .pieza':'#montaje button').filter({hasText:nombre}).first().click();
   caso.gestos++
  };
  if(grupo==='M01')await elegir(['+2','−4','×3','÷2','−8'][i]);
  if(grupo==='F01'){await f.locator('#montaje input').first().fill(String(i+1));caso.gestos++}
  if(grupo==='F03'){await f.locator('#montaje select[aria-label="Fuerza"]').selectOption({label:[4,4,4,3,6][i]+' N'});caso.gestos++}
  if(grupo==='Q01')for(const paso of ['fundir','evaporar','condensar','solidificar','fundir evaporar'][i].split(' '))await elegir(paso);
  if(grupo==='P01')for(const paso of ['→→','↓↓↓','→→↓','↑←←↑','↑↑→→↓'][i])await elegir(paso);
  if(grupo==='I01')for(let j=0;j<4;j++){
   await f.locator('#montaje select').nth(j).selectOption({label:['1100','0101','1010','0110','1010'][i][j]==='1'?'entra':'fuera'});
   caso.gestos++
  }
  await f.locator('#guia.completa').waitFor();
  caso.retos.push(id);
  const destino=i===4?(feria?'#volverMision':'#seguirCielo'):'#sig';
  if(i===4){
   assert.match(await f.locator('#metaPieza').innerText(),/5\s*\/\s*5/);
   if(feria)assert.match(await f.locator(destino).innerText(),/Volver a mi misión/);
   else assert.equal(await f.locator('#volverMision').count(),0);
   await enPantalla(f.locator(destino))
  }
  await f.locator(destino).click()
 }
}
async function partida(page,caso,estreno){
 const datos=await page.evaluate(()=>readSession('cielo.v1',null));
 assert.deepEqual([...datos.resueltos].sort(),[...caso.retos].sort());
 assert.equal(datos.estreno,estreno);
 return datos
}
async function cartaDeAmanda(page,caso){
 const f=page.frameLocator('#game'),click=selector=>f.locator(selector).click();
 const voz=async(clave,selector)=>{
  const frase=(await f.locator(selector).first().innerText()).trim();
  const texto=await page.evaluate(k=>pistasHoward[k]?.[0],clave);
  if(clave in invitados)assert.equal(texto,invitados[clave],clave+' en el catálogo integrado');
  if(clave==='howard-voz-bitacora'){
   assert.match(texto,/colocar la tarjeta/i);
   assert(frase.endsWith(texto),'La guía escrita debe coincidir con la voz de Howard')
  }else assert.equal(frase,texto,clave+' en pantalla');
  // Esperar el relevo natural de Amanda a Howard. No avanzar el reloj ni invocar la narración.
  await page.waitForFunction(k=>!grabacion.paused&&grabacion.currentTime>0&&
   grabacion.currentSrc==='data:audio/mpeg;base64,'+pistasHoward[k][1],clave,{timeout:clave==='howard-voz-bitacora'?45000:5000});
  caso.voces.push(clave)
 };
 caso.voces=[];
 caso.paso='Sobre de Amanda';
 await voz('amanda-sobre','.mensajeCarta p');
 await click('#carta');
 caso.paso='Carta de Amanda';
 await f.locator('.tarjetaPendiente').waitFor();
 const relato=await f.locator('.cuentoCielo').innerText();
 assert.doesNotMatch(relato,/\bplanta\b/i);
 for(const motivo of [/feria/i,/Carmen/i,/proyec|estrellas/i])assert.match(relato,motivo);
 assert.equal(await f.locator('#carta').innerText(),'Colocar la tarjeta');
 await enPantalla(f.locator('#carta'));
 await voz('amanda-carta','.mensajeCarta p');
 await voz('howard-voz-bitacora','.bitacoraCarta');
 caso.paso='Colocar la tarjeta';
 caso.controlTarjeta=caso.height===600?'#carta':'.tocarCarta';
 await enPantalla(f.locator(caso.controlTarjeta));
 await click(caso.controlTarjeta);
 await f.locator('.estrellaPostal').waitFor();
 await f.locator('.tarjetaPuesta').waitFor();
 assert.equal(await f.locator('.tarjetaPendiente').count(),0);
 await voz('amanda-voz-tarjeta','.mensajeCarta p');
 assert.equal(await f.locator('[data-idea]').count(),3);
}
async function regalo(page,caso){
 const f=page.frameLocator('#game'),click=selector=>f.locator(selector).click();
 await cartaDeAmanda(page,caso);
 caso.paso='Ensayo';
 // Ensayo con piezas prestadas. El modo manual impide que el tiempo de la máquina afecte al test.
 await click('[data-idea="mesa"]');
 assert.match(await f.locator('#proyectar').innerText(),/Ensayar/);
 await f.locator('.mesaCielo select').nth(1).selectOption({label:'Paso a paso'});
 await click('#proyectar');
 assert.equal(await f.locator('#repetirLlegada,.camaCarmen').count(),0);
 for(let i=1;i<12;i++)await click('#pasoLuz');
 assert.match(await f.locator('#historia').innerText(),/prestadas/);
 await partida(page,caso,false);
 caso.ensayo=true;
 await click('#seguirCielo');
 for(const grupo of ['M01','F01','Q01','P01','I01'])await fila(page,caso,grupo);
 caso.paso='Estreno';
 assert.match(await f.locator('#estado').innerText(),/375/);
 assert.match(await f.locator('#proyectar').innerText(),/Estrenar/);
 assert.equal(await f.locator('.piezasProyector rect').count(),5);
 assert.equal(await f.locator('.piezaMesa small',{hasText:'En la caja'}).count(),5);
 await partida(page,caso,false);
 await enPantalla(f.locator('#esquinaCarmen'));
 await click('#esquinaCarmen');
 // Tras el ensayo, comprobar que la pista de ritmo puede activar el modo de una luz por toque.
 await f.locator('.mesaCielo select').nth(1).selectOption({label:'Giro lento'});
 await click('#ritmoCarmen');
 for(const id of ['#esquinaCarmen','#ritmoCarmen'])assert.equal(await f.locator(id).getAttribute('aria-pressed'),'true');
 await click('#proyectar');
 await f.locator('#repetirLlegada').waitFor();
 for(let i=1;i<12;i++){
  assert.equal(await f.locator('#cuentaLuz').innerText(),i+' / 12 luces');
  await click('#pasoLuz')
 }
 await f.locator('#repetirCarmen').waitFor();
 await enPantalla(f.locator('#repetirCarmen'));
 await f.locator('.camaCarmen .luzNueva').waitFor();
 await f.locator('[data-personaje="Carmen"] svg').first().waitFor();
 assert.match(await f.locator('.metaCumplida').innerText(),/Santiago.*Amanda/);
 const datos=await partida(page,caso,true);
 assert.equal(datos.opciones.rincon,1);
 assert.equal(datos.opciones.F,1);
 assert.equal(datos.opciones.P||0,0);
 caso.estreno=true;
 await click('#volver');
 await page.locator('#lab').waitFor();
 await page.reload({timeout:90000});
 await page.locator('[data-viaje="cielo"]').click();
 assert.match(await page.locator('#contenido h2').innerText(),/Carmen ya ve/);
 await page.locator('[data-objetivo="0"]').click();
 assert.match(await f.locator('#proyectar').innerText(),/Repetir función/);
 await partida(page,caso,true);
 caso.recuperado=true
}
async function encargos(page,caso){
 const f=page.frameLocator('#game');
 await f.locator('header button',{hasText:'Plaza'}).click();
 await f.locator('[data-portal="M"]').waitFor();
 await f.locator('#volver').click();
 await page.locator('[data-viaje="cielo"]').click();
 await page.locator('#contenido .paso:not([data-objetivo])').click();
 const diario=page.locator('#diario[open]');
 for(const [capitulo,objetivo,grupo] of [[1,0,'M01'],[4,1,'P01'],[5,2,'F03'],[7,0,'Q01'],[9,0,'I01']]){
  caso.paso='Feria '+capitulo;
  await diario.locator('summary').click();
  await diario.locator('details button').nth(capitulo-1).click();
  assert.match(await diario.locator('h2').innerText(),new RegExp('^Feria '+capitulo+' '));
  const boton=diario.locator('[data-objetivo="'+objetivo+'"]');
  assert.match(await boton.innerText(),/0\s*\/\s*5/);
  await boton.click();
  await fila(page,caso,grupo,true);
  caso.paso='Regreso de '+grupo;
  await page.locator('#lab').waitFor();
  // El primer capítulo solo pide M01. Al terminarlo corresponde el 2. El resto aún tiene tareas.
  const vuelta=capitulo===1?2:capitulo;
  assert.match(await diario.locator('h2').innerText(),new RegExp('^Feria '+vuelta+' '));
  if(capitulo!==1)assert.match(await boton.innerText(),/5\s*\/\s*5\s*✓/);
  assert.equal(await page.locator('#game:visible').count(),0);
  await partida(page,caso,false);
  caso.regresos.push({grupo,capitulo,vuelta})
 }
 assert.equal(caso.regresos.length,5)
}
async function recorrido(browser,height,ruta){
 const caso={ruta,width:1366,height,paso:'Entrada',retos:[],gestos:0,regresos:[],ok:false};
 informe.recorridos.push(caso);
 const ctx=await browser.newContext({viewport:{width:1366,height},offline:true});
 try{
  await ctx.addInitScript(()=>{try{sessionStorage.setItem('tallerInventosRemake.intro.v2','1')}catch{}});
  const page=await ctx.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror',e=>informe.errores.push(e.message.slice(0,200)));
  page.on('console',m=>{if(m.type()==='error')informe.errores.push(m.text().slice(0,200))});
  await page.goto(pathToFileURL(html).href,{timeout:90000});
  informe.version=await page.locator('meta[name="taller-version"]').getAttribute('content');
  await page.locator('[data-viaje="cielo"]').click();
  await page.locator('[data-objetivo="0"]').click();
  const f=page.frameLocator('#game');
  await f.locator('#saltarIntroCielo').click();
  const inicio=await f.locator('.cuentoCielo').innerText();
  assert.doesNotMatch(inicio,/\bplanta\b/i);
  for(const nombre of ['Amanda','Carmen','Santiago'])assert(inicio.includes(nombre),'Falta '+nombre+' en el inicio');
  if(ruta==='regalo')await regalo(page,caso);
  else await encargos(page,caso);
  assert.equal(new Set(caso.retos).size,25);
  caso.ok=true;caso.paso='Fin';
  console.log(height,ruta,caso.retos.length,'retos',caso.gestos,'gestos',caso.regresos.length,'regresos')
 }catch(e){
  const fallo=[height,ruta,caso.paso,e.stack?.slice(0,1100)||e.message].join(' · ');
  informe.errores.push(fallo);console.error(fallo)
 }finally{await ctx.close()}
}
async function probar(){
 const browser=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true,args:['--disable-background-networking','--disable-component-update']});
 try{
  informe.motor=browser.version();
  for(const altura of [600,768])for(const ruta of ['feria','regalo'])await recorrido(browser,altura,ruta)
 }finally{
  await browser.close();
  fs.mkdirSync(path.dirname(salida),{recursive:true});
  fs.writeFileSync(salida,JSON.stringify(informe,null,2)+'\n');
  console.log(salida)
 }
 if(informe.errores.length)throw Error(informe.errores.length+' fallos del relato de Cielo')
}
probar().catch(e=>{console.error(e);process.exitCode=1});
