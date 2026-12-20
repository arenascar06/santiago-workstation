'use strict';
// node verificar-misiones-tren.cjs <integrado.html> <informe.json>
// Cada respuesta se arma mediante botones y listas de la interfaz. El ejemplo solo
// orienta al robot cuando hay varias acciones disponibles, nunca se entrega al juego.
async function recorrerTren(){
  const resultados=[];
  function distancia(a,b,clave=''){
    if(a===b)return 0;
    if(Array.isArray(b)){
      if(clave==='pagina')return distancia(Object.fromEntries(a||[]),Object.fromEntries(b));
      if(['marcas','pulsos'].includes(clave))return [...(a||[])].filter(x=>!b.includes(x)).length+b.filter(x=>!a?.includes(x)).length;
      return Math.max(0,(a||[]).length-b.length)+b.reduce((tot,x,k)=>tot+distancia(a?.[k],x),0);
    }
    if(b&&typeof b==='object')return Object.entries(b).reduce((tot,[k,v])=>tot+distancia(a?.[k],v,k),0);
    if(typeof b!=='string')return 1;
    if(['forma','fila','pañuelo','gorra'].includes(clave))return [...b].filter((z,k)=>z!==a?.[k]).length;
    return a&&b.startsWith(a)?0.5:1;
  }
  const comprobar=(v,m)=>{if(!v)throw Error(m)};
  const igual=(a,b)=>comprobar(JSON.stringify(a)===JSON.stringify(b),JSON.stringify(a)+' ≠ '+JSON.stringify(b));
  function visible(n){
    if(!n?.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))return false;
    const r=n.getBoundingClientRect();
    return r.width>=1&&r.height>=1&&r.left>=-1&&r.right<=innerWidth+1
  }
  function revisar(e,c){
    const d=e.datos,a=juegoActual(),id=e.id.slice(0,3),fase=Math.floor((+e.id.slice(-2)-1)/5);
    const mesa=document.querySelector('#mesaHistoria .trenTab');
    comprobar(visible(mesa)&&mesa.dataset.mesa===id,'Mesa incorrecta');
    const nodos=s=>[...mesa.querySelectorAll(s)],textos=s=>nodos(s).map(x=>x.textContent);
    const dibujos=nodos('svg.trSello'),controles=nodos('button,select');
    const listas=nodos('select'),etiquetas=nodos('.trEl'),sel=listas.map(x=>x.selectedOptions[0]?.textContent);
    const pulsados=textos('[aria-pressed=true]'),cinta=textos('.trCinta').join(' ');
    const pista=mesa.querySelector('.trGuia span');
    comprobar(visible(pista)&&pista.textContent.length>8,'Sin instrucción de juego');
    comprobar(controles.length&&controles.every(visible),'Control oculto');
    comprobar(dibujos.every(n=>visible(n)&&n.getBBox().width+n.getBBox().height>0),'Figura vacía');
    comprobar(!/undefined|NaN|\[object Object\]/.test(mesa.innerText),'Enunciado roto');
    const banco=items=>igual(textos('.trTarjetas span'),items);
    const figura=nom=>dibujos.filter(x=>x.dataset.dibujo===nom);
    const banda=nodos('.trAudio').map(x=>JSON.parse(x.dataset.tira));
    for(const [k,x] of nodos('.trAudio').entries())igual(x.querySelectorAll('.trNota').length,banda[k].length);
    c.estados++;
    c.maxY=Math.max(c.maxY,Math.ceil(mesa.getBoundingClientRect().bottom+scrollY));
    c.figuras=Math.max(c.figuras,dibujos.length);
    if(!victoria){
      comprobar(visible(document.querySelector('#arteReto .selloLibro')),'Miniatura ausente');
      c.controles=Math.max(c.controles,controles.length);
      c.pie=Math.max(c.pie,Math.ceil(document.querySelector('#controlesReto').getBoundingClientRect().bottom+scrollY));
    }
    const elegidos=v=>igual(sel,v.map(x=>String(x===''?'Elegir':x)));
    const filas=(campo,columnas)=>{igual(etiquetas.length,columnas*(fase===3?2:1));if(a[campo])igual(etiquetas.map(t=>t.querySelector('select')?.selectedOptions[0].textContent||t.querySelector('strong').textContent.split(' · fijo')[0]),a[campo].flat().map(x=>x||'Elegir'))};
    switch(id){
      case 'R01':
        igual(pulsados.join(''),a.fila??d.montaje??'o'.repeat(d.casillas));
        igual(banda[0],pulsados);
        if(d.rastros)igual(dibujos.map(x=>x.dataset.dibujo),d.rastros);
        if(d.plano)comprobar(cinta.includes(d.plano),'Falta el plano');
        if(d.muestra)comprobar(cinta.includes(d.muestra),'Falta la muestra');
        break;
      case 'R02':{
        const op=d.seleccion||Object.keys(d.banco);
        igual(textos('.trPapel b'),op.map(x=>x+' · '+d.banco[x][2]));
        igual(dibujos.map(x=>x.dataset.dibujo),op.map(x=>d.banco[x][3]).concat(d.sellos||[]));
        igual(listas.length,d.pasos||d.tarjetas?.length||d.sellos?.length||d.originales.length);
        if(a.fuentes)elegidos(a.fuentes);
        if(a.grupos)elegidos(d.tarjetas.map(x=>d.bandejas.find(y=>a.grupos[y].includes(x))||''));
        break;
      }
      case 'R03':
        igual(nodos('.trCol').length,d.golpes||d.trazos?.length||d.toma.length);
        if(d.trazos)igual(figura('abanico').map(x=>x.childElementCount),d.trazos.map(x=>x.length));
        igual(pulsados,(a.niveles||d.toma||[]).filter(x=>x!=='').map(String));
        break;
      case 'R04':{
        const r=(a.piezas||d.montaje||[]).map(x=>d.caja[x]).join('');
        const fin=d.riel?.length||d.pulsos*2||d.montaje.map(x=>d.caja[x]).join('').length;
        igual(textos('.trFicha').join(''),(d.riel||'')+r.padEnd(fin,'·'));
        if(r)igual(banda[0].join(''),r);
        break;
      }
      case 'R05':case 'R06':
        if(d.modo==='buscar'){igual(banda,[d.motivo,d.tira]);if(a.desde)igual(pulsados.length,d.motivo.length)}
        else if(d.modo==='coser'){igual(pulsados.length,a.orden?.length||0);for(const tira of Object.values(d.tiras))comprobar(mesa.innerText.includes(tira.join(' ')),'Tira ausente')}
        else{
          igual(figura('altura').length,d.pisos?.length||(d.tarjetas?.length+1)||d.pulsos||d.frase?.length||d.original.length);
          if(a.notas)elegidos(a.notas);
          igual(figura('altura').filter(x=>x.querySelector('circle')).length,(a.notas||[]).filter(Boolean).length)
        }
        break;
      case 'R07':{
        igual(dibujos.map(x=>x.dataset.dibujo),['Pañuelo','Gorra']);
        const sil='o'.repeat(d.pulsos),p=d.pañuelo||a.pañuelo||sil,g=d.gorra||a.gorra||sil,k=a.giros||0;
        igual(banda[0],[...p].map((x,i)=>[x==='X'?'toc':'o',g[(i+k)%g.length]==='X'?'tin':'o']));
        if(d.modo==='broches')igual(pulsados.map(Number),[...(a.pulsos||[])].sort((x,y)=>x-y));
        break;
      }
      case 'R08':
        if(['banderas','ajuste'].includes(d.modo)){
          const marcas=a.marcas||d.cinta||[0,d.meta];
          igual(figura('bandera').map(x=>+x.parentElement.textContent),marcas);
          igual(banda[0].length,(d.meta||d.fijos[1])+1)
        }else{
          igual(listas.length,d.modo==='pareja'?4:2);
          if(a.motores)elegidos(a.motores.flatMap(x=>[x[0]||'',x[1]||'']));
          if(a.engranaje||a.meta)elegidos([a.engranaje||'',a.meta||''])
        }
        break;
      case 'R09':{
        const n=d.vagones?.length||d.montaje?.length||(d.aventuras&&d.aventuras.length*2+1)||d.paquete.length*d.veces+d.cierre.length;
        igual(figura('vagón').map(n=>n.textContent).join(''),a.forma||d.montaje||'·'.repeat(n));
        igual(etiquetas.length,n);
        break;
      }
      case 'R10':
        if(d.marcas){igual(dibujos.map(x=>x.dataset.dibujo),d.marcas);if(a.efectos)elegidos(a.efectos)}
        else{
          comprobar(cinta.includes(d.texto),'Falta texto de la voz');
          if(d.modo==='funcion'){igual(figura('voz').length,d.voz.length);if(a.toma)elegidos(a.toma)}
          if(d.modo==='montaje'){igual(banda[0],d.silbido);if(a.entrada)igual(pulsados.length,d.silbido.length)}
          if(d.modo==='mezcla'){igual(nodos('.trCol').length,d.caja.length);igual(pulsados,(a.niveles||[]).filter(x=>x!=='').map(String))}
        }
        break;
      case 'L01':
        igual(textos('.trFila b'),d.bandejas);
        for(const fila of nodos('.trFila'))igual([...fila.querySelectorAll('button')].slice(0,-1).map(b=>b.textContent),d.fichas);
        for(const x of a.grupos||[])comprobar(cinta.toLowerCase().includes(x.toLowerCase()),'Palabra ausente del aviso');
        break;
      case 'L02':
        igual(textos('button'),d.tiras.flat());
        if(a.golpes)igual(pulsados,a.golpes.map((t,i)=>d.tiras[i][t-1]).filter(Boolean));
        break;
      case 'L03':banco(d.tiras);igual(listas.length,4);igual(pulsados,[a.molde||d.moldes[0]]);if(a.versos)elegidos(a.versos);break;
      case 'L04':{
        const fr=d.frases.map(x=>x.replace('___',a.tipo||'___'));
        igual(textos('.trSentido'),fr);igual(listas.length,fr.length);
        if(a.pagina)elegidos(fr.map(x=>Object.fromEntries(a.pagina)[x]||''));
        break;
      }
      case 'L05':filas('lineas',4);igual(nodos('.trEl strong').length,d.fijas?.length||0);break;
      case 'L06':igual(cinta,d.texto);igual(textos('.trSentido'),(a.lineas||Array(fase>=2?2:1).fill('')).map(x=>x||'___'));break;
      case 'L07':banco(d.pines);filas('rutas',d.pines.length);igual(figura('pin').length,etiquetas.length);for(const x of d.diario)comprobar(cinta.includes(x),'Falta pista del diario');break;
      case 'L08':banco(d.tramos);filas('uniones',3);break;
      case 'L09':filas('tomas',4);comprobar(textos('.trEl strong').every(x=>x.includes(d.objeto)),'Falta el objeto del personaje');break;
      case 'L10':banco(d.tarjetas);filas('cuentos',3);break;
      default:throw Error('Mesa sin prueba específica '+id);
    }
  }
  for(const e of catalogoReto.values()){
    const c={id:e.id,nombre:e.nombre,estados:0,figuras:0,controles:0,acciones:0,maxY:0,pie:0,ok:false};
    resultados.push(c);
    try{
      jugarReto(e.id);
      igual(juegoActual(),{});
      igual(document.querySelector('.consigna').textContent,e.consigna);
      const vistos=new Set();
      for(let i=0;i<36;i++){
        revisar(e,c);
        if(victoria)break;
        vistos.add(JSON.stringify(juegoActual()));
        let mejor,coste=Infinity;
        for(const el of document.querySelectorAll('#mesaHistoria button[onclick^="trEditar("]:enabled,#mesaHistoria select option:enabled')){
          const raw=el.value||el.getAttribute('onclick').slice(9,-1);
          if(vistos.has(raw))continue;
          const nuevo=distancia(JSON.parse(raw),e.solucion);
          if(nuevo<coste){mejor=el;coste=nuevo}
        }
        comprobar(mejor,'Sin movimientos');
        if(mejor.tagName==='OPTION'){
          const sel=mejor.parentElement;
          sel.value=mejor.value;sel.dispatchEvent(new Event('change',{bubbles:true}))
        }else mejor.click();
        c.acciones++;
      }
      comprobar(c.maxY<=innerHeight&&c.pie<=innerHeight,'Hace falta desplazar la mesa');
      comprobar(victoria&&c.acciones&&partida.ganados.includes(e.id),'No se ganó el reto');
      const boton=document.getElementById('avanzarReto');
      comprobar(visible(boton),'Falta retorno');boton.click();
      comprobar(visible(document.querySelector('.portadaLibro')),'No volvió a la historia');
      c.ok=true;
    }catch(error){c.error=error.message.slice(0,200)}
    if(resultados.length%10===0)await new Promise(requestAnimationFrame)
  }
  return resultados
}

