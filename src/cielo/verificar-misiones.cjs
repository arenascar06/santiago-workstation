'use strict';
// node verificar-misiones.cjs <juego.html> <informe.json>
// El guion sirve como oráculo. Cada edición se realiza con un control del tablero.
const {chromium}=require(process.env.PW_PATH||'playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs'),path=require('node:path');
const html=path.resolve(process.argv[2]||path.join(__dirname,'../El taller de los inventos de Santiago.html'));
const salida=path.resolve(process.argv[3]||path.join(__dirname,'../../work/evidencia-remake/cielo.json'));
if(!/\.json$/i.test(salida))throw Error('El informe debe terminar en .json');

function verificar(){
 const q=x=>document.querySelector(x);
 const exigir=(ok,detalle)=>{if(!ok)throw Error(detalle)};
 const pulsar=x=>{const b=q(x);exigir(b&&!b.disabled&&!b.hidden,'Control inactivo '+x);b.click()};
 const campo=(ruta,obj)=>ruta.reduce((a,k)=>a?.[k],obj);
 const visible=n=>n&&n.getBoundingClientRect().width>0&&n.getBoundingClientRect().height>0&&getComputedStyle(n).visibility==='visible';
 const limpio=s=>String(s).replace(/\s+/g,' ').trim();

 // Contrastar lo dibujado con datos de la consigna, antes de pedir ayuda.
 function revisarTablero(registro){
  const {id,datos:d}=actual,k=id.slice(0,3),t=el('montaje');
  const texto=limpio(t.innerText),contenido=texto+' '+limpio(el('consigna').innerText);
  const ver=(nombre,condicion)=>{
   registro.elemento=nombre;exigir(condicion,'Falta o no coincide '+nombre)
  };
  const nodos=sel=>[...t.querySelectorAll(sel)].filter(visible),hay=sel=>nodos(sel).length;
  const incluye=(...datos)=>datos.every(v=>texto.includes(String(v)));
  const todos=obj=>incluye(...Object.keys(obj));
  const rotulos=datos=>datos.every(v=>contenido.includes(String(v)));
  const grafico=hay('svg')>0;
  const nControles=hay('button:enabled,input:enabled,select:enabled');
  registro.controles=nControles;
  registro.dibujo=hay('svg');
  registro.desplazamiento=t.scrollHeight>t.clientHeight+1;
  exigir(nControles&&visible(el('consigna'))&&q('.barra h3').innerText.includes(id),'Faltan tablero, título o controles');
  exigir(limpio(el('consigna').innerText)===limpio(actual.consigna.replace('y pulsa FIN.', 'y termina con la última palabra de algún verso del archivo.')),'Consigna diferente');
  exigir(visible(el('gesto'))&&el('gesto').innerText.trim(),'Sin instrucción');
  const mini=q('#guia .efecto'+k[0]),fase=guion.juegos[k].misiones.find(f=>f.escenarios.includes(id));
  exigir(visible(mini)&&mini.getAnimations({subtree:true}).length,'Falta la animación de la pieza');
  exigir(visible(el('motivoPieza'))&&el('motivoPieza').innerText===proyectosCielo[k][0],'Falta el propósito del reto');
  exigir(el('fase').innerText.includes(pruebaCielo(fase))&&el('metaPieza').innerText.includes(guion.salas[k[0]].modulo),'Prueba o pieza incorrecta');
  exigir(document.querySelectorAll('#filaPruebas i').length===5&&q('#filaPruebas .esta'),'Faltan las cinco marcas de avance');
  switch(k){
   case 'M01':ver('molde, pulsos y sellos',grafico&&incluye('Molde de '+d.meta,d.inicio+' pulsos',...d.sellos)&&hay('.hueco')===d.ranuras);break;
   case 'M02':ver('discos, metas y fracciones',hay('.rueda')===d.metas.length&&d.metas.every(x=>incluye('Meta '+x))&&incluye(...d.bandeja));break;
   case 'M03':ver('moldes y cantidades',d.moldes.every(([r,s],i)=>incluye('Molde '+(i+1))&&texto.includes(('● '.repeat(r)+'★ '.repeat(s)).trim()))&&hay('input')>0);break;
   case 'M04':ver('cuadrícula y coordenadas',hay('.mapa button')>=169&&(d.puntos?d.puntos.every((p,i)=>incluye(String.fromCharCode(65+i)+' ('+p+')')):d.saltos?incluye(d.inicio,...d.saltos):incluye(d.columna,d.altura)));break;
   case 'M05':ver('rectángulo o lados por definir',d.ancho?grafico&&incluye(d.ancho+' × '+d.alto):incluye('Ancho','Alto')&&hay('input')===2);break;
   case 'M06':ver('brújula y posición de inicio',hay('.brujula')&&incluye('Inicio '+d.origen+'°')&&hay('input'));break;
   case 'M07':ver('platos y cajas',incluye(d.izquierda[0]+' cajas',d.izquierda[1]+' sueltos','=')&&hay('input'));break;
   case 'M08':ver('precio, descuento y pago',hay('input')&&incluye('Fichas')&&(d.A?incluye('Puesto A','Puesto B'):rotulos([d.original??d.pago??d.final])));break;
   case 'M09':ver('gráfica y valores de pruebas',grafico&&nodos('svg text').map(n=>n.textContent).join('|')===d.pruebas.map(x=>x??'?').join('|'));break;
   case 'M10':ver('torres y casillas por llenar',hay('.cubo')===d.planta.flat().filter(x=>x!=null).length&&hay('input[placeholder="?"]')===d.planta.flat().filter(x=>x==null).length);break;
   case 'F01':ver('carrito y tramos',grafico&&d.tramos.every((v,i)=>incluye('Tramo '+(i+1)))&&hay('input'));break;
   case 'F02':ver('balancín y escala de huecos',grafico&&incluye('Izquierda','Derecha',...d.huecos)&&hay('select'));break;
   case 'F03':ver('polea, peso y altura',grafico&&incluye(d.altura_cm+' cm',d.peso_N+' N')&&hay('select'));break;
   case 'F04':ver('ruedas y giro de entrada',grafico&&hay('svg circle')>=2&&incluye(d.entrada_dientes,d.sentido_entrada==='horario'?'↻':'↺'));break;
   case 'F05':ver('energía y baldosas',grafico&&incluye('Energía')&&hay('svg rect')>=d.costes.length);break;
   case 'F06':ver('onda y escala vertical',grafico&&incluye('-5','0','5')&&hay('svg polyline,svg path')&&hay('select'));break;
   case 'F07':ver('casas, rutas e interruptores',grafico&&todos(d.rutas)&&incluye(...d.palancas)&&hay('button'));break;
   case 'F08':ver('fila de entrada y rejilla de espejos',grafico&&incluye('Entrada · fila '+d.entrada_fila)&&hay('svg rect')>=d.lado**2);break;
   case 'F09':ver('foco, sombra y riel',grafico&&hay('svg path,svg polygon')&&hay('select')&&incluye(...d.riel_cm.slice(0,3)));break;
   case 'F10':ver('barras de colores y salida',grafico&&incluye('Salida')&&hay('svg rect')>=3&&(d.meta?incluye(d.meta.join(' · ')):incluye('Predicción')));break;
   case 'Q01':ver('vaso y marcas de cada paso',grafico&&incluye('Ahora tienes')&&Object.entries(d.marcas).every(([i,x])=>incluye('Paso '+i+' · '+x)));break;
   case 'Q02':ver('molde molecular y copias',incluye('Molde','Copias')&&texto.replaceAll(' ','').includes(d.formula)&&hay('select'));break;
   case 'Q03':ver('composición de cada mota',d.motas.every((v,i)=>texto.replaceAll(' ','').includes((i+1)+'·'+v)));break;
   case 'Q04':ver('masas y medidor',grafico&&incluye(' g')&&(d.piezas_g||[]).every(g=>incluye(g+' g')));break;
   case 'Q05':ver('fichas y máquinas de separación',hay('svg')>=Object.keys(d.fichas).length&&todos(d.fichas)&&incluye('retiene'));break;
   case 'Q06':ver('vasos y capacidad',grafico&&incluye('admite '+d.cupo));break;
   case 'Q07':ver('tira modelo, comparación y catálogo de tintas',hay('svg')>=Object.keys(d.catalogo).length+2&&todos(d.catalogo)&&incluye('Modelo','Tu tira'));break;
   case 'Q08':ver('concentración o cartuchos',/tinte/i.test(texto)&&(hay('svg')>=2||incluye('Cartucho')));break;
   case 'Q09':ver('moléculas y ambos lados de la reacción',incluye('➜')&&[...d.antes,...d.despues].every(x=>texto.replaceAll(' ','').includes(x)));break;
   case 'Q10':ver('láminas y salida de luz',grafico&&todos(d.catalogo)&&incluye('Salida')&&hay('select'));break;
   case 'P01':ver('mapa, anillas y cinta de flechas',hay('svg rect')>=25&&incluye('★','⚑')&&d.anillas.every((p,i)=>incluye('◎'+(i+1)))&&(d.cinta_averiada?hay('select')===d.cinta_averiada.length:incluye('Cinta')));break;
   case 'P02':ver('cinta modelo y marcos',incluye('Modelo',d.modelo,'Marco 1')&&hay('select'));break;
   case 'P03':ver('rueda e instrucciones de los vagones',/Rueda|Dial|Vagones|Ficha común/.test(texto)&&nControles);break;
   case 'P04':ver('sol, luna y entradas',incluye('Sol','Luna',...d.entradas));break;
   case 'P05':ver('puerta lógica y filas',incluye('Puerta')&&d.filas.every(x=>texto.replaceAll(' ','').includes(x)));break;
   case 'P06':ver('dos pistas de 13 pulsos',incluye('Demoras','Toques','12')&&hay('div[style*="grid"]')===2);break;
   case 'P07':ver('álbum y números de página',incluye('Álbum')&&[...d.album].every((v,i)=>incluye((i+1)+' · '+v)));break;
   case 'P08':ver('molde y figuras de la tira',incluye('Molde','x')&&hay('select'));break;
   case 'P09':ver('tabla de estados y eventos',incluye('Estado',...Object.values(d.estados),...Object.values(d.eventos)));break;
   case 'P10':ver('plano y prototipo',incluye('Plano',d.plano.umbral)&&(incluye('Prototipo')||incluye('Módulo 1','Módulo 2','Módulo 3')));break;
   case 'I01':ver('regla y sellos ilustrados',incluye('Regla')&&hay('.muestra')===Object.keys(d.sellos).length);break;
   case 'I02':ver('cruz y vecinos de ejemplo',grafico&&incluye('+')&&todos(d.ejemplos));break;
   case 'I03':ver('rasgos y resultados del árbol',incluye(...d.rasgos,...d.rótulos)&&hay('.ficha'));break;
   case 'I04':ver('postales y negativos',todos(d.postales)&&Object.values(d.postales).every(p=>incluye(p[0])));break;
   case 'I05':ver('fotogramas y señales',todos(d.pasadas)&&incluye('Puntos de la señal'));break;
   case 'I06':ver('grupos de prueba',todos(d.muestras||d.resultados||d.modelos.A));break;
   case 'I07':ver('archivo de versos ordenado',d.archivo.every(v=>incluye(v.split(' ').join(' → '))));break;
   case 'I08':ver('pesos y pistas de música',todos(d.perfil)&&todos(d.pistas));break;
   case 'I09':ver('actas, ediciones y datos',todos(d.actas)&&Object.values(d.actas).every(v=>incluye('Edición '+v.edición)));break;
   case 'I10':ver('fichas para seleccionar',todos(d.fichas)&&hay('.ficha'));break;
   default:throw Error('Sin comprobación para '+k);
  }
  const controles=nodos('input:enabled,button:enabled,select:enabled');
  const caja=t.getBoundingClientRect();
  for(const c of controles){
   let r=c.getBoundingClientRect();
   if(c===controles[0])exigir(r.bottom<=caja.bottom+1,'Primer control recortado');
   if(r.bottom>caja.bottom||r.top<caja.top){
    t.scrollTop+=r.top-caja.top-8;
    r=c.getBoundingClientRect()
   }
   exigir(r.left>=caja.left-1&&r.right<=caja.right+1&&r.bottom<=caja.bottom+1&&r.top>=caja.top-1,'Control fuera del tablero')
  }
  t.scrollTop=0
 }

 // El testigo solo guía la elección de gestos. Nunca se pasa al editor.
 function accion(){
  const objetivo=actual.solucion,antes=ensayo.a;
  const d=actual.datos;
  const botones=[...el('montaje').querySelectorAll('button:enabled')],botonTexto=s=>botones.find(b=>b.textContent.trim().startsWith(s));
  if(actual.id.startsWith('F07')){
   const estado=antes.cerradas||d.cerrados_iniciales||[];
   const k=d.palancas.find(k=>estado.includes(k)!==objetivo.cerradas.includes(k));
   if(k)return ()=>botonTexto(k).click()
  }
  if(actual.id.startsWith('F08')&&d.inicial){
   const fila=(antes.montaje||d.inicial).find(a=>!objetivo.montaje.some(b=>a.join()===b.join()));
   if(fila)return ()=>botonTexto('('+fila.slice(0,2).join(',')+')').click()
  }
  const peso=(a,b)=>{
   if(Array.isArray(b)&&!b.length)return Array.isArray(a)&&!a.length?1:0;
   if(typeof b==='string'&&typeof a==='string')return [...b].reduce((s,c,i)=>s+(c===a[i]?1:0),0)+(a===b?1:0);
   if(b&&typeof b==='object')return Object.keys(b).reduce((s,k)=>s+peso(a?.[k],b[k]),0);
   return a===b?1:0
  };
  let mejor=peso(antes,objetivo),hacer=null;
  for(const b of el('montaje').querySelectorAll('input:enabled,button:enabled,select:enabled')){
   const h=b.getAttribute('onchange')||b.getAttribute('onclick')||'';
   if(h.startsWith('ajustar(this,')){
    const ruta=JSON.parse(h.slice(13,-1)),v=campo(ruta,objetivo);
    if(v===undefined||v===campo(ruta,antes))continue;
    return ()=>{b.value=b.type==='number'?v:JSON.stringify(v);b.dispatchEvent(new Event('change',{bubbles:true}))}
   }
   let opts=[];
   if(b.tagName==='BUTTON'&&h.startsWith('editar({'))opts.push([JSON.parse(h.slice(7,-1)),()=>b.click()]);
   if(b.tagName==='SELECT'){
    const lista=h.startsWith('editar([')?JSON.parse(h.slice(7,h.lastIndexOf('[this.'))):null;
    for(const [i,o] of Array.from(b.options).entries()){
     if(o.disabled||!o.value&&!lista)continue;
     let v=lista?lista[i-1]:JSON.parse(o.value);
     if(v)opts.push([v,()=>{b.selectedIndex=i;b.dispatchEvent(new Event('change',{bubbles:true}))}]);
    }
   }
   for(const [v,fn] of opts){
    if(v.montaje&&actual.id.startsWith('F08')&&v.montaje.length===antes.montaje?.length&&v.montaje.length&&v.montaje.at(-1).join()===objetivo.montaje?.[v.montaje.length-1]?.join()&&v.montaje.at(-1).join()!==antes.montaje.at(-1).join())return fn;
    const n=peso(v,objetivo);
    if(n>mejor){mejor=n;hacer=fn}
   }
  }
  return hacer
 }

 function comprobarVista(fase){
  const m=el('montaje'),textos=m.innerText+' '+el('nota').innerText+' '+el('consigna').innerText+' '+el('gesto').innerText;
  exigir(!/undefined|NaN|null|\[object Object\]|Infinity|@@/.test(textos),'Texto incompleto en '+fase);
  exigir(document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1&&q('.acciones').getBoundingClientRect().bottom<=innerHeight+1,'Mandos recortados en '+fase);
  exigir(m.scrollWidth<=m.clientWidth+1&&m.clientHeight>0,'Montaje desbordado en '+fase)
 }
 // Cada enlace debe contener la lámina de su propio juego y llegar al destino de su fila.
 const tarjetas=[],vistas=new Set();
 function abrirTarjeta(tipo,id,e,titulo,destino){
  const selector='[data-'+(tipo==='juego'?'banco':tipo)+'="'+id+'"]';
  const b=q(selector),s=b?.querySelector('svg.postalCielo'),g=s?.querySelector('.figuraCielo');
  const t={id,tipo,alto:innerHeight,ilustracion:e.id,destino,fallos:[]};
  tarjetas.push(t);
  try{
   exigir(visible(b)&&visible(s)&&visible(g),'Ilustración no visible');
   const tarjeta=b.getBoundingClientRect(),svg=s.getBoundingClientRect();
   const dentro=(a,v)=>a.left>=v.left-1&&a.top>=v.top-1&&a.bottom<=v.bottom+1&&a.right<=v.right+1;
   exigir(dentro(tarjeta,{top:0,left:0,right:innerWidth,bottom:innerHeight}),'Tarjeta fuera de la pantalla');
   exigir(dentro(svg,tarjeta)&&svg.height>=42,'Dibujo recortado');
   // El rectángulo del grupo puede incluir esquinas vacías al rotar engranes.
   for(const trazo of g.querySelectorAll('path,circle,rect,polygon,ellipse,text')){
    exigir(dentro(trazo.getBoundingClientRect(),svg),'Trazo recortado '+trazo.nodeName)
   }
   exigir(b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1,'Texto recortado');
   exigir(b.contains(document.elementFromPoint(svg.x+svg.width/2,svg.y+svg.height/2)),'Dibujo tapado');
   exigir(limpio(b.querySelector('strong').innerText).startsWith(limpio(titulo)),'Título equivocado');
   const plantilla=document.createElement('template');
   plantilla.innerHTML=miniaturaCielo(e,tipo);
   exigir(s.dataset.arte===e.id.slice(0,3)&&s.isEqualNode(plantilla.content.firstElementChild),'No corresponde al reto');
   exigir(!vistas.has(s.outerHTML),'Ilustración repetida');
   vistas.add(s.outerHTML);
   t.area=[Math.round(svg.width),Math.round(svg.height)]
  }catch(err){t.fallos.push(err.message)}
  pulsar(selector);
  if(tipo==='juego'){
   if(!q('[data-mision="'+destino+'"]')||document.querySelectorAll('[data-reto]').length!==20)t.fallos.push('No abrió sus cuatro filas')
  }else if(actual?.id!==destino)t.fallos.push('Reto de destino equivocado');
 }
 const lista=[];
 for(const b of juegos){
  jugador=perfil();jugador.abierto=true;
  plaza();pulsar('[data-portal="'+b.id[0]+'"]');
  exigir(!q('#entrar')&&document.querySelectorAll('[data-banco]').length===10,'La carpa debe abrir sus diez juegos con un toque');
  abrirTarjeta('juego',b.id,b.misiones[0].retos[0],b.nombre,b.misiones[0].id);
  for(const m of b.misiones){
   abrirTarjeta('mision',m.id,m.retos[2],m.nombre.split(' · ')[0],m.retos[0].id);
   pulsar('.barra button');
   for(const e of m.retos){
   const r={id:e.id,nombre:e.nombre,alto:innerHeight,gestos:0,pistas:0,dibujos:0,fallos:[]};
   lista.push(r);
   try{
    abrirTarjeta('reto',e.id,e,e.nombre,e.id);
    exigir(actual.id===e.id,'Abrió otro reto');
    comprobarVista('inicio');
    try{revisarTablero(r)}catch(err){r.fallos.push(err.message)}
    for(let n=0;n<3;n++){
     exigir(visible(q('#miniDibujo svg'))&&el('miniIdea').innerText&&pasoMini===n,'Dibujo '+n);
     r.dibujos++;pulsar('#miniAvanza')
    }
    pulsar('#miniIr');
    const foco=document.activeElement;
    exigir(el('montaje').contains(foco)&&visible(foco)&&foco.getAnimations().length,'Foco sin animación');
    for(let n=1;n<=2;n++){
     pulsar('#pista');
     exigir(el('nota').textContent===actual['pista'+n]&&visible(el('nota')),'Pista '+n);
     r.pistas++
    }
    const estado=el('estado').textContent;
    pulsar('#demo');comprobarVista('demostración');
    exigir(practica&&el('montaje').inert,'No abrió ejemplo');
    pulsar('#pausa');pulsar('#pausa');pulsar('#avanzar');
    exigir(!el('previa').disabled&&el('traza').textContent,'Recorrido manual bloqueado');
    pulsar('#demo');
    exigir(!practica&&el('estado').textContent===estado&&!Object.keys(ensayo.a).length,'El ejemplo alteró la partida');
    r.demostracion=true;
    const antes=parent.premiosSonoros;
    while(!ensayo.cerrado&&r.gestos<32){
     const fn=accion();exigir(fn,'No se encontró el próximo control');fn();r.gestos++
    }
    comprobarVista('victoria');
    exigir(r.gestos>0&&ensayo.cerrado&&jugador.resueltos.includes(e.id)&&estado!==el('estado').textContent&&el('nota').innerText,'Falta victoria');
    exigir(q('#fiesta .confeti')?.querySelectorAll('i').length===45&&q('#fiesta i').getAnimations().length,'No hay confeti');
    exigir(parent.premiosSonoros===antes+1,'No se reprodujo exactamente un premio');
    r.victoria=true;
    pulsar('#leer');jugar(e.id);
    exigir(ensayo.cerrado&&!q('#fiesta .confeti')&&parent.premiosSonoros===antes+1,'Reingreso o premio duplicado');
    r.reingreso=true
   }catch(err){r.fallos.push(err.message)}
   if(q('#montaje'))pulsar('.barra button')
   }
  }
 }
 return {lista,tarjetas}
}

