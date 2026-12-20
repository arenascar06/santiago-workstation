// La cabina conserva las obras del jugador por identificador y la mezcla como una instantánea.
function radioTexto(e,a){
  const may=s=>s.charAt(0).toUpperCase()+s.slice(1);
  const frase=v=>may(v.join(' '))+'.';
  switch(e.id.slice(0,3)){
    case 'L01': return [frase(a.grupos)];
    case 'L02': return a.impresion||e.datos.tiras.map(x=>x.join(''));
    case 'L03': return a.versos;
    case 'L04': return a.pagina.map(([s,t])=>s+' ('+t+')');
    case 'L05': return a.lineas.map(frase);
    case 'L06': return a.lineas;
    case 'L07': return a.rutas.map(v=>v.join(' → '));
    case 'L08': return a.uniones.map(([x,j,y])=>j==='por eso'?may(x)+'. Por eso '+y.toLowerCase()+'.':frase([x,j,y]));
    case 'L09': return a.tomas.map(frase);
    case 'L10': return a.cuentos.map(frase=>frase.join(' '));
  }
}
function radioPatron(e,a){
  const d=e.datos,m=d.modo;
  let pasos,partes=1;
  switch(e.id.slice(0,3)){
    case 'R01':pasos=[...a.fila];break;
    case 'R02':pasos=(a.fuentes||d.bandejas.flatMap(k=>a.grupos[k])).map(x=>d.banco[x][2]);break;
    case 'R03':pasos=a.niveles;break;
    case 'R04':pasos=[...a.piezas.map(p=>d.caja[p]).join('')];partes=2;break;
    case 'R05':pasos=a.notas;break;
    case 'R06':
      pasos=a.notas||(m==='buscar'?d.tira.slice(a.desde-1,a.hasta):a.orden.flatMap((x,k)=>d.tiras[x].slice(k?1:0)));
      break;
    case 'R07':{
      const x=a.pañuelo||d.pañuelo,y=a.gorra||d.gorra,g=a.giros||0;
      pasos=[...x].map((z,k)=>[z==='X'?'toc':'o',y[(g+k)%x.length]==='X'?'tin':'o']);
      break;
    }
    case 'R08':{
      const marcas=(v,k)=>Array.from({length:k+1},(_,i)=>i*v);
      const motores=a.marcas?[a.marcas]:a.motores?a.motores.map(([v,k])=>marcas(v,k)):[marcas(a.engranaje,d.pulsos)];
      pasos=Array.from({length:motores[0].at(-1)+1},(_,i)=>motores.map((t,k)=>t.includes(i)?(k?'tin':'toc'):'o'));
      partes=3;break;
    }
    case 'R09':pasos=[...a.forma].flatMap(x=>d.catalogo[x]);partes=2;break;
    case 'R10':
      pasos=a.efectos||a.toma||a.niveles||Array.from({length:d.pulsos},(_,k)=>d.silbido[k+1-a.entrada]||'o');
      break;
  }
  // Una prolongación nunca inicia un segundo ataque.
  return {...radioTema(pasos),partes};
}
const radioMotivo=['X','o','X','o','sol','mi','la','='];
const radioFichas=['X','o','do','re','mi','fa','sol','la','si','toc','tin','fras','='];
function radioTema(motivo){
  const notas=[];
  for(const z of motivo){
    if(z==='=')notas.at(-1).pulsos++;
    else notas.push({z,pulsos:1});
  }
  return {notas,partes:1};
}
function radioToma(j,eleccion,creaciones){
  const propias=j.escenarios.filter(e=>creaciones[e.id]).map(e=>e.id);
  const encargo=typeof retoCapitulo==='function'?retoCapitulo(j.id):'';
  const inicial=propias.includes(encargo)?encargo:propias[0]||'';
  const solicitud=propias.includes(eleccion)||['muestra','libre'].includes(eleccion)?eleccion:inicial;
  const e=j.escenarios.find(z=>z.id===solicitud)||j.escenarios[15];
  const a=creaciones[solicitud];
  if(a){
    try{if(tableroTren(e,a).ok)return {e,a,id:e.id,propias}}catch{}
  }
  return {e:j.escenarios[15],a:j.escenarios[15].solucion,id:solicitud==='muestra'?'muestra':'',propias};
}
function radioMontaje(datos,partida,ajuste={}){
  const previa=partida.obra.radio||{},creaciones=partida.creaciones||{};
  const marcas=datos.capitulos.tren.map(({id},i)=>{
    const opciones=datos.elecciones[id],elegida=opciones.opciones.find(x=>x.id===partida.decisiones[id]);
    const opcion=elegida||opciones.opciones.find(x=>x.id===opciones.sugerida)||opciones.opciones[0];
    const m={id,eleccion:opcion.id,ensayo:!elegida};
    if(!opciones.bancos.length)return m;
    const vieja=previa.marcas?.[i]||{},selector=i===ajuste.i?{...vieja,...ajuste}:vieja;
    const [r,l]=opciones.bancos.map(b=>datos.juegos.find(j=>j.id===b));
    const mel=radioToma(r,selector.musica,creaciones),letra=radioToma(l,selector.letra,creaciones);
    const valido=Array.isArray(selector.motivo)&&selector.motivo.length===8&&selector.motivo.every((x,k,v)=>radioFichas.includes(x)&&(x!=='='||k&&v[k-1]!=='o'));
    const motivo=[...(valido?selector.motivo:radioMotivo)];
    const musica=selector.musica==='libre'?'libre':mel.id;
    return {...m,musica,letra:letra.id,motivo,texto:radioTexto(letra.e,letra.a),
      patron:musica==='libre'?radioTema(motivo):radioPatron(mel.e,mel.a)};
  });
  const tempo=marcas[8].eleccion==='TR09-B'?108:72;
  const cambio=JSON.stringify(previa.marcas)!==JSON.stringify(marcas);
  return {tempo,marcas,version:(Number(previa.version)||0)+Number(cambio)};
}
// Hasta elegir las últimas escenas, se pueden ensayar música y lecturas sin revelar el final.
function radioReserva(mezcla,k){
  return k>=9&&mezcla.marcas.slice(0,k+1).some(m=>m.ensayo);
}
function radioSecuencia(mezcla,k,solo=false){
  const m=mezcla.marcas[k],op=libro.elecciones[m.id].opciones.find(x=>x.id===m.eleccion),b=m.eleccion.endsWith('-B');
  const ms=60000/mezcla.tempo,cola=[];
  function nota(z,pulsos=1,vol=1,voz='',linea='',propia=false){
    cola.push({z,ms:Math.round(pulsos*ms),vol,voz,linea,propia});
  }
  function lectura(voz,linea,propia=false,eco=false){
    const duracion=Math.max(1750,800+linea.split(/\s+/).length*265);
    cola.push({z:'o',ms:duracion,vol:0,voz,linea,eco,propia,lectura:true});
  }
  function tocar(patron,vol=1,voz='',linea='',propia=false){
    patron.notas.forEach(x=>nota(x.z,x.pulsos/patron.partes,vol,voz,linea,propia));
  }
  if(solo&&m.patron){tocar(m.patron);return cola}
  if(k===0){
    if(b)nota('fras',1.5);
    else{nota('toc');nota('toc')}
    const entrada=radioConFinal(mezcla)?libro.capitulos.tren[11].planos.find(p=>p[0]==='Vanessa'):
      libro.capitulos.tren[0].planos.filter(p=>p[0]==='Vanessa').at(-1);
    lectura(...entrada);
    lectura(op.voz,op.replica);
    return cola;
  }
  const reserva=radioReserva(mezcla,k);
  if(k===11){
    nota('fras');nota('o');
    nota(b?'do':'tin');
    if(!reserva)lectura(op.voz,op.replica);
    return cola;
  }
  // A diferencia de las ruedas, el ruido que viene del paquete conserva su velocidad.
  if(k===1||k===8||k===9&&!reserva){
    const linea=k===1?'¡Ras, ras! ¿Qué hay en el paquete?':k===8?'¡Ras, ras! El ruido sigue igual.':'¡Ras, ras! La raíz roza el papel.';
    for(const ms of [270,390])cola.push({z:'ras',ms,vol:1,voz:'',linea});
  }
  // Las entradas pertenecen al capítulo, independientemente de la toma elegida.
  switch(k){
    case 1:if(!b)lectura('Germán','Suban al tren.');break;
    case 2:nota(b?'toc':'tin');break;
    case 4:
      nota('o');
      if(b)nota(['re','rrac'],2);
      else{nota(['mi','rrac'],0.5);nota('sol',0.5)}
      break;
    case 5:
      (b?['la','fa','re']:['re','fa','la']).forEach(z=>nota(z,0.5));
      break;
    case 6:
      nota('si',0.5);if(!b)nota('o');nota('la',0.5);
      lectura('Vanessa',b?'No esperen.':'No, esperen.');
      break;
    case 7:
      for(let j=0;j<(b?4:2);j++)nota(b?'tin':'poc',b?0.5:1,b?0.42:0.9);
      break;
    case 9:nota('fras');if(!reserva)lectura(op.voz,op.replica);break;
  }
  const tiempo=m.patron.notas.reduce((t,x)=>t+x.pulsos,0)*ms/m.patron.partes;
  const locutor=k===9&&!reserva?(b?'Vanessa':'La semilla'):'Santiago';
  // Si no cabe bajo la frase, la toma completa se oye entre dos parlamentos.
  const unir=tiempo<=Math.max(1800,m.texto[0].split(/\s+/).length*275)&&k!==1;
  if(!unir)tocar(m.patron);
  if(k===1&&b)lectura('Vanessa','Ya viene el tren.');
  m.texto.forEach((s,j)=>{
    if(j===0&&unir){
      tocar(m.patron,0.27,locutor,s,true);
      if(tiempo<1800)cola.push({z:'o',ms:Math.round(1800-tiempo),vol:0,voz:locutor,linea:s,propia:true});
    }else lectura(locutor,s,true);
  });
  if(k===3)lectura(b?'Todo el vagón':'Eco',m.texto.at(-1),true,!b);
  if(reserva)return cola;
  if(k===10){
    if(b)tocar(radioTema(radioMotivo),0.23,op.voz,op.replica);
    else{
      const palabras=op.replica.split(' '),ultima=palabras.pop();
      lectura(op.voz,palabras.join(' '));nota('o');lectura(op.voz,ultima);
    }
  }else if(k!==9)lectura(op.voz,op.replica);
  return cola;
}
let radioIndice=0,radioPaso=0,radioCursor=-1,radioReloj,radioVersion=0,radioContexto,radioPrueba=false;
let radioInicioVoz=-1,radioTermino=false;
const radioSonando=new Set();
const radioElemento=id=>document.getElementById(id);
function pararRadio(){
  radioVersion++;
  if(radioInicioVoz>=0){radioPaso=radioInicioVoz;radioInicioVoz=-1}
  clearTimeout(radioReloj);radioReloj=null;
  for(const o of radioSonando){o.onended=null;o.stop();o.disconnect()}
  radioSonando.clear();
  if(typeof parent!=='undefined')parent.callar?.();
  if(typeof document!=='undefined'&&radioElemento('radioEstado'))radioElemento('radioEstado').textContent='En pausa';
}
if(typeof window!=='undefined'&&window.addEventListener){
  window.addEventListener('blur',pararRadio);
  window.addEventListener('pagehide',pararRadio);
  window.document?.addEventListener('visibilitychange',()=>{if(document.hidden)pararRadio()});
}
function radioOnda(t){
  const escala=['do','re','mi','fa','sol','la','si'];
  try{
    if(!radioContexto)radioContexto=new (window.AudioContext||window.webkitAudioContext)();
    const ac=radioContexto;
    if(ac.state==='suspended')ac.resume().catch(()=>{});
    for(const sonido of [t.z].flat()){
      if(!sonido||sonido==='o')continue;
      if(sonido==='ras'&&ac.createBuffer){
        const papel=ac.createBuffer(1,Math.round(ac.sampleRate*.19),ac.sampleRate),pcm=papel.getChannelData(0);
        let anterior=0;
        for(let i=0;i<pcm.length;i++){
          const x=i/pcm.length,ruido=Math.random()-.5;
          anterior=.76*anterior+.24*ruido;
          pcm[i]=anterior*Math.sin(Math.PI*x)*(.65+.25*Math.sin(82*x));
        }
        const fuente=ac.createBufferSource();
        fuente.buffer=papel;fuente.connect(ac.destination);radioSonando.add(fuente);
        fuente.onended=()=>{radioSonando.delete(fuente);fuente.disconnect()};
        fuente.start();
        continue;
      }
      const hz=[262,294,330,349,392,440,494][escala.indexOf(sonido)];
      const [f,fin,onda]=hz?[hz,hz,'triangle']:({
        tin:[895,880,'sine'],toc:[335,105,'triangle'],poc:[176,70,'sine'],rrac:[167,90,'sawtooth'],
        zinn:[965,783,'triangle'],fras:[760,145,'sawtooth']
      })[sonido]||[270,75,'sine'];
      const vol=(typeof sonido==='number'?sonido/4:0.75)*t.vol*(onda==='sawtooth'?0.052:0.26);
      const o=ac.createOscillator(),g=ac.createGain(),ahora=ac.currentTime+(t.demora||0),s=t.ms/1000*0.93;
      o.type=onda;o.frequency.setValueAtTime(f,ahora);o.frequency.exponentialRampToValueAtTime(fin,ahora+s*0.52);
      g.gain.setValueAtTime(0,ahora);g.gain.linearRampToValueAtTime(vol,ahora+0.018);g.gain.exponentialRampToValueAtTime(0.0001,ahora+s);
      o.connect(g);g.connect(ac.destination);radioSonando.add(o);
      o.onended=()=>{radioSonando.delete(o);o.disconnect();g.disconnect()};
      o.start(ahora);o.stop(ahora+s);
    }
    return true;
  }catch{return false}
}
function radioTextoNota(t){
  return [t.z].flat().map(z=>z==='o'||z===0?'○':typeof z==='number'?'X'+z:z).join('+');
}
function radioMostrar(t,p){
  radioCursor=p;
  const titulo=radioElemento('radioVoz'),frase=radioElemento('radioLinea');
  titulo.textContent=t.propia?'Santiago · Lee en voz alta':t.voz||(t.z==='ras'?'El paquete':'Banda del tren');
  frase.textContent=t.linea||radioTextoNota(t)+' · '+t.ms+' ms';
  frase.classList.toggle('radioEco',!!t.eco);
  const cursor=radioElemento('radioPartitura');
  cursor.querySelectorAll('[aria-current]').forEach(x=>x.removeAttribute('aria-current'));
  const nota=cursor.children[p];
  if(nota){
    nota.setAttribute('aria-current','step');
    if(nota.offsetLeft<cursor.scrollLeft||nota.offsetLeft+nota.offsetWidth>cursor.scrollLeft+cursor.clientWidth)cursor.scrollLeft=nota.offsetLeft-20;
  }
}
function radioEmitir(modo='todo',desde){
  const previa=radioPrueba;
  pararRadio();
  if(radioTermino)radioPintar();
  radioPrueba=modo==='toma'||(modo==='paso'&&previa);
  if(previa||radioPrueba||modo==='marca')radioPaso=0;
  if(Number.isInteger(desde))radioPaso=desde;
  const token=radioVersion,mezcla=partida.obra.radio;
  let cola=radioSecuencia(mezcla,radioIndice,radioPrueba);
  if(radioPaso>=cola.length)radioPaso=0;
  radioPartitura(cola);
  let turno=null;
  const misma=(a,b)=>b&&a.voz===b.voz&&a.linea===b.linea&&!b.propia;
  function hablar(t){
    // Solo se piden tomas del guion. La letra elegida en el editor la lee el jugador.
    const voz={pendiente:true,continuar:null};
    const fin=()=>{
      if(token!==radioVersion||!voz.pendiente)return;
      voz.pendiente=false;
      radioInicioVoz=-1;
      voz.continuar?.();
    };
    if(!parent.narrarDialogo?.(t.voz,t.linea,fin))voz.pendiente=false;
    if(voz.pendiente)radioInicioVoz=radioPaso;
    return voz;
  }
  function siguiente(){
    if(token!==radioVersion||!radioElemento('radioMesa'))return;
    if(radioPaso>=cola.length){
      radioPaso=0;
      if(modo!=='todo'||radioIndice===11){
        radioElemento('radioEstado').textContent=modo==='todo'?'Fin de la función':'Fin de la toma';
        if(modo==='todo'&&radioConFinal(mezcla))radioPintar(true);
        radioReloj=null;
        return;
      }
      radioIndice++;
      cola=radioSecuencia(mezcla,radioIndice);
      radioPintar();
    }
    const t=cola[radioPaso],guion=t.voz&&!t.propia;
    radioMostrar(t,radioPaso);
    const suena=radioOnda(t);
    if(guion&&!misma(t,cola[radioPaso-1]))turno=hablar(t);
    radioElemento('radioEstado').textContent=t.propia?'Tu turno de leer':suena||turno?.pendiente?
      (modo==='paso'?'Paso':radioPrueba?'Preescucha':'Al aire'):'Sin audio · Sigue la cinta';
    if(modo==='paso')return;
    // La música sigue a su tempo. Al acabar su última nota se espera a la voz si aún está hablando.
    const avanzar=()=>{
      if(token!==radioVersion)return;
      radioPaso++;
      siguiente();
    };
    if(t.lectura&&turno?.pendiente)turno.continuar=avanzar;
    else radioReloj=setTimeout(()=>{
      if(token!==radioVersion)return;
      if(guion&&!misma(t,cola[radioPaso+1])&&turno?.pendiente)turno.continuar=avanzar;
      else avanzar();
    },t.ms);
  }
  siguiente();
}
function radioMover(delta){
  const n=radioSecuencia(partida.obra.radio,radioIndice,radioPrueba).length;
  let p=radioCursor+delta;
  if(p<0&&radioIndice>0){radioElegir(radioIndice-1);p=radioSecuencia(partida.obra.radio,radioIndice).length-1}
  if(p>=n&&delta>0&&radioIndice<11){radioElegir(radioIndice+1);p=0}
  radioEmitir('paso',Math.max(0,Math.min(p,radioSecuencia(partida.obra.radio,radioIndice,radioPrueba).length-1)));
}
function radioSaludo(clave,persona){
  pararRadio();
  const linea=libro.capitulos.tren[0].planos.find(p=>p[0]===persona)[1];
  const texto=parent.pistaHoward?.(clave)||linea;
  radioElemento('radioEstado').textContent='Presentación';
  radioElemento('radioVoz').textContent=persona;
  radioElemento('radioLinea').textContent=texto;
}
function radioConFinal(mezcla){
  return mezcla.marcas.length===12&&mezcla.marcas.every(m=>!m.ensayo);
}
function radioUltimaPagina(mezcla){
  const patio=mezcla.marcas[11].eleccion==='TR12-B',golpes=mezcla.marcas[0].eleccion==='TR01-A';
  const sonido=golpes?'tus dos golpes, toc, toc':'el sonido de la hoja de papel que elegiste';
  const lugar=patio?'En el patio de la escuela':'En la azotea';
  return `<article class="radioLibroAbierto" aria-label="El final que escribieron Santiago y Vanessa">
    <section class="radioHoja">
      <h2>Cuando mamá se quedó sin palabras</h2>
      <svg class="radioAbrazo" viewBox="0 0 510 174" role="img" aria-label="Vanessa acerca a Santiago al micrófono. Los dos firman la última página.">
        <ellipse fill="#ffdfa2" cx="251" cy="100" rx="210" ry="68"/>
        <g stroke="#382839" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
          <g transform="translate(59 65) rotate(-6)">
            <path d="M45 26 78 -14M17 25V14H62v11" stroke-width="5" fill="none"/>
            <rect y="24" width="98" height="65" rx="11" fill="#ee754c"/>
            <rect x="6" y="30" width="86" height="51" rx="8" fill="#ffcc65"/>
            <circle cx="32" cy="55" r="20" fill="#19465a"/><path d="M23 48h18M20 55h24M23 62h18" stroke="#97d3c6"/>
            <path d="M60 39h25v11H60Z" fill="#fff7d7"/><circle cx="68" cy="66" r="6" fill="#397f8c"/><circle cx="82" cy="66" r="6" fill="#397f8c"/>
            ${golpes?'<g fill="#a43832"><path d="M15 3v-20l11 5"/><ellipse cx="10" cy="3" rx="6" ry="4"/><path d="M40 -5v-22l10 6"/><ellipse cx="35" cy="-5" rx="6" ry="4"/></g>':'<path d="M15 0Q27 -5 23 -30L51 -39Q52 -17 44 -10Z" fill="#fffced"/><path d="M-9 -8Q-2 -6 9 -9M4 -18h12" fill="none" stroke="#31778b"/>'}
          </g>
          <path d="M171 85Q145 1 228 8Q273 7 276 68L289 120Q243 139 151 113Z" fill="#7f4332"/>
          <path fill="#ac4966" d="M154 152Q159 91 214 94Q279 78 319 105Q355 112 360 152Z"/>
          <path d="M198 92q17 48 39 1Z" fill="#ffeeae"/>
          <g transform="rotate(12 223 62)">
            <path d="M182 53Q173 21 224 20Q273 21 263 67Q253 104 220 102Q181 99 182 53" fill="#f4bc98"/>
            <path d="M177 66Q158 20 197 13Q239 -5 260 24Q271 34 267 58L241 35Q227 49 211 49l5-9Q198 58 185 55Z" fill="#7f4332"/>
            <path d="M196 64q7 -10 15 0m24 0q7 -10 14 0M213 80q11 12 21 -1" fill="none"/>
            <path d="M191 73h8m49 0h8" stroke="#e88572" stroke-width="5"/>
          </g>
          <g transform="translate(281 54) rotate(-9)">
            <path d="M-31 96Q-22 59 0 63Q32 60 38 100Z" fill="#1b546c"/>
            <path d="M-11 70l13 22 13-20" fill="#f3a934"/>
            <path d="M-36 28Q-44 -7 0 -6Q43 -4 38 35Q35 69 4 69Q-35 69-36 28Z" fill="#ffbb77"/>
            <path d="M-38 38Q-46 20 -38 12L-46 10Q-38 -5 -21 -5L-23 -12Q2 -11 13 -5L27 -9Q43 -7 39 10L44 16Q42 25 31 23L21 13Q12 25 -14 23L-24 39Z" fill="#4c2b25"/>
            <path d="M-36 21H35" stroke="#214d59" stroke-width="7"/>
            ${[-13,15].map(x=>`<circle cx="${x}" cy="20" r="13" fill="#ffbb4b"/><circle cx="${x}" cy="20" r="8" fill="#146278"/><path d="M${x-4} 21l5 -5" stroke="#abf8ff" stroke-width="2.3"/><path d="M${x-6} 43q5 -9 12 0" fill="none"/>`).join('')}
            <path d="M-8 53q9 10 20 0" fill="none"/>
          </g>
          <path d="M332 116q18 -5 10 25q-21 -2 -17 -12q-12 -4 7 -13" fill="#f4bc98"/>
          <g fill="#68b8aa"><rect x="372" y="56" width="31" height="53" rx="15"/><path d="M364 91q0 39 24 29q23 0 23 -29m-23 29v31m-18 0h36M373 72h14m-14 10h14m-14 10h14" fill="none"/></g>
          <path d="M143 153H440" stroke="#78523d"/>
          <path d="M306 20c-7 -18 -32 -1 -5 19q33 -13 20 -26q-6 -4 -15 7Z" fill="#ed6753" stroke-width="2"/>
        </g>
      </svg>
      <p>La página estaba en blanco. Mamá volvió al micrófono al oír ${sonido}. Dejaste una pausa entre las ruedas. Sin ella, nadie habría oído el «ras, ras» de la semilla pidiendo tierra.</p>
    </section>
    <section class="radioHoja">
      <h2>${lugar}</h2>
      <div class="radioBrote">${radioDestino(patio)}</div>
      <p>${patio?'El boleto se convirtió en un cartel para el jardín de la escuela. ¡Mira la sombra que da el árbol que plantaste!':'El boleto se convirtió en una maceta. ¡La planta que sembraste ya llegó a la antena de la radio!'} Mamá te abraza y te pasa el lápiz. Esta vez firman juntos.</p>
      <strong class="radioFirma">Vanessa y Santiago</strong>
      <button onclick="escucharDecision('TR12','${mezcla.marcas[11].eleccion}')">▷ Volver a oír a Vanessa</button>
    </section>
  </article>`;
}
function radioDestino(patio){
  return `<svg viewBox="0 0 600 190" role="img" aria-label="${patio?'El árbol del patio de la escuela':'La enredadera de la azotea'}">
    <rect width="600" height="190" fill="#16506b"/><circle cx="482" cy="64" r="37" fill="#ffd786"/>
    <path d="M0 70h70v20h50V41h63v52h53v24h99V75h86v29h49V92h86V67h44v123H0Z" fill="#427986"/>
    <path d="M0 136h600v54H0Z" fill="${patio?'#66955a':'#bb7254'}"/>
    <g stroke="#18394b" stroke-linejoin="round" stroke-width="4">
    ${patio?`<path fill="#f9dda8" d="M37 137V72h154v65Z"/><path fill="#da5d4d" d="M17 78l95-53 98 53Z"/>
      <path fill="#245164" d="M94 136V89h39v47M52 92h22v20H52ZM151 92h22v20h-22Z"/>
      <ellipse cx="344" cy="155" rx="9" ry="6" fill="#af6740"/><g class="radioArbol">
      <ellipse cx="389" cy="162" rx="153" ry="17" fill="#234743" stroke="none" opacity=".5"/>
      <path d="M344 154V71m-1 47 45-49m-45 25-47-31" stroke="#683d31" stroke-width="15" fill="none"/>
      <path fill="#91c965" d="M267 83q-25-46 33-47 20-48 74-15 74-3 51 61-33 31-86 2-38 25-72-1Z"/></g>
      <path d="M437 149v19m64 -19v19M425 126h85v15h-85Z M420 146h96v9h-96Z" fill="#e3a25f"/>
      <path d="M210 151h123v22H210z" fill="#c65f42"/><path d="M265 151v-32"/>
      <path d="M222 101h84v31h-84Z" fill="#ffe3a1"/><text x="264" y="122" text-anchor="middle" font-size="15" stroke="none">ESCUELA</text>`:
      `<path d="M0 143h600M155 140V51h153v89M134 52h198l-30-20H166Z" fill="#e0ac71"/>
      <path d="M350 146V13m-52 14h101m-83 19h67M318 16v22m68-22v22" stroke="#f7d188"/>
      <ellipse cx="310" cy="123" rx="8" ry="6" fill="#af6740"/><g class="radioEnredadera">
      <path d="M305 131c108-27-15-52 39-84l31-17" fill="none" stroke="#b4da79" stroke-width="8"/>
      <path d="M324 120q-58-50-55-7 29 31 55 7M344 79q24-56 52-21-13 25-52 21M341 59q-41-60-48-13 15 27 48 13" fill="#91c965"/></g>
      <path d="M266 125h88l-9 42h-67Z" fill="#fcdd94"/><path d="m266 125 44 25 44-25" fill="none"/>
      <path d="M393 28q20-1 21 25l8 9h-42l6-9Z" fill="#ffc44c"/>`}
    </g></svg>`;
}
function radioPartitura(cola){
  radioElemento('radioPartitura').innerHTML=cola.map((t,i)=>`<button type="button" onclick="radioEmitir('paso',${i})" aria-label="Paso ${i+1} · ${esc(t.voz||radioTextoNota(t))} · ${t.ms} milisegundos">${t.voz?'✎ ':''}${esc(radioTextoNota(t))}<small>${t.ms} ms</small></button>`).join('');
}
function radioElegir(i){
  pararRadio();
  radioIndice=i;radioPaso=0;radioCursor=-1;radioPrueba=false;
  radioPintar();
}
function radioEditar(ajuste){
  pararRadio();
  partida.obra.radio=radioMontaje(libro,partida,{...ajuste,i:radioIndice});
  guardarHistoria();
  radioElegir(radioIndice);
}
function radioCambiar(k,x){
  const motivo=partida.obra.radio.marcas[radioIndice].motivo.slice();
  motivo[k]=x;
  for(let j=0;j<motivo.length;j++)if(motivo[j]==='='&&(!j||motivo[j-1]==='o'))motivo[j]='o';
  radioEditar({musica:'libre',motivo});
}
function radioOpciones(m,clave,titulo,id){
  const banco=libro.juegos.find(x=>x.id===id);
  const op=[['muestra','Muestra · '+banco.escenarios[15].nombre]];
  if(clave==='musica')op.push(['libre','Mi motivo · 8 pulsos']);
  for(const e of banco.escenarios)if(partida.creaciones[e.id])op.push([e.id,e.id+' · '+e.nombre]);
  return `<label>${titulo}<select onchange="radioEditar({${clave}:this.value})">${op.map(([x,s])=>`<option value="${x}"${x===(m[clave]||'muestra')?' selected':''}>${esc(s)}</option>`).join('')}</select></label>`;
}
function radioMesaMontaje(m,bancos){
  if(!bancos.length){
    if(radioIndice===11)return radioConFinal(partida.obra.radio)?
      '<b>La semilla encontró su estación</b><p>Puedes elegir el otro destino y escuchar una nueva despedida.</p>':
      '<b>La última página sigue en blanco</b><p>Termina los capítulos y elige la última parada para escuchar la despedida.</p>';
    return `${radioConFinal(partida.obra.radio)?'<button class="primario" id="radioDesenlace" onclick="radioElegir(11);radioEmitir()">Escuchar el desenlace →</button>':''}<b>Presentación de los invitados</b><p>Escucha a los invitados. Santiago, tú lees tus frases cuando aparezca «Tu turno de leer». Elige una marca del 2 al 11 para componer.</p>
      <div class="radioBtns">${[['Vanessa','vanessa'],['Germán','german'],['Carlos','carlos']].map(([nombre,clave])=>`<button onclick="radioSaludo('${clave}','${nombre}')">▶ ${nombre}</button>`).join('')}</div>`;
  }
  const opciones=m.motivo.map((x,k)=>`<select aria-label="Pulso ${k+1}" onchange="radioCambiar(${k},this.value)">${radioFichas.map(z=>`<option${x===z?' selected':''}${z==='='&&(!k||m.motivo[k-1]==='o')?' disabled':''}>${z}</option>`).join('')}</select>`).join('');
  return `<div class="radioElegir">${radioOpciones(m,'musica','Música',bancos[0])}${radioOpciones(m,'letra','Palabras',bancos[1])}</div>
    <div class="radioLetra"><b>Tu lectura</b><br>${m.texto.map(s=>esc(s)).join('<br>')}</div>
    <div class="radioBtns"><button onclick="radioEmitir('toma')">▶ Preescucha musical</button>
      <button onclick="radioEditar({musica:'libre'})" aria-pressed="${m.musica==='libre'}">Mi motivo</button></div>
    ${m.musica==='libre'?`<div class="radioMotivo">${opciones}</div><small>X golpe · o silencio · = sostener</small>
      <button onclick="radioEditar({musica:'libre',motivo:radioMotivo})">Motivo de muestra</button>`:
      '<small>Elige una toma ganada o arma ocho pulsos en «Mi motivo».</small>'}`;
}
function radioPintar(terminada=false){
  const mezcla=partida.obra.radio,m=mezcla.marcas[radioIndice],c=libro.capitulos.tren[radioIndice];
  const opciones=libro.elecciones[c.id],op=opciones.opciones.find(x=>x.id===m.eleccion);
  const estreno=radioConFinal(mezcla),reserva=radioReserva(mezcla,radioIndice);
  radioTermino=terminada&&estreno;
  radioElemento('radioCierre').textContent=radioTermino?'La última página que escribieron juntos':estreno?'Tu función está lista, Santiago':'Estudio de radio · Ensayo';
  const vista=reserva?paisaje('tren',0,partida.decisiones):radioIndice===11&&estreno?
    radioDestino(m.eleccion.endsWith('-B')):escenaCapitulo('tren',radioIndice,{[m.id]:m.eleccion});
  radioElemento('radioMesa').innerHTML=`<div class="radioMarcas" aria-label="Marcas del relato">${mezcla.marcas.map((x,j)=>
    `<button onclick="radioElegir(${j})" aria-label="${j+1} · ${radioReserva(mezcla,j)?'Ensayo':esc(libro.capitulos.tren[j].titulo)}" aria-pressed="${j===radioIndice}">${j+1}</button>`).join('')}</div>
    ${radioTermino?radioUltimaPagina(mezcla):''}
    <div class="radioDos"${radioTermino?' hidden':''}>
      <div class="radioTarjeta">
        <div class="radioFondo">${vista}</div>
        <div class="radioTexto"><b id="radioVoz">${reserva?'Ensayo':esc(op.voz)}</b><div id="radioLinea">${reserva?'Aquí escucharás la respuesta cuando elijas cómo sigue el cuento.':esc(op.replica)}</div></div>
        <div id="radioPartitura" aria-label="Sonidos y duración"></div>
        <small>○ silencio · ✎ texto · ms milisegundos. Toca una ficha para escuchar ese paso.</small>
      </div>
      <div class="radioTarjeta radioEditor">
        <div class="radioTitulo"><b>${radioIndice+1} · ${reserva?'Ensayo':esc(c.titulo)}</b>
          ${radioIndice<=Object.keys(partida.decisiones).length?`<button onclick="capituloVista(${radioIndice})">Ver capítulo</button>`:'<button onclick="capituloVista()">Seguir el cuento</button>'}</div>
        ${reserva?'':`<div><b>${esc(op.boton)}</b>${m.ensayo?' · muestra':''}</div>
        <small>${esc(op.efecto)}</small>`}
        ${radioMesaMontaje(m,opciones.bancos)}
      </div>
    </div>`;
  radioPartitura(radioSecuencia(mezcla,radioIndice));
}
function tallerRadio(){
  pararRadio();
  const mezcla=radioMontaje(libro,partida);
  partida.obra.radio=mezcla;
  const puedeElegir=!!partida.decisiones.TR11,final=radioConFinal(mezcla);
  guardarHistoria();
  pagina(`<div class="radioCabina">
    <div class="radioTitulo"><b id="radioCierre"></b>
      <span>${mezcla.tempo} pulsos por minuto · velocidad de la marca 9</span>
      <button class="${final?'':'primario'}" onclick="capituloVista()">${final?'Cambiar destino':puedeElegir?'Elegir destino':'Seguir el cuento'}</button>
    </div>
    <div class="radioBtns">
      <button class="primario" onclick="radioElegir(0);radioEmitir()">▶ ${final?'Escuchar mi función':'Desde el inicio'}</button>
      <button onclick="radioEmitir()">▶ Continuar</button><button onclick="pararRadio()">Ⅱ Pausa</button>
      <button onclick="radioMover(-1)">‹ Paso anterior</button><button onclick="radioMover(1)">Paso siguiente ›</button>
      <button onclick="radioEmitir('marca')">▶ Solo esta marca</button>
      <strong id="radioEstado" role="status">${final?'Estreno':'En ensayo'}</strong>
    </div>
    <div id="radioMesa"></div>
  </div>`);
  radioElegir(0);
  radioElemento('radioEstado').textContent=final?'Estreno':'En ensayo';
}