async function ejecutar(prueba=recorrerTren,historias=['tren'],cantidad=800){
  const {chromium}=require(process.env.PW_PATH||'playwright'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
  const [html,informe]=process.argv.slice(2);
  if(!html||!informe)throw Error('Indica las rutas del archivo HTML y del informe JSON');
  const browser=await chromium.launch({headless:true,executablePath:process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
  const errores=[],resultados=[];
  try{
    for(const alto of [600,768])for(const historia of historias){
      const p=await browser.newPage({viewport:{width:1366,height:alto},offline:true,reducedMotion:'reduce'});
      p.on('pageerror',error=>errores.push(error.message));
      await p.addInitScript(()=>{try{sessionStorage.setItem('tallerInventosRemake.intro.v2','1')}catch{}});
      await p.goto(pathToFileURL(html).href);
      await p.click(`[data-viaje="${historia}"]`);
      const f=await p.locator('#game').elementHandle().then(n=>n.contentFrame());
      await f.waitForSelector('#nombreLibro');
      if(await f.locator('#saltarPresentacion').isVisible())await f.click('#saltarPresentacion');
      const registros=await f.evaluate(prueba);
      for(const c of registros)resultados.push({alto,...c});
      await p.context().close()
    }
    const fallas=resultados.filter(c=>!c.ok);
    fs.writeFileSync(informe,JSON.stringify({errores,resultados},null,2)+'\n','utf8');
    console.log(`${resultados.length} recorridos, ${resultados.reduce((n,x)=>n+x.acciones,0)} acciones, ${fallas.length} fallos`);
    if(fallas.length||errores.length||resultados.length!==cantidad){console.error(fallas.slice(0,3),errores.slice(0,3));process.exitCode=1}
  }finally{await browser.close()}
}
module.exports={recorrerTren,ejecutar};
if(require.main===module)ejecutar().catch(e=>{console.error(e);process.exitCode=1});
