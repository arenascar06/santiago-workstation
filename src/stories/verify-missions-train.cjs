'use strict';
// node verify-missions-train.cjs <bundle.html> <report.json>
// Build each answer through UI buttons and lists. The example only guides
// the test driver when multiple actions are available. Never pass it to the game.
function installTrainDriver(){
  function distance(a,b,fieldKey=''){
    if(a===b)return 0;
    if(Array.isArray(b)){
      if(fieldKey==='pagina')return distance(Object.fromEntries(a||[]),Object.fromEntries(b));
      if(['marcas','pulsos'].includes(fieldKey))return [...(a||[])].filter(x=>!b.includes(x)).length+b.filter(x=>!a?.includes(x)).length;
      return Math.max(0,(a||[]).length-b.length)+b.reduce((tot,x,k)=>tot+distance(a?.[k],x),0);
    }
    if(b&&typeof b==='object')return Object.entries(b).reduce((tot,[k,v])=>tot+distance(a?.[k],v,k),0);
    if(typeof b!=='string')return 1;
    if(['forma','fila','pañuelo','gorra'].includes(fieldKey))return [...b].filter((z,k)=>z!==a?.[k]).length;
    return a&&b.startsWith(a)?0.5:1;
  }
  window.trainStep=(e,seen)=>{
    seen.add(JSON.stringify(currentGame()));
    let best,cost=Infinity;
    for(const el of document.querySelectorAll('#mesaHistoria button[onclick^="trEdit("]:enabled,#mesaHistoria select option:enabled')){
      const raw=el.value||el.getAttribute('onclick').slice('trEdit('.length,-1);
      if(seen.has(raw))continue;
      const newValue=distance(JSON.parse(raw),e.solucion);
      if(newValue<cost){best=el;cost=newValue}
    }
    if(!best)throw Error('No move available for '+e.id);
    if(best.tagName==='OPTION'){
      const sel=best.parentElement;
      sel.value=best.value;sel.dispatchEvent(new Event('change',{bubbles:true}))
    }else best.click();
  };
}

