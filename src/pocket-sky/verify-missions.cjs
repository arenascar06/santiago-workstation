'use strict';
// node verify-missions.cjs <game.html> <report.json>
// Use the script as the oracle. Make every edit through a board control.
const {chromium}=require(process.env.PW_PATH||'playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs'),path=require('node:path');
const html=path.resolve(process.argv[2]||path.join(__dirname,'../El taller de los inventos de Santiago.html'));
const output=path.resolve(process.argv[3]||path.join(__dirname,'../../work/evidencia-remake/cielo.json'));
if(require.main===module&&!/\.json$/i.test(output))throw Error('El informe debe terminar en .json');

function installSkyDriver(){
 const localField=(route,obj)=>route.reduce((a,k)=>a?.[k],obj);
 // The reference solution only guides gestures. Never pass it to the editor.
 window.skyAction=function(){
  const targetValue=current.solucion,before=trial.a;
  const d=current.datos;
  const buttons=[...el('montaje').querySelectorAll('button:enabled')],buttonText=s=>buttons.find(b=>(window.sourceText?.(b)??b.textContent).trim().startsWith(s));
  if(current.id.startsWith('F07')){
   const state=before.cerradas||d.cerrados_iniciales||[];
   const k=d.palancas.find(k=>state.includes(k)!==targetValue.cerradas.includes(k));
   if(k)return ()=>buttonText(k).click()
  }
  if(current.id.startsWith('F08')&&d.inicial){
   const row=(before.montaje||d.inicial).find(a=>!targetValue.montaje.some(b=>a.join()===b.join()));
   if(row)return ()=>buttonText('('+row.slice(0,2).join(',')+')').click()
  }
  const weight=(a,b)=>{
   if(Array.isArray(b)&&!b.length)return Array.isArray(a)&&!a.length?1:0;
   if(typeof b==='string'&&typeof a==='string')return [...b].reduce((s,c,i)=>s+(c===a[i]?1:0),0)+(a===b?1:0);
   if(b&&typeof b==='object')return Object.keys(b).reduce((s,k)=>s+weight(a?.[k],b[k]),0);
   return a===b?1:0
  };
  let best=weight(before,targetValue),make=null;
  for(const b of el('montaje').querySelectorAll('input:enabled,button:enabled,select:enabled')){
   const h=b.getAttribute('onchange')||b.getAttribute('onclick')||'';
   if(h.startsWith('adjust(this,')){
    const route=JSON.parse(h.slice('adjust(this,'.length,-1)),v=localField(route,targetValue);
    if(v===undefined||v===localField(route,before))continue;
    return ()=>{b.value=b.type==='number'?v:JSON.stringify(v);b.dispatchEvent(new Event('change',{bubbles:true}))}
   }
   let opts=[];
   if(b.tagName==='BUTTON'&&h.startsWith('edit({'))opts.push([JSON.parse(h.slice('edit('.length,-1)),()=>b.click()]);
   if(b.tagName==='SELECT'){
    const itemList=h.startsWith('edit([')?JSON.parse(h.slice('edit('.length,h.lastIndexOf('[this.'))):null;
    for(const [i,o] of Array.from(b.options).entries()){
     if(o.disabled||!o.value&&!itemList)continue;
     let v=itemList?itemList[i-1]:JSON.parse(o.value);
     if(v)opts.push([v,()=>{b.selectedIndex=i;b.dispatchEvent(new Event('change',{bubbles:true}))}]);
    }
   }
   for(const [v,fn] of opts){
    if(v.montaje&&current.id.startsWith('F08')&&v.montaje.length===before.montaje?.length&&v.montaje.length&&v.montaje.at(-1).join()===targetValue.montaje?.[v.montaje.length-1]?.join()&&v.montaje.at(-1).join()!==before.montaje.at(-1).join())return fn;
    const n=weight(v,targetValue);
    if(n>best){best=n;make=fn}
   }
  }
  return make
 };
}

