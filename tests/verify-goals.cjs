'use strict';
// Run the local game controls with a fresh save and check rewards after reloading.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const assert=require('node:assert/strict'),{chromium}=require(process.env.PW_PATH||'playwright');
async function localPlay(j){
 const q=s=>document.querySelector(s),click=s=>{
  const b=q(s);
  if(!b||b.disabled||!b.checkVisibility())throw Error('Control inaccesible '+s);
  b.click()
 };
 const choose=(selector,v)=>{
  const sel=q(selector);
  sel.value=v;
  if(sel.value!==String(v))throw Error('No existe la misión '+v);
  sel.dispatchEvent(new Event('change',{bubbles:true}))
 };
 const variant=(n,l)=>Array.from({length:l},(_,k)=>Math.floor(n/3**k)%3);
 const configure=(l,tryOut)=>{
  for(let i=0;i<3**l;i++){
   const p=variant(i,l);
   if(tryOut(p))return p
  }
  throw Error('No se encontró una solución para la misión')
 };
 function testDevice(i,caseData){
  const goal=missions[i],stepList=goal.tests.length;
  const tap=selector=>{
   const b=q(selector);
   if(!b)throw Error('Falta '+selector);
   const {left,top,width,height}=b.getBoundingClientRect();
   if(!b.contains(document.elementFromPoint(left+width/2,top+height/2)))throw Error('Control tapado '+selector);
   click(selector)
  };
  function tryOut(batteryEmpty){
   // Shorten only the wait between conditions. The game performs each step.
   const wait=window.setTimeout;
   let continuePlay;
   window.setTimeout=(fn,ms,...args)=>{
    if(ms!==850)return wait(fn,ms,...args);
    continuePlay=fn;return null
   };
   try{
    tap('#run');
    for(let t=0;t<stepList;t++){
     if(!q('#scene svg')||!q('#sequence [data-step="'+t+'"][aria-current=true]')||!continuePlay)throw Error('Falta dibujo, indicador o avance en la prueba '+(t+1));
     if(batteryEmpty&&q('#wire .corriente'))throw Error('Una pila vacía dejó pasar corriente');
     if(i===0&&!batteryEmpty&&t===2&&!q('#wire .corriente'))throw Error('La pila llena no activó la luz a 40 °C');
     const localAdvance=continuePlay;continuePlay=null;localAdvance()
    }
   }finally{window.setTimeout=wait}
  }
  if(i%10===0)choose('#grupo',i/10);
  tap('[data-level="'+i+'"]');
  caseData.nombre=goal.title;
  caseData.pasos=stepList;
  caseData.piezas=configure(goal.slots.length,p=>report(i,p).every(r=>r.pass));
  const assembly=i?caseData.piezas.slice():[0,1,0];
  const changeTo=i%assembly.length;
  if(i)assembly[changeTo]=(assembly[changeTo]+1)%3;
  const piece=(n,k)=>tap('[data-slot="'+n+'"][data-choice="'+k+'"]');
  for(const [n,k] of assembly.entries()){
   if(!q('#run').disabled||document.querySelectorAll('[data-slot="'+n+'"]').length!==3)throw Error('Opciones del paso '+(n+1));
   if(!q('[data-stage="'+n+'"][aria-current=true]')||!q('#description').innerText.trim()||!q('#tip').innerText.trim())throw Error('Paso sin orientación');
   piece(n,k)
  }
  if(i===0&&(!/pila (está )?vacía/i.test(q('#description').innerText)||q('#wire .corriente')))throw Error('Falta el aviso de pila vacía antes de probar');
  tryOut(i===0);
  const failure=q('#sequence .bad[aria-current=true]');
  caseData.aviso=q('#description').innerText.trim();
  if(!failure||!q('#next').hidden||parent.progress(7)[i])throw Error('Una prueba fallida dio un premio o no señaló el fallo');
  const incorrect=goal.slots[changeTo][assembly[changeTo]+1];
  if(!q('[data-stage="'+changeTo+'"].revisar')||!q('#result').innerText.includes('Revisa el paso '+(changeTo+1))||
     !caseData.aviso.includes(incorrect)||!/Se esperaba .+Resultado/.test(caseData.aviso)||!q('#tip').innerText.trim())throw Error('No se explicó cómo corregir '+incorrect);
  if(i===0){
   if(!/pila (está )?vacía/i.test(caseData.aviso)||!/no pasa corriente/i.test(q('#estadoPieza').innerText)||q('#wire .corriente'))throw Error('Falta la causa o el efecto de la pila vacía');
   caseData.pilaVacia=true
  }
  for(const [n,k] of caseData.piezas.entries())if(assembly[n]!==k){
   tap('[data-stage="'+n+'"]');piece(n,k)
  }
  tryOut(false);
  if(q('#next').hidden||document.querySelectorAll('#sequence .ok').length!==stepList||!parent.progress(7)[i])throw Error(q('#description').innerText);
  if(!q('#tip').innerText.trim()||/undefined|NaN/.test(q('#tip').innerText))throw Error('Falta el aprendizaje final');
  tap('#next');
  if(!q('[data-level="'+((i+1)%50)+'"][aria-current=true]'))throw Error('No avanzó a la siguiente misión')
 }
 const missionResults=[];
 for(let i=0;i<50;i++){
  const caseData={n:i+1};
  missionResults.push(caseData);
  try{
   if(j===1||j===4){
    choose('#prueba',i);
    caseData.piezas=configure(3,p=>{
     const r=simulate(stages[i],p);return j===1?r.result==='ok':r.win
    });
    caseData.piezas.forEach((k,g)=>document.querySelectorAll('.options')[g].children[k].click());
    const raf=window.requestAnimationFrame;
    // Skip the animation delay. The simulator evaluates every condition.
    window.requestAnimationFrame=fn=>raf(now=>fn(now+80000));
    try{click('#go')}finally{window.requestAnimationFrame=raf}
    await new Promise(ok=>raf(ok));
    if(!done[i]||!q('#hint').classList.contains('ok'))throw Error(q('#hint').innerText)
   }else if(j===3){
    choose('#mission',i);
    caseData.piezas=orderHelp[level];
    for(const [n,k] of caseData.piezas.entries()){click('#pieza-'+k);click('#hueco-'+n)}
    for(let n=0;n<=N();n++){
     document.querySelectorAll('.out')[n].click();
     document.querySelectorAll('.in')[n].click()
    }
    click('#go');
    for(let t=0;t<8;t++)pulse();
    if(!done||!won.has(level))throw Error('La señal no coincide con la meta')
   }else if(j===6){
    choose('#mission',i<10?i:i+12);
    caseData.piezas=[];
    for(let n=0;n<45;n++){
     const {selector}=guideAction(id,d,selected,attempt,active);
     caseData.piezas.push(selector);click(selector);
     if(selector==='#play')break
    }
    cancelAnimationFrame(frame);
    for(let n=0;!attempt.finished&&n<121;n++)finishStep();
    if(attempt.error||!completed[missionIndex(id)])throw Error('Viaje sin completar')
   }else if(j===7)testDevice(i,caseData);
   if(!parent.progress(j)[i])throw Error('Falta el premio en el laboratorio');
   caseData.ok=true
  }catch(e){caseData.error=e.message;caseData.ok=false}
 }
 return missionResults
}
module.exports={localPlay};
if(require.main===module)(async()=>{
 const html=pathToFileURL(path.resolve(process.argv[2])).href,output=path.resolve(process.argv[3]);
 if(!/\.json$/i.test(output))throw Error('Indica el archivo JSON de resultados.');
 const b=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true}),report=[];
 try{
  for(const height of [600,768]){
   const p=await b.newPage({offline:true,viewport:{width:1366,height:height}});
   const errors=[],games=[];
   report.push({alto:height,juegos:games,errores:errors});
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(html,{timeout:90000});await p.click('#skip');
   for(const j of [1,3,4,6,7]){
    await p.evaluate(n=>openGame(n),j);
    const frame=await p.locator('#game').elementHandle().then(h=>h.contentFrame());
    await frame.locator(j===7?'#grupo':j===3||j===6?'#mission':'#prueba').waitFor();
    const cases=await frame.evaluate(localPlay,j),failures=cases.filter(c=>!c.ok);
    games.push({j,casos:cases});
    if(failures.length)errors.push(...failures.map(c=>j+'-'+c.n+' '+c.error));
    console.log(height,j,cases.length-failures.length,'de 50',failures.slice(0,1));
    await p.evaluate(()=>home())
   }
   await p.reload({timeout:90000});
   await p.waitForFunction(()=>typeof progress==='function');
   for(const {j,casos:cases} of games){
    const savedEntries=await p.evaluate(n=>progress(n),j);
    if(savedEntries.filter(Boolean).length!==50)errors.push('Tras recargar, el juego '+j+' no tiene 50 victorias');
    for(const caseData of cases){
     caseData.guardada=!!savedEntries[caseData.n-1];
     if(!caseData.guardada)errors.push('Tras recargar, falta el premio '+j+'-'+caseData.n)
    }
   }
   await p.close()
  }
  assert.equal(report.flatMap(r=>r.errores).length,0,JSON.stringify(report.flatMap(r=>r.errores).slice(0,6)))
 }finally{
  await b.close();fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2))
 }
})().catch(e=>{console.error(e.stack);process.exitCode=1})
