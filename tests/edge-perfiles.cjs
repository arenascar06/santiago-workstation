'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
module.exports=async function probarPerfiles(browser,dir){
 const contexto=await browser.newContext({viewport:{width:1366,height:600},offline:true});
 const url=pathToFileURL(path.join(__dirname,'../dist/El taller de los inventos de Santiago.html')).href;
 const fallos=[];
 try{
  const p=await contexto.newPage();
  p.setDefaultTimeout(12000);
  p.on('pageerror',e=>fallos.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))fallos.push('Petición externa')});
  const captura=nombre=>p.screenshot({path:path.join(dir,'perfiles-'+nombre+'.png')});
  const guardado=()=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
  const entrar=async(selector,nombre)=>{
   await Promise.all([p.waitForEvent('domcontentloaded',{timeout:90000}),p.click(selector)]);
   await p.waitForFunction(nombre=>window.perfiles?.activo.nombre===nombre&&document.querySelector('#jugador svg'),nombre);
   if(await p.isVisible('#skip'))await p.click('#skip')
  };
  const sala=p.frameLocator('#game');
  const abrirDiario=async()=>{await p.click('#consola');await sala.locator('[data-page="2"]').click()};
  const abrirPrivado=async(frase,nuevo=false)=>{
   await sala.locator('#abrirPrivado').click();
   await sala.locator('#frase').fill(frase);
   if(nuevo)await sala.locator('#repite').fill(frase);
   await sala.locator('#desbloquear').click()
  };
  await p.goto(url,{timeout:90000});
  await p.click('#skip');
  await p.evaluate(()=>{
   saveSession('sala.diario.v1',[{fecha:'2025-01-03',texto:'Entrada anterior'}]);
   saveSession('sala.patentes.v1',[{nombre:'Ficha anterior'}]);
   photo('Avión anterior','<svg xmlns="http://www.w3.org/2000/svg"></svg>');
   saveSession('misiones-garaje.v1',[8,9]);
   localStorage.setItem('taller.remake.circuitos.v1','[[1,1,1]]');
   localStorage.setItem('estadoAjeno','intacto')
  });
  await p.click('#jugador');await captura('inicio');await p.click('#crearJugador');
  await p.fill('#apodo','Cometa');await p.click('#formJugador [value="2"]+span');await captura('crear');
  const original=await guardado();
  await entrar('#formJugador .principal','Cometa');
  assert.deepEqual(await p.evaluate(()=>[totalGanados(),album(),readSession('sala.diario.v1',[]),readSession('sala.patentes.v1',[]),perfiles.activo.avatar]),[0,[],[],[],2]);
  await p.evaluate(()=>openGame(7));
  await sala.locator('[data-slot="0"][data-choice="2"]').click();
  await sala.locator('#home').click();
  assert.equal(await p.evaluate(()=>JSON.parse(perfiles.almacen.getItem('taller.remake.circuitos.v1'))[0][0]),2);
  await abrirDiario();
  await sala.locator('#textoDiario').click();
  await sala.locator('#textoDiario').fill('Día de Cometa');
  const secreto='La rueda de mi invento secreto',frase='Mariposas en el bosque';
  await abrirPrivado(frase,true);
  await sala.locator('#paginaPrivada').fill(secreto);
  await sala.locator('#guardarPrivado').click();
  await sala.locator('#dialog').waitFor({state:'hidden'});
  const datos=await guardado();
  assert(!JSON.stringify(datos).includes(secreto)&&!JSON.stringify(datos).includes(frase));
  assert(Object.keys(datos).some(k=>k.endsWith('.sala.privado.v1')));
  await abrirPrivado('Otra frase falsa');
  await sala.locator('#avisoPrivado').filter({hasText:'Revisa la frase'}).waitFor();
  assert.equal(await sala.locator('#paginaPrivada').count(),0);
  await sala.locator('#cerrarPrivado').click();
  await abrirPrivado(frase);
  assert.equal(await sala.locator('#paginaPrivada').inputValue(),secreto);
  await p.keyboard.press('Escape');
  await sala.locator('#dialog').waitFor({state:'hidden'});
  assert.equal(await sala.locator('#paginaPrivada').count(),0);
  await sala.locator('#home').click();
  await p.click('#jugador');await p.click('#editarJugador');await p.fill('#apodo','Pincel');
  await p.click('#formJugador .principal');
  assert.equal(await p.locator('#jugador b').textContent(),'Pincel');
  const perfil=await p.evaluate(()=>perfiles.activo.id);
  // Una actualización vuelve a abrir el mismo perfil. El marcador y el
  // punto de recuperación no deben aparecer en el original o el invitado.
  await p.evaluate(async()=>{
   await actualizaciones.listo();
   guardarViaje();
   await respaldo.preparar(actualizaciones.version,'42.0.0')
  });
  await p.reload({timeout:90000});
  await p.waitForSelector('#jugador svg');
  assert.equal(await p.evaluate(async()=>{await actualizaciones.listo();return (await respaldo.estado()).disponible}),true);
  assert.equal(await p.evaluate(()=>perfiles.activo.id),perfil);
  await p.click('#jugador');await entrar('[data-jugador="visita"]','Invitado');
  const antes=await guardado();
  assert.equal(await p.evaluate(async()=>{await actualizaciones.listo();return (await respaldo.estado()).disponible}),false);
  assert.equal(await p.evaluate(async()=>{
   const id=await respaldo.preparar(actualizaciones.version,'42.0.0');
   const recibido=await respaldo.comprobar('42.0.0');
   await respaldo.cerrar(id);
   return recibido===id
  }),true);
  await abrirDiario();
  await sala.locator('#textoDiario').click();
  await sala.locator('#textoDiario').fill('Visita temporal');
  assert.equal(await sala.locator('#abrirPrivado').count(),0);
  await sala.locator('#home').click();
  await p.evaluate(()=>{
   photo('Sin guardar','<svg xmlns="http://www.w3.org/2000/svg"></svg>');
   saveSession('misiones-garaje.v1',[15]);
   if(album().length!==1||totalGanados()!==1)throw Error('La visita perdió su progreso')
  });
  await p.reload({timeout:90000});
  await p.waitForSelector('#jugador svg');
  assert.deepEqual(await p.evaluate(()=>[totalGanados(),album(),readSession('sala.diario.v1',[])]),[0,[],[]]);
  assert.deepEqual(await guardado(),antes);
  await p.click('#jugador');await entrar('[data-jugador="original"]','Santiago');
  assert.equal(await p.evaluate(async()=>{await actualizaciones.listo();return (await respaldo.estado()).disponible}),false);
  assert.deepEqual(await p.evaluate(()=>[totalGanados(),album()[0].title,readSession('sala.diario.v1',[])[0].texto]),[2,'Avión anterior','Entrada anterior']);
  const despues=await guardado();
  for(const [k,v] of Object.entries(original))assert.equal(despues[k],v,k);
  await p.click('#jugador');await captura('jugadores');
  await entrar('[data-jugador="'+perfil+'"]','Pincel');
  await abrirDiario();
  assert.equal(await sala.locator('#textoDiario').inputValue(),'Día de Cometa');
  await abrirPrivado(frase);
  assert.equal(await sala.locator('#paginaPrivada').inputValue(),secreto);
  await sala.locator('#cerrarPrivado').click();
  await sala.locator('#home').click();
  const segunda=await contexto.newPage();
  await segunda.goto(url,{timeout:90000});
  await segunda.waitForSelector('#jugadores[open]');
  assert.equal(await segunda.locator('[data-jugador]').count(),3);
  await segunda.close();
  assert.equal(await p.evaluate(()=>Object.hasOwn(respaldo.leerManual(),'tallerInventosRemake.sala.privado.v1')),false);
  await p.click('#consola');
  await sala.locator('#familia').click();
  await sala.locator('#ajusteDiario').click();
  await sala.locator('#content button').first().click();
  await sala.locator('[data-page="2"]').click();
  assert.equal(await sala.locator('#abrirPrivado').count(),0);
  await sala.locator('#familia').click();
  await sala.locator('#borrarPartida').click();
  await sala.locator('#palabraBorrado').fill('BORRAR');
  await Promise.all([p.waitForEvent('domcontentloaded',{timeout:90000}),sala.locator('#confirmarBorrado').click()]);
  await p.waitForSelector('#jugador svg');
  assert.equal(await p.evaluate(()=>perfiles.activo.nombre),'Santiago');
  const restan=await guardado();
  assert(!Object.keys(restan).some(k=>k.includes(perfil)));
  for(const [k,v] of Object.entries(original))assert.equal(restan[k],v,k);
  assert.equal(await p.evaluate(id=>new Promise((resolver,rechazar)=>{
   const apertura=indexedDB.open('TallerSantiago.respaldo.v1');
   apertura.onerror=()=>rechazar(apertura.error);
   apertura.onsuccess=()=>{
    const db=apertura.result,consulta=db.transaction('copias').objectStore('copias').count([location.pathname,id]);
    consulta.onsuccess=()=>{db.close();resolver(consulta.result)}
   }
  }),perfil),0);
  assert.deepEqual(fallos,[]);
  console.log('Edge · Partida previa, avatar, apodo, diseños, diario cifrado, foto, invitado sin persistencia y selector al volver.')
 }finally{await contexto.close()}
};
