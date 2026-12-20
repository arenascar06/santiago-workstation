// Únicamente los números y colores validados de cada diseño llegan al dibujo.
const dibujosTaller=(()=>{
 @@DIBUJOS@@
 return {auto:pintarAuto,avion:plane,pieza:glyph,raton:mouse,nombres:pieces};
})();
const herramientas=[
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
 [0,'Auto','Avenida de los faroles','Engancha los carros del desfile a tu auto en el orden correcto.'],
 [5,'Avión','Cielo sobre la casa de Carmen','Desde tu avión, proyecta todas las estrellas.']
];
const talleresCaso={0:'Garaje',5:'Hangar',6:'Circuito de ratones',7:'Aparatos'};
function modeloCaso(i){
 const [j,,,,nivel]=herramientas[i];
 const tipo=({0:'garaje',5:'hangar',6:'maquinas',7:'aparatos'})[j];
 const nuevo=readSession('invento.'+tipo+'.v1',null);
 const valido=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
 const previo=progress(j).some(Boolean)||marcasExtra(tipo).length;
 if(j===0){
  const a=nuevo||(previo?readLocal('TallerRemake.garaje.v1',{})?.auto:null);
  return a&&['chasis','cabina','motor','ruedas','carga','extra'].every(k=>valido(a[k],k==='carga'?6:4))&&/^#[0-9a-f]{6}$/i.test(a.color)?a:null
 }
 if(j===5){
  const a=nuevo?.modelo||(previo?readLocal('taller.remake.aviacion.v1',{})?.model:null);
  return Array.isArray(a)&&a.length===10&&a.every((n,k)=>valido(n,[3,3,3,4,3,3,3,3,4,6][k]))?a:null
 }
 if(j===6){
  const diseños=readLocal('taller.remake.maquinas.v1',{})?.designs;
  const etapas=readLocal('taller.remake.maquinas.santiago.v1',{})?.designs;
  const guardados=progress(j).map((ok,k)=>ok&&diseños?.[k]).concat(marcasExtra(tipo).map((_,k)=>etapas?.[10+k]));
  return [nuevo,...guardados].find(d=>Array.isArray(d?.path)&&d.path.length&&d.path.length<=24&&d.path.every(k=>Object.hasOwn(dibujosTaller.nombres,k))&&valido(d.m,4)&&d.m>0)
 }
 // Los dos aparatos tienen un cableado único al superar todas sus pruebas.
 if(progress(7)[nivel]||nuevo?.level===nivel)return nivel===0?['Pila','Termostato','Bombilla']:['Electroimán','Resorte','Martillo']
}
function irAConstruir(){
 const i=caso,[j,,,,nivel]=herramientas[i];
 registro.pendiente=i;saveSession('central.v1',registro);
 salirCaso();
 if(j!==6)game.onload=()=>{
  const destino=j===7?'[data-level="'+nivel+'"]':j===0?'#missions':'#missions button:nth-child(2)';
  const b=game.contentDocument?.querySelector(destino);
  if(b){game.onload=null;b.click()}
 };
 abrirDesdeLab(j)
}
function accesoPendiente(){
 const i=registro.pendiente;
 $('casos').onclick=casos;
 if(!Number.isInteger(i)||!herramientas[i])return;
 $('contadorCasos').textContent='Retomar caso '+(i+1);
 $('casos').onclick=()=>entrarCaso(i)
}
function dibujarInvento(j,obra){
 const sitio=$('inventoCaso');
 sitio.dataset.tipo=j;
 if(!obra){sitio.innerHTML='';return}
 if(j===0){
  sitio.innerHTML='<canvas width="720" height="290"></canvas>';
  dibujosTaller.auto(sitio.firstChild.getContext('2d'),obra);return
 }
 if(j===5){
  sitio.innerHTML=`<svg viewBox="0 0 550 260"><g transform="translate(252 128)">${dibujosTaller.avion(obra)}</g></svg>`;
  return
 }
 if(j===6){
  const ancho=Math.min(6,obra.path.length),centro=270-ancho*40;
  sitio.innerHTML=`<svg viewBox="0 0 540 183">
  <rect x="${centro-15}" y="63" width="${ancho*80+30}" height="105" rx="20" stroke="#133342" fill="#286178" stroke-width="6"/>
  <path d="M${centro} 150h${ancho*80}" stroke="#ffcc67" stroke-width="8" stroke-dasharray="18 6"/>
  ${obra.path.slice(0,6).map((k,n)=>`<g transform="translate(${centro+80*n+3} 80)"><rect width="73" height="54" rx="12" fill="#ffedbb"/>${dibujosTaller.pieza(k)}</g>`).join('')}
  <g transform="translate(${centro+40} 46)"><g class="ratonDetective" style="--ruta:${(ancho-1)*80}px">${dibujosTaller.raton}</g></g></svg>`;
  return
 }
 const luz=obra[2]==='Bombilla';
 sitio.innerHTML=`<svg viewBox="0 0 480 210" stroke="#142b3e" stroke-width="5" stroke-linecap="round">
  <rect x="7" y="67" width="466" height="132" rx="28" fill="#33657a"/><path d="M43 112H430" stroke="#fdaa4c" stroke-width="12"/>
  <rect x="48" y="65" width="58" height="88" rx="12" fill="#93cfba"/><path d="M70 66V55H85V66M69 92H85M77 84V100M69 130H85"/>
  <circle cx="222" cy="110" r="45" fill="#fff4ce"/><path d="M222 110L239 82" stroke="#ce513c" stroke-width="8"/><circle cx="222" cy="110" r="6" fill="#284758"/>
  ${luz?'<path class="bombillaCaso" fill="#ffee8c" d="M370 125V98a48 48 0 1 1 48 0V125Z"/><path stroke="#ee982f" d="M383 100l-6-35 17 12 15-12-5 35"/><path fill="#89aebb" d="M370 119h48v29h-48z"/>':'<g class="campanaCaso"><circle cx="392" cy="125" r="18" fill="#fc9752"/><path fill="#ffce63" d="M330 116Q348 98 348 72a44 44 0 0 1 88 0Q436 98 454 116Z"/></g>'}
  ${obra.map((t,i)=>`<text x="${[80,222,389][i]}" y="183" fill="#fff7d2" text-anchor="middle" font-size="20" font-weight="bold" stroke="none">${t}</text>`).join('')}</svg>`
}
