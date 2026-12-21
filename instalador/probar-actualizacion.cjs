'use strict';
// Una segunda publicación se simula dentro de la instalación aislada, sin tocar la del jugador.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),{once}=require('node:events'),{pathToFileURL}=require('node:url');
const esperar=ms=>new Promise(done=>setTimeout(done,ms));
module.exports=async function simular(chromium,pagina,perfil,claveEnsayo){
 const carpeta=path.dirname(pagina),ruta=n=>path.join(carpeta,n);
 const juego=fs.readFileSync(pagina),inicio=juego.subarray(0,1024).toString('utf8');
 const actual=inicio.match(/name="taller-version" content="([\d.]+)"/)[1],partes=actual.split('.').map(Number);
 const nueva=partes[0]+'.'+(partes[1]+10)+'.0';
 const marca='name="taller-version" content="',pos=juego.indexOf(marca)+marca.length;
 const nuevoJuego=Buffer.concat([juego.subarray(0,pos),Buffer.from(nueva),juego.subarray(pos+actual.length)]);
 const {indice}=require('../scripts/publicar-portatil.cjs').empaquetar(nuevoJuego,nueva,claveEnsayo);
 const adulterado={...indice,firma:(indice.firma[0]==='A'?'B':'A')+indice.firma.slice(1)};
 const servicio=async()=>{
  const hijo=spawn(ruta('TallerSantiago.exe'),[],{windowsHide:true,stdio:'ignore',cwd:carpeta});
  const fin=once(hijo,'close');
  for(let i=0;i<200&&!fs.existsSync(ruta('sesion.txt'));i++)await esperar(50);
  const fragmento=fs.readFileSync(ruta('sesion.txt'),'utf8');
  assert.match(fragmento,/^#taller=\d+\.[0-9a-f]{64}$/);
  return {fragmento,salir:async()=>{
   fs.writeFileSync(ruta('salir.txt'),'');
   assert.equal((await fin)[0],0);
   for(const n of ['sesion.txt','salir.txt'])fs.unlinkSync(ruta(n))
  }}
 };
 const crea=v=>({tag_name:'v'+v,draft:false,prerelease:false,body:'Santiago, explora una nueva pista.',assets:[{
  name:'Taller-Santiago-v'+v+'.html',size:nuevoJuego.length,digest:'sha256:'+indice.datos.sha256,state:'uploaded',
  browser_download_url:'https://github.com/arenascar06/santiago-workstation/releases/download/v'+v+'/Taller-Santiago-v'+v+'.html'}]});
 fs.writeFileSync(ruta('ensayo.ficha'),JSON.stringify(crea(nueva)));
 fs.writeFileSync(ruta('ensayo.html'),nuevoJuego);
 for(const height of [600,768]){
  const s=await servicio();
  const ctx=await chromium.launchPersistentContext(perfil,{channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true,viewport:{width:1366,height}});
  try{
   const p=ctx.pages()[0]||await ctx.newPage(),errores=[];
   let red='caida',consultas=0,instalaciones=0,arranques=0,indices=0;
   p.setDefaultTimeout(10000);
   p.on('pageerror',e=>errores.push(e.message.slice(0,150)));
   await ctx.route(/^https?:/,async r=>{
    const url=new URL(r.request().url());
    if(url.origin==='http://127.0.0.1:'+s.fragmento.split('=')[1].split('.')[0]){
     if(url.pathname.includes('/instalar/'))instalaciones++;else arranques++;
     return r.continue()
    }
    if(url.href==='https://api.github.com/repos/arenascar06/santiago-workstation/contents/indice.json?ref=taller-portatil-v'+nueva){
     indices++;
     return r.fulfill({status:404,body:'',headers:{'Access-Control-Allow-Origin':'*'}})
    }
    if(url.origin+url.pathname!=='https://api.github.com/repos/arenascar06/santiago-workstation/releases'){
     errores.push(url.hostname);return r.abort()
    }
    consultas++;
    if(red==='caida')return r.abort();
    const lista=[crea(actual),crea('0.0.1'),{...crea('400.0.0'),draft:true},{...crea('300.0.0'),prerelease:true},crea('2.0.0-rc.1')];
    if(red==='incompatible')lista.push({...crea(nueva),assets:[]});
    if(red==='nueva')lista.push(crea(nueva),crea(partes[0]+'.'+(partes[1]+2)+'.0'));
    return r.fulfill({json:lista,headers:{'Access-Control-Allow-Origin':'*'}})
   });
   await p.addInitScript(()=>{if(window===top&&location.protocol==='file:')sessionStorage.setItem('tallerInventosRemake.intro.v2','1')});
   const url=pathToFileURL(pagina).href;
   const f=p.frameLocator('#game'),abrir=async()=>{
    await p.click('#consola');await f.locator('#actualizarJuego').click();
    assert.equal(await f.locator('#versionLocal').innerText(),actual)
   },buscar=()=>f.locator('#buscarActualizacion').click();
   await p.goto(url+s.fragmento,{timeout:60000});
   assert(await p.evaluate(()=>actualizaciones.listo()),'El lanzador no confirmó el arranque inicial');
   await abrir();assert.equal(consultas,0);
   const anterior=await p.evaluate(()=>[readSession('tren.v1',{}).ganados,localStorage.getItem('tallerInventosRemake.manual')]);
   assert(anterior[0].length&&anterior[1]);
   await buscar();await f.locator('#buscarActualizacion:visible').waitFor();
   assert.match(await f.locator('#estadoActualizacion').innerText(),/No se pudo/);
   red='igual';await buscar();await f.getByText('Tu juego está al día',{exact:true}).waitFor();
   red='nueva';await buscar();await f.locator('#instalarActualizacion:visible').waitFor();
   assert.equal(await f.locator('#versionNueva').innerText(),nueva);assert(arranques>0);
   await f.locator('#instalarActualizacion').click();await f.locator('#cancelarInstalacion').click();
   assert.equal(instalaciones,0);
   const confirmar=async()=>{await f.locator('#instalarActualizacion').click();await f.locator('#confirmarInstalacion').click()};
   fs.writeFileSync(ruta('ensayo.indice'),JSON.stringify(adulterado));
   await confirmar();await f.getByText('No se pudo instalar la actualización',{exact:true}).waitFor();
   assert.equal(instalaciones,1,'La solicitud con firma alterada debe llegar al lanzador');
   assert(fs.readFileSync(pagina).equals(juego));assert(!fs.existsSync(pagina+'.descarga'));
   fs.writeFileSync(ruta('ensayo.indice'),JSON.stringify(indice));
   await buscar();await confirmar();
   await p.getByText('¡Juego actualizado!',{exact:true}).waitFor({timeout:30000});
   assert.equal(await p.evaluate(()=>actualizaciones.version),nueva);
   assert.equal(instalaciones,2);
   assert.deepEqual(await p.evaluate(()=>[readSession('tren.v1',{}).ganados,localStorage.getItem('tallerInventosRemake.manual')]),anterior);
   assert(fs.readFileSync(pagina+'.anterior').equals(juego));assert(!fs.existsSync(pagina+'.pendiente'));
   // Se restaura el mismo punto de partida para la segunda pasada y la comprobación portátil.
   fs.copyFileSync(pagina+'.anterior',pagina);
   await p.goto('about:blank');await p.goto(url,{timeout:60000});await abrir();await buscar();
   if(await p.evaluate(()=>actualizaciones.portatil)){
    await f.getByText('No se pudo actualizar el juego',{exact:true}).waitFor();
    assert.equal(indices,1);assert(await f.locator('#descargaManual').isHidden());
    assert.equal(await p.evaluate(()=>actualizaciones.version),actual);
    assert(fs.readFileSync(pagina).equals(juego));
    assert.deepEqual(await p.evaluate(()=>[readSession('tren.v1',{}).ganados,localStorage.getItem('tallerInventosRemake.manual')]),anterior);
    red='incompatible';await buscar();
    await f.locator('#descargaManual:visible').waitFor();assert.equal(indices,1)
   }else{
    await f.locator('#descargaManual:visible').waitFor();assert.equal(indices,0)
   }
   assert(await f.locator('#instalarActualizacion').isHidden());
   assert.equal(instalaciones,2);assert.deepEqual(errores,[]);
   console.log('Actualización · 1366×'+height,'sin red, al día, oferta estable, cancelación, firma alterada, firma válida, recarga, partida y portátil.')
  }finally{await ctx.close();await s.salir()}
 }
 // Interrupción después de reemplazar el archivo y antes de confirmar el nuevo arranque.
 fs.copyFileSync(pagina,pagina+'.pendiente');fs.writeFileSync(pagina,'interrumpido');
 const s=await servicio();try{assert(fs.readFileSync(pagina).equals(juego))}finally{await s.salir()}
 for(const f of [ruta('ensayo.html'),ruta('ensayo.ficha'),ruta('ensayo.indice'),pagina+'.anterior'])fs.unlinkSync(f)
};
