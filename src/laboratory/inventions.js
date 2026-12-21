// Pass only validated numbers and colors from each design to the drawing code.
const drawingsWorkshop=(()=>{
 @@DIBUJOS@@
 return {auto:drawCar,avion:plane,pieza:glyph,raton:mouse,nombres:pieces};
})();
const tools=[
 [6,'Máquina','Imprenta','Alinea el papel bajo la prensa con la cinta del ratón.'],
 [0,'Auto','Foso del garaje','Ajusta las ruedas de tu auto para seguir las huellas.'],
 [7,'Indicador de calor','Central de la feria','Prueba tu indicador en tres calderas.',0],
 [0,'Auto','Almacén de envíos','Conduce tu auto hasta los tres paquetes. Evita las cajas.'],
 [6,'Máquina','Grúa del puerto','Usa los motores de tu máquina para levantar las piezas.'],
 [5,'Avión','Valle de las nubes','Pilota tu avión entre las nubes. El viento cambia en cada tramo.'],
 [7,'Indicador de calor','Invernadero de cristal','Usa la bombilla de tu indicador para probar los filtros.',0],
 [6,'Máquina','Molino del río','Conecta tu máquina al molino y haz girar la rueda correcta.'],
 [7,'Campana','Antenas de la ciudad','Repite la señal de Amanda con tu campana.',5],
 [5,'Avión','Pista de hielo','Reparte el peso entre las dos alas antes de despegar.'],
 [0,'Auto','Avenida de los faroles','Lee las reglas de la derecha. Toca los carros de abajo para formar la fila, del primero al último.'],
 [5,'Avión','Cielo sobre la casa de Carmen','Desde tu avión, proyecta todas las estrellas.']
];
const workshopsCaseData={0:'Garaje',5:'Hangar',6:'Circuito de ratones',7:'Aparatos'};
function modelCaseData(i){
 const [j,,,,level]=tools[i];
 const type=({0:'garaje',5:'hangar',6:'maquinas',7:'aparatos'})[j];
 const newValue=readSession('invento.'+type+'.v1',null);
 const valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
 const prior=progress(j).some(Boolean)||marksExtra(type).length;
 if(j===0){
  const a=newValue||(prior?readLocal('TallerRemake.garaje.v1',{})?.auto:null);
  return a&&['chasis','cabina','motor','ruedas','carga','extra'].every(k=>valid(a[k],k==='carga'?6:4))&&/^#[0-9a-f]{6}$/i.test(a.color)?a:null
 }
 if(j===5){
  const a=newValue?.modelo||(prior?readLocal('taller.remake.aviacion.v1',{})?.model:null);
  return Array.isArray(a)&&a.length===10&&a.every((n,k)=>valid(n,[3,3,3,4,3,3,3,3,4,6][k]))?a:null
 }
 if(j===6){
  const designs=readLocal('taller.remake.maquinas.v1',{})?.designs;
  const localStages=readLocal('taller.remake.maquinas.santiago.v1',{})?.designs;
  const savedItems=progress(j).map((ok,k)=>ok&&designs?.[k]).concat(marksExtra(type).map((_,k)=>localStages?.[10+k]));
  return [newValue,...savedItems].find(d=>Array.isArray(d?.path)&&d.path.length&&d.path.length<=24&&d.path.every(k=>Object.hasOwn(drawingsWorkshop.nombres,k))&&valid(d.m,4)&&d.m>0)
 }
 // Each of the two devices has exactly one wiring layout that passes all its tests.
 if(progress(7)[level]||newValue?.level===level)return level===0?['Pila','Termostato','Bombilla']:['Electroimán','Resorte','Martillo']
}
function goToBuild(){
 const i=caseData,[j,,,,level]=tools[i];
 record.pendiente=i;saveSession('central.v1',record);
 exitCaseData();
 if(j!==6)game.onload=()=>{
  const destination=j===7?'[data-level="'+level+'"]':'#missions';
  const b=game.contentDocument?.querySelector(destination);
  if(b){game.onload=null;b.click()}
 };
 openFromLab(j)
}
function accessPending(){
 const i=record.pendiente;
 $('casos').onclick=cases;
 if(!Number.isInteger(i)||!tools[i])return;
 $('contadorCasos').textContent='Retomar caso '+(i+1);
 $('casos').onclick=()=>enterCaseData(i)
}
function drawInvention(j,artwork){
 const site=$('inventoCaso');
 site.dataset.tipo=j;
 if(!artwork){site.innerHTML='';return}
 if(j===0){
  site.innerHTML='<canvas width="720" height="290"></canvas>';
  drawingsWorkshop.auto(site.firstChild.getContext('2d'),artwork);return
 }
 if(j===5){
  site.innerHTML=`<svg viewBox="0 0 550 260"><g transform="translate(252 128)">${drawingsWorkshop.avion(artwork)}</g></svg>`;
  return
 }
 if(j===6){
  const width=Math.min(6,artwork.path.length),center=270-width*40;
  site.innerHTML=`<svg viewBox="0 0 540 183">
  <rect x="${center-15}" y="63" width="${width*80+30}" height="105" rx="20" stroke="#133342" fill="#286178" stroke-width="6"/>
  <path d="M${center} 150h${width*80}" stroke="#ffcc67" stroke-width="8" stroke-dasharray="18 6"/>
  ${artwork.path.slice(0,6).map((k,n)=>`<g transform="translate(${center+80*n+3} 80)"><rect width="73" height="54" rx="12" fill="#ffedbb"/>${drawingsWorkshop.pieza(k)}</g>`).join('')}
  <g transform="translate(${center+40} 46)"><g class="ratonDetective" style="--ruta:${(width-1)*80}px">${drawingsWorkshop.raton}</g></g></svg>`;
  return
 }
 const light=artwork[2]==='Bombilla';
 site.innerHTML=`<svg viewBox="0 0 480 210" stroke="#142b3e" stroke-width="5" stroke-linecap="round">
  <rect x="7" y="67" width="466" height="132" rx="28" fill="#33657a"/><path d="M43 112H430" stroke="#fdaa4c" stroke-width="12"/>
  <rect x="48" y="65" width="58" height="88" rx="12" fill="#93cfba"/><path d="M70 66V55H85V66M69 92H85M77 84V100M69 130H85"/>
  <circle cx="222" cy="110" r="45" fill="#fff4ce"/><path d="M222 110L239 82" stroke="#ce513c" stroke-width="8"/><circle cx="222" cy="110" r="6" fill="#284758"/>
  ${light?'<path class="bombillaCaso" fill="#ffee8c" d="M370 125V98a48 48 0 1 1 48 0V125Z"/><path stroke="#ee982f" d="M383 100l-6-35 17 12 15-12-5 35"/><path fill="#89aebb" d="M370 119h48v29h-48z"/>':'<g class="campanaCaso"><circle cx="392" cy="125" r="18" fill="#fc9752"/><path fill="#ffce63" d="M330 116Q348 98 348 72a44 44 0 0 1 88 0Q436 98 454 116Z"/></g>'}
  ${artwork.map((t,i)=>`<text x="${[80,222,389][i]}" y="183" fill="#fff7d2" text-anchor="middle" font-size="20" font-weight="bold" stroke="none">${t}</text>`).join('')}</svg>`
}