function verify(){
 const q=x=>document.querySelector(x);
 const requireThat=(ok,detail)=>{if(!ok)throw Error(detail)};
 const press=x=>{const b=q(x);requireThat(b&&!b.disabled&&!b.hidden,'Control inactivo '+x);b.click()};
 const visible=n=>n&&n.getBoundingClientRect().width>0&&n.getBoundingClientRect().height>0&&getComputedStyle(n).visibility==='visible';
 const clean=s=>String(s).replace(/\s+/g,' ').trim();

 // Check the rendered board against the task data before requesting help.
 function checkBoard(record){
  const {id,datos:d}=current,k=id.slice(0,3),t=el('montaje');
  const text=clean(t.innerText),content=text+' '+clean(el('consigna').innerText);
  const see=(name,condition)=>{
   record.elemento=name;requireThat(condition,'Falta o no coincide '+name)
  };
  const nodes=sel=>[...t.querySelectorAll(sel)].filter(visible),has=sel=>nodes(sel).length;
  const includes=(...data)=>data.every(v=>text.includes(String(v)));
  const all=obj=>includes(...Object.keys(obj));
  const captions=data=>data.every(v=>content.includes(String(v)));
  const chart=has('svg')>0;
  const nControls=has('button:enabled,input:enabled,select:enabled');
  record.controles=nControls;
  record.dibujo=has('svg');
  record.desplazamiento=t.scrollHeight>t.clientHeight+1;
  requireThat(nControls&&visible(el('consigna'))&&q('.barra h3').innerText.includes(id),'Faltan tablero, título o controles');
  requireThat(clean(el('consigna').innerText)===clean(current.consigna.replace('y pulsa FIN.', 'y termina con la última palabra de algún verso del archivo.')),'Consigna diferente');
  requireThat(visible(el('gesto'))&&el('gesto').innerText.trim(),'Sin instrucción');
  const mini=q('#guia .efecto'+k[0]),phase=scriptData.juegos[k].misiones.find(f=>f.escenarios.includes(id));
  requireThat(visible(mini)&&mini.getAnimations({subtree:true}).length,'Falta la animación de la pieza');
  requireThat(visible(el('motivoPieza'))&&el('motivoPieza').innerText===projectsSky[k][0],'Falta el propósito del reto');
  requireThat(el('fase').innerText.includes(testPocketSky(phase))&&el('metaPieza').innerText.includes(scriptData.salas[k[0]].modulo),'Prueba o pieza incorrecta');
  requireThat(document.querySelectorAll('#filaPruebas i').length===5&&q('#filaPruebas .esta'),'Faltan las cinco marcas de avance');
  switch(k){
   case 'M01':see('molde, pulsos y sellos',chart&&includes('Molde de '+d.meta,d.inicio+' pulsos',...d.sellos)&&has('.hueco')===d.ranuras);break;
   case 'M02':see('discos, metas y fracciones',has('.rueda')===d.metas.length&&d.metas.every(x=>includes('Meta '+x))&&includes(...d.bandeja));break;
   case 'M03':see('moldes y cantidades',d.moldes.every(([r,s],i)=>includes('Molde '+(i+1))&&text.includes(('● '.repeat(r)+'★ '.repeat(s)).trim()))&&has('input')>0);break;
   case 'M04':see('cuadrícula y coordenadas',has('.mapa button')>=169&&(d.puntos?d.puntos.every((p,i)=>includes(String.fromCharCode(65+i)+' ('+p+')')):d.saltos?includes(d.inicio,...d.saltos):includes(d.columna,d.altura)));break;
   case 'M05':see('rectángulo o lados por definir',d.ancho?chart&&includes(d.ancho+' × '+d.alto):includes('Ancho','Alto')&&has('input')===2);break;
   case 'M06':see('brújula y posición de inicio',has('.brujula')&&includes('Inicio '+d.origen+'°')&&has('input'));break;
   case 'M07':see('platos y cajas',includes(d.izquierda[0]+' cajas',d.izquierda[1]+' sueltos','=')&&has('input'));break;
   case 'M08':see('precio, descuento y pago',has('input')&&includes('Fichas')&&(d.A?includes('Puesto A','Puesto B'):captions([d.original??d.pago??d.final])));break;
   case 'M09':see('gráfica y valores de pruebas',chart&&nodes('svg text').map(n=>n.textContent).join('|')===d.pruebas.map(x=>x??'?').join('|'));break;
   case 'M10':see('torres y casillas por llenar',has('.cubo')===d.planta.flat().filter(x=>x!=null).length&&has('input[placeholder="?"]')===d.planta.flat().filter(x=>x==null).length);break;
   case 'F01':see('carrito y tramos',chart&&d.tramos.every((v,i)=>includes('Tramo '+(i+1)))&&has('input'));break;
   case 'F02':see('balancín y escala de huecos',chart&&includes('Izquierda','Derecha',...d.huecos)&&has('select'));break;
   case 'F03':see('polea, peso y altura',chart&&includes(d.altura_cm+' cm',d.peso_N+' N')&&has('select'));break;
   case 'F04':see('ruedas y giro de entrada',chart&&has('svg circle')>=2&&includes(d.entrada_dientes,d.sentido_entrada==='horario'?'↻':'↺'));break;
   case 'F05':see('energía y baldosas',chart&&includes('Energía')&&has('svg rect')>=d.costes.length);break;
   case 'F06':see('onda y escala vertical',chart&&includes('-5','0','5')&&has('svg polyline,svg path')&&has('select'));break;
   case 'F07':see('casas, rutas e interruptores',chart&&all(d.rutas)&&includes(...d.palancas)&&has('button'));break;
   case 'F08':see('fila de entrada y rejilla de espejos',chart&&includes('Entrada · fila '+d.entrada_fila)&&has('svg rect')>=d.lado**2);break;
   case 'F09':see('foco, sombra y riel',chart&&has('svg path,svg polygon')&&has('select')&&includes(...d.riel_cm.slice(0,3)));break;
   case 'F10':see('barras de colores y salida',chart&&includes('Salida')&&has('svg rect')>=3&&(d.meta?includes(d.meta.join(' · ')):includes('Predicción')));break;
   case 'Q01':see('vaso y marcas de cada paso',chart&&includes('Ahora tienes')&&Object.entries(d.marcas).every(([i,x])=>includes('Paso '+i+' · '+x)));break;
   case 'Q02':see('molde molecular y copias',includes('Molde','Copias')&&text.replaceAll(' ','').includes(d.formula)&&has('select'));break;
   case 'Q03':see('composición de cada mota',d.motas.every((v,i)=>text.replaceAll(' ','').includes((i+1)+'·'+v)));break;
   case 'Q04':see('masas y medidor',chart&&includes(' g')&&(d.piezas_g||[]).every(g=>includes(g+' g')));break;
   case 'Q05':see('fichas y máquinas de separación',has('svg')>=Object.keys(d.fichas).length&&all(d.fichas)&&includes('retiene'));break;
   case 'Q06':see('vasos y capacidad',chart&&includes('admite '+d.cupo));break;
   case 'Q07':see('tira modelo, comparación y catálogo de tintas',has('svg')>=Object.keys(d.catalogo).length+2&&all(d.catalogo)&&includes('Modelo','Tu tira'));break;
   case 'Q08':see('concentración o cartuchos',/tinte/i.test(text)&&(has('svg')>=2||includes('Cartucho')));break;
   case 'Q09':see('moléculas y ambos lados de la reacción',includes('➜')&&[...d.antes,...d.despues].every(x=>text.replaceAll(' ','').includes(x)));break;
   case 'Q10':see('láminas y salida de luz',chart&&all(d.catalogo)&&includes('Salida')&&has('select'));break;
   case 'P01':see('mapa, anillas y cinta de flechas',has('svg rect')>=25&&includes('★','⚑')&&d.anillas.every((p,i)=>includes('◎'+(i+1)))&&(d.cinta_averiada?has('select')===d.cinta_averiada.length:includes('Cinta')));break;
   case 'P02':see('cinta modelo y marcos',includes('Modelo',d.modelo,'Marco 1')&&has('select'));break;
   case 'P03':see('rueda e instrucciones de los vagones',/Rueda|Dial|Vagones|Ficha común/.test(text)&&nControls);break;
   case 'P04':see('sol, luna y entradas',includes('Sol','Luna',...d.entradas));break;
   case 'P05':see('puerta lógica y filas',includes('Puerta')&&d.filas.every(x=>text.replaceAll(' ','').includes(x)));break;
   case 'P06':see('dos pistas de 13 pulsos',includes('Demoras','Toques','12')&&has('div[style*="grid"]')===2);break;
   case 'P07':see('álbum y números de página',includes('Álbum')&&[...d.album].every((v,i)=>includes((i+1)+' · '+v)));break;
   case 'P08':see('molde y figuras de la tira',includes('Molde','x')&&has('select'));break;
   case 'P09':see('tabla de estados y eventos',includes('Estado',...Object.values(d.estados),...Object.values(d.eventos)));break;
   case 'P10':see('plano y prototipo',includes('Plano',d.plano.umbral)&&(includes('Prototipo')||includes('Módulo 1','Módulo 2','Módulo 3')));break;
   case 'I01':see('regla y sellos ilustrados',includes('Regla')&&has('.muestra')===Object.keys(d.sellos).length);break;
   case 'I02':see('cruz y vecinos de ejemplo',chart&&includes('+')&&all(d.ejemplos));break;
   case 'I03':see('rasgos y resultados del árbol',includes(...d.rasgos,...d.rótulos)&&has('.ficha'));break;
   case 'I04':see('postales y negativos',all(d.postales)&&Object.values(d.postales).every(p=>includes(p[0])));break;
   case 'I05':see('fotogramas y señales',all(d.pasadas)&&includes('Puntos de la señal'));break;
   case 'I06':see('grupos de prueba',all(d.muestras||d.resultados||d.modelos.A));break;
   case 'I07':see('archivo de versos ordenado',d.archivo.every(v=>includes(v.split(' ').join(' → '))));break;
   case 'I08':see('pesos y pistas de música',all(d.perfil)&&all(d.pistas));break;
   case 'I09':see('actas, ediciones y datos',all(d.actas)&&Object.values(d.actas).every(v=>includes('Edición '+v.edición)));break;
   case 'I10':see('fichas para seleccionar',all(d.fichas)&&has('.ficha'));break;
   default:throw Error('Sin comprobación para '+k);
  }
  const controls=nodes('input:enabled,button:enabled,select:enabled');
  const itemBox=t.getBoundingClientRect();
  for(const c of controls){
   let r=c.getBoundingClientRect();
   if(c===controls[0])requireThat(r.bottom<=itemBox.bottom+1,'Primer control recortado');
   if(r.bottom>itemBox.bottom||r.top<itemBox.top){
    t.scrollTop+=r.top-itemBox.top-8;
    r=c.getBoundingClientRect()
   }
   requireThat(r.left>=itemBox.left-1&&r.right<=itemBox.right+1&&r.bottom<=itemBox.bottom+1&&r.top>=itemBox.top-1,'Control fuera del tablero')
  }
  t.scrollTop=0
 }

 function checkView(phase){
  const m=el('montaje'),texts=m.innerText+' '+el('nota').innerText+' '+el('consigna').innerText+' '+el('gesto').innerText;
  requireThat(!/undefined|NaN|null|\[object Object\]|Infinity|@@/.test(texts),'Texto incompleto en '+phase);
  requireThat(document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1&&q('.acciones').getBoundingClientRect().bottom<=innerHeight+1,'Mandos recortados en '+phase);
  requireThat(m.scrollWidth<=m.clientWidth+1&&m.clientHeight>0,'Montaje desbordado en '+phase)
 }
 // Each link must show its own game's illustration and lead to its row's destination.
 const cards=[],views=new Set();
 function openCard(type,id,e,title,destination){
  const selector='[data-'+(type==='juego'?'banco':type)+'="'+id+'"]';
  const b=q(selector),s=b?.querySelector('svg.postalCielo'),g=s?.querySelector('.figuraCielo');
  const t={id,tipo:type,alto:innerHeight,ilustracion:e.id,destino:destination,fallos:[]};
  cards.push(t);
  try{
   requireThat(visible(b)&&visible(s)&&visible(g),'Ilustración no visible');
   const card=b.getBoundingClientRect(),svg=s.getBoundingClientRect();
   const inside=(a,v)=>a.left>=v.left-1&&a.top>=v.top-1&&a.bottom<=v.bottom+1&&a.right<=v.right+1;
   requireThat(inside(card,{top:0,left:0,right:innerWidth,bottom:innerHeight}),'Tarjeta fuera de la pantalla');
   requireThat(inside(svg,card)&&svg.height>=42,'Dibujo recortado');
   // A group's bounding box may include empty corners as gears rotate.
   for(const stroke of g.querySelectorAll('path,circle,rect,polygon,ellipse,text')){
    requireThat(inside(stroke.getBoundingClientRect(),svg),'Trazo recortado '+stroke.nodeName)
   }
   requireThat(b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1,'Texto recortado');
   requireThat(b.contains(document.elementFromPoint(svg.x+svg.width/2,svg.y+svg.height/2)),'Dibujo tapado');
   requireThat(clean(b.querySelector('strong').innerText).startsWith(clean(title)),'Título equivocado');
   const template=document.createElement('template');
   template.innerHTML=thumbnailSky(e,type);
   requireThat(s.dataset.arte===e.id.slice(0,3)&&s.isEqualNode(template.content.firstElementChild),'No corresponde al reto');
   requireThat(!views.has(s.outerHTML),'Ilustración repetida');
   views.add(s.outerHTML);
   t.area=[Math.round(svg.width),Math.round(svg.height)]
  }catch(err){t.fallos.push(err.message)}
  press(selector);
  if(type==='juego'){
   if(!q('[data-mision="'+destination+'"]')||document.querySelectorAll('[data-reto]').length!==20)t.fallos.push('No abrió sus cuatro filas')
  }else if(current?.id!==destination)t.fallos.push('Reto de destino equivocado');
 }
 const itemList=[];
 for(const b of games){
  player=profile();player.abierto=true;
  square();press('[data-portal="'+b.id[0]+'"]');
  requireThat(!q('#entrar')&&document.querySelectorAll('[data-banco]').length===10,'La carpa debe abrir sus diez juegos con un toque');
  openCard('juego',b.id,b.misiones[0].retos[0],b.nombre,b.misiones[0].id);
  for(const m of b.misiones){
   openCard('mision',m.id,m.retos[2],m.nombre.split(' · ')[0],m.retos[0].id);
   press('.barra button');
   for(const e of m.retos){
   const r={id:e.id,nombre:e.nombre,alto:innerHeight,gestos:0,pistas:0,dibujos:0,fallos:[]};
   itemList.push(r);
   try{
    openCard('reto',e.id,e,e.nombre,e.id);
    requireThat(current.id===e.id,'Abrió otro reto');
    checkView('inicio');
    try{checkBoard(r)}catch(err){r.fallos.push(err.message)}
    for(let n=0;n<3;n++){
     requireThat(visible(q('#miniDibujo svg'))&&el('miniIdea').innerText&&stepMini===n,'Dibujo '+n);
     r.dibujos++;press('#miniAvanza')
    }
    press('#miniIr');
    const focusArea=document.activeElement;
    requireThat(el('montaje').contains(focusArea)&&visible(focusArea)&&focusArea.getAnimations().length,'Foco sin animación');
    for(let n=1;n<=2;n++){
     press('#pista');
     requireThat(el('nota').textContent===current['pista'+n]&&visible(el('nota')),'Pista '+n);
     r.pistas++
    }
    const state=el('estado').textContent;
    press('#demo');checkView('demostración');
    requireThat(practiceMode&&el('montaje').inert,'No abrió ejemplo');
    press('#pausa');press('#pausa');press('#avanzar');
    requireThat(!el('previa').disabled&&el('traza').textContent,'Recorrido manual bloqueado');
    press('#demo');
    requireThat(!practiceMode&&el('estado').textContent===state&&!Object.keys(trial.a).length,'El ejemplo alteró la partida');
    r.demostracion=true;
    const before=parent.testSoundCount;
    while(!trial.cerrado&&r.gestos<32){
     const fn=window.skyAction();requireThat(fn,'No se encontró el próximo control');fn();r.gestos++
    }
    checkView('victoria');
    requireThat(r.gestos>0&&trial.cerrado&&player.resueltos.includes(e.id)&&state!==el('estado').textContent&&el('nota').innerText,'Falta victoria');
    requireThat(q('#fiesta .confeti')?.querySelectorAll('i').length===45&&q('#fiesta i').getAnimations().length,'No hay confeti');
    requireThat(parent.testSoundCount===before+1,'No se reprodujo exactamente un premio');
    r.victoria=true;
    press('#leer');localPlay(e.id);
    requireThat(trial.cerrado&&!q('#fiesta .confeti')&&parent.testSoundCount===before+1,'Reingreso o premio duplicado');
    r.reingreso=true
   }catch(err){r.fallos.push(err.message)}
   if(q('#montaje'))press('.barra button')
   }
  }
 }
 return {lista:itemList,tarjetas:cards}
}

