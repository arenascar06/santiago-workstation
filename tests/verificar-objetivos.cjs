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
   }else if(j===7){
    if(i%10===0)elegir('#grupo',i/10);
    clic('[data-level="'+i+'"]');
    const meta=missions[i];
    caso.piezas=configurar(meta.slots.length,p=>report(i,p).every(r=>r.pass));
    for(const [n,k] of caso.piezas.entries())clic('[data-slot="'+n+'"][data-choice="'+k+'"]');
    clic('#run');
    for(let t=0;t<meta.tests.length;t++){
     if(!q('#scene svg')||!q('#sequence button[aria-current=true]'))throw Error('Falta dibujo o indicador');
     clearTimeout(timer);step++;tick()
    }
    if(mode!=='win'||q('#next').hidden)throw Error(q('#description').innerText);
    caso.pasos=meta.tests.length
   }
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
   for(const {j} of juegos){
    const total=await p.evaluate(n=>progress(n).filter(Boolean).length,j);
    if(total!==50)errores.push('Tras recargar, juego '+j+' con '+total+' victorias')
   }
   await p.close()
  }
  assert.equal(informe.flatMap(r=>r.errores).length,0,JSON.stringify(informe.flatMap(r=>r.errores).slice(0,6)))
 }finally{
  await b.close();fs.mkdirSync(path.dirname(salida),{recursive:true});fs.writeFileSync(salida,JSON.stringify(informe,null,2))
 }
})().catch(e=>{console.error(e.stack);process.exitCode=1})
