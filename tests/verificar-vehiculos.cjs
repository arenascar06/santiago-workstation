'use strict';
// node verificar-vehiculos.cjs <juego.html> <informe.json>
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||'playwright');
const archivo=path.resolve(process.argv[2]),destino=path.resolve(process.argv[3]);
if(!/\.json$/i.test(destino))throw Error('El informe debe terminar en .json');
const src=path.resolve(__dirname,fs.existsSync(path.resolve(__dirname,'../aviacion'))?'..':'../src');
const modelos=require(path.join(src,'aviacion/soluciones.json'));
assert.equal(modelos.length,50);

function recorrer({avion,modelos}){
 const q=s=>document.querySelector(s);
 const comprobar=(ok,m)=>{if(!ok)throw Error(m)};
 const clic=selector=>{
  const b=typeof selector==='string'?q(selector):selector;
  comprobar(b&&!b.disabled,'Control ausente o desactivado '+selector);
  const c=b.getBoundingClientRect();
  comprobar(c.width&&c.height&&c.top>=-1&&c.bottom<=innerHeight+1&&c.left>=-1&&c.right<=innerWidth+1&&
   b.contains(document.elementFromPoint(c.x+c.width/2,c.y+c.height/2)),'Control tapado '+b.outerHTML.slice(0,110));
  b.click()
 };
 const revisar=()=>{
  const panel=q(avion?'#right':'#info'),boton=q(avion?'#run':'#test');
  comprobar(boton.getBoundingClientRect().bottom<=panel.getBoundingClientRect().bottom+1,'Botón fuera del panel')
 };
 const casos=[];
 for(let i=1;i<=50;i++){
  const caso={mision:i,ok:false};casos.push(caso);
  try{
   clic('#missions');
   const g=Math.floor((i-1)/5);
   clic(avion?'[data-group="'+g+'"]':'[data-act="grupo'+g+'"]');
   const panel=q(avion?'#missionBox':'#panel');
   comprobar(panel.scrollHeight<=panel.clientHeight+2,'Selector de misiones recortado');
   clic(avion?'[data-flight="'+i+'"]':'[data-act="reto'+i+'"]');
   caso.nombre=q('#title').innerText;
   caso.objetivo=q(avion?'#goal':'#mission').innerText;
   comprobar(caso.nombre&&caso.objetivo.length>=10,'Falta contenido');
   revisar();
   if(avion){
    const a=modelos[i-1];
    for(let k=0;k<9;k++)if(model[k]!==a[k]){
     clic(q('#parts').children[k]);clic(q('#choices').children[a[k]])
    }
    revisar();
    comprobar(q('#cue').innerText.includes('Listo'),'Faltan ajustes en el avión');
    clic('#run');clic('#skip');
    comprobar(q('#status').className==='win',q('#status').innerText);
    caso.piezas=model.slice(0,9);
    caso.resultado=q('#status').innerText
   }else{
    caso.pistas=0;
    while(q('#tip').className!=='listo'){
     comprobar(caso.pistas++<24,'La ayuda no llega a una solución');
     clic('#tip')
    }
    revisar();
    const zonas=i===2?6:1;
    caso.piezas={...auto};caso.zonas=[];
    for(let k=1;k<=zonas;k++){
     clic('#test');clic('.zone.target');
     // Ejecuta la misma física del modo automático, sin esperar a que se dibuje cada cuadro.
     let pasos=0;
     while(!run.fin){comprobar(pasos++<7800,'Prueba sin terminar');paso(run)}
     detener();dibujarRuta(run);resultados(run);
     caso.resultado=q('#dt').textContent;
     comprobar(caso.resultado.includes(k<zonas?'Zona superada':'Misión cumplida'),caso.resultado);
     caso.zonas.push({zona:run.n,seg:run.t,kmh:Math.floor(run.pico+.0001),litros:+(run.v.litros-run.litros).toFixed(2)});
     clic('[data-act="volver"]')
    }
   }
   comprobar(q('#count').textContent===i+' / 50','Contador incorrecto '+q('#count').textContent);
   caso.ok=true
  }catch(e){caso.error=e.message;break}
 }
 return casos
}

async function probar(){
 const b=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true});
 const informe={motor:b.version(),pruebas:[],alcance:'Edge sin red. El garaje sigue las pistas y ejecuta los pasos del motor sin espera. El hangar arma cada diseño con los controles y adelanta el vuelo con el botón del juego.'};
 try{
  for(const height of [600,768])for(const id of [0,5]){
   const datos={juego:id?'Hangar':'Garaje',height,casos:[],errores:[]};
   informe.pruebas.push(datos);
   const p=await b.newPage({offline:true,viewport:{width:1366,height}});
   p.on('pageerror',e=>datos.errores.push(e.message));
   try{
    await p.goto(pathToFileURL(archivo).href,{timeout:90000});
    await p.click('#skip');
    const abrir=async()=>{
     await p.evaluate(j=>openGame(j),id);
     const marco=await p.locator('#game').elementHandle().then(el=>el.contentFrame());
     await marco.locator('#missions').waitFor();
     return marco
    };
    const f=await abrir();
    datos.casos=await f.evaluate(recorrer,{avion:id===5,modelos});
    const fallo=datos.casos.find(v=>!v.ok);
    if(fallo)throw Error('Misión '+fallo.mision+' · '+fallo.error);
    assert.equal(datos.casos.length,50);
    await p.reload({timeout:90000});
    await p.waitForFunction(()=>typeof openGame==='function');
    if(await p.locator('#skip').isVisible())await p.click('#skip');
    const despues=await abrir();
    datos.recarga=await despues.locator('#count').innerText();
    assert.equal(datos.recarga,'50 / 50');
   }catch(e){datos.errores.push(e.message.slice(0,900))}
   finally{await p.close()}
   console.log(datos.juego,height,datos.casos.filter(x=>x.ok).length,'victorias. Tras recargar',datos.recarga,datos.errores);
   if(datos.errores.length)process.exitCode=1
  }
 }finally{
  await b.close();
  fs.mkdirSync(path.dirname(destino),{recursive:true});
  fs.writeFileSync(destino,JSON.stringify(informe,null,2)+'\n')
 }
}
probar().catch(e=>{console.error(e.stack);process.exitCode=1});
