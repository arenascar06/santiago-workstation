// The booth keeps player creations by ID and saves the mix as a snapshot.
function radioText(e,a){
  const may=s=>s.charAt(0).toUpperCase()+s.slice(1);
  const phrase=v=>may(v.join(' '))+'.';
  switch(e.id.slice(0,3)){
    case 'L01': return [phrase(a.grupos)];
    case 'L02': return a.impresion||e.datos.tiras.map(x=>x.join(''));
    case 'L03': return a.versos;
    case 'L04': return a.pagina.map(([s,t])=>s+' ('+t+')');
    case 'L05': return a.lineas.map(phrase);
    case 'L06': return a.lineas;
    case 'L07': return a.rutas.map(v=>v.join(' → '));
    case 'L08': return a.uniones.map(([x,j,y])=>j==='por eso'?may(x)+'. Por eso '+y.toLowerCase()+'.':phrase([x,j,y]));
    case 'L09': return a.tomas.map(phrase);
    case 'L10': return a.cuentos.map(phrase=>phrase.join(' '));
  }
}
function radioPattern(e,a){
  const d=e.datos,m=d.modo;
  let stepList,parts=1;
  switch(e.id.slice(0,3)){
    case 'R01':stepList=[...a.fila];break;
    case 'R02':stepList=(a.fuentes||d.bandejas.flatMap(k=>a.grupos[k])).map(x=>d.banco[x][2]);break;
    case 'R03':stepList=a.niveles;break;
    case 'R04':stepList=[...a.piezas.map(p=>d.caja[p]).join('')];parts=2;break;
    case 'R05':stepList=a.notas;break;
    case 'R06':
      stepList=a.notas||(m==='buscar'?d.tira.slice(a.desde-1,a.hasta):a.orden.flatMap((x,k)=>d.tiras[x].slice(k?1:0)));
      break;
    case 'R07':{
      const x=a.pañuelo||d.pañuelo,y=a.gorra||d.gorra,g=a.giros||0;
      stepList=[...x].map((z,k)=>[z==='X'?'toc':'o',y[(g+k)%x.length]==='X'?'tin':'o']);
      break;
    }
    case 'R08':{
      const marks=(v,k)=>Array.from({length:k+1},(_,i)=>i*v);
      const engines=a.marcas?[a.marcas]:a.motores?a.motores.map(([v,k])=>marks(v,k)):[marks(a.engranaje,d.pulsos)];
      stepList=Array.from({length:engines[0].at(-1)+1},(_,i)=>engines.map((t,k)=>t.includes(i)?(k?'tin':'toc'):'o'));
      parts=3;break;
    }
    case 'R09':stepList=[...a.forma].flatMap(x=>d.catalogo[x]);parts=2;break;
    case 'R10':
      stepList=a.efectos||a.toma||a.niveles||Array.from({length:d.pulsos},(_,k)=>d.silbido[k+1-a.entrada]||'o');
      break;
  }
  // A tied note never triggers a second attack.
  return {...radioTheme(stepList),partes:parts};
}
const radioMotif=['X','o','X','o','sol','mi','la','='];
const radioCards=['X','o','do','re','mi','fa','sol','la','si','toc','tin','fras','='];
function radioTheme(motif){
  const notes=[];
  for(const z of motif){
    if(z==='=')notes.at(-1).pulsos++;
    else notes.push({z,pulsos:1});
  }
  return {notas:notes,partes:1};
}
function radioTake(j,choice,creations){
  const ownItems=j.escenarios.filter(e=>creations[e.id]).map(e=>e.id);
  const assignment=typeof challengeChapter==='function'?challengeChapter(j.id):'';
  const initial=ownItems.includes(assignment)?assignment:ownItems[0]||'';
  const request=ownItems.includes(choice)||['muestra','libre'].includes(choice)?choice:initial;
  const e=j.escenarios.find(z=>z.id===request)||j.escenarios[15];
  const a=creations[request];
  if(a){
    try{if(boardTrain(e,a).ok)return {e,a,id:e.id,propias:ownItems}}catch{}
  }
  return {e:j.escenarios[15],a:j.escenarios[15].solucion,id:request==='muestra'?'muestra':'',propias:ownItems};
}
function radioAssembly(data,gameSave,setting={}){
  const preview=gameSave.obra.radio||{},creations=gameSave.creaciones||{};
  const marks=data.capitulos.tren.map(({id},i)=>{
    const options=data.elecciones[id],chosenItem=options.opciones.find(x=>x.id===gameSave.decisiones[id]);
    const option=chosenItem||options.opciones.find(x=>x.id===options.sugerida)||options.opciones[0];
    const m={id,eleccion:option.id,ensayo:!chosenItem};
    if(!options.bancos.length)return m;
    const oldValue=preview.marcas?.[i]||{},selector=i===setting.i?{...oldValue,...setting}:oldValue;
    const [r,l]=options.bancos.map(b=>data.juegos.find(j=>j.id===b));
    const mel=radioTake(r,selector.musica,creations),letter=radioTake(l,selector.letra,creations);
    const valid=Array.isArray(selector.motivo)&&selector.motivo.length===8&&selector.motivo.every((x,k,v)=>radioCards.includes(x)&&(x!=='='||k&&v[k-1]!=='o'));
    const motif=[...(valid?selector.motivo:radioMotif)];
    const music=selector.musica==='libre'?'libre':mel.id;
    return {...m,musica:music,letra:letter.id,motivo:motif,texto:radioText(letter.e,letter.a),
      patron:music==='libre'?radioTheme(motif):radioPattern(mel.e,mel.a)};
  });
  const tempo=marks[8].eleccion==='TR09-B'?108:72;
  const localChange=JSON.stringify(preview.marcas)!==JSON.stringify(marks);
  return {tempo,marcas:marks,version:(Number(preview.version)||0)+Number(localChange)};
}
// Players can rehearse music and readings without revealing the ending until they choose the final scenes.
function radioReserve(mix,k){
  return k>=9&&mix.marcas.slice(0,k+1).some(m=>m.ensayo);
}
function radioSequence(mix,k,only=false){
  const m=mix.marcas[k],op=book.elecciones[m.id].opciones.find(x=>x.id===m.eleccion),b=m.eleccion.endsWith('-B');
  const ms=60000/mix.tempo,queue=[];
  const choiceCue='choice.'+op.id;
  function note(z,pulses=1,vol=1,voice='',line='',cue){
    queue.push({z,ms:Math.round(pulses*ms),vol,voz:voice,linea:line,cue,propia:!!voice&&!cue});
  }
  function reading(voice,line,cue,echo=false){
    const duration=Math.max(1750,800+line.split(/\s+/).length*265);
    queue.push({z:'o',ms:duration,vol:0,voz:voice,linea:line,eco:echo,cue,propia:!cue,lectura:true});
  }
  function tap(pattern,vol=1,voice='',line='',cue){
    pattern.notas.forEach(x=>note(x.z,x.pulsos/pattern.partes,vol,voice,line,cue));
  }
  if(only&&m.patron){tap(m.patron);return queue}
  if(k===0){
    if(b)note('fras',1.5);
    else{note('toc');note('toc')}
    const [chapter,frame]=radioWithFinal(mix)?[book.capitulos.tren[11],1]:[book.capitulos.tren[0],4];
    reading(...chapter.planos[frame],'scene.'+chapter.id+'.'+frame);
    reading(op.voz,op.replica,choiceCue);
    return queue;
  }
  const reserve=radioReserve(mix,k);
  if(k===11){
    note('fras');note('o');
    note(b?'do':'tin');
    if(!reserve)reading(op.voz,op.replica,choiceCue);
    return queue;
  }
  // Only the wheel sounds change speed. The sound inside the package stays at a fixed rate.
  if(k===1||k===8||k===9&&!reserve){
    const line=k===1?'¡Ras, ras! ¿Qué hay en el paquete?':k===8?'¡Ras, ras! El ruido sigue igual.':'¡Ras, ras! La raíz roza el papel.';
    for(const ms of [270,390])queue.push({z:'ras',ms,vol:1,voz:'',linea:line});
  }
  // Cues belong to the chapter regardless of the selected take.
  switch(k){
    case 1:if(!b)reading('Germán','Suban al tren.','radio.board');break;
    case 2:note(b?'toc':'tin');break;
    case 4:
      note('o');
      if(b)note(['re','rrac'],2);
      else{note(['mi','rrac'],0.5);note('sol',0.5)}
      break;
    case 5:
      (b?['la','fa','re']:['re','fa','la']).forEach(z=>note(z,0.5));
      break;
    case 6:
      note('si',0.5);if(!b)note('o');note('la',0.5);
      reading('Vanessa',b?'No esperen.':'No, esperen.',b?'radio.leave':'radio.wait');
      break;
    case 7:
      for(let j=0;j<(b?4:2);j++)note(b?'tin':'poc',b?0.5:1,b?0.42:0.9);
      break;
    case 9:note('fras');if(!reserve)reading(op.voz,op.replica,choiceCue);break;
  }
  const elapsedTime=m.patron.notas.reduce((t,x)=>t+x.pulsos,0)*ms/m.patron.partes;
  const voiceActor=k===9&&!reserve?(b?'Vanessa':'La semilla'):'Santiago';
  // If a take is too long to fit under the line, play it in full between two lines.
  const join=elapsedTime<=Math.max(1800,m.texto[0].split(/\s+/).length*275)&&k!==1;
  if(!join)tap(m.patron);
  if(k===1&&b)reading('Vanessa','Ya viene el tren.','radio.arrival');
  m.texto.forEach((s,j)=>{
    if(j===0&&join){
      tap(m.patron,0.27,voiceActor,s);
      if(elapsedTime<1800)queue.push({z:'o',ms:Math.round(1800-elapsedTime),vol:0,voz:voiceActor,linea:s,propia:true});
    }else reading(voiceActor,s);
  });
  if(k===3)reading(b?'Todo el vagón':'Eco',m.texto.at(-1),null,!b);
  if(reserve)return queue;
  if(k===10){
    if(b)tap(radioTheme(radioMotif),0.23,op.voz,op.replica,choiceCue);
    else{
      const words=op.replica.split(' '),latest=words.pop();
      reading(op.voz,words.join(' '),'radio.beforePause');note('o');reading(op.voz,latest,'radio.afterPause');
    }
  }else if(k!==9)reading(op.voz,op.replica,choiceCue);
  return queue;
}
let radioIndex=0,radioStep=0,radioCursor=-1,radioClock,radioVersion=0,radioContext,radioTest=false;
let radioStartVoice=-1,radioTerm=false;
const radioPlaying=new Set();
const radioElement=id=>document.getElementById(id);
function stopRadio(){
  radioVersion++;
  if(radioStartVoice>=0){radioStep=radioStartVoice;radioStartVoice=-1}
  clearTimeout(radioClock);radioClock=null;
  for(const o of radioPlaying){o.onended=null;o.stop();o.disconnect()}
  radioPlaying.clear();
  if(typeof parent!=='undefined')parent.muteVoice?.();
  if(typeof document!=='undefined'&&radioElement('radioEstado'))radioElement('radioEstado').textContent='En pausa';
}
if(typeof window!=='undefined'&&window.addEventListener){
  window.addEventListener('blur',stopRadio);
  window.addEventListener('pagehide',stopRadio);
  window.document?.addEventListener('visibilitychange',()=>{if(document.hidden)stopRadio()});
}
function radioWave(t){
  const scale=['do','re','mi','fa','sol','la','si'];
  try{
    if(!radioContext)radioContext=new (window.AudioContext||window.webkitAudioContext)();
    const ac=radioContext;
    if(ac.state==='suspended')ac.resume().catch(()=>{});
    for(const sound of [t.z].flat()){
      if(!sound||sound==='o')continue;
      if(sound==='ras'&&ac.createBuffer){
        const paper=ac.createBuffer(1,Math.round(ac.sampleRate*.19),ac.sampleRate),pcm=paper.getChannelData(0);
        let previous=0;
        for(let i=0;i<pcm.length;i++){
          const x=i/pcm.length,noise=Math.random()-.5;
          previous=.76*previous+.24*noise;
          pcm[i]=previous*Math.sin(Math.PI*x)*(.65+.25*Math.sin(82*x));
        }
        const source=ac.createBufferSource();
        source.buffer=paper;source.connect(ac.destination);radioPlaying.add(source);
        source.onended=()=>{radioPlaying.delete(source);source.disconnect()};
        source.start();
        continue;
      }
      const hz=[262,294,330,349,392,440,494][scale.indexOf(sound)];
      const [f,end,wave]=hz?[hz,hz,'triangle']:({
        tin:[895,880,'sine'],toc:[335,105,'triangle'],poc:[176,70,'sine'],rrac:[167,90,'sawtooth'],
        zinn:[965,783,'triangle'],fras:[760,145,'sawtooth']
      })[sound]||[270,75,'sine'];
      const vol=(typeof sound==='number'?sound/4:0.75)*t.vol*(wave==='sawtooth'?0.052:0.26);
      const o=ac.createOscillator(),g=ac.createGain(),now=ac.currentTime+(t.demora||0),s=t.ms/1000*0.93;
      o.type=wave;o.frequency.setValueAtTime(f,now);o.frequency.exponentialRampToValueAtTime(end,now+s*0.52);
      g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(vol,now+0.018);g.gain.exponentialRampToValueAtTime(0.0001,now+s);
      o.connect(g);g.connect(ac.destination);radioPlaying.add(o);
      o.onended=()=>{radioPlaying.delete(o);o.disconnect();g.disconnect()};
      o.start(now);o.stop(now+s);
    }
    return true;
  }catch{return false}
}
function radioTextNote(t){
  return [t.z].flat().map(z=>z==='o'||z===0?'○':typeof z==='number'?'X'+z:z).join('+');
}
function radioShow(t,p){
  radioCursor=p;
  const title=radioElement('radioVoz'),phrase=radioElement('radioLinea');
  title.textContent=t.propia?'Santiago · Lee en voz alta':t.voz||(t.z==='ras'?'El paquete':'Banda del tren');
  phrase.textContent=(typeof trVerse==='function'?trVerse(t.linea):t.linea)||radioTextNote(t)+' · '+t.ms+' ms';
  phrase.classList.toggle('radioEco',!!t.eco);
  const cursor=radioElement('radioPartitura');
  cursor.querySelectorAll('[aria-current]').forEach(x=>x.removeAttribute('aria-current'));
  const note=cursor.children[p];
  if(note){
    note.setAttribute('aria-current','step');
    if(note.offsetLeft<cursor.scrollLeft||note.offsetLeft+note.offsetWidth>cursor.scrollLeft+cursor.clientWidth)cursor.scrollLeft=note.offsetLeft-20;
  }
}
function radioEmit(mode='todo',from){
  const preview=radioTest;
  stopRadio();
  if(radioTerm)radioPaint();
  radioTest=mode==='toma'||(mode==='paso'&&preview);
  if(preview||radioTest||mode==='marca')radioStep=0;
  if(Number.isInteger(from))radioStep=from;
  const token=radioVersion,mix=gameSave.obra.radio;
  let queue=radioSequence(mix,radioIndex,radioTest);
  if(radioStep>=queue.length)radioStep=0;
  radioScore(queue);
  let turn=null;
  const sameItem=(a,b)=>!!a?.cue&&a.cue===b?.cue;
  function speak(t){
    // Request only scripted takes. The player reads the lyrics selected in the editor.
    const voice={pendiente:true,continuar:null};
    const end=()=>{
      if(token!==radioVersion||!voice.pendiente)return;
      voice.pendiente=false;
      radioStartVoice=-1;
      voice.continuar?.();
    };
    if(!parent.playDialogue?.(t.cue,end))voice.pendiente=false;
    if(voice.pendiente)radioStartVoice=radioStep;
    return voice;
  }
  function localNext(){
    if(token!==radioVersion||!radioElement('radioMesa'))return;
    if(radioStep>=queue.length){
      radioStep=0;
      if(mode!=='todo'||radioIndex===11){
        radioElement('radioEstado').textContent=mode==='todo'?'Fin de la función':'Fin de la toma';
        if(mode==='todo'&&radioWithFinal(mix))radioPaint(true);
        radioClock=null;
        return;
      }
      radioIndex++;
      queue=radioSequence(mix,radioIndex);
      radioPaint();
    }
    const t=queue[radioStep],scriptData=t.cue;
    radioShow(t,radioStep);
    const playsSound=radioWave(t);
    if(scriptData&&!sameItem(t,queue[radioStep-1]))turn=speak(t);
    radioElement('radioEstado').textContent=t.propia?'Tu turno de leer':playsSound||turn?.pendiente?
      (mode==='paso'?'Paso':radioTest?'Preescucha':'Al aire'):'Sin audio · Sigue la cinta';
    if(mode==='paso')return;
    // Keep the music at its own tempo. After the last note, wait for any remaining speech.
    const localAdvance=()=>{
      if(token!==radioVersion)return;
      radioStep++;
      localNext();
    };
    if(t.lectura&&turn?.pendiente)turn.continuar=localAdvance;
    else radioClock=setTimeout(()=>{
      if(token!==radioVersion)return;
      if(scriptData&&!sameItem(t,queue[radioStep+1])&&turn?.pendiente)turn.continuar=localAdvance;
      else localAdvance();
    },t.ms);
  }
  localNext();
}
function radioMove(delta){
  const n=radioSequence(gameSave.obra.radio,radioIndex,radioTest).length;
  let p=radioCursor+delta;
  if(p<0&&radioIndex>0){radioChoose(radioIndex-1);p=radioSequence(gameSave.obra.radio,radioIndex).length-1}
  if(p>=n&&delta>0&&radioIndex<11){radioChoose(radioIndex+1);p=0}
  radioEmit('paso',Math.max(0,Math.min(p,radioSequence(gameSave.obra.radio,radioIndex,radioTest).length-1)));
}
function radioGreeting(fieldKey,person){
  stopRadio();
  const line=book.capitulos.tren[0].planos.find(p=>p[0]===person)[1];
  const text=parent.howardHint?.(fieldKey)||line;
  radioElement('radioEstado').textContent='Presentación';
  radioElement('radioVoz').textContent=person;
  radioElement('radioLinea').textContent=text;
}
function radioWithFinal(mix){
  return mix.marcas.length===12&&mix.marcas.every(m=>!m.ensayo);
}
function radioLastPage(mix){
  const yard=mix.marcas[11].eleccion==='TR12-B',hits=mix.marcas[0].eleccion==='TR01-A';
  const sound=hits?'tus dos golpes, toc, toc':'el sonido de la hoja de papel que elegiste';
  const place=yard?'En el patio de la escuela':'En la azotea';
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
            ${hits?'<g fill="#a43832"><path d="M15 3v-20l11 5"/><ellipse cx="10" cy="3" rx="6" ry="4"/><path d="M40 -5v-22l10 6"/><ellipse cx="35" cy="-5" rx="6" ry="4"/></g>':'<path d="M15 0Q27 -5 23 -30L51 -39Q52 -17 44 -10Z" fill="#fffced"/><path d="M-9 -8Q-2 -6 9 -9M4 -18h12" fill="none" stroke="#31778b"/>'}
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
      <p>La página estaba en blanco. Mamá volvió al micrófono al oír ${sound}. Dejaste una pausa entre las ruedas. Sin ella, nadie habría oído el «ras, ras» de la semilla pidiendo tierra.</p>
    </section>
    <section class="radioHoja">
      <h2>${place}</h2>
      <div class="radioBrote">${radioDestination(yard)}</div>
      <p>${yard?'El boleto se convirtió en un cartel para el jardín de la escuela. ¡Mira la sombra que da el árbol que plantaste!':'El boleto se convirtió en una maceta. ¡La planta que sembraste ya llegó a la antena de la radio!'} Mamá te abraza y te pasa el lápiz. Esta vez firman juntos.</p>
      <strong class="radioFirma">Vanessa y Santiago</strong>
      <button onclick="listenDecision('TR12','${mix.marcas[11].eleccion}')">▷ Volver a oír a Vanessa</button>
    </section>
  </article>`;
}
function radioDestination(yard){
  return `<svg viewBox="0 0 600 190" role="img" aria-label="${yard?'El árbol del patio de la escuela':'La enredadera de la azotea'}">
    <rect width="600" height="190" fill="#16506b"/><circle cx="482" cy="64" r="37" fill="#ffd786"/>
    <path d="M0 70h70v20h50V41h63v52h53v24h99V75h86v29h49V92h86V67h44v123H0Z" fill="#427986"/>
    <path d="M0 136h600v54H0Z" fill="${yard?'#66955a':'#bb7254'}"/>
    <g stroke="#18394b" stroke-linejoin="round" stroke-width="4">
    ${yard?`<path fill="#f9dda8" d="M37 137V72h154v65Z"/><path fill="#da5d4d" d="M17 78l95-53 98 53Z"/>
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
function radioScore(queue){
  radioElement('radioPartitura').innerHTML=queue.map((t,i)=>`<button type="button" onclick="radioEmit('paso',${i})" aria-label="Paso ${i+1} · ${esc(t.voz||radioTextNote(t))} · ${t.ms} milisegundos">${t.voz?'✎ ':''}${esc(radioTextNote(t))}<small>${t.ms} ms</small></button>`).join('');
}
function radioChoose(i){
  stopRadio();
  radioIndex=i;radioStep=0;radioCursor=-1;radioTest=false;
  radioPaint();
}
function radioEdit(setting){
  stopRadio();
  gameSave.obra.radio=radioAssembly(book,gameSave,{...setting,i:radioIndex});
  saveStory();
  radioChoose(radioIndex);
}
function radioChange(k,x){
  const motif=gameSave.obra.radio.marcas[radioIndex].motivo.slice();
  motif[k]=x;
  for(let j=0;j<motif.length;j++)if(motif[j]==='='&&(!j||motif[j-1]==='o'))motif[j]='o';
  radioEdit({musica:'libre',motivo:motif});
}
function radioOptions(m,fieldKey,title,id){
  const bench=book.juegos.find(x=>x.id===id);
  const op=[['muestra','Muestra · '+bench.escenarios[15].nombre]];
  if(fieldKey==='musica')op.push(['libre','Mi motivo · 8 pulsos']);
  for(const e of bench.escenarios)if(gameSave.creaciones[e.id])op.push([e.id,e.id+' · '+e.nombre]);
  return `<label>${title}<select onchange="radioEdit({${fieldKey}:this.value})">${op.map(([x,s])=>`<option value="${x}"${x===(m[fieldKey]||'muestra')?' selected':''}>${esc(s)}</option>`).join('')}</select></label>`;
}
function radioTableAssembly(m,benches){
  if(!benches.length){
    if(radioIndex===11)return radioWithFinal(gameSave.obra.radio)?
      '<b>La semilla encontró su estación</b><p>Puedes elegir el otro destino y escuchar una nueva despedida.</p>':
      '<b>La última página sigue en blanco</b><p>Termina los capítulos y elige la última parada para escuchar la despedida.</p>';
    return `${radioWithFinal(gameSave.obra.radio)?'<button class="primario" id="radioDesenlace" onclick="radioChoose(11);radioEmit()">Escuchar el desenlace →</button>':''}<b>Presentación de los invitados</b><p>Escucha a los invitados. Santiago, tú lees tus frases cuando aparezca «Tu turno de leer». Elige una marca del 2 al 11 para componer.</p>
      <div class="radioBtns">${[['Vanessa','vanessa'],['Germán','german'],['Carlos','carlos']].map(([name,fieldKey])=>`<button onclick="radioGreeting('${fieldKey}','${name}')">▶ ${name}</button>`).join('')}</div>`;
  }
  const options=m.motivo.map((x,k)=>`<select aria-label="Pulso ${k+1}" onchange="radioChange(${k},this.value)">${radioCards.map(z=>`<option${x===z?' selected':''}${z==='='&&(!k||m.motivo[k-1]==='o')?' disabled':''}>${z}</option>`).join('')}</select>`).join('');
  return `<div class="radioElegir">${radioOptions(m,'musica','Música',benches[0])}${radioOptions(m,'letra','Palabras',benches[1])}</div>
    <div class="radioLetra"><b>Tu lectura</b><br>${m.texto.map(s=>esc(typeof trVerse==='function'?trVerse(s):s)).join('<br>')}</div>
    <div class="radioBtns"><button onclick="radioEmit('toma')">▶ Preescucha musical</button>
      <button onclick="radioEdit({musica:'libre'})" aria-pressed="${m.musica==='libre'}">Mi motivo</button></div>
    ${m.musica==='libre'?`<div class="radioMotivo">${options}</div><small>X golpe · o silencio · = sostener</small>
      <button onclick="radioEdit({musica:'libre',motivo:radioMotif})">Motivo de muestra</button>`:
      '<small>Elige una toma ganada o arma ocho pulsos en «Mi motivo».</small>'}`;
}
function radioPaint(isFinished=false){
  const mix=gameSave.obra.radio,m=mix.marcas[radioIndex],c=book.capitulos.tren[radioIndex];
  const options=book.elecciones[c.id],op=options.opciones.find(x=>x.id===m.eleccion);
  const premiere=radioWithFinal(mix),reserve=radioReserve(mix,radioIndex);
  radioTerm=isFinished&&premiere;
  radioElement('radioCierre').textContent=radioTerm?'La última página que escribieron juntos':premiere?'Tu función está lista, Santiago':'Estudio de radio · Ensayo';
  const view=reserve?scenery('tren',0,gameSave.decisiones):radioIndex===11&&premiere?
    radioDestination(m.eleccion.endsWith('-B')):sceneChapter('tren',radioIndex,{[m.id]:m.eleccion});
  radioElement('radioMesa').innerHTML=`<div class="radioMarcas" aria-label="Marcas del relato">${mix.marcas.map((x,j)=>
    `<button onclick="radioChoose(${j})" aria-label="${j+1} · ${radioReserve(mix,j)?'Ensayo':esc(book.capitulos.tren[j].titulo)}" aria-pressed="${j===radioIndex}">${j+1}</button>`).join('')}</div>
    ${radioTerm?radioLastPage(mix):''}
    <div class="radioDos"${radioTerm?' hidden':''}>
      <div class="radioTarjeta">
        <div class="radioFondo">${view}</div>
        <div class="radioTexto"><b id="radioVoz">${reserve?'Ensayo':esc(op.voz)}</b><div id="radioLinea">${reserve?'Aquí escucharás la respuesta cuando elijas cómo sigue el cuento.':esc(op.replica)}</div></div>
        <div id="radioPartitura" aria-label="Sonidos y duración"></div>
        <small>○ silencio · ✎ texto · ms milisegundos. Toca una ficha para escuchar ese paso.</small>
      </div>
      <div class="radioTarjeta radioEditor">
        <div class="radioTitulo"><b>${radioIndex+1} · ${reserve?'Ensayo':esc(c.titulo)}</b>
          ${radioIndex<=Object.keys(gameSave.decisiones).length?`<button onclick="chapterView(${radioIndex})">Ver capítulo</button>`:'<button onclick="chapterView()">Seguir el cuento</button>'}</div>
        ${reserve?'':`<div><b>${esc(op.boton)}</b>${m.ensayo?' · muestra':''}</div>
        <small>${esc(op.efecto)}</small>`}
        ${radioTableAssembly(m,options.bancos)}
      </div>
    </div>`;
  radioScore(radioSequence(mix,radioIndex));
}
function workshopRadio(){
  stopRadio();
  const mix=radioAssembly(book,gameSave);
  gameSave.obra.radio=mix;
  const canChoose=!!gameSave.decisiones.TR11,final=radioWithFinal(mix);
  saveStory();
  pageData(`<div class="radioCabina">
    <div class="radioTitulo"><b id="radioCierre"></b>
      <span>${mix.tempo} pulsos por minuto · velocidad de la marca 9</span>
      <button class="${final?'':'primario'}" onclick="chapterView()">${final?'Cambiar destino':canChoose?'Elegir destino':'Seguir el cuento'}</button>
    </div>
    <div class="radioBtns">
      <button class="primario" onclick="radioChoose(0);radioEmit()">▶ ${final?'Escuchar mi función':'Desde el inicio'}</button>
      <button onclick="radioEmit()">▶ Continuar</button><button onclick="stopRadio()">Ⅱ Pausa</button>
      <button onclick="radioMove(-1)">‹ Paso anterior</button><button onclick="radioMove(1)">Paso siguiente ›</button>
      <button onclick="radioEmit('marca')">▶ Solo esta marca</button>
      <strong id="radioEstado" role="status">${final?'Estreno':'En ensayo'}</strong>
    </div>
    <div id="radioMesa"></div>
  </div>`);
  radioChoose(0);
  radioElement('radioEstado').textContent=final?'Estreno':'En ensayo';
}