async function traverseTrain(){
  const results=[];
  const check=(v,m)=>{if(!v)throw Error(m)};
  const equal=(a,b)=>check(JSON.stringify(a)===JSON.stringify(b),JSON.stringify(a)+' ≠ '+JSON.stringify(b));
  function visible(n){
    if(!n?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))return false;
    const r=n.getBoundingClientRect();
    return r.width>=1&&r.height>=1&&r.left>=-1&&r.right<=innerWidth+1
  }
  function review(e,c){
    const d=e.datos,a=currentGame(),id=e.id.slice(0,3),phase=Math.floor((+e.id.slice(-2)-1)/5);
    const benchView=document.querySelector('#mesaHistoria .trenTab');
    check(visible(benchView)&&benchView.dataset.mesa===id,'Mesa incorrecta');
    const nodes=s=>[...benchView.querySelectorAll(s)],texts=s=>nodes(s).map(x=>x.textContent);
    const drawings=nodes('svg.trSello'),controls=nodes('button,select');
    const lists=nodes('select'),labels=nodes('.trEl'),sel=lists.map(x=>x.selectedOptions[0]?.textContent);
    const pressedItems=texts('[aria-pressed=true]'),belt=texts('.trCinta').join(' ');
    const localHint=benchView.querySelector('.trGuia span');
    check(visible(localHint)&&localHint.textContent.length>8,'Sin instrucción de juego');
    check(controls.length&&controls.every(visible),'Control oculto');
    check(drawings.every(n=>visible(n)&&n.getBBox().width+n.getBBox().height>0),'Figura vacía');
    check(!/undefined|NaN|\[object Object\]/.test(benchView.innerText),'Enunciado roto');
    const bench=items=>equal(texts('.trTarjetas span'),items);
    const figure=shortName=>drawings.filter(x=>x.dataset.dibujo===shortName);
    const band=nodes('.trAudio').map(x=>JSON.parse(x.dataset.tira));
    for(const [k,x] of nodes('.trAudio').entries())equal(x.querySelectorAll('.trNota').length,band[k].length);
    c.estados++;
    c.maxY=Math.max(c.maxY,Math.ceil(benchView.getBoundingClientRect().bottom+scrollY));
    c.figuras=Math.max(c.figuras,drawings.length);
    if(!victory){
      check(visible(document.querySelector('#arteReto .selloLibro')),'Miniatura ausente');
      c.controles=Math.max(c.controles,controls.length);
      c.pie=Math.max(c.pie,Math.ceil(document.querySelector('#controlesReto').getBoundingClientRect().bottom+scrollY));
    }
    const chosenItems=v=>equal(sel,v.map(x=>String(x===''?'Elegir':x)));
    const rows=(localField,columns)=>{equal(labels.length,columns*(phase===3?2:1));if(a[localField])equal(labels.map(t=>t.querySelector('select')?.selectedOptions[0].textContent||t.querySelector('strong').textContent.split(' · fijo')[0]),a[localField].flat().map(x=>x||'Elegir'))};
    switch(id){
      case 'R01':
        equal(pressedItems.join(''),a.fila??d.montaje??'o'.repeat(d.casillas));
        equal(band[0],pressedItems);
        if(d.rastros)equal(drawings.map(x=>x.dataset.dibujo),d.rastros);
        if(d.plano)check(belt.includes(d.plano),'Falta el plano');
        if(d.muestra)check(belt.includes(d.muestra),'Falta la muestra');
        break;
      case 'R02':{
        const op=d.seleccion||Object.keys(d.banco);
        equal(texts('.trPapel b'),op.map(x=>x+' · '+d.banco[x][2]));
        equal(drawings.map(x=>x.dataset.dibujo),op.map(x=>d.banco[x][3]).concat(d.sellos||[]));
        equal(lists.length,d.pasos||d.tarjetas?.length||d.sellos?.length||d.originales.length);
        if(a.fuentes)chosenItems(a.fuentes);
        if(a.grupos)chosenItems(d.tarjetas.map(x=>d.bandejas.find(y=>a.grupos[y].includes(x))||''));
        break;
      }
      case 'R03':
        equal(nodes('.trCol').length,d.golpes||d.trazos?.length||d.toma.length);
        if(d.trazos)equal(figure('abanico').map(x=>x.childElementCount),d.trazos.map(x=>x.length));
        equal(pressedItems,(a.niveles||d.toma||[]).filter(x=>x!=='').map(String));
        break;
      case 'R04':{
        const r=(a.piezas||d.montaje||[]).map(x=>d.caja[x]).join('');
        const end=d.riel?.length||d.pulsos*2||d.montaje.map(x=>d.caja[x]).join('').length;
        equal(texts('.trFicha').join(''),(d.riel||'')+r.padEnd(end,'·'));
        if(r)equal(band[0].join(''),r);
        break;
      }
      case 'R05':case 'R06':
        if(d.modo==='buscar'){equal(band,[d.motivo,d.tira]);if(a.desde)equal(pressedItems.length,d.motivo.length)}
        else if(d.modo==='coser'){equal(pressedItems.length,a.orden?.length||0);for(const strip of Object.values(d.tiras))check(benchView.innerText.includes(strip.join(' ')),'Tira ausente')}
        else{
          equal(figure('altura').length,d.pisos?.length||(d.tarjetas?.length+1)||d.pulsos||d.frase?.length||d.original.length);
          if(a.notas)chosenItems(a.notas);
          equal(figure('altura').filter(x=>x.querySelector('circle')).length,(a.notas||[]).filter(Boolean).length)
        }
        break;
      case 'R07':{
        equal(drawings.map(x=>x.dataset.dibujo),['Pañuelo','Gorra']);
        const sil='o'.repeat(d.pulsos),p=d.pañuelo||a.pañuelo||sil,g=d.gorra||a.gorra||sil,k=a.giros||0;
        equal(band[0],[...p].map((x,i)=>[x==='X'?'toc':'o',g[(i+k)%g.length]==='X'?'tin':'o']));
        if(d.modo==='broches')equal(pressedItems.map(Number),[...(a.pulsos||[])].sort((x,y)=>x-y));
        break;
      }
      case 'R08':
        if(['banderas','ajuste'].includes(d.modo)){
          const marks=a.marcas||d.cinta||[0,d.meta];
          equal(figure('bandera').map(x=>+x.parentElement.textContent),marks);
          equal(band[0].length,(d.meta||d.fijos[1])+1)
        }else{
          equal(lists.length,d.modo==='pareja'?4:2);
          if(a.motores)chosenItems(a.motores.flatMap(x=>[x[0]||'',x[1]||'']));
          if(a.engranaje||a.meta)chosenItems([a.engranaje||'',a.meta||''])
        }
        break;
      case 'R09':{
        const n=d.vagones?.length||d.montaje?.length||(d.aventuras&&d.aventuras.length*2+1)||d.paquete.length*d.veces+d.cierre.length;
        equal(figure('vagón').map(n=>n.textContent).join(''),a.forma||d.montaje||'·'.repeat(n));
        equal(labels.length,n);
        break;
      }
      case 'R10':
        if(d.marcas){equal(drawings.map(x=>x.dataset.dibujo),d.marcas);if(a.efectos)chosenItems(a.efectos)}
        else{
          check(belt.includes(d.texto),'Falta texto de la voz');
          if(d.modo==='funcion'){equal(figure('voz').length,d.voz.length);if(a.toma)chosenItems(a.toma)}
          if(d.modo==='montaje'){equal(band[0],d.silbido);if(a.entrada)equal(pressedItems.length,d.silbido.length)}
          if(d.modo==='mezcla'){equal(nodes('.trCol').length,d.caja.length);equal(pressedItems,(a.niveles||[]).filter(x=>x!=='').map(String))}
        }
        break;
      case 'L01':
        equal(texts('.trFila b'),d.bandejas);
        for(const row of nodes('.trFila'))equal([...row.querySelectorAll('button')].slice(0,-1).map(b=>b.textContent),d.fichas);
        for(const x of a.grupos||[])check(belt.toLowerCase().includes(x.toLowerCase()),'Palabra ausente del aviso');
        break;
      case 'L02':
        equal(texts('button'),d.tiras.flat());
        if(a.golpes)equal(pressedItems,a.golpes.map((t,i)=>d.tiras[i][t-1]).filter(Boolean));
        break;
      case 'L03':bench(d.tiras);equal(lists.length,4);equal(pressedItems,[a.molde||d.moldes[0]]);if(a.versos)chosenItems(a.versos);break;
      case 'L04':{
        const fr=d.frases.map(x=>x.replace('___',a.tipo||'___'));
        equal(texts('.trSentido'),fr);equal(lists.length,fr.length);
        if(a.pagina)chosenItems(fr.map(x=>Object.fromEntries(a.pagina)[x]||''));
        break;
      }
      case 'L05':rows('lineas',4);equal(nodes('.trEl strong').length,d.fijas?.length||0);break;
      case 'L06':equal(belt,d.texto);equal(texts('.trSentido'),(a.lineas||Array(phase>=2?2:1).fill('')).map(x=>x||'___'));break;
      case 'L07':bench(d.pines);rows('rutas',d.pines.length);equal(figure('pin').length,labels.length);for(const x of d.diario)check(belt.includes(x),'Falta pista del diario');break;
      case 'L08':bench(d.tramos);rows('uniones',3);break;
      case 'L09':rows('tomas',4);check(texts('.trEl strong').every(x=>x.includes(d.objeto)),'Falta el objeto del personaje');break;
      case 'L10':bench(d.tarjetas);rows('cuentos',3);break;
      default:throw Error('Mesa sin prueba específica '+id);
    }
  }
  for(const e of challengeCatalog.values()){
    const c={id:e.id,nombre:e.nombre,estados:0,figuras:0,controles:0,acciones:0,maxY:0,pie:0,ok:false};
    results.push(c);
    try{
      playChallenge(e.id);
      equal(currentGame(),{});
      equal(document.querySelector('.consigna').textContent,e.consigna);
      const seen=new Set();
      for(let i=0;i<36;i++){
        review(e,c);
        if(victory)break;
        window.trainStep(e,seen);
        c.acciones++;
      }
      check(c.maxY<=innerHeight&&c.pie<=innerHeight,'Hace falta desplazar la mesa');
      check(victory&&c.acciones&&gameSave.ganados.includes(e.id),'No se ganó el reto');
      const button=document.getElementById('avanzarReto');
      check(visible(button),'Falta retorno');button.click();
      check(visible(document.querySelector('.portadaLibro')),'No volvió a la historia');
      c.ok=true;
    }catch(error){c.error=error.message.slice(0,200)}
    if(results.length%10===0)await new Promise(requestAnimationFrame)
  }
  return results
}

