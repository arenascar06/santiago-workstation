'use strict';
// Este recorrido comprueba las pantallas jugables. El avance simulado solo abre entregas bloqueadas.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||'playwright');
const archivo=path.resolve(process.argv[2]),salida=path.resolve(process.argv[3]);
if(!/\.json$/i.test(salida))throw Error('Falta la ruta del informe JSON.');
async function talleres(j){
 const datos=[],errores=[];
 const uno=q=>document.querySelector(q);
 const ver=n=>{
  if(!n||!n.checkVisibility({visibilityProperty:true,opacityProperty:true}))return false;
  const r=n.getBoundingClientRect();
  return r.width>0&&r.height>0&&r.left>=-1&&r.right<=innerWidth+1&&r.top<innerHeight&&r.bottom>0
 };
 const cuadro=()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
 const pulsar=b=>{if(!b||b.disabled)throw Error('Opción ausente o bloqueada');b.scrollIntoView({block:'nearest'});if(!ver(b))throw Error('Opción invisible');b.click()};
 const revisar=async(id,ir)=>{
  try{
   const elegido=ir();await cuadro();
   const [titulo,consigna,arte,control]=[
    ['title','mission','vehicle','[data-paso]'],['level','goal','escena','#go'],['name','goal','vista','.tile'],
    ['title','goal','bench','.unit'],['level','goal','escena','#go'],['title','goal','view','#run'],
    ['title','brief','board','[data-part]'],['title','task','scene','[data-choice]']
   ][j],leer=k=>uno('#'+k)?.innerText.trim(),nombre=leer(titulo),meta=leer(consigna);
   const exigir=(ok,m)=>{if(!ok)throw Error(m+' · '+nombre)};
   exigir(ver(uno('#'+titulo))&&nombre,'Falta título');
   exigir(ver(uno('#'+consigna))&&meta?.length>6,'Falta consigna');
   exigir(!/undefined|NaN|\[object Object\]/.test(document.body.innerText),'Hay datos sin resolver');
   const lienzo=uno('#'+arte);
   exigir(ver(lienzo)&&lienzo.getBoundingClientRect().width>120,'Falta tablero');
   if(j===0){
    const px=lienzo.getContext('2d').getImageData(0,0,lienzo.width,lienzo.height).data;
    const colores=new Set();
    for(let i=0;i<px.length&&colores.size<16;i+=104)if(px[i+3])colores.add(px[i]*256+px[i+1]);
    exigir(colores.size>=8,'Sin dibujo del auto')
   }else if(j===3)exigir(document.querySelectorAll('.port').length>=2&&uno('#paths'),'Sin terminales');
   else exigir(lienzo.querySelectorAll('path,rect,circle,line,ellipse,polygon,polyline,image,use').length>=3,'Sin figuras');
   exigir([...document.querySelectorAll(control)].some(ver),'Sin controles');
   if([0,5,6,7].includes(j))exigir(elegido.includes(nombre)||nombre.includes(elegido),'La selección no coincide con '+elegido);
   if([1,2,3,4].includes(j))exigir(!datos.some(x=>x.meta===meta),'La meta no cambió');
   datos.push({id,nombre,meta})
  }catch(e){errores.push(id+' '+e.message)}
 };
 if(j===0||j===5){
  const avion=j===5;
  for(let i=1;i<=50;i++)await revisar((avion?'Hangar':'Garaje')+'-'+i,()=>{
   pulsar(uno('#missions'));
   const g=Math.floor((i-1)/5);
   pulsar(uno(avion?'[data-group="'+g+'"]':'[data-act="grupo'+g+'"]'));
   const b=uno(avion?'[data-flight="'+i+'"]':'[data-act="reto'+i+'"]'),t=b.innerText;
   pulsar(b);return t
  });
  for(let i=1;i<=18;i++)await revisar((avion?'Contrato':'Expedición')+'-'+i,()=>{
   pulsar(uno(avion?'#contracts':'#expedicion'));
   const b=uno(avion?'[data-contract="'+(i-1)+'"]':'[data-ruta="'+i+'"]'),t=b.innerText;
   pulsar(b);return t
  })
 }else if(j===6){
  for(let i=0;i<62;i++)await revisar(i>=10&&i<22?'Ratones-Santiago-'+(i-9):'Ratones-'+(i>=22?i-11:i+1),()=>{
   const m=uno('#mission');m.value=i;
   const op=m.selectedOptions[0];
   if(!op||op.disabled)throw Error('No se puede seleccionar la etapa');
   m.dispatchEvent(new Event('change',{bubbles:true}));return op.textContent
  })
 }else if(j===7){
  for(let i=0;i<50;i++)await revisar('Aparatos-'+(i+1),()=>{
   if(i%10===0){
    const grupo=uno('#grupo');grupo.value=i/10;grupo.dispatchEvent(new Event('change',{bubbles:true}))
   }
   const b=uno('[data-level="'+i+'"]'),t=b.innerText;pulsar(b);return t
  })
 }else for(let i=0;i<50;i++)await revisar(['','Vuelo','Ruta','Circuito','Carrera'][j]+'-'+(i+1),()=>{
  const menu=uno(j===2?'#ruta':j===3?'#mission':'#prueba');
  if(!ver(menu))throw Error('No se ve el selector de misiones');
  menu.value=i;
  if(!menu.selectedOptions[0]||menu.selectedOptions[0].disabled)throw Error('Misión no disponible');
  menu.dispatchEvent(new Event('change',{bubbles:true}))
 });
 return {datos,errores}
}
function feria(){
 const datos=[],errores=[];
 const visible=q=>{const n=document.querySelector(q),r=n?.getBoundingClientRect();return n&&n.checkVisibility()&&r.width&&r.height&&r.right<=innerWidth+1&&r.bottom>0};
 function revisarLamparas(id,m){
  const diario=$('diario'),filas=[...diario.querySelectorAll('.filaLampara')];
  const exigir=(ok,detalle)=>{if(!ok)errores.push(id+' · '+detalle)};
  const enPantalla=n=>{
   const r=n?.getBoundingClientRect();
   return n?.checkVisibility({visibilityProperty:true,opacityProperty:true})&&r.width>0&&r.height>0&&
    r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1
  };
  const colorCorrecto=n=>{
   if(!enPantalla(n))return false;
   const rgb=getComputedStyle(n).backgroundColor.match(/\d+/g).map(Number);
   const canal=['Rojo','Verde','Azul'].indexOf(n.innerText.trim());
   return canal>=0&&rgb.length===3&&rgb.every((v,k)=>k===canal||v<rgb[canal])
  };
  exigir(diario.scrollHeight<=diario.clientHeight&&diario.scrollWidth<=diario.clientWidth,'El panel requiere desplazamiento');
  exigir(filas.length===3&&m.pistas.length===3,'Deben aparecer tres lámparas');
  for(const [k,pista] of m.pistas.entries()){
   const fila=filas[k],nombre='Lámpara '+(k+1);
   exigir(enPantalla(fila)&&fila.innerText.startsWith(nombre),nombre+' ausente o fuera de pantalla');
   if(!fila)continue;
   const filtros=[...fila.querySelectorAll('.vidrioCaso')];
   // El orden de los dos colores dentro de un filtro no cambia la luz que deja pasar.
   const colores=pista.toLowerCase().match(/rojo|verde|azul/g)||[];
   exigir(colores.length===4&&filtros.length===3,nombre+' sin los dos filtros y la salida');
   for(let j=0;j<2;j++){
    const vidrio=filtros[j],fichas=[...vidrio?.querySelectorAll('.lenteCaso')||[]];
    const leidos=fichas.map(n=>n.innerText.trim().toLowerCase());
    exigir(enPantalla(vidrio)&&vidrio.innerText.includes('Filtro '+(j+1))&&fichas.length===2&&
     fichas.every(colorCorrecto)&&leidos.sort().join()===colores.slice(j*2,j*2+2).sort().join(),nombre+' · filtro '+(j+1)+' incorrecto');
   }
   exigir(enPantalla(filtros[2])&&/Sale\s*\?/.test(filtros[2].innerText),nombre+' sin espacio para su respuesta');
  }
  const botones=[...diario.querySelectorAll('button')],teclas=botones.filter(b=>b.hasAttribute('data-tecla'));
  exigir(botones.every(b=>enPantalla(b)&&!b.disabled)&&['Cerrar','Deshacer','Borrar','Ayuda de Howard'].every(t=>botones.some(b=>b.innerText.includes(t))),'Faltan controles del panel');
  exigir(teclas.length===3&&m.teclas.every((t,k)=>teclas[k]?.innerText.trim()===t&&colorCorrecto(teclas[k].querySelector('.lenteCaso'))),'Faltan botones de color');
 }
 saveSession('invento.garaje.v1',{chasis:0,cabina:0,motor:0,ruedas:0,carga:0,extra:0,color:'#cc5566'});
 saveSession('invento.hangar.v1',{modelo:Array(10).fill(0)});
 saveSession('invento.maquinas.v1',{path:['cinta','ascensor','cinta'],m:2});
 for(const [i,m] of misterios.entries()){
  saveSession('invento.aparatos.v1',{level:herramientas[i][4]||0});
  for(let n=0;n<=3;n++){
   registro.pistas[i]=Array.from({length:n},(_,k)=>k);entrarCaso(i);
   const id='Feria-'+(i+1)+'-'+(n+1);
   if(n===3){
    if(i===6)revisarLamparas(id,m);
    else if(!visible('#diario [data-tecla]')||m.pistas.some(t=>!$('contenido').innerText.includes(t)))errores.push(id+' · Panel incompleto');
    cerrarPanel()
   }else if(!visible('#instrumento .visorCaso')||!visible('#inventoCaso svg,#inventoCaso canvas')||
      !visible('#instrumento [data-operar]')||!$('relato').innerText.trim()||!$('casoTitulo').innerText.includes(m.titulo))errores.push(id+' · Falta invento, pista o acción');
   datos.push({id,nombre:m.titulo,meta:n===3?m.relato:$('relato').innerText})
  }
 }
 salirCaso();return {datos,errores}
}
(async()=>{
 const b=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true});
 const informe=[];
 try{
  for(const height of [600,768]){
   const p=await b.newPage({offline:true,viewport:{width:1366,height}});
   const datos=[],errores=[];informe.push({height,datos,errores});
   p.on('pageerror',e=>errores.push(e.message));
   await p.goto(pathToFileURL(archivo).href);await p.click('#skip');
   await p.evaluate(()=>{
    const lista=(k,n)=>Array.from({length:n},(_,i)=>k+String(i+1).padStart(2,'0'));
    localStorage.setItem('taller.remake.aviacion.v1',JSON.stringify({stamps:lista('ala-',18)}));
    localStorage.setItem('taller.remake.maquinas.santiago.v1',JSON.stringify({done:lista('MAQ-',12)}))
   });
   const abrir=async id=>{
 await p.evaluate(j=>new Promise(ok=>{const cargar=()=>{if(game.contentDocument.URL==='about:srcdoc'&&game.contentDocument.body?.childElementCount){game.removeEventListener('load',cargar);ok()}};game.addEventListener('load',cargar);openGame(j)}),id);
 return (await p.locator('#game').elementHandle()).contentFrame()
};
   for(let i=0;i<8;i++){
    const f=await abrir(i),r=await f.evaluate(talleres,i);
    datos.push(...r.datos);errores.push(...r.errores);
    if(!await f.getByText('Volver al laboratorio',{exact:true}).or(f.getByText('Volver al garaje',{exact:true})).first().isVisible())errores.push('Falta volver en '+i);
    await p.evaluate(()=>home())
   }
   const r=await p.evaluate(feria);
   datos.push(...r.datos);errores.push(...r.errores);
   await p.close();
   console.log(height,datos.length,'escenas de taller y feria.',errores.length,'incidencias.',errores.slice(0,6));
   if(errores.length||new Set(datos.map(x=>x.id)).size!==496)process.exitCode=1
  }
 }finally{await b.close();fs.writeFileSync(salida,JSON.stringify(informe,null,2))}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
