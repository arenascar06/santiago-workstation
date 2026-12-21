'use strict';
// This walkthrough checks playable screens. Simulated progress only unlocks deliveries.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||'playwright');
const sourceFile=path.resolve(process.argv[2]),output=path.resolve(process.argv[3]);
if(!/\.json$/i.test(output))throw Error('Falta la ruta del informe JSON.');
async function workshops(j){
 const data=[],errors=[];
 const one=q=>document.querySelector(q);
 const see=n=>{
  if(!n||!n.checkVisibility({visibilityProperty:true,opacityProperty:true}))return false;
  const r=n.getBoundingClientRect();
  return r.width>0&&r.height>0&&r.left>=-1&&r.right<=innerWidth+1&&r.top<innerHeight&&r.bottom>0
 };
 const sceneFrame=()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
 const press=b=>{if(!b||b.disabled)throw Error('Opción ausente o bloqueada');b.scrollIntoView({block:'nearest'});if(!see(b))throw Error('Opción invisible');b.click()};
 const review=async(id,openChallenge)=>{
  try{
   const chosen=openChallenge();await sceneFrame();
   const [title,promptText,art,control]=[
    ['title','mission','vehicle','[data-paso]'],['level','goal','escena','#go'],['name','goal','vista','.tile'],
    ['title','goal','bench','.unit'],['level','goal','escena','#go'],['title','goal','view','#run'],
    ['title','brief','board','[data-part]'],['title','task','scene','[data-choice]']
   ][j],read=k=>one('#'+k)?.innerText.trim(),name=read(title),goal=read(promptText);
   const requireThat=(ok,m)=>{if(!ok)throw Error(m+' · '+name)};
   requireThat(see(one('#'+title))&&name,'Falta título');
   requireThat(see(one('#'+promptText))&&goal?.length>6,'Falta consigna');
   requireThat(!/undefined|NaN|\[object Object\]/.test(document.body.innerText),'Hay datos sin resolver');
   const canvas=one('#'+art);
   requireThat(see(canvas)&&canvas.getBoundingClientRect().width>120,'Falta tablero');
   if(j===0){
    const px=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
    const colors=new Set();
    for(let i=0;i<px.length&&colors.size<16;i+=104)if(px[i+3])colors.add(px[i]*256+px[i+1]);
    requireThat(colors.size>=8,'Sin dibujo del auto')
   }else if(j===3)requireThat(document.querySelectorAll('.port').length>=2&&one('#paths'),'Sin terminales');
   else requireThat(canvas.querySelectorAll('path,rect,circle,line,ellipse,polygon,polyline,image,use').length>=3,'Sin figuras');
   requireThat([...document.querySelectorAll(control)].some(see),'Sin controles');
   if([0,5,6,7].includes(j))requireThat(chosen.includes(name)||name.includes(chosen),'La selección no coincide con '+chosen);
   if([1,2,3,4].includes(j))requireThat(!data.some(x=>x.meta===goal),'La meta no cambió');
   data.push({id,nombre:name,meta:goal})
  }catch(e){errors.push(id+' '+e.message)}
 };
 if(j===0||j===5){
  const localPlane=j===5;
  for(let i=1;i<=50;i++)await review((localPlane?'Hangar':'Garaje')+'-'+i,()=>{
   press(one('#missions'));
   const g=Math.floor((i-1)/5);
   press(one(localPlane?'[data-group="'+g+'"]':'[data-act="grupo'+g+'"]'));
   const b=one(localPlane?'[data-flight="'+i+'"]':'[data-act="reto'+i+'"]'),t=b.innerText;
   press(b);return t
  });
  for(let i=1;i<=18;i++)await review((localPlane?'Contrato':'Expedición')+'-'+i,()=>{
   press(one(localPlane?'#contracts':'#expedicion'));
   const b=one(localPlane?'[data-contract="'+(i-1)+'"]':'[data-ruta="'+i+'"]'),t=b.innerText;
   press(b);return t
  })
 }else if(j===6){
  for(let i=0;i<62;i++)await review(i>=10&&i<22?'Ratones-Santiago-'+(i-9):'Ratones-'+(i>=22?i-11:i+1),()=>{
   const m=one('#mission');m.value=i;
   const op=m.selectedOptions[0];
   if(!op||op.disabled)throw Error('No se puede seleccionar la etapa');
   m.dispatchEvent(new Event('change',{bubbles:true}));return op.textContent
  })
 }else if(j===7){
  for(let i=0;i<50;i++)await review('Aparatos-'+(i+1),()=>{
   if(i%10===0){
    const group=one('#grupo');group.value=i/10;group.dispatchEvent(new Event('change',{bubbles:true}))
   }
   const b=one('[data-level="'+i+'"]'),t=b.innerText;press(b);return t
  })
 }else for(let i=0;i<50;i++)await review(['','Vuelo','Ruta','Circuito','Carrera'][j]+'-'+(i+1),()=>{
  const menu=one(j===2?'#ruta':j===3?'#mission':'#prueba');
  if(!see(menu))throw Error('No se ve el selector de misiones');
  menu.value=i;
  if(!menu.selectedOptions[0]||menu.selectedOptions[0].disabled)throw Error('Misión no disponible');
  menu.dispatchEvent(new Event('change',{bubbles:true}))
 });
 return {datos:data,errores:errors}
}
function fair(){
 const data=[],errors=[];
 const visible=q=>{const n=document.querySelector(q),r=n?.getBoundingClientRect();return n&&n.checkVisibility()&&r.width&&r.height&&r.right<=innerWidth+1&&r.bottom>0};
 function checkLamps(id,m){
  const journal=$('diario'),rows=[...journal.querySelectorAll('.filaLampara')];
  const requireThat=(ok,detail)=>{if(!ok)errors.push(id+' · '+detail)};
  const onScreen=n=>{
   const r=n?.getBoundingClientRect();
   return n?.checkVisibility({visibilityProperty:true,opacityProperty:true})&&r.width>0&&r.height>0&&
    r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1
  };
  const colorCorrect=n=>{
   if(!onScreen(n))return false;
   const rgb=getComputedStyle(n).backgroundColor.match(/\d+/g).map(Number);
   const channel=['Rojo','Verde','Azul'].indexOf(n.innerText.trim());
   return channel>=0&&rgb.length===3&&rgb.every((v,k)=>k===channel||v<rgb[channel])
  };
  requireThat(journal.scrollHeight<=journal.clientHeight&&journal.scrollWidth<=journal.clientWidth,'El panel requiere desplazamiento');
  requireThat(rows.length===3&&m.pistas.length===3,'Deben aparecer tres lámparas');
  for(const [k,localHint] of m.pistas.entries()){
   const row=rows[k],name='Lámpara '+(k+1);
   requireThat(onScreen(row)&&row.innerText.startsWith(name),name+' ausente o fuera de pantalla');
   if(!row)continue;
   const filters=[...row.querySelectorAll('.vidrioCaso')];
   // The order of the two colors in a filter does not affect the light passing through it.
   const colors=localHint.toLowerCase().match(/rojo|verde|azul/g)||[];
   requireThat(colors.length===4&&filters.length===3,name+' sin los dos filtros y la salida');
   for(let j=0;j<2;j++){
    const glass=filters[j],sheets=[...glass?.querySelectorAll('.lenteCaso')||[]];
    const readItems=sheets.map(n=>n.innerText.trim().toLowerCase());
    requireThat(onScreen(glass)&&glass.innerText.includes('Filtro '+(j+1))&&sheets.length===2&&
     sheets.every(colorCorrect)&&readItems.sort().join()===colors.slice(j*2,j*2+2).sort().join(),name+' · filtro '+(j+1)+' incorrecto');
   }
   requireThat(onScreen(filters[2])&&/Sale\s*\?/.test(filters[2].innerText),name+' sin espacio para su respuesta');
  }
  const buttons=[...journal.querySelectorAll('button')],keyPresses=buttons.filter(b=>b.hasAttribute('data-tecla'));
  requireThat(buttons.every(b=>onScreen(b)&&!b.disabled)&&['Cerrar','Deshacer','Borrar','Ayuda de Howard'].every(t=>buttons.some(b=>b.innerText.includes(t))),'Faltan controles del panel');
  requireThat(keyPresses.length===3&&m.teclas.every((t,k)=>keyPresses[k]?.innerText.trim()===t&&colorCorrect(keyPresses[k].querySelector('.lenteCaso'))),'Faltan botones de color');
 }
 saveSession('invento.garaje.v1',{chasis:0,cabina:0,motor:0,ruedas:0,carga:0,extra:0,color:'#cc5566'});
 saveSession('invento.hangar.v1',{modelo:Array(10).fill(0)});
 saveSession('invento.maquinas.v1',{path:['cinta','ascensor','cinta'],m:2});
 for(const [i,m] of mysteries.entries()){
  saveSession('invento.aparatos.v1',{level:tools[i][4]||0});
  for(let n=0;n<=3;n++){
   record.pistas[i]=Array.from({length:n},(_,k)=>k);enterCaseData(i);
   const id='Feria-'+(i+1)+'-'+(n+1);
   if(n===3){
    if(i===6)checkLamps(id,m);
    else if(!visible('#diario [data-tecla]')||m.pistas.some(t=>!$('contenido').innerText.includes(t)))errors.push(id+' · Panel incompleto');
    closePanel()
   }else if(!visible('#instrumento .visorCaso')||!visible('#inventoCaso svg,#inventoCaso canvas')||
      !visible('#instrumento [data-operar]')||!$('relato').innerText.trim()||!$('casoTitulo').innerText.includes(m.titulo))errors.push(id+' · Falta invento, pista o acción');
   data.push({id,nombre:m.titulo,meta:n===3?m.relato:$('relato').innerText})
  }
 }
 exitCaseData();return {datos:data,errores:errors}
}
(async()=>{
 const b=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true});
 const report=[];
 try{
  for(const height of [600,768]){
   const p=await b.newPage({offline:true,viewport:{width:1366,height}});
   const data=[],errors=[];report.push({height,datos:data,errores:errors});
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(pathToFileURL(sourceFile).href);await p.click('#skip');
   await p.evaluate(()=>{
    const itemList=(k,n)=>Array.from({length:n},(_,i)=>k+String(i+1).padStart(2,'0'));
    localStorage.setItem('taller.remake.aviacion.v1',JSON.stringify({stamps:itemList('ala-',18)}));
    localStorage.setItem('taller.remake.maquinas.santiago.v1',JSON.stringify({done:itemList('MAQ-',12)}))
   });
   const openPanel=async id=>{
 await p.evaluate(j=>new Promise(ok=>{const load=()=>{if(game.contentDocument.URL==='about:srcdoc'&&game.contentDocument.body?.childElementCount){game.removeEventListener('load',load);ok()}};game.addEventListener('load',load);openGame(j)}),id);
 return (await p.locator('#game').elementHandle()).contentFrame()
};
   for(let i=0;i<8;i++){
    const f=await openPanel(i),r=await f.evaluate(workshops,i);
    data.push(...r.datos);errors.push(...r.errores);
    if(!await f.getByText('Volver al laboratorio',{exact:true}).or(f.getByText('Volver al garaje',{exact:true})).first().isVisible())errors.push('Falta volver en '+i);
    await p.evaluate(()=>home())
   }
   const r=await p.evaluate(fair);
   data.push(...r.datos);errors.push(...r.errores);
   await p.close();
   console.log(height,data.length,'escenas de taller y feria.',errors.length,'incidencias.',errors.slice(0,6));
   if(errors.length||new Set(data.map(x=>x.id)).size!==496)process.exitCode=1
  }
 }finally{await b.close();fs.writeFileSync(output,JSON.stringify(report,null,2))}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