async function run(trialRun=traverseTrain,stories=['tren'],amount=800){
  const {chromium}=require(process.env.PW_PATH||'playwright'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
  const [html,report]=process.argv.slice(2);
  if(!html||!report)throw Error('Indica las rutas del archivo HTML y del informe JSON');
  const browser=await chromium.launch({headless:true,executablePath:process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
  const errors=[],results=[];
  try{
    for(const height of [600,768])for(const story of stories){
      const p=await browser.newPage({viewport:{width:1366,height:height},offline:true,reducedMotion:'reduce'});
      p.on('pageerror',error=>errors.push(error.message));
      await p.addInitScript(()=>{try{sessionStorage.setItem('tallerInventosRemake.intro.v2','1')}catch{}});
      await p.goto(pathToFileURL(html).href);
      await p.click(`[data-viaje="${story}"]`);
      const f=await p.locator('#game').elementHandle().then(n=>n.contentFrame());
      await f.waitForSelector('#nombreLibro');
      if(await f.locator('#saltarPresentacion').isVisible())await f.click('#saltarPresentacion');
      await f.evaluate(installTrainDriver);
      const records=await f.evaluate(trialRun);
      for(const c of records)results.push({alto:height,...c});
      await p.context().close()
    }
    const faults=results.filter(c=>!c.ok);
    fs.writeFileSync(report,JSON.stringify({errores:errors,resultados:results},null,2)+'\n','utf8');
    console.log(`${results.length} recorridos, ${results.reduce((n,x)=>n+x.acciones,0)} acciones, ${faults.length} fallos`);
    if(faults.length||errors.length||results.length!==amount){console.error(faults.slice(0,3),errors.slice(0,3));process.exitCode=1}
  }finally{await browser.close()}
}
module.exports={installTrainDriver,recorrerTren:traverseTrain,ejecutar:run};
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1});
