'use strict';
// node verify-vehicles.cjs <juego.html> <informe.json>
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||'playwright');
const src=path.resolve(__dirname,fs.existsSync(path.resolve(__dirname,'../flight'))?'..':'../src');
const models=require(path.join(src,'flight/solutions.json'));
assert.equal(models.length,50);

function traverse({avion:localPlane,modelos:models}){
 const q=s=>document.querySelector(s);
 const check=(ok,m)=>{if(!ok)throw Error(m)};
 const click=selector=>{
  const b=typeof selector==='string'?q(selector):selector;
  check(b&&!b.disabled,'Control ausente o desactivado '+selector);
  const c=b.getBoundingClientRect();
  check(c.width&&c.height&&c.top>=-1&&c.bottom<=innerHeight+1&&c.left>=-1&&c.right<=innerWidth+1&&
   b.contains(document.elementFromPoint(c.x+c.width/2,c.y+c.height/2)),'Control tapado '+b.outerHTML.slice(0,110));
  b.click()
 };
 const review=()=>{
  const panel=q(localPlane?'#right':'#info'),button=q(localPlane?'#run':'#test');
  check(button.getBoundingClientRect().bottom<=panel.getBoundingClientRect().bottom+1,'Botón fuera del panel')
 };
 const cases=[];
 for(let i=1;i<=50;i++){
  const caseData={mision:i,ok:false};cases.push(caseData);
  try{
   click('#missions');
   const g=Math.floor((i-1)/5);
   click(localPlane?'[data-group="'+g+'"]':'[data-act="grupo'+g+'"]');
   const panel=q(localPlane?'#missionBox':'#panel');
   check(panel.scrollHeight<=panel.clientHeight+2,'Selector de misiones recortado');
   click(localPlane?'[data-flight="'+i+'"]':'[data-act="reto'+i+'"]');
   caseData.nombre=q('#title').innerText;
   caseData.objetivo=q(localPlane?'#goal':'#mission').innerText;
   check(caseData.nombre&&caseData.objetivo.length>=10,'Falta contenido');
   review();
   if(localPlane){
    const a=models[i-1];
    for(let k=0;k<9;k++)if(model[k]!==a[k]){
     click(q('#parts').children[k]);click(q('#choices').children[a[k]])
    }
    review();
    check(q('#cue').innerText.includes('Listo'),'Faltan ajustes en el avión');
    click('#run');click('#skip');
    check(q('#status').className==='win',q('#status').innerText);
    caseData.piezas=model.slice(0,9);
    caseData.resultado=q('#status').innerText
   }else{
    caseData.pistas=0;
    while(q('#tip').className!=='listo'){
     check(caseData.pistas++<24,'La ayuda no llega a una solución');
     click('#tip')
    }
    review();
    const zones=i===2?6:1;
    caseData.piezas={...car};caseData.zonas=[];
    for(let k=1;k<=zones;k++){
     click('#test');click('.zone.target');
     // Run the same physics as automatic mode without waiting for each frame to render.
     let stepList=0;
     while(!run.fin){check(stepList++<7800,'Prueba sin terminar');step(run)}
     stopPlayback();drawRoute(run);results(run);
     caseData.resultado=q('#dt').textContent;
     check(caseData.resultado.includes(k<zones?'Zona superada':'Misión cumplida'),caseData.resultado);
     caseData.zonas.push({zona:run.n,seg:run.t,kmh:Math.floor(run.pico+.0001),litros:+(run.v.litros-run.litros).toFixed(2)});
     click('[data-act="volver"]')
    }
   }
   check(q('#count').textContent===i+' / 50','Contador incorrecto '+q('#count').textContent);
   caseData.ok=true
  }catch(e){caseData.error=e.message;break}
 }
 return cases
}

async function tryOut(){
 const sourceFile=path.resolve(process.argv[2]),destination=path.resolve(process.argv[3]);
 if(!/\.json$/i.test(destination))throw Error('El informe debe terminar en .json');
 const b=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true});
 const report={motor:b.version(),pruebas:[],alcance:'Edge sin red. El garaje sigue las pistas y ejecuta los pasos del motor sin espera. El hangar arma cada diseño con los controles y adelanta el vuelo con el botón del juego.'};
 try{
  for(const height of [600,768])for(const id of [0,5]){
   const data={juego:id?'Hangar':'Garaje',height,casos:[],errores:[]};
   report.pruebas.push(data);
   const p=await b.newPage({offline:true,viewport:{width:1366,height}});
   p.on('pageerror',e=>data.errores.push(e.message));
   try{
    await p.goto(pathToFileURL(sourceFile).href,{timeout:90000});
    await p.click('#skip');
    const openPanel=async()=>{
     await p.evaluate(j=>openGame(j),id);
     const frame=await p.locator('#game').elementHandle().then(el=>el.contentFrame());
     await frame.locator('#missions').waitFor();
     return frame
    };
    const f=await openPanel();
    data.casos=await f.evaluate(traverse,{avion:id===5,modelos:models});
    const failure=data.casos.find(v=>!v.ok);
    if(failure)throw Error('Misión '+failure.mision+' · '+failure.error);
    assert.equal(data.casos.length,50);
    await p.reload({timeout:90000});
    await p.waitForFunction(()=>typeof openGame==='function');
    if(await p.locator('#skip').isVisible())await p.click('#skip');
    const after=await openPanel();
    data.recarga=await after.locator('#count').innerText();
    assert.equal(data.recarga,'50 / 50');
   }catch(e){data.errores.push(e.message.slice(0,900))}
   finally{await p.close()}
   console.log(data.juego,height,data.casos.filter(x=>x.ok).length,'victorias. Tras recargar',data.recarga,data.errores);
   if(data.errores.length)process.exitCode=1
  }
 }finally{
  await b.close();
  fs.mkdirSync(path.dirname(destination),{recursive:true});
  fs.writeFileSync(destination,JSON.stringify(report,null,2)+'\n')
 }
}
module.exports={traverse,models};
if(require.main===module)tryOut().catch(e=>{console.error(e.stack);process.exitCode=1});