async function probar(){
 const informe={juego:path.basename(html),version:'',motor:'',resoluciones:[],errores:[],casos:[],tarjetas:[],
  alcance:'Prueba local en Edge sin red. Abre cada reto en un perfil de prueba reiniciado por familia. Contrasta la consigna, los datos o elementos de cada familia y el espacio de los controles. Recorre ayudas y solución con botones, números y listas del DOM. Comprueba el inicio de los sonidos, no su escucha. No evalúa comprensión humana ni compara píxeles.'};
 const browser=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true,args:['--disable-background-networking','--disable-component-update']});
 try{
  informe.motor=browser.version();
  for(const height of [768,600]){
   const viewport={width:1366,height};
   const ctx=await browser.newContext({viewport,offline:true,reducedMotion:'no-preference'});
   try{
    await ctx.addInitScript(()=>{try{sessionStorage.setItem('tallerInventosRemake.intro.v2','1')}catch{}});
    const page=await ctx.newPage();
    page.on('pageerror',e=>informe.errores.push(e.message.slice(0,200)));
    page.on('console',m=>{if(m.type()==='error')informe.errores.push(m.text().slice(0,200))});
    await page.goto(pathToFileURL(html).href,{timeout:90000});
    informe.version=await page.evaluate(()=>{
     window.premiosSonoros=0;
     const p=AudioBufferSourceNode.prototype,start=p.start;
     p.start=function(...args){
      if(this.buffer===clipsJuego.get('logro'))window.premiosSonoros++;
      return start.apply(this,args)
     };
     return document.querySelector('meta[name="taller-version"]')?.content||'local'
    });
    await page.click('#mapa');await page.click('#cielo');
    const f=await page.locator('#game').elementHandle().then(h=>h.contentFrame());
    await f.locator('#saltarIntroCielo').click();
    await f.locator('#carta').waitFor();
    await page.mouse.move(0,0);
    const {lista,tarjetas}=await f.evaluate(verificar);
    const tipos={};
    for(const tipo of ['juego','mision','reto']){
     const seleccion=tarjetas.filter(t=>t.tipo===tipo);
     tipos[tipo]=new Set(seleccion.map(t=>t.id)).size
    }
    const recortes=tarjetas.filter(t=>t.fallos.length);
    informe.tarjetas.push(...tarjetas);
    if(tipos.juego!==50||tipos.mision!==200||tipos.reto!==1000||recortes.length){
     informe.errores.push(height+' px · '+tarjetas.length+' tarjetas, '+recortes.length+' con fallo');
     console.error(recortes.slice(0,6).map(v=>[v.id,v.fallos]))
    }
    console.log('Tarjetas',tipos,recortes.length+' fallos');
    const total=lista.length,unicos=new Set(lista.map(r=>r.id)).size;
    const fallos=lista.filter(r=>r.fallos.length),gestos=lista.reduce((a,r)=>a+r.gestos,0);
    informe.resoluciones.push({...viewport,total,unicos,gestos,tarjetas:tipos,fallosTarjetas:recortes.length,fallos:fallos.length});
    informe.casos.push(...lista);
    if(total!==1000||unicos!==1000||fallos.length)informe.errores.push(height+' px · '+total+' casos, '+unicos+' IDs, '+fallos.length+' con fallo');
    console.log(height+' px',total+' retos',gestos+' gestos',fallos.length+' fallos');
    if(fallos.length)console.error(fallos.slice(0,10).map(r=>[r.id,r.fallos]))
   }finally{await ctx.close()}
  }
 }catch(err){informe.errores.push(err.stack?.slice(0,500)||err.message)}
 finally{
  await browser.close();
  fs.mkdirSync(path.dirname(salida),{recursive:true});
  fs.writeFileSync(salida,JSON.stringify(informe,null,2)+'\n');
  console.log(salida)
 }
 if(informe.errores.length)throw Error(informe.errores.slice(0,6).join('\n'))
}
probar().catch(e=>{console.error(e);process.exitCode=1});
