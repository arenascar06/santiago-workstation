'use strict';
// Ejecuta los controles del juego local con una partida nueva y comprueba los premios tras recargar.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const assert=require('node:assert/strict'),{chromium}=require(process.env.PW_PATH||'playwright');
const html=pathToFileURL(path.resolve(process.argv[2])).href,salida=path.resolve(process.argv[3]);
if(!/\.json$/i.test(salida))throw Error('Indica el archivo JSON de resultados.');
async function jugar(j){
 const q=s=>document.querySelector(s),clic=s=>{
  const b=q(s);
  if(!b||b.disabled||!b.checkVisibility())throw Error('Control inaccesible '+s);
  b.click()
 };
 const elegir=(selector,v)=>{
  const sel=q(selector);
  sel.value=v;
  if(sel.value!==String(v))throw Error('No existe la misión '+v);
  sel.dispatchEvent(new Event('change',{bubbles:true}))
 };
 const variante=(n,l)=>Array.from({length:l},(_,k)=>Math.floor(n/3**k)%3);
 const configurar=(l,probar)=>{
  for(let i=0;i<3**l;i++){
   const p=variante(i,l);
   if(probar(p))return p
  }
  throw Error('No se encontró una solución para la misión')
 };
 function probarAparato(i,caso){
  const meta=missions[i],pasos=meta.tests.length;
  const tocar=selector=>{
   const b=q(selector);
   if(!b)throw Error('Falta '+selector);
   const {left,top,width,height}=b.getBoundingClientRect();
   if(!b.contains(document.elementFromPoint(left+width/2,top+height/2)))throw Error('Control tapado '+selector);
   clic(selector)
  };
  function probar(pilaVacia){
   // Acelera solo la espera entre condiciones. Cada avance lo ejecuta el juego.
   const esperar=window.setTimeout;
   let seguir;
   window.setTimeout=(fn,ms,...args)=>{
    if(ms!==850)return esperar(fn,ms,...args);
    seguir=fn;return null
   };
   try{
    tocar('#run');
    for(let t=0;t<pasos;t++){
     if(!q('#scene svg')||!q('#sequence [data-step="'+t+'"][aria-current=true]')||!seguir)throw Error('Falta dibujo, indicador o avance en la prueba '+(t+1));
     if(pilaVacia&&q('#wire .corriente'))throw Error('Una pila vacía dejó pasar corriente');
     if(i===0&&!pilaVacia&&t===2&&!q('#wire .corriente'))throw Error('La pila llena no activó la luz a 40 °C');
     const avanzar=seguir;seguir=null;avanzar()
    }
   }finally{window.setTimeout=esperar}
  }
  if(i%10===0)elegir('#grupo',i/10);
  tocar('[data-level="'+i+'"]');
  caso.nombre=meta.title;
  caso.pasos=pasos;
  caso.piezas=configurar(meta.slots.length,p=>report(i,p).every(r=>r.pass));
  const montaje=i?caso.piezas.slice():[0,1,0];
  const cambiar=i%montaje.length;
  if(i)montaje[cambiar]=(montaje[cambiar]+1)%3;
  const pieza=(n,k)=>tocar('[data-slot="'+n+'"][data-choice="'+k+'"]');
  for(const [n,k] of montaje.entries()){
   if(!q('#run').disabled||document.querySelectorAll('[data-slot="'+n+'"]').length!==3)throw Error('Opciones del paso '+(n+1));
   if(!q('[data-stage="'+n+'"][aria-current=true]')||!q('#description').innerText.trim()||!q('#tip').innerText.trim())throw Error('Paso sin orientación');
   pieza(n,k)
  }
  if(i===0&&(!/pila (está )?vacía/i.test(q('#description').innerText)||q('#wire .corriente')))throw Error('Falta el aviso de pila vacía antes de probar');
  probar(i===0);
  const fallo=q('#sequence .bad[aria-current=true]');
  caso.aviso=q('#description').innerText.trim();
  if(!fallo||!q('#next').hidden||parent.progress(7)[i])throw Error('Una prueba fallida dio un premio o no señaló el fallo');
  const incorrecta=meta.slots[cambiar][montaje[cambiar]+1];
  if(!q('[data-stage="'+cambiar+'"].revisar')||!q('#result').innerText.includes('Revisa el paso '+(cambiar+1))||
     !caso.aviso.includes(incorrecta)||!/Se esperaba .+Resultado/.test(caso.aviso)||!q('#tip').innerText.trim())throw Error('No se explicó cómo corregir '+incorrecta);
  if(i===0){
   if(!/pila (está )?vacía/i.test(caso.aviso)||!/no pasa corriente/i.test(q('#estadoPieza').innerText)||q('#wire .corriente'))throw Error('Falta la causa o el efecto de la pila vacía');
   caso.pilaVacia=true
  }
  for(const [n,k] of caso.piezas.entries())if(montaje[n]!==k){
   tocar('[data-stage="'+n+'"]');pieza(n,k)
  }
  probar(false);
  if(q('#next').hidden||document.querySelectorAll('#sequence .ok').length!==pasos||!parent.progress(7)[i])throw Error(q('#description').innerText);
  if(!q('#tip').innerText.trim()||/undefined|NaN/.test(q('#tip').innerText))throw Error('Falta el aprendizaje final');
  tocar('#next');
  if(!q('[data-level="'+((i+1)%50)+'"][aria-current=true]'))throw Error('No avanzó a la siguiente misión')
 }
 const informe=[];
 for(let i=0;i<50;i++){
  const caso={n:i+1};
  informe.push(caso);
  try{
   if(j===1||j===4){
    elegir('#prueba',i);
    caso.piezas=configurar(3,p=>{
     const r=simulate(stages[i],p);return j===1?r.result==='ok':r.win
    });
    caso.piezas.forEach((k,g)=>document.querySelectorAll('.options')[g].children[k].click());
    const raf=window.requestAnimationFrame;
    // Se salta la espera de animación. El simulador evalúa todas las condiciones.
    window.requestAnimationFrame=fn=>raf(now=>fn(now+80000));
    try{clic('#go')}finally{window.requestAnimationFrame=raf}
    await new Promise(ok=>raf(ok));
    if(!done[i]||!q('#hint').classList.contains('ok'))throw Error(q('#hint').innerText)
   }else if(j===3){
    elegir('#mission',i);
    caso.piezas=ordenAyuda[level];
    for(const [n,k] of caso.piezas.entries()){clic('#pieza-'+k);clic('#hueco-'+n)}
    for(let n=0;n<=N();n++){
     document.querySelectorAll('.out')[n].click();
     document.querySelectorAll('.in')[n].click()
    }
    clic('#go');
    for(let t=0;t<8;t++)pulse();
    if(!done||!won.has(level))throw Error('La señal no coincide con la meta')
   }else if(j===6){
    elegir('#mission',i<10?i:i+12);
    caso.piezas=[];
    for(let n=0;n<45;n++){
     const {selector}=guiaAccion(id,d,selected,attempt,active);
     caso.piezas.push(selector);clic(selector);
     if(selector==='#play')break
    }
    cancelAnimationFrame(frame);
    for(let n=0;!attempt.finished&&n<121;n++)finishStep();
    if(attempt.error||!completed[indiceMision(id)])throw Error('Viaje sin completar')
   }else if(j===7)probarAparato(i,caso);
   if(!parent.progress(j)[i])throw Error('Falta el premio en el laboratorio');
   caso.ok=true
  }catch(e){caso.error=e.message;caso.ok=false}
 }
 return informe
}
(async()=>{
 const b=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true}),informe=[];
 try{
  for(const alto of [600,768]){
   const p=await b.newPage({offline:true,viewport:{width:1366,height:alto}});
   const errores=[],juegos=[];
   informe.push({alto,juegos,errores});
   p.on('pageerror',e=>errores.push(e.message));
   await p.goto(html,{timeout:90000});await p.click('#skip');
   for(const j of [1,3,4,6,7]){
    await p.evaluate(n=>openGame(n),j);
    const frame=await p.locator('#game').elementHandle().then(h=>h.contentFrame());
    await frame.locator(j===7?'#grupo':j===3||j===6?'#mission':'#prueba').waitFor();
    const casos=await frame.evaluate(jugar,j),fallos=casos.filter(c=>!c.ok);
    juegos.push({j,casos});
    if(fallos.length)errores.push(...fallos.map(c=>j+'-'+c.n+' '+c.error));
    console.log(alto,j,casos.length-fallos.length,'de 50',fallos.slice(0,1));
    await p.evaluate(()=>home())
   }
   await p.reload({timeout:90000});
   await p.waitForFunction(()=>typeof progress==='function');
   for(const {j,casos} of juegos){
    const guardadas=await p.evaluate(n=>progress(n),j);
    if(guardadas.filter(Boolean).length!==50)errores.push('Tras recargar, el juego '+j+' no tiene 50 victorias');
    for(const caso of casos){
     caso.guardada=!!guardadas[caso.n-1];
     if(!caso.guardada)errores.push('Tras recargar, falta el premio '+j+'-'+caso.n)
    }
   }
   await p.close()
  }
  assert.equal(informe.flatMap(r=>r.errores).length,0,JSON.stringify(informe.flatMap(r=>r.errores).slice(0,6)))
 }finally{
  await b.close();fs.mkdirSync(path.dirname(salida),{recursive:true});fs.writeFileSync(salida,JSON.stringify(informe,null,2))
 }
})().catch(e=>{console.error(e.stack);process.exitCode=1})
