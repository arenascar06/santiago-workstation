'use strict';
const assert=require('node:assert/strict');
const {join}=require('node:path');
const {pathToFileURL}=require('node:url');

async function bienvenida(browser,dir){
 const url=pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href;
 const opciones={offline:true,viewport:{width:1366,height:768}};
 const inicio='bienvenida-inicio',regreso='bienvenida-regreso';
 const saludo='¡Bienvenido de vuelta, Santiago! ¿Qué quieres hacer hoy?';
 const errores=[];

 async function entrar(contexto,clave,{terminar=false,bloqueo=false,silencio=false}={}){
  const p=await contexto.newPage();
  p.setDefaultTimeout(10000);
  p.on('pageerror',e=>errores.push(e.message.slice(0,180)));
  p.on('request',r=>{if(/^https?:/.test(r.url()))errores.push('Petición externa')});
  await p.goto(url,{timeout:90000});
  await p.waitForSelector('#intro:visible');
  await p.waitForFunction(()=>media.readyState>=1&&Number.isFinite(media.duration));
  assert.ok(await p.evaluate(([a,b])=>{
   const audios=[pistasHoward[a]?.[1],pistasHoward[b]?.[1]];
   return audios.every(x=>typeof x==='string'&&x.length>100)&&audios[0]!==audios[1]&&!audios.some(x=>grabacion.src.endsWith(x));
  },[inicio,regreso]),'Se necesitan dos grabaciones distintas, sin saludo antes de salir de la intro');
  // Solo registramos las claves. El sonido se decodifica y se reproduce en Edge.
  await p.evaluate(({claves,bloqueo})=>{
   window.cargasPrueba=[];
   window.finNatural=false;
   media.addEventListener('ended',()=>{window.finNatural=true},{once:true});
   const src=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'src');
   Object.defineProperty(grabacion,'src',{configurable:true,get:src.get,set(valor){
    const k=claves.find(k=>valor.endsWith(pistasHoward[k][1]));
    if(k)window.cargasPrueba.push(k);
    src.set.call(this,valor);
   }});
   if(bloqueo)grabacion.play=function(){
    delete this.play;
    return Promise.reject(new DOMException('Autoplay bloqueado en la prueba','NotAllowedError'));
   };
  },{claves:[inicio,regreso],bloqueo});
  if(terminar){
   // Adelantar la película y dejar que su propio evento ended cierre la intro.
   await p.evaluate(async()=>{media.muted=true;media.currentTime=Math.max(0,media.duration-.4);await media.play()});
  }else await p.click('#skip');
  await p.waitForFunction(()=>!lab.inert&&taller.hidden&&$('intro').hidden);
  assert.equal(await p.evaluate(()=>window.finNatural),terminar);
  const texto=await p.locator('#parlamento').innerText();
  if(clave===inicio){
   assert.match(texto,/Sigue las luces/);
   const recorrido=await p.evaluate(()=>pasosGuia.map(x=>x[2]).join(' '));
   assert.equal(recorrido,await p.evaluate(k=>pistasHoward[k][0],clave));
   assert.doesNotMatch(recorrido,/Amanda|Carmen|abuela/);
  }else assert.equal(texto,saludo);
  const cargas=()=>p.evaluate(()=>window.cargasPrueba);
  if(silencio){
   assert.ok(await p.evaluate(()=>!vozActiva&&grabacion.paused));
   assert.deepEqual(await cargas(),[],'La voz apagada no debe cargar el saludo');
  }else{
   assert.deepEqual(await cargas(),[clave],'Una sola carga automática por sesión');
   const enPausa=await p.evaluate(()=>grabacion.paused);
   if(bloqueo){
    assert.ok(enPausa,'El bloqueo simulado debe interrumpir la reproducción automática');
    await p.locator('#guia').filter({hasText:/escuchar/i}).waitFor({state:'visible'});
   }
   if(!enPausa)await p.waitForFunction(()=>grabacion.currentTime>.1);
   await p.click('#guia');
   await p.waitForFunction(k=>!grabacion.paused&&grabacion.currentTime>.1&&grabacion.src.endsWith(pistasHoward[k][1]),clave);
   assert.deepEqual(await cargas(),[clave,clave],'Howard repite el saludo exacto al pulsar su retrato');
  }
  return p;
 }

 const perfil=await browser.newContext(opciones);
 try{
  const p=await entrar(perfil,inicio);
  for(let i=1;i<11;i++){
   await p.click('#siguienteGuia');
   await p.waitForFunction(i=>pasoGuia===i&&grabacion.currentTime>=pasosGuia[i][0]-.05,i);
   assert.ok(await p.evaluate(i=>{
    const [,selector,frase]=pasosGuia[i],b=lab.querySelector(selector);
    return b.classList.contains('destacada')&&!$('focoGuia').hidden&&$('parlamento').textContent===frase&&lab.querySelectorAll('.destacada').length===1
   },i));
  }
  await p.click('#anteriorGuia');await p.waitForFunction(()=>pasoGuia===9);
  await p.click('#seguir');await p.waitForSelector('#diario[open] [data-historia="cielo"]');
  assert.ok(await p.evaluate(()=>pasoGuia===-1&&$('focoGuia').hidden&&grabacion.paused));
  await p.keyboard.press('Escape');await p.waitForSelector('#diario',{state:'hidden'});
  await p.click('#mapa');await p.click('#ver');await p.click('#skip');
  await p.click('#regreso');
  assert.deepEqual(await p.evaluate(()=>window.cargasPrueba),[inicio,inicio],'Volver del mapa o repetir la película no genera otro saludo');
  await p.reload({timeout:90000});await p.waitForSelector('#estaciones [data-puerta="0"]');
  assert.ok(await p.evaluate(claves=>$('intro').hidden&&!lab.inert&&claves.every(k=>
   $('parlamento').textContent!==pistasHoward[k][0]&&!grabacion.src.endsWith(pistasHoward[k][1])),[inicio,regreso]),'Recargar la pestaña mantiene la sesión');
  await p.close();

  // Otras pestañas del mismo perfil comparten localStorage pero inician su propia sesión.
  const vuelta=await entrar(perfil,regreso);
  await vuelta.click('#charla');
  assert.ok(await vuelta.evaluate(()=>!vozActiva&&grabacion.paused&&readSession('voz',true)===false));
  await vuelta.close();
  const sinVoz=await entrar(perfil,regreso,{silencio:true});
  await sinVoz.click('#seguir');await sinVoz.waitForSelector('#diario[open] [data-historia="cielo"]');
  assert.ok(await sinVoz.evaluate(()=>grabacion.paused&&!window.cargasPrueba.length));
 }finally{await perfil.close()}

 const nuevo=await browser.newContext(opciones);
 try{await entrar(nuevo,inicio,{terminar:true,bloqueo:true})}finally{await nuevo.close()}
 assert.deepEqual(errores,[]);
 console.log('Bienvenida de Howard · fin y salto de intro, dos perfiles, saludo de regreso, recarga, mapa, misión, voz apagada y reintento tras bloqueo.');
}
module.exports=bienvenida;