async function tryOut(){
 const report={juego:path.basename(html),version:'',motor:'',resoluciones:[],errores:[],casos:[],tarjetas:[],
  alcance:'Prueba local en Edge sin red. Abre cada reto en un perfil de prueba reiniciado por familia. Contrasta la consigna, los datos o elementos de cada familia y el espacio de los controles. Recorre ayudas y solución con botones, números y listas del DOM. Comprueba el inicio de los sonidos, no su escucha. No evalúa comprensión humana ni compara píxeles.'};
 const browser=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true,args:['--disable-background-networking','--disable-component-update']});
 try{
  report.motor=browser.version();
  for(const height of [768,600]){
   const viewport={width:1366,height};
   const ctx=await browser.newContext({viewport,offline:true,reducedMotion:'no-preference'});
   try{
    await ctx.addInitScript(()=>{try{sessionStorage.setItem('tallerInventosRemake.intro.v2','1')}catch{}});
    const page=await ctx.newPage();
    page.on('pageerror',e=>report.errores.push(e.message.slice(0,200)));
    page.on('console',m=>{if(m.type()==='error')report.errores.push(m.text().slice(0,200))});
    await page.goto(pathToFileURL(html).href,{timeout:90000});
    report.version=await page.evaluate(()=>{
     window.testSoundCount=0;
     const p=AudioBufferSourceNode.prototype,start=p.start;
     p.start=function(...args){
      if(this.buffer===clipsGame.get('logro'))window.testSoundCount++;
      return start.apply(this,args)
     };
     return document.querySelector('meta[name="taller-version"]')?.content||'local'
    });
    await page.click('#mapa');await page.click('#cielo');
    const f=await page.locator('#game').elementHandle().then(h=>h.contentFrame());
    await f.locator('#saltarIntroCielo').click();
    await f.locator('#carta').waitFor();
    await page.mouse.move(0,0);
    await f.evaluate(installSkyDriver);
    const {lista:itemList,tarjetas:cards}=await f.evaluate(verify);
    const types={};
    for(const type of ['juego','mision','reto']){
     const selection=cards.filter(t=>t.tipo===type);
     types[type]=new Set(selection.map(t=>t.id)).size
    }
    const cutouts=cards.filter(t=>t.fallos.length);
    report.tarjetas.push(...cards);
    if(types.juego!==50||types.mision!==200||types.reto!==1000||cutouts.length){
     report.errores.push(height+' px · '+cards.length+' tarjetas, '+cutouts.length+' con fallo');
     console.error(cutouts.slice(0,6).map(v=>[v.id,v.fallos]))
    }
    console.log('Tarjetas',types,cutouts.length+' fallos');
    const total=itemList.length,unique=new Set(itemList.map(r=>r.id)).size;
    const failures=itemList.filter(r=>r.fallos.length),gestures=itemList.reduce((a,r)=>a+r.gestos,0);
    report.resoluciones.push({...viewport,total,unicos:unique,gestos:gestures,tarjetas:types,fallosTarjetas:cutouts.length,fallos:failures.length});
    report.casos.push(...itemList);
    if(total!==1000||unique!==1000||failures.length)report.errores.push(height+' px · '+total+' casos, '+unique+' IDs, '+failures.length+' con fallo');
    console.log(height+' px',total+' retos',gestures+' gestos',failures.length+' fallos');
    if(failures.length)console.error(failures.slice(0,10).map(r=>[r.id,r.fallos]))
   }finally{await ctx.close()}
  }
 }catch(err){report.errores.push(err.stack?.slice(0,500)||err.message)}
 finally{
  await browser.close();
  fs.mkdirSync(path.dirname(output),{recursive:true});
  fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
  console.log(output)
 }
 if(report.errores.length)throw Error(report.errores.slice(0,6).join('\n'))
}
module.exports={installSkyDriver};
if(require.main===module)tryOut().catch(e=>{console.error(e);process.exitCode=1});
