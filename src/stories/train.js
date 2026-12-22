// Paper Train. The draft stores only player decisions.
const trScale=['do','re','mi','fa','sol','la','si'];
let trAudio,trClock,trPanel;
const trVoices=new Set();
function stopTrain(){
  if(trClock!=null)clearTimeout(trClock);
  trClock=null;
  for(const voice of trVoices){voice.onended=null;voice.stop();voice.disconnect()}
  trVoices.clear();
  if(trPanel){trPanel.querySelectorAll('.sonando').forEach(x=>x.classList.remove('sonando'));trPanel=null}
}
if(typeof window!=='undefined'&&window.addEventListener){
  window.addEventListener('pagehide',stopTrain);
  window.addEventListener('blur',stopTrain);
  window.document?.addEventListener('visibilitychange',()=>{if(document.hidden)stopTrain()});
}
function trSound(n,duration){
  if(!trAudio||!n||['o','·','=','?'].includes(n))return;
  const hz=[261.63,293.66,329.63,349.23,392,440,493.88][trScale.indexOf(n)];
  const [startPoint,end,type]=hz?[hz,hz,'triangle']:({
    tin:[1050,960,'sine'],toc:[480,155,'triangle'],poc:[300,95,'sine'],
    rrac:[180,65,'sawtooth'],zinn:[980,830,'triangle'],fras:[540,130,'sawtooth']
  })[n]||[230,70,'sine'];
  const t=trAudio.currentTime,voice=trAudio.createOscillator(),g=trAudio.createGain();
  const s=duration/1000,vol=(typeof n==='number'?n/4:0.65)*(type==='sawtooth'?0.08:0.29);
  voice.type=type;voice.frequency.setValueAtTime(startPoint,t);voice.frequency.exponentialRampToValueAtTime(end,t+s*0.4);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+0.012);
  g.gain.exponentialRampToValueAtTime(0.0001,t+s);
  voice.connect(g);g.connect(trAudio.destination);
  trVoices.add(voice);voice.onended=()=>{trVoices.delete(voice);voice.disconnect();g.disconnect()};
  voice.start(t);voice.stop(t+s);
}
function trHear(btn,step){
  stopTrain();
  const panel=trPanel=btn.closest('.trAudio'),strip=JSON.parse(panel.dataset.tira);
  const stepList=panel.querySelectorAll('.trNota'),notice=panel.querySelector('output'),ms=+panel.dataset.tiempo;
  try{
    if(!trAudio)trAudio=new (window.AudioContext||window.webkitAudioContext)();
    if(trAudio.state==='suspended')trAudio.resume().catch(()=>notice.textContent='Sin audio');
  }catch{notice.textContent='Sin audio'}
  const startPoint=Number(panel.dataset.indice||0);
  let i=step<0?Math.max(0,startPoint-2):startPoint%strip.length;
  function pulse(){
    stepList.forEach((x,k)=>x.classList.toggle('sonando',i===k));
    if(i===strip.length){panel.dataset.indice=0;return}
    if(trAudio)notice.textContent=(i+1)+' / '+strip.length;
    let until=i+1;
    while(strip[until]==='=')until++;
    for(const note of [strip[i]].flat())trSound(note,ms*(until-i)*0.96);
    panel.dataset.indice=++i;
    if(!step)trClock=setTimeout(pulse,ms);
  }
  pulse();
}
function trEdit(obj){
  stopTrain();
  const sourceOrigin=document.activeElement,tab=sourceOrigin?.closest('.trenTab');
  const k=tab?[...tab.querySelectorAll('button,select')].indexOf(sourceOrigin):-1;
  setValue(obj);
  if(k>=0&&document.activeElement===document.body)document.querySelectorAll('.trenTab button,.trenTab select')[k]?.focus({preventScroll:true});
}

// Draw each image next to its control, including when restoring a draft.
const trStamps={
  pisada:'<path fill="#cb6941" d="M6 2h11l2 14 10 5v7H4l2-8Z"/><path d="M5 24h23M10 8h7M10 13h8M9 17h8"/>',
  aire:'<path d="M2 24Q12 -11 29 22M21 19l8 4 1-8" fill="none" stroke-dasharray="4 3"/>',
  cuadro:'<rect x="5" y="5" width="22" height="22" fill="#f3bd55"/>',
  estrella:'<path d="M16 2l4 9 10 1-8 7 3 10-9-5-9 5 3-10-8-7 10-1Z" fill="#ffbd39"/>',
  anillo:'<circle cx="16" cy="16" r="12" fill="#f59351"/><circle cx="16" cy="16" r="6" fill="#fff9df"/>',
  dientes:'<path d="M2 25l5-17 4 17 5-17 4 17 5-17 5 17" fill="#f5b449"/>',
  espiral:'<path d="M17 16c5 0 2-6-2-5-9 1-6 13 2 13 14 0 14-21-1-21C1 3 -2 21 9 28" fill="none"/>',
  rayas:'<path d="M3 24 12 6M11 24 20 6M19 24 28 6" stroke-width="4"/>',
  gota:'<path d="M16 2C14 8 5 14 6 20a10 10 0 0 0 20 0C26 14 18 8 16 2Z" fill="#72d7ee"/><path d="M11 20l2 4" stroke="white"/>',
  viento:'<path d="M4 11h13a4 4 0 1 0-4-4M2 16h24a4 4 0 1 0-4-4M6 21h12a4 4 0 1 1-4 5" fill="none"/>',
  bandera:'<path d="M7 30V3l21 6-21 6" fill="#ed5634"/>',
  pin:'<path d="M5 12a11 11 0 1 1 22 0Q27 19 16 30 5 19 5 12Z" fill="#ee8848"/><circle cx="16" cy="12" r="4" fill="#fffce8"/>',
  voz:'<rect x="11" y="2" width="10" height="18" rx="5" fill="#52c5b9"/><path d="M6 14a10 10 0 0 0 20 0M16 25v5M10 30h12" fill="none"/>'
};
function trStamp(type,art=trStamps[type==='paso'?'pisada':type]){
  return `<svg class="trSello" data-dibujo="${esc(type)}" viewBox="0 0 32 32" aria-hidden="true" stroke="#163d46" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`;
}
function trDog(name){
  if(!['Gorra','Pañuelo'].includes(name))return '';
  return trStamp(name,`<path d="M8 17Q5 5 17 6l6 8 7 1q1 7-10 8L14 30 6 27Z" fill="#c6834c"/><path d="M13 10C2 4 0 26 9 23Q14 21 13 10" fill="#7b4840"/><circle cx="19" cy="13" r=".9"/><circle cx="29" cy="16" r="2"/>
    ${name==='Gorra'?'<path d="M5 8Q10 -4 20 5l7 3Z" fill="#6acac3"/>':'<path d="M5 20l16 6-10 5-6-5Z" fill="#f45640"/>'}`);
}
function trHeight(floor,note){
  const level=trScale.indexOf(note)+1;
  const y=x=>31-4*x;
  return trStamp('altura',`<path d="${trScale.map((_,k)=>`M3 ${y(k+1)}h26`).join('')}" stroke="#a4855e" stroke-width="1"/>${floor?`<path d="M2 ${y(floor)}h28" stroke="#126676" stroke-width="3"/>`:''}${level?`<circle cx="16" cy="${y(level)}" r="4" fill="#ffb039"/>`:''}`);
}
function trWagon(letter){
  return trStamp('vagón',`<rect x="2" y="4" width="28" height="21" rx="3" fill="${({A:'#ffd361',B:'#90decd',C:'#e6accc',D:'#ffae7b'})[letter]||'#fffbe6'}"/><circle cx="8" cy="27" r="3"/><circle cx="24" cy="27" r="3"/><text stroke="none" x="16" y="20" font-size="16" fill="#163d46" text-anchor="middle">${esc(letter)}</text>`);
}

function boardTrain(e,a={}){
  const d=e.datos,id=e.id.slice(0,3),index=Number(e.id.slice(-2))-1,phase=Math.floor(index/5),m=d.modo;
  const itemList=x=>Array.isArray(x)?x:[],range=(n,startPoint=1)=>Array.from({length:n},(_,k)=>k+startPoint);
  const equal=(x,y)=>JSON.stringify(x)===JSON.stringify(y),unique=x=>[...new Set(x)];
  const bag=(x,y)=>equal([...x].sort(),[...y].sort()),count=(x,z)=>[...x].filter(t=>t===z).length;
  const fits=(x,y)=>x.every(z=>count(x,z)<=count(y,z)),changes=(x,y)=>x.filter((t,k)=>t!==y[k]).length;
  const firstEntry=(x,y)=>x.findIndex((t,k)=>!equal(t,y[k]))+1||Math.min(x.length,y.length)+1;
  const value=(x,n,ini=[])=>range(n,0).map(k=>itemList(x)[k]??ini[k]??'');
  const setAt=(x,k,z)=>x.map((v,j)=>j===k?z:v);
  const json=x=>JSON.stringify(x).replaceAll('&','&amp;').replaceAll("'",'&#39;').replaceAll('<','&lt;');
  const lesson=trWordplay(e),part=x=>lesson?.part?lesson.part(x):x;
  const keep=' translate="no"',spanish=keep+' lang="es"';
  const card=lesson?(id==='L02'||id==='L05'||id==='L06'?spanish:keep):'';
  const choice=id==='L04'?'':card;
  const notes=typeof parent!=='undefined'&&['en-US','pt-BR'].includes(parent.workshopLocale)&&id.startsWith('R')?keep:'';
  const button=(txt,obj,on,localHelp=txt,off=false,marker='')=>`<button type="button"${card} aria-label="${esc(String(localHelp))}"${on==null?'':' aria-pressed="'+!!on+'"'}${off?' disabled':''} onclick='trEdit(${json(obj)})'>${marker}${esc(part(txt))}</button>`;
  const sel=(title,op,v,changeTo,fixed=false,marker='')=>`<label class="trEl">${marker}<small>${esc(title)}</small>${fixed?`<strong${choice}>${esc(part(v))} · ${lesson?(parent.workshopLocale==='pt-BR'?'fixo':'fixed'):'fijo'}</strong>`:`<select aria-label="${esc(title)}" onchange="trEdit(JSON.parse(this.value))"><option disabled${op.includes(v)?'':' selected'}>Elegir</option>${op.map(x=>`<option value='${json(changeTo(x))}'${choice||(trScale.includes(x)?notes:'')}${v===x?' selected':''}>${esc(part(x))}</option>`).join('')}</select>`}</label>`;
  const row=(...x)=>`<div class="trFila">${x.flat().join('')}</div>`;
  const benchVisible=items=>`<div class="trTarjetas">${items.map(x=>`<span${card}>${esc(part(x))}</span>`).join('')}</div>`;
  const belt=(txt)=>`<div class="trCinta"${card}>${esc(txt)}</div>`;
  const audio=(title,notes,ms=380)=>!notes.length?'':`<div class="trAudio" role="group" aria-label="${esc(title)}" data-tira='${json(notes)}' data-tiempo="${ms}"><button type="button" onclick="trHear(this,false)">▶ ${esc(title)}</button><button type="button" onclick="trHear(this,-1)" aria-label="Paso anterior">‹</button><button type="button" onclick="trHear(this,1)" aria-label="Paso siguiente">Paso ›</button><button type="button" aria-label="Detener" onclick="stopTrain();this.closest('.trAudio').dataset.indice=0">■</button><output></output><div>${notes.map(x=>`<span class="trNota"${notes}>${esc((Array.isArray(x)?x.join('+'):x)===''?'·':Array.isArray(x)?x.join('+'):x)}</span>`).join('')}</div></div>`;
  function end(keys,guide,board,valid,error){
    const ok=!!valid&&bag(Object.keys(a),keys.split(' '));
    return {html:`<div class="trenTab" data-mesa="${id}"><div class="trGuia"><svg viewBox="0 0 104 50" aria-hidden="true"><g stroke="#183e45" stroke-width="2.4" stroke-linejoin="round"><path fill="#c94a3b" d="M6 36l8-12h46V9h26v27Z"/><path fill="#fabd60" d="M20 24V13l-4-5h17l-4 5v11M56 10l4-6h27l4 6Z"/><path fill="#fbf2d9" d="M66 15h14v10H66Z"/><path d="M2 46h98M38 27v6m6-6v6m6-6v6" fill="none"/><g fill="#448889"><circle cx="24" cy="38" r="7"/><circle cx="45" cy="38" r="7"/><circle cx="73" cy="36" r="9"/></g><path d="M24 38h21l28-2" stroke="#fff1bf"/></g></svg><span>${esc(lesson?.guide||guide)}</span></div>${board}</div>`,ok,mensaje:ok?'¡Listo para viajar!':error};
  }
  const squares=(name,n,op,et,marker=()=>'',ini=[],fixedItems=[])=>{
    const v=value(a[name],n,ini);
    return row(v.map((x,k)=>sel((k+1)+' · '+(et?.[k]??''),op,x,z=>({[name]:setAt(v,k,z)}),fixedItems.includes(k+1),marker(k,x))));
  };
  function wheel(name,line){
    return row(`<strong>${trDog(name)}${name}</strong>`,[...line].map((x,i)=>`<span class="trFicha" title="Pulso ${i+1}">${esc(x)}</span>`));
  }
  const switchDevice=(x,f,t)=>row(`<strong>${trDog(t)}${t}</strong>`,[...x].map((z,k)=>button((k+1)+' · '+z,f(setAt([...x],k,z==='X'?'o':'X').join('')),z==='X',t+' '+(k+1)+(z==='X'?' golpe':' silencio'))));
  const voice=k=>d.voz?.includes(k+1),pulses=x=>[...x].map((z,k)=>z==='X'?k+1:0).filter(Boolean);
  if(id==='R01'){
    const n=d.casillas||d.plano.length,v=typeof a.fila==='string'?a.fila:d.montaje||'o'.repeat(n);
    const pattern=d.plano||d.rastros?.map(t=>t==='pisada'?'X':'o').join('')||d.muestra?.repeat(d.vueltas);
    const goal=[d.rastros?.join(' · '),`${d.muestra} × ${d.vueltas} vueltas`,`Plano  ${d.plano}  ·  Un cambio`,`${d.golpes} golpes · Inicio ${d.inicio} · Fin ${d.fin} · Evita ${d.vetado}`][phase];
    const ok=pattern?v===pattern&&(!d.montaje||changes([...v],d.montaje)===d.cambios):
      /^[Xo]+$/.test(v)&&v.length===n&&count(v,'X')===d.golpes&&v[0]===d.inicio&&v.at(-1)===d.fin&&!v.includes(d.vetado);
    return end('fila','Toca X para un golpe y o para una pausa. Las fichas rojas son tu ritmo. Pruébalo con Marcha.',belt(goal)+
      row([...v].map((z,k)=>`<div class="trCol">${d.rastros?trStamp(d.rastros[k]):''}<small>${k+1}</small>${['X','o'].map(x=>button(x,{fila:setAt([...v],k,x).join('')},z===x,'Paso '+(k+1)+(x==='X'?' golpe':' silencio'))).join('')}</div>`))+audio('Marcha',[...v]),ok,
      pattern?'Revisa el paso '+firstEntry([...v],pattern)+'.':`Hay ${count(v,'X')} golpes. Revisa también los extremos y las parejas.`);
  }
  if(id==='R02'){
    const b=d.banco,f=itemList(a.fuentes),op=d.seleccion||Object.keys(b),g=a.grupos||{};
    const bench=row(op.map(x=>`<div class="trPapel"><b>${x} · ${b[x][2]}</b><small>${b[x][0]} · ${b[x][1]}</small><small>${trStamp(b[x][3])}${b[x][3]}</small></div>`));
    if(m==='bandejas'){
      const tab=row(d.tarjetas.map(x=>sel(x,d.bandejas,d.bandejas.find(y=>itemList(g[y]).includes(x)),y=>({
        grupos:Object.fromEntries(d.bandejas.map(z=>[z,[...itemList(g[z]).filter(w=>w!==x),...(z===y?[x]:[])] ]))
      }))));
      const ok=bag(Object.keys(g),d.bandejas)&&bag(Object.values(g).flat(),d.tarjetas)&&d.bandejas.every(k=>Array.isArray(g[k])&&g[k].every(x=>b[x]?.[0]===k));
      return end('grupos','Elige la bandeja de cada instrumento según su material.',bench+tab+audio('Timbres',d.tarjetas.map(x=>b[x][2])),ok,'Mira el material escrito debajo de cada sonido.');
    }
    const n=d.pasos||d.sellos?.length||d.originales.length;
    const guide=['Busca el instrumento que corresponde a cada sello.','', 'Cambia de material y conserva el golpe o el roce.',`Empieza por ${d.abre}. Usa todos sin repetir el mismo dos veces seguidas.`][phase];
    const ok=f.length===n&&f.every((x,k)=>op.includes(x)&&(m==='calcos'?b[x][3]===d.sellos[k]:m==='relevo'?
      b[x][0]!==b[d.originales[k]][0]&&b[x][1]===b[d.originales[k]][1]:x!==f[k-1]))&&(m!=='solo'||(f[0]===d.abre&&bag(unique(f),op)));
    return end('fuentes',guide,bench+squares('fuentes',n,op,d.sellos||d.originales,k=>d.sellos?trStamp(d.sellos[k]):'')+audio('Escuchar',value(f,n).map(x=>b[x]?.[2]||'')),ok,guide);
  }
  if(id==='R03'||id==='R10'&&m==='mezcla'){
    const take=id==='R10',n=d.golpes||d.trazos?.length||d.toma?.length||d.caja.length;
    const nv=itemList(a.niveles),v=value(nv,n,d.toma),op=take?[3,2,1,0]:[4,3,2,1];
    const goal=take?[...d.caja].map((z,k)=>z==='o'?0:voice(k)?d.con_voz:d.libre):d.trazos?.map(x=>x.length)||d.toma?.map((x,k)=>voice(k)?Math.min(x,d.tope):x);
    const guide=take?`En o marca 0. En X usa ${d.con_voz} con voz y ${d.libre} sin voz.`:[
      'Cuenta las rayas y elige la misma fuerza en cada columna.',`De ${d.inicio} a ${d.fin}, un nivel por paso.`,
      `Solo donde hay voz baja el volumen si pasa de ${d.tope}.`,`De ${d.inicio} a ${d.fin}. Una sola cima de ${d.altura} en el paso ${d.cima}. Sube o baja de uno en uno. Puedes repetir niveles.`][phase];
    const ok=nv.length===n&&nv.every(x=>op.includes(x))&&(goal?equal(nv,goal):nv[0]===d.inicio&&nv.at(-1)===d.fin&&
      nv.slice(1).every((z,k)=>m==='rampa'?z-nv[k]===Math.sign(d.fin-d.inicio):[0,k+1<d.cima?1:-1].includes(z-nv[k]))&&
      (m!=='ola'||nv[d.cima-1]===d.altura&&count(nv,d.altura)===1));
    return end('niveles',guide,(take?belt(d.texto):'')+row(v.map((z,k)=>`<div class="trCol"><small>${d.trazos?trStamp('abanico',Array.from(d.trazos[k],(_,i)=>`<path d="M16 29 16 3" transform="rotate(${(i-(d.trazos[k].length-1)/2)*22} 16 29)" stroke-width="3"/>`).join('')):''}${k+1} ${d.caja?.[k]||''}${voice(k)?' voz':''}</small>${op.map(x=>button(x,{niveles:setAt(v,k,x)},x===z,`Pulso ${k+1}, nivel ${x}`)).join('')}</div>`))+
      audio('Volumen',v),ok,goal?'Ajusta la columna '+firstEntry(v,goal)+'.':'Revisa cuánto cambia la fuerza entre dos golpes vecinos.');
  }
  if(id==='R04'){
    const pieces=Object.keys(d.caja),r=itemList(a.piezas??d.montaje),roll=x=>x.map(k=>d.caja[k]).join(''),z=roll(r);
    const n=d.riel?.length||d.pulsos*2||roll(d.montaje).length;
    const guide=['Copia el riel. X inicia, = alarga y o deja silencio. Dos casillas forman un pulso.',`Carga ${d.piezas} piezas con ${d.calladas} silencios en total.`,`Une dos tic en un tan para quitar el golpe de la casilla ${d.ataque_sobrante}.`,`Usa ${d.ataques} golpes y ${d.calladas} silencios. Empieza una nota larga en casilla par.`][phase];
    const valid=r.every(x=>pieces.includes(x))&&z.length===n&&(m==='calco'?z===d.riel:m==='unir'?
      d.montaje.some((x,k)=>x==='tic'&&d.montaje[k+1]==='tic'&&roll(d.montaje.slice(0,k)).length+2===d.ataque_sobrante&&equal(r,[...d.montaje.slice(0,k),'tan',...d.montaje.slice(k+2)])):
      count(z,'o')===d.calladas&&(m==='carga'?r.length===d.piezas&&fits(r,d.cajon):count(z,'X')===d.ataques&&[...z].some((x,k)=>k%2===1&&z.slice(k,k+2)==='X=')));
    const controls=m==='unir'?row(d.montaje.map((x,k)=>x==='tic'&&d.montaje[k+1]==='tic'?button(`Unir piezas ${k+1} y ${k+2}`,{piezas:[...d.montaje.slice(0,k),'tan',...d.montaje.slice(k+2)]}):''),button('Restaurar',{piezas:d.montaje})):
      row(pieces.map(x=>{const remaining=d.cajon?count(d.cajon,x)-count(r,x):null;
        return button(x+' '+d.caja[x]+(remaining==null?'':' × '+remaining),{piezas:[...r,x]},null,'Añadir '+x,remaining===0||z.length+d.caja[x].length>n)}));
    const assembly=m==='unir'?belt(r.join(' · ')):row('<small>Toca para quitar</small>',r.map((x,k)=>button(x,{piezas:r.filter((_,i)=>i!==k)},null,'Quitar pieza '+(k+1))));
    return end('piezas',guide,(d.riel?wheel('Riel',d.riel):'')+controls+assembly+wheel(z.length+' / '+n,z.padEnd(n,'·'))+audio('Tocar',[...z],280),valid,z.length!==n?'Completa el riel sin dejar huecos.':guide);
  }
  if(id==='R06'&&m==='buscar'){
    const n=d.motivo.length,i=a.desde,j=a.hasta;
    const ok=Number.isInteger(i)&&i>=1&&j===i+n-1&&j<=d.tira.length&&equal(d.tira.slice(i-1,j),d.motivo);
    return end('desde hasta','Escucha el modelo. Toca la primera nota de la tira donde coincidan las tres notas seguidas.',audio('Modelo',d.motivo)+
      row(d.tira.map((x,k)=>button((k+1)+' · '+x,{desde:k+1,hasta:k+n},k+1>=i&&k<j,'Empezar en '+(k+1),k+n>d.tira.length)))+audio('Tira',d.tira),ok,'Compara las tres notas seguidas con el modelo.');
  }
  if(id==='R06'&&m==='coser'){
    const v=itemList(a.orden),t=d.tiras,op=Object.keys(t);
    const ok=bag(v,op)&&v.every((x,k)=>op.includes(x)&&t[x][0]===(k?t[v[k-1]].at(-1):d.inicio))&&t[v.at(-1)].at(-1)===d.fin;
    const notes=v.flatMap((x,k)=>t[x]?.slice(k&&t[x][0]===t[v[k-1]]?.at(-1)?1:0)||[]);
    return end('orden',`Une todas las tiras desde ${d.inicio} hasta ${d.fin}. Las dos notas que se tocan deben ser iguales.`,
      row(op.map(x=>button(x+' · '+t[x].join(' '),{orden:[...v,x]},v.includes(x),'Añadir tira '+x,v.includes(x))))+
      row('Quitar',v.map((x,k)=>button(x+' ×',{orden:v.filter((_,j)=>j!==k)})))+audio('Canción',notes),ok,'Comprueba las uniones y los dos extremos de la canción.');
  }
  if(id==='R05'||id==='R06'){
    const v=itemList(a.notas),scale=d.escala||trScale,heights=x=>x.map(z=>scale.indexOf(z)+1);
    const p=heights(v),b=heights(d.frase||[]),model=d.frase||d.original||d.llamada;
    const n=d.pisos?.length||(d.tarjetas&&d.tarjetas.length+1)||d.pulsos||model.length;
    const guide=({pisos:'Busca el número de cada piso. Elige abajo la nota que lleve la bolita hasta la marca azul.',flechas:`Parte de ${d.salida}. Cada flecha sube o baja un piso. → repite.`,
      espejo:`Usa el piso ${d.eje} como espejo. Por cada paso arriba, baja uno desde el espejo.`,
      mudanza:`Empieza en ${d.salida} y copia los saltos de la melodía.`,
      reversa:'Toca la melodía de derecha a izquierda.',respuesta:`Parte de ${d.llamada?.at(-1)}, sube a una única cima y baja hasta ${d.llamada?.[0]}. Sin repetir notas seguidas.`})[m];
    const summit=p.indexOf(Math.max(...p));
    const ok=v.length===n&&p.every(x=>x>0)&&(m==='pisos'?equal(p,d.pisos):m==='flechas'?v[0]===d.salida&&d.tarjetas.every((x,k)=>p[k+1]-p[k]===count(x,'↑')-count(x,'↓')):
      m==='espejo'?p.every((x,k)=>x+b[k]===2*d.eje):m==='mudanza'?v[0]===d.salida&&p.every((x,k)=>x-b[k]===p[0]-b[0]):
      m==='reversa'?equal(v,[...model].reverse()):v[0]===model.at(-1)&&v.at(-1)===model[0]&&summit>0&&summit<n-1&&p.slice(1).every((x,k)=>k<summit?x>p[k]:x<p[k]));
    const captions=d.tarjetas?[d.salida,...d.tarjetas]:d.pisos?.map(x=>'Piso '+x)||d.frase;
    return end('notas',guide,(model?audio('Modelo',model):'')+belt(scale.map((x,k)=>(k+1)+' '+x).join('   ·   '))+
      squares('notas',n,scale,captions,(k,x)=>trHeight(d.pisos?.[k],x))+audio('Mi melodía',value(v,n)),ok,v.length<n||v.includes('')?'Faltan notas en tu melodía.':guide);
  }
  if(id==='R07'){
    const n=d.pulsos||d.pañuelo.length,g=a.giros||0,rowEmpty='o'.repeat(n);
    const x=d.pañuelo||(typeof a.pañuelo==='string'?a.pañuelo:rowEmpty);
    const y=m==='aro'?d.gorra.slice(g)+d.gorra.slice(0,g):d.gorra||(typeof a.gorra==='string'?a.gorra:rowEmpty);
    const marks=itemList(a.pulsos),together=pulses(x).filter(k=>y[k-1]==='X');
    let tab=d.guia?wheel('Guía',d.guia):'';
    tab+=m==='reparto'?switchDevice(x,z=>({pañuelo:z,gorra:y}),'Pañuelo'):wheel('Pañuelo',x);
    tab+=d.gorra?wheel('Gorra',y):switchDevice(y,z=>m==='reparto'?{pañuelo:x,gorra:z}:{gorra:z},'Gorra');
    if(m==='broches')tab+=row('<strong>Broches</strong>',range(n).map(k=>button(k,{pulsos:marks.includes(k)?marks.filter(x=>x!==k):[...marks,k]},marks.includes(k),'Broche '+k)));
    tab='<div class="trDuo">'+tab+'</div>';
    if(m==='aro')tab+=row('Giros a la izquierda',range(n,0).map(k=>button(k,{giros:k},a.giros===k)));
    const guide=['X es un golpe. Toca el número de cada columna donde los dos perros hagan X.','Toca la gorra para que los dos juntos copien la guía sin pisarse.',
      `Gira la gorra. Los dos deben sonar juntos solo en ${d.encuentros}.`,`Pon ${d.arriba} golpes arriba y ${d.abajo} abajo. Juntos solo en ${d.encuentros}. Sin columnas vacías.`][phase];
    const ok=x.length===n&&y.length===n&&/^[Xo]+$/.test(x+y)&&(m==='broches'?bag(marks,together)&&marks.length>0:
      m==='relevo'?[...x].every((z,k)=>count(z+y[k],'X')===+(d.guia[k]==='X')):equal(together,d.encuentros)&&
      (m==='aro'?Number.isInteger(a.giros)&&g>=0&&g<n:count(x,'X')===d.arriba&&count(y,'X')===d.abajo&&[...x].every((z,k)=>z==='X'||y[k]==='X')));
    return end(['pulsos','gorra','giros','pañuelo gorra'][phase],guide,tab+audio('Dúo',[...x].map((z,k)=>[z==='X'?'toc':'o',y[k]==='X'?'tin':'o'])),ok,m==='broches'?'Busca dos X en una misma columna.':guide);
  }
  if(id==='R08'){
    const tic=(x,n)=>audio('Reloj',range(n+1,0).map(k=>x.includes(k)?'X':'o'),145);
    if(m==='banderas'||m==='ajuste'){
      const n=d.meta||d.fijos[1],marks=itemList(a.marcas??d.cinta??[0,n]),set=[...marks].sort((a,b)=>a-b);
      const tab=row(range(n+1,0).map(k=>button(k,{marcas:set.includes(k)?set.filter(z=>z!==k):[...set,k].sort((a,b)=>a-b)},set.includes(k),'Bandera '+k,k===0||k===n,set.includes(k)?trStamp('bandera'):'<span class="trMastil"></span>')));
      const ok=marks[0]===0&&marks.at(-1)===n&&marks.every(Number.isInteger)&&marks.slice(1).every((x,k)=>x-marks[k]===marks[1])&&
        (d.cinta?marks.length===d.cinta.length&&changes(marks,d.cinta)===1:marks.length===d.pulsos+1&&marks[1]===d.engranaje);
      return end('marcas',d.cinta?'Quita una bandera y ponla en otra casilla. Deja todos los saltos iguales.':`Pon una bandera cada ${d.engranaje} casillas desde 0 hasta ${n}.`,tab+tic(set,n),ok,'Cuenta el espacio entre cada par de banderas.');
    }
    if(m==='cambio'){
      const g=a.engranaje,v=a.meta,ok=d.engranes.includes(g)&&g===d.inicial*(d.tempo==='doble'?0.5:2)&&v===g*d.pulsos;
      return end('engranaje meta',`El motor salta ${d.inicial} casillas. Cambia la velocidad a ${d.tempo} y calcula dónde caerá tras ${d.pulsos} saltos.`,
        row(sel('Casillas por salto',d.engranes,g,x=>({engranaje:x,meta:v})),sel('Meta',range(Math.max(...d.engranes)*d.pulsos),v,x=>({engranaje:g,meta:x})))+
        (d.engranes.includes(g)?tic(range(d.pulsos+1,0).map(x=>x*g),d.pulsos*g):''),ok,'Más velocidad significa menos casillas de espera. Multiplica el salto por el número de pulsos.');
    }
    const mot=itemList(a.motores),op=range(d.maximo-d.minimo+1,d.minimo);
    const tab=range(2,0).map(k=>{
      const v=value(mot[k],2),switchTo=(i,x)=>({motores:setAt(value(mot,2,[[],[]]),k,setAt(v,i,x))});
      return row('<b>Motor '+(k+1)+'</b>',sel('Casillas',d.engranes,v[0],x=>switchTo(0,x)),' × ',sel('Saltos',op,v[1],x=>switchTo(1,x)),' = '+(v[0]*v[1]||'?'))+
        (d.engranes.includes(v[0])&&op.includes(v[1])?tic(range(v[1]+1,0).map(x=>x*v[0]),v[0]*v[1]):'');
    }).join('');
    return end('motores',`Llega a ${d.meta} con dos motores de distinto salto.`,tab,mot.length===2&&mot.every(v=>itemList(v).length===2&&d.engranes.includes(v[0])&&op.includes(v[1])&&v[0]*v[1]===d.meta)&&mot[0][0]!==mot[1][0],'Busca dos multiplicaciones distintas que den '+d.meta+'.');
  }
  if(id==='R09'){
    const op=Object.keys(d.catalogo),goal=d.paquete?d.paquete.repeat(d.veces)+d.cierre:'';
    const n=d.vagones?.length||d.montaje?.length||(d.aventuras&&d.aventuras.length*2+1)||goal.length;
    const v=typeof a.forma==='string'?a.forma:d.montaje||'·'.repeat(n),pair=[...v].filter((_,k)=>k%2);
    const guide=['Elige una letra para cada vagón. Lee las tres notas de cada uno.',`Repite ${d.paquete}  ${d.veces} veces y termina con ${d.cierre}.`,`Repara un regreso de ${d.estribillo}. Los vagones pares quedan fijos.`,`Alterna ${d.estribillo} con las aventuras ${d.aventuras}. Usa todas sin repetir dos aventuras seguidas.`][phase];
    const ok=v.length===n&&[...v].every(x=>op.includes(x))&&(d.vagones?equal([...v].map(x=>d.catalogo[x]),d.vagones):d.paquete?v===goal:
      [...v].every((x,k)=>k%2||x===d.estribillo)&&(d.montaje?changes([...v],d.montaje)===1&&[...v].every((x,k)=>!(k%2)||x===d.montaje[k]):
      bag(pair,d.aventuras)&&pair.every((x,k)=>x!==pair[k-1])));
    const tab=row([...v].map((x,k)=>sel((k+1)+' '+(d.vagones?.[k].join(' ')||''),op,x,z=>({forma:setAt([...v],k,z).join('')}),!!d.montaje&&k%2,trWagon(x))));
    return end('forma',guide,belt(op.map(x=>x+' = '+d.catalogo[x].join(' ')).join('   ·   '))+tab+
      audio('Vagones',[...v].flatMap(x=>d.catalogo[x]||['·']),250),ok,v.includes('·')?'Hay vagones sin letra.':guide);
  }
  if(id==='R10'){
    if(m==='efectos'){
      const op=Object.keys(d.mesa),v=itemList(a.efectos),goal=d.marcas.map(x=>d.mesa[x]);
      return end('efectos','Escoge el sonido de cada dibujo.',belt(op.map(x=>x+' = '+d.mesa[x]).join('   ·   '))+
        squares('efectos',goal.length,Object.values(d.mesa),d.marcas,k=>trStamp(d.marcas[k]))+audio('Efectos',value(v,goal.length)),equal(v,goal),'Compara el dibujo '+firstEntry(value(v,goal.length),goal)+' con la leyenda.');
    }
    const n=d.pulsos,et=range(n,0).map(k=>voice(k)?'voz':'libre'),text=belt('Voz · '+d.texto);
    if(m==='montaje'){
      const i=a.entrada,v=d.silbido;
      return end('entrada','Elige el inicio del silbido. Necesitas '+v.length+' espacios seguidos sin voz.',text+audio('Silbido',v)+
        row(et.map((x,k)=>button((k+1)+' '+x,{entrada:k+1},k+1>=i&&k<i+v.length-1,'Iniciar silbido en '+(k+1),k+v.length>n)))+
        audio('Escena',et.map((x,k)=>v[k+1-i]||'o')),Number.isInteger(i)&&i>=1&&i+v.length-1<=n&&v.every((_,k)=>!voice(i+k-1)),'Busca un hueco donde el silbido no tape la voz.');
    }
    const v=itemList(a.toma),op=['o',...d.efectos,...d.escala],p=range(v.length,0).filter(k=>d.escala.includes(v[k]));
    const [x,y,z]=p.map(k=>d.escala.indexOf(v[k]));
    const ok=v.length===n&&v.every((x,k)=>op.includes(x)&&(x==='o')===voice(k))&&d.efectos.every(x=>v.includes(x))&&p.length===3&&p[2]===p[0]+2&&x<y&&z<y;
    return end('toma','Donde hay voz pon o. Usa toc y tin. Pon tres notas seguidas que suban y luego bajen.',text+
      squares('toma',n,op,et,k=>voice(k)?trStamp('voz'):'')+audio('Función',value(v,n)),ok,v.some((x,k)=>(x==='o')!==voice(k))?'Solo la voz necesita silencio.':'Junta tres notas con la más alta en el centro y añade ambos efectos.');
  }
  const may=s=>s.charAt(0).toUpperCase()+s.slice(1);
  const phrase=v=>may(v.map(x=>x||'___').join(' '))+'.';
  function changeTo(v,i,x){
    const j=v.indexOf(x),n=setAt(v,i,x);
    if(j>=0)n[j]=v[i];
    return n;
  }
  const rows=(v,n,m)=>itemList(v).length===n&&v.every(x=>itemList(x).length===m);
  if(id==='L01'){
    const n=d.bandejas.length,v=value(a.grupos,n),words=v.flatMap(x=>String(x).split(' ').filter(Boolean));
    const molds=trLexicon.MENSAJES[index].slice(0,n).map(x=>x.split('/'));
    const failure=v.findIndex((x,k)=>!molds[k].includes(x));
    const ok=itemList(a.grupos).length===n&&failure<0&&fits(words,d.fichas);
    const tab=v.map((x,k)=>row(`<b>${esc(d.bandejas[k])}</b>`,d.fichas.map(w=>button(w,{grupos:setAt(v,k,(x+' '+w).trim())},null,lesson?part(w):w+' en '+d.bandejas[k],count(words,w)>=count(d.fichas,w))),
      button('↶',{grupos:setAt(v,k,String(x).split(' ').slice(0,-1).join(' '))},null,'Quitar la última de '+d.bandejas[k],!x))).join('');
    return end('grupos','Añade palabras en cada fila y lee el sobre. Con ↶ recuperas la última palabra de una fila.',belt(lesson?lesson.sentence(v):phrase(v))+tab,ok,'Revisa la fila «'+d.bandejas[Math.max(failure,0)]+'» y el orden de sus palabras.');
  }
  if(id==='L02'){
    const n=d.tiras.length,g=value(a.golpes,n,[d.marca_inicial]),p=value(a.impresion,n);
    const data=d.tiras.map(t=>trLexicon.SILABAS.find(([w])=>w.normalize('NFD').replaceAll('\u0301','')===t.join('')));
    const marks=data.map(([,s])=>s.split('-').findIndex(x=>x.toUpperCase()===x)+1);
    const className=['aguda','llana','esdrújula'][d.tiras[0].length-marks[0]];
    const state=(hits,print)=>({golpes:hits,...(phase?{impresion:print}:{}),...(d.cajas?{caja:a.caja}:{})});
    const tab=d.tiras.map((t,k)=>{
      const w=t.join(''),op=[w,...[...w].flatMap((z,i)=>'aeiou'.includes(z)?[w.slice(0,i+1)+'\u0301'+w.slice(i+1)]:[]).map(x=>x.normalize('NFC'))];
      return row('<b>Golpe</b>',t.map((s,j)=>button(s,state(setAt(g,k,j+1),p),g[k]===j+1,'Palabra '+(k+1)+', sílaba '+s)),
        phase?sel('Impresión '+(k+1),op,p[k],x=>state(g,setAt(p,k,x))):'');
    }).join('')+(d.cajas?row(sel('Clase',d.cajas,a.caja,x=>({...state(g,p),caja:x}))):'');
    const ok=equal(a.golpes,marks)&&(!phase||itemList(a.impresion).length===n&&p.every((z,k)=>typeof z==='string'&&z.normalize('NFC')===data[k][0]))&&(!d.cajas||a.caja===className);
    return end(['golpes','golpes impresion','golpes impresion caja','golpes impresion'][phase],
      'Toca la sílaba que suena más fuerte.'+(phase?' Elige la palabra con tilde o sin ella.':'')+(n===2?' Compara desde el final.':''),tab,ok,
      !equal(a.golpes,marks)?'Di la palabra '+firstEntry(g,marks)+' despacio y escucha dónde cae el golpe.':'Revisa la tilde y cuenta desde el final.');
  }
  if(id==='L03'){
    const v=value(a.versos,4,phase===2?d.tiras:[]),mold=a.molde||d.moldes[0];
    const rhymes=v.map(x=>trLexicon.VERSOS.find(([r,...phrases])=>phrases.includes(x)&&x.endsWith(r))?.[0]);
    const ok=d.moldes.includes(a.molde)&&itemList(a.versos).length===4&&unique(v).length===4&&v.every(x=>d.tiras.includes(x))&&
      rhymes.every((x,k)=>x&&rhymes.every((y,j)=>(x===y)===(mold[k]===mold[j])))&&(phase!==2||changes(v,d.tiras)===2);
    const tab=benchVisible(d.tiras)+row(lesson?parent.workshopLocale==='pt-BR'?'Esquema':'Pattern':'Molde',d.moldes.map(x=>button(x,{molde:x,versos:v},mold===x)))+
      `<div class="trPoema">${v.map((x,k)=>sel((k+1)+' · '+mold[k],d.tiras,x,z=>({molde:mold,versos:changeTo(v,k,z)}))).join('')}</div>`;
    return end('molde versos','Elige versos en las cuatro listas. Las letras iguales piden la misma rima. '+(phase===2?'Intercambia solo dos versos.':'Si eliges un verso usado, los dos cambian de lugar.'),tab,ok,'Lee las últimas palabras de A y luego las de B. Cada pareja debe sonar distinta de la otra.');
  }
  if(id==='L04'){
    const dictionary=new Map(trLexicon.DOBLES.flatMap(([w,k,x,j,y])=>[[x,[w,k]],[y,[w,j]]]));
    const phrases=d.frases.map(x=>x.replace('___',a.tipo||'___')),n=d.pegados?4:2;
    const pageData=itemList(a.pagina??d.pegados),label=z=>pageData.find(t=>t?.[0]===z)?.[1]||'';
    const stamps=pageData.map(t=>t?.[1]);
    const ok=rows(a.pagina,n,2)&&(!d.tipos||d.tipos.includes(a.tipo))&&unique(pageData.map(x=>x[0])).length===n&&
      pageData.every(([z,k])=>phrases.includes(z)&&dictionary.get(z)?.[1]===k)&&fits(stamps,d.sellos)&&
      (d.pegados?d.pegados.filter(([z,k])=>label(z)!==k).length===2:unique(pageData.map(([z])=>dictionary.get(z)?.[0])).length===1&&unique(stamps).length===2);
    const type=d.tipos?row('Completa ambos huecos',d.tipos.map(x=>button(x,{tipo:x,pagina:d.frases.map((z,k)=>[z.replace('___',x),label(phrases[k])])},a.tipo===x))):'';
    const tab=phrases.map(z=>row(`<span class="trSentido">${lesson&&dictionary.has(z)?`<b${spanish}>${esc(dictionary.get(z)[0])}</b> `:''}${esc(z)}</span>`,sel('Sentido',phase===3?['Apartar',...d.sellos]:d.sellos,label(z),x=>({
      ...(d.tipos?{tipo:a.tipo}:{}),pagina:[...pageData.filter(t=>t?.[0]!==z),...(x==='Apartar'?[]:[[z,x]])]
    })))).join('');
    return end(d.tipos?'tipo pagina':'pagina',['Elige un sentido para cada frase.','Busca una palabra que sirva en ambas frases. Luego elige sus sentidos.','Corrige los dos sellos cambiados.','Pon sello solo a dos frases con una palabra en común y sentidos distintos.'][phase],
      type+tab,ok,pageData.length>n?'Aparta frases hasta quedarte con dos.':'Lee la frase completa para elegir lo que significa la palabra.');
  }
  if(id==='L06'){
    const signs=trLexicon.SIGNOS,op=Object.keys(signs),n=phase>=2?2:1;
    const tones=value(a.tonos,n),lines=value(a.lineas,n),dialogue=phase===2;
    const remove=s=>String(s).replace(/^—?[¿¡]?/,'').replace(/[?!.]$/,'');
    const parts=lines.map(remove),base=parts.map(s=>s||(!dialogue?d.texto:''));
    const text=(x,t)=>(dialogue?'—':'')+(signs[t]?.[0]||'')+x+(signs[t]?.[1]||'');
    const buildItem=(v,t)=>({tonos:t,lineas:v.map((z,k)=>text(z,t[k]))});
    const greeting={inicio:d.nombre+', '+d.texto,final:may(d.texto)+', '+d.nombre};
    const expected=dialogue?d.texto.split(/ (?=[A-ZÁÉÍÓÚ])/):base.map(()=>d.nombre?greeting[d.lugar]:d.texto);
    const ok=itemList(a.tonos).length===n&&itemList(a.lineas).length===n&&tones.every(t=>op.includes(t))&&
      (phase===3?tones[0]!==tones[1]:equal(tones,d.encargo))&&equal(a.lineas,buildItem(expected,tones).lineas);
    const words=d.texto.split(' ');
    const settings=d.nombre?row('Nombre',Object.keys(greeting).map(x=>button(greeting[x],buildItem([greeting[x]],tones),greeting[x]===parts[0]))):
      dialogue?row('Parte aquí',words.slice(1).map((x,k)=>button('│ '+x,buildItem([words.slice(0,k+1).join(' '),words.slice(k+1).join(' ')],tones),parts[1]?.startsWith(x+' '),'Cortar antes de '+x))):'';
    const tab=tones.map((t,k)=>row(`<b>${phase===3?'Voz '+(k+1):d.encargo[k]}</b>`,op.map(z=>button(signs[z][0]+'…'+signs[z][1],buildItem(base,setAt(tones,k,z)),z===t,signs[z].join(' '))),
      `<span class="trSentido"${card}>${esc(lines[k]||'___')}</span>`)).join('');
    return end('tonos lineas',['Elige los signos para leer con el tono que se pide.',`Pon a ${d.nombre} al ${d.lugar} y elige los signos del aviso.`,'Separa los dos turnos y elige los signos de cada uno.','Lee la misma frase con dos tonos distintos.'][phase],
      belt(d.texto)+settings+tab,ok,'Revisa dónde empieza y termina cada frase y cómo suena.');
  }
  // Keep fixed cards in place and swap duplicates within their row.
  const n=phase===3?2:1;
  function lanes(name,op,captions,ini=[],fixedItems=[],swap=false,read=null){
    const rows=range(n,0).map(k=>value(itemList(a[name])[k],op.length,ini));
    return rows.map((v,k)=>row(n>1?`<strong>${k+1}</strong>`:'',v.map((x,j)=>sel(captions[j],op[j],x,z=>({
      [name]:setAt(rows,k,swap?changeTo(v,j,z):setAt(v,j,z))
    }),fixedItems.includes(j+1),id==='L07'?trStamp('pin'):'')))+(read?belt(read(v)):'')).join('');
  }
  if(id==='L05'||id==='L09'){
    const voiceOwn=id==='L09',localField=voiceOwn?'tomas':'lineas',arr=itemList(a[localField]),op=d.ruedas||d.carriles;
    const ini=voiceOwn?d.toma||['','','',d.objeto]:d.inicio.map(x=>x==='libre'?'':x);
    const fixedItems=voiceOwn?[4]:d.fijas||[];
    const [s,g,adj,v]=trLexicon.EQUIPOS[index],[who,yo,other,obj]=trLexicon.PERSPECTIVAS[index];
    const quality=g==='f'?adj.replace(/o$/,'a'):adj,plural=x=>x+(x.endsWith('l')?'es':'s');
    const shapes=voiceOwn?[['Yo',yo,'mi',obj],[who,other,'su',obj]]:
      [[g==='m'?'el':'la',s,quality,v],[g==='m'?'los':'las',plural(s),plural(quality),v+'n']];
    const goal=voiceOwn?+(d.asiento==='externo'):+(d.meta==='plural');
    const ok=rows(arr,n,4)&&arr.every(r=>r.every((x,k)=>op[k].includes(x)&&(!fixedItems.includes(k+1)||x===ini[k]))&&
      (phase===3||!voiceOwn&&phase!==1?shapes.some(f=>equal(f,r)):equal(r,shapes[goal]))&&(phase!==2||changes(r,ini)===2))&&(n===1||!equal(...arr));
    const guide=voiceOwn?`${d.personaje} es quien actúa. ${['Habla en primera persona.','Cuenta desde fuera.','Corrige dos palabras. Voz '+(goal?'externa.':'propia.'),'Cuenta una vez desde dentro y otra desde fuera.'][phase]}`:
      ['Ajusta las palabras a las dos que están fijas.',`Transforma la frase a ${d.meta}.`,'Corrige dos palabras para que todas concuerden.','Haz una frase en singular y otra en plural.'][phase];
    return end(localField,guide,lanes(localField,op,voiceOwn?['Quién','Acción','De quién','Objeto']:['Artículo','Nombre','Cualidad','Acción'],ini,fixedItems,false,lesson?.sentence||phrase),
      ok,voiceOwn?'Revisa quién habla, qué hace y a quién pertenece el objeto.':'Comprueba si todas las palabras hablan de uno o de varios.');
  }
  if(id==='L07'){
    const routes=itemList(a.rutas),p=d.pines;
    const errorState=r=>d.diario.find(line=>{
      const w=line.slice(0,-1).split(' '),z=w.at(-1),jump=r.indexOf(w[2])-r.indexOf(z);
      if(w[0]==='Salí')return r[0]!==z;
      if(w[0]==='Terminé')return r.at(-1)!==z;
      if(w[0]==='Visité')return r.indexOf(w[1])>=r.indexOf(z);
      return jump<1||w.includes('justo')&&jump!==1;
    });
    const ok=rows(routes,n,p.length)&&routes.every(r=>bag(r,p)&&!errorState(r)&&(phase!==2||changes(r,d.inicio)===2))&&(n===1||!equal(...routes));
    const error=routes.map(r=>bag(itemList(r),p)&&errorState(r)).find(Boolean);
    return end('rutas',['Ordena las paradas según el diario.','Justo después significa que no hay paradas en medio.','Intercambia dos paradas para que el recorrido siga el diario.','Traza dos rutas distintas que cumplan todas las pistas.'][phase],
      benchVisible(d.pines)+belt((lesson?d.diario.map(lesson.clue):d.diario).join('   '))+lanes('rutas',p.map(()=>p),p.map((_,k)=>'Parada '+(k+1)),d.inicio,[],true),ok,
      error?lesson?lesson.clue(error):'Vuelve a leer esta pista. '+error:n===2?'Revisa que las rutas estén completas y sean distintas.':'Cada parada se visita una vez.');
  }
  if(id==='L08'){
    const [done,cause,surprise]=trLexicon.PUENTES[index],joints=itemList(a.uniones);
    const relations={porque:[done,cause],'por eso':[cause,done],aunque:[done,surprise],'después de que':[done,cause]};
    const goal=[['porque'],['por eso'],['aunque'],['porque','después de que']][phase];
    const ok=rows(joints,n,3)&&bag(joints.map(t=>t[1]),goal)&&joints.every(([x,z,y])=>d.tramos.includes(x)&&d.tramos.includes(y)&&d.bisagras.includes(z)&&equal([x,y],relations[z]));
    const read=([x,t,y])=>t==='por eso'?may(x||'___')+'. Por eso '+(y||'___').toLowerCase()+'.':phrase([x,t,y]);
    return end('uniones',['Cuenta un hecho y explica su causa.','Empieza por la causa y cuenta el resultado.','Cuenta lo que pasó a pesar de un obstáculo.','Cuenta dos veces lo mismo. Una vez explica el motivo y otra el orden.'][phase],
      benchVisible(d.tramos)+lanes('uniones',[d.tramos,d.bisagras,d.tramos],['Inicio','Enlace','Final'],[],[],false,read),ok,'Lee el enlace y comprueba qué parte debe ir primero.');
  }
  if(id==='L10'){
    const tales=itemList(a.cuentos),cards=d.tarjetas,ini=d.inicio||(d.fijas?[d.fijas[0],'',d.fijas[1]]:[]);
    const ok=rows(tales,n,3)&&tales.every(r=>r.every(x=>cards.includes(x))&&
      trLexicon.CUENTOS.some(([p,x,y,z])=>p===r[0]&&[x,y].includes(r[1])&&z===r[2])&&
      (!d.fijas||equal([r[0],r[2]],d.fijas))&&(phase!==2||changes(r,d.inicio)===1))&&
      (n===1||tales[0].every((x,k)=>(x===tales[1][k])===(k!==1)));
    return end('cuentos',['Abre las listas y ordena las tres tarjetas del cuento.','Elige una idea que conecte principio y final.','Cambia una tarjeta que se escapó de otro cuento.','Mismo problema y mismo final. Cuenta dos ideas distintas que lo resuelvan.'][phase],
      benchVisible(cards)+lanes('cuentos',[cards,cards,cards],['Problema','Idea','Resultado'],ini,d.fijas?[1,3]:[],false,v=>v.map(x=>x||'___').join(' ')),ok,
      'Busca la idea que resuelve ese problema y explica el final.');
  }
}

// Vocabulary and semantic relationships authored for Paper Train.
const trLexicon={
  MENSAJES:[
    ["la carta","vuela"],
    ["el tren","silba"],
    ["un perro","salta"],
    ["Vanessa","canta"],
    ["mi biplano","tiembla"],
    ["Germán","cuida","un paquete"],
    ["la gota","moja","mi mapa"],
    ["Santiago","dibuja","dos vías"],
    ["la cometa","roza","el techo"],
    ["un sabueso","olfatea","tus cartas"],
    ["la niña","abre","una ventana","abren"],
    ["los perros","oyen","tres notas","oye"],
    ["el farol","alumbra","dos rieles","alumbran"],
    ["las nubes","tapan","mi hangar","tapa"],
    ["mi amiga","enciende","la radio","encienden"],
    ["Vanessa/Germán","firma/sella","un boleto","al amanecer"],
    ["Carlos/Santiago","lleva/trae","mi mochila","por la tarde"],
    ["Vanessa/Germán","manda/recibe","una postal","cada lunes"],
    ["Santiago/Carlos","pinta/dibuja","un ala","en casa"],
    ["Vanessa/Germán","esconde/encuentra","dos gorras","en el taller"]
  ],
  SILABAS:[
    ["motor","mo-TOR"],
    ["cartero","car-TE-ro"],
    ["trenecito","tre-ne-CI-to"],
    ["ventana","ven-TA-na"],
    ["caracol","ca-ra-COL"],
    ["vagón","va-GÓN"],
    ["lápiz","LÁ-piz"],
    ["teléfono","te-LÉ-fo-no"],
    ["pared","pa-RED"],
    ["maleta","ma-LE-ta"],
    ["túnel","TÚ-nel"],
    ["compás","com-PÁS"],
    ["cámara","CÁ-ma-ra"],
    ["papel","pa-PEL"],
    ["salchicha","sal-CHI-cha"],
    ["andén","an-DÉN"],
    ["hélice","HÉ-li-ce"],
    ["cartel","car-TEL"],
    ["música","MÚ-si-ca"],
    ["árbol","ÁR-bol"]
  ],
  VERSOS:[
    ["ón","Tose de frío el vagón","Salta un botón","Duerme el buzón"],
    ["ana","Un ala toca mi ventana","Baila la cola de una rana","Se despereza la mañana"],
    ["ero","Llega de puntas el cartero","Pasa volando un sombrero","Silba el viento pasajero"],
    ["el","Tiemblan las vías de papel","Huele la noche a canela y miel","Guardo una nube en mi mantel"],
    ["eta","Sale de viaje una cometa","Canta una vieja bicicleta","Sueña con mares la maleta"],
    ["al","Suspira un farol de metal","Un perro lame el cristal","Vuela una carta sin postal"],
    ["ía","Ríe de lejos la vía","Se estira el día","Una campana desafía al tranvía"],
    ["ar","Sale una voz a pasear","Toca su tambor el mar","Un avión aprende a nadar"],
    ["ino","Dobla la esquina el camino","Baila de lado un molino","Ladra en la radio un vecino"],
    ["ola","Se enreda una cuerda en mi cola","Corre la tinta como una ola","Va por el cielo una farola"],
    ["ado","Guiña un ojo el tejado","Un papel vuela doblado","Cae un silencio azulado"],
    ["or","Asoma la voz del motor","Se despierta un rumor","Una gota pierde el color"],
    ["una","Tiende una cuerda la luna","Una pluma mece su cuna","Nadan las nubes en la laguna"],
    ["ente","Enciende las luces el puente","Mira el piloto de frente","Sopla la noche de repente"],
    ["illa","Se duerme el tren en la orilla","Una nota hace cosquillas en mi silla","Pinta la lluvia una mejilla"]
  ],
  DOBLES:[
    ["banco","asiento","Me senté en el banco del andén.","entidad financiera","Depositamos dinero en el banco."],
    ["hoja","parte de una planta","Una hoja cayó del árbol.","papel","Escribí en una hoja del cuaderno."],
    ["cola","parte del cuerpo","El perro menea la cola.","fila","Hice cola para comprar un boleto."],
    ["copa","vaso con pie","Llené la copa de jugo.","parte alta de un árbol","El nido está en la copa del roble."],
    ["llave","pieza para abrir","Giré la llave en la cerradura.","grifo","Cerré la llave del agua."],
    ["ratón","animal","El ratón escondió su queso.","accesorio de computadora","Hice clic con el ratón."],
    ["pico","parte de un ave","El loro abrió el pico.","cima","Había nieve en el pico de la montaña."],
    ["carta","mensaje","El cartero entregó una carta con noticias.","menú","El mesero trajo la carta de postres."],
    ["planta","vegetal","Regué la planta del patio.","piso de un edificio","El estudio está en la tercera planta."],
    ["cabeza","parte del cuerpo","Llevo una gorra en la cabeza.","primer puesto","El tren va a la cabeza de la carrera."],
    ["ojo","órgano de la vista","El piloto me guiñó un ojo.","abertura","Pasé hilo por el ojo de la aguja."],
    ["brazo","parte del cuerpo","El piloto alzó el brazo.","soporte del asiento","Dejé la taza en el brazo del sillón."],
    ["estrella","astro","Vimos una estrella en el cielo.","artista célebre","La estrella de la radio firmó autógrafos."],
    ["pie","parte del cuerpo","Me puse un zapato en cada pie.","base","Mi hangar queda al pie del monte."],
    ["ala","parte de un avión","Revisé el ala del biplano.","sector de un edificio","El taller ocupa el ala norte del museo."],
    ["cabo","extremo","Até un cabo de la cuerda al buzón.","tierra que entra en el mar","La costa se alarga hasta el cabo."],
    ["cinta","tira de tela","Hice un lazo de cinta roja.","soporte de grabación","Rebobiné la cinta de la entrevista."],
    ["sierra","herramienta","Corté una tabla con la sierra.","cadena de montañas","Sobrevolé la sierra nevada."],
    ["cuadro","pintura","El artista firmó un cuadro al óleo.","tabla de datos","Ordené los horarios en un cuadro de filas y columnas."],
    ["botón","cierre de ropa","Cosí un botón al abrigo.","mando","Pulsé el botón de grabar."]
  ],
  EQUIPOS:[
    ["perro","m","negro","ladra"],
    ["cometa","f","rojo","vuela"],
    ["sobre","m","amarillo","llega"],
    ["carta","f","perdido","aparece"],
    ["biplano","m","viejo","despega"],
    ["gota","f","pequeño","tiembla"],
    ["boleto","m","blanco","brilla"],
    ["rueda","f","nuevo","gira"],
    ["mensajero","m","cansado","descansa"],
    ["bocina","f","dorado","suena"],
    ["sombrero","m","roto","cae"],
    ["campana","f","plateado","repica"],
    ["mapa","m","doblado","pesa"],
    ["nube","f","oscuro","avanza"],
    ["túnel","m","largo","termina"],
    ["barco","m","ligero","flota"],
    ["pluma","f","mojado","gotea"],
    ["pañuelo","m","azul","ondea"],
    ["maleta","f","vacío","rebota"],
    ["sello","m","morado","destaca"]
  ],
  PUENTES:[
    ["La carta se mojó","cayó al río","la funda era de plástico"],
    ["El tren se detuvo","llovía muy fuerte","aún tenía energía"],
    ["El perro ladró","oyó un ruido","estaba medio dormido"],
    ["La cometa bajó","cesó el viento","la cuerda seguía tensa"],
    ["La radio calló","se agotaron las pilas","el piloto quería más música"],
    ["El farol se apagó","se acabó el aceite","la noche apenas empezaba"],
    ["La gorra voló","sopló una ráfaga","estaba bien ajustada"],
    ["El mapa se rompió","lo estiré demasiado","era de papel grueso"],
    ["La rueda patinó","había hielo","giraba despacio"],
    ["La campana sonó","tiré de la cuerda","tenía una grieta"],
    ["El piloto se abrigó","hacía frío","ya era primavera"],
    ["La nota se borró","la froté con la manga","la tinta parecía seca"],
    ["El techo tembló","pasó el tren","era de madera fuerte"],
    ["La cabina se iluminó","salió el sol","seguía nublado"],
    ["El motor arrancó","lo reparó la mecánica","era muy viejo"],
    ["La valija se abrió","falló el cierre","tenía dos correas"],
    ["El gato despertó","sonó el silbato","dormía profundamente"],
    ["La vía brilló","la pulimos","había poca luz"],
    ["El ensayo terminó","se acabó la cinta","faltaba una canción"],
    ["La voz llegó al andén","encendimos el altavoz","había mucho ruido"]
  ],
  PERSPECTIVAS:[
    ["La semilla","estiro","estira","raíz"],
    ["Vanessa","leo","lee","carta"],
    ["Carlos","afino","afina","guitarra"],
    ["Carlos","abro","abre","bolsa"],
    ["Santiago","dibujo","dibuja","avión"],
    ["Vanessa","enciendo","enciende","radio"],
    ["Carlos","toco","toca","tambor"],
    ["Germán","llevo","lleva","correo"],
    ["Santiago","miro","mira","boleto"],
    ["Santiago","suelto","suelta","cometa"],
    ["Carlos","escucho","escucha","canción"],
    ["Germán","reviso","revisa","motor"],
    ["Vanessa","busco","busca","gorra"],
    ["Vanessa","cierro","cierra","libreto"],
    ["Santiago","doblo","dobla","papel"],
    ["Vanessa","preparo","prepara","micrófono"],
    ["Germán","sacudo","sacude","pañuelo"],
    ["Carlos","escribo","escribe","melodía"],
    ["Santiago","pinto","pinta","vagón"],
    ["Germán","cuento","cuenta","historia"]
  ],
  CUENTOS:[
    ["La semilla no tenía dónde crecer.","Santiago la plantó y la regó.","Santiago le preparó una maceta con tierra.","De la tierra salió un brote."],
    ["El farol perdió la luz.","Una luciérnaga entró por la rejilla.","El piloto colgó una luna de papel luminoso.","El andén volvió a brillar."],
    ["El silbato perdió una nota.","Un mirlo le prestó su voz.","Carlos sopló en una botella.","Volvieron a oírse las tres notas."],
    ["La cometa quedó en el tejado.","Un soplo de viento la soltó.","Una escoba le dio un empujón.","El cielo recuperó su cometa."],
    ["La lluvia borró el nombre del sobre.","El piloto reconoció la dirección por el dibujo.","La cartera recordó la calle de memoria.","La carta encontró su buzón."],
    ["El perro de la gorra tiritaba.","Su amigo compartió el pañuelo.","Una gata le tejió un abrigo.","El perrito entró en calor."],
    ["Dos cuerdas formaban un nudo enorme.","Una araña separó los hilos.","Un marinero aflojó el lazo.","Cada cuerda volvió a bailar por su lado."],
    ["La locutora se quedó sin voz.","El piloto leyó el libreto.","Un loro recitó el cuento de memoria.","La función siguió en la radio."],
    ["La lluvia se llevó el puente de juguete.","Dos lápices unieron las orillas.","Una regla hizo de pasarela.","Los muñecos cruzaron el río."],
    ["El viento partió el mapa en dos.","Un caracol pegó las mitades con su baba.","La cartera cosió los bordes.","El mapa volvió a mostrar la ruta completa."],
    ["La rueda del carrito chirriaba.","El piloto le puso aceite.","Un perro trajo otra rueda y la cambiaron.","El carrito rodó en silencio."],
    ["La fila del correo se aburría.","Vanessa inventó adivinanzas.","Carlos repartió tambores de cartón.","La espera se convirtió en fiesta."],
    ["Al cuentista se le acabó la tinta.","Un pulpo llenó el tintero.","El piloto le prestó un lápiz.","El cuentista escribió otra página."],
    ["El cachorro no podía dormir.","Carlos tocó una nana.","Su amigo le contó ovejas al oído.","El cachorro empezó a roncar."],
    ["Desde el andén nadie veía al piloto.","El piloto agitó un pañuelo rojo.","El piloto encendió las luces del avión.","Todos vieron al piloto y saludaron."],
    ["El cuaderno no tenía título.","Una niña le puso el nombre de su barrio.","El cartero eligió el nombre de una nube.","La portada estrenó letras doradas."],
    ["El coro olvidó la letra.","Una voz susurró el primer verso.","El piloto desplegó la letra en una pancarta.","Todos cantaron la canción completa."],
    ["La puerta del hangar se atascó.","El mecánico quitó la piedra del riel.","Dos perros empujaron con el lomo.","La puerta se abrió de par en par."],
    ["Un charco rodeó la casita del sello.","Una esponja bebió el agua.","El sol secó el patio.","El sello salió sin mojarse."],
    ["Los músicos tenían hambre.","Un panadero les regaló panecillos.","La cartera repartió mandarinas.","Los músicos volvieron al ensayo con la barriga llena."],
    ["El reloj del andén se paró.","El piloto le dio cuerda.","La relojera ajustó un engranaje.","Las agujas volvieron a caminar."]
  ],
  SIGNOS:{"aviso":["","."],"pregunta":["¿","?"],"asombro":["¡","!"]}
};

// Keep control values in Spanish. Each row follows the same pieces, in the
// same order, as MENSAJES, PERSPECTIVAS or VERSOS above.
const trMessages=[
 ['the letter flies','a carta voa'],
 ['the train whistles','o trem apita'],
 ['a dog jumps','um cachorro pula'],
 ['Vanessa sings','Vanessa canta'],
 ['my biplane shakes','meu biplano treme'],
 ['Germán guards a package','Germán protege um pacote'],
 ['the drop wets my map','a gota molha meu mapa'],
 ['Santiago draws two tracks','Santiago desenha duas ferrovias'],
 ['a kite brushes the roof','a pipa roça o telhado'],
 ['a hound sniffs your letters','um cão fareja suas cartas'],
 ['the girl opens a window open','a menina abre uma janela abrem'],
 ['the dogs hear three notes hears','os cães ouvem três notas ouve'],
 ['the lamp lights two rails light','o lampião ilumina dois trilhos iluminam'],
 ['the clouds cover my hangar covers','as nuvens cobrem meu hangar cobre'],
 ['my friend starts the radio start','minha amiga liga o rádio ligam'],
 ['Vanessa Germán signs stamps a ticket at dawn','Vanessa Germán assina carimba um bilhete ao amanhecer'],
 ['Carlos Santiago carries brings my backpack in the afternoon','Carlos Santiago leva traz minha mochila durante a tarde'],
 ['Vanessa Germán sends receives a postcard every Monday','Vanessa Germán manda recebe um cartão toda segunda-feira'],
 ['Santiago Carlos paints draws a wing at home','Santiago Carlos pinta desenha uma asa em casa'],
 ['Vanessa Germán hides finds two caps in the workshop','Vanessa Germán esconde encontra dois bonés dentro da oficina']
];
const trViewpoints=[
 ['stretch|stretches|root','estico|estica|raiz'],
 ['read|reads|letter','leio|lê|carta'],
 ['tune|tunes|guitar','afino|afina|guitarra'],
 ['open|opens|bag','abro|abre|bolsa'],
 ['draw|draws|plane','desenho|desenha|avião'],
 ['turn on|turns on|radio','ligo|liga|rádio'],
 ['play|plays|drum','toco|toca|tambor'],
 ['carry|carries|mail','levo|leva|correio'],
 ['look at|looks at|ticket','olho|olha|bilhete'],
 ['fly|flies|kite','solto|solta|pipa'],
 ['listen to|listens to|song','escuto|escuta|canção'],
 ['check|checks|engine','verifico|verifica|motor'],
 ['look for|looks for|cap','procuro|procura|boné'],
 ['close|closes|script','fecho|fecha|roteiro'],
 ['fold|folds|paper','dobro|dobra|papel'],
 ['set up|sets up|microphone','preparo|prepara|microfone'],
 ['shake|shakes|scarf','sacudo|sacode|lenço'],
 ['write|writes|melody','escrevo|escreve|melodia'],
 ['paint|paints|train car','pinto|pinta|vagão'],
 ['tell|tells|story','conto|conta|história']
];
// Every triplet has a distinct rhyme. Word-for-word translations would
// make the AABB, ABAB and ABBA solutions impossible to hear.
const trPoems=[
 ['The train rolls through the night|A button catches the light|The mailbox shines so bright','Faz frio no vagão|Pula um botão|Dorme o meu cão'],
 ['A wing flies my way|A frog comes out to play|The sky greets the day','Uma asa toca a janela|O sapo pula na panela|A manhã chega tão bela'],
 ['The mailman pets my cat|The wind steals his hat|A bat lands on the mat','Chega o carteiro|Voa o chapéu do padeiro|Assobia o vento ligeiro'],
 ['Paper tracks cross the sea|The air smells like sweet tea|A cloud sits on my knee','Os trilhos são de papel|A noite cheira a mel|Guardo uma nuvem no céu'],
 ['A kite flies to the moon|A bike sings a tune|My suitcase leaves at noon','A pipa segue a borboleta|Canta uma bicicleta|Viaja a maleta'],
 ['A lamp glows in the grass|A dog licks the glass|I watch the letters pass','Brilha a luz de metal|O cão lambe o cristal|Voa um cartão postal'],
 ['The rails ring like a bell|The day slips down a well|A tram rolls past my hotel','Ri a velha ferrovia|Acorda o dia|O sino toca com alegria'],
 ['A voice floats in the air|The sea drums on a chair|A plane swims past a bear','Uma voz sai para passear|O mar começa a tocar|Um avião aprende a nadar'],
 ['The road bends in the snow|The mill spins down below|A dog barks at the show','A estrada cruza o moinho|O vento dança sozinho|Um cão late no caminho'],
 ['A rope curls like a snake|Ink flows into a lake|A lamp lands on a cake','Um nó prende a minha bola|A tinta corre na escola|A luz voa na sacola'],
 ['The roof glitters like gold|A paper starts to fold|The air grows cold','Pisca o telhado|Voa um papel dobrado|Cai um silêncio azulado'],
 ['An engine starts to roar|A whisper fills the store|A drop falls on the floor','Canta o motor|Surge um rumor|Uma gota perde a cor'],
 ['The moon lights up a stream|A feather starts to dream|The clouds glow in a beam','A lua acende o farol|Uma pena cobre o sol|A nuvem vira um lençol'],
 ['The bridge shines at the bend|The pilot sees a friend|The storm comes to an end','Brilha a ponte de repente|O piloto olha para a frente|A noite traz ar quente'],
 ['The train sleeps on the plain|A note taps on my cane|My cheeks feel the rain','O trem dorme na ilha|Uma nota brilha|A chuva molha a trilha']
];

function trWordplay(e){
  const locale=typeof parent!=='undefined'&&parent.workshopLocale;
  if((locale!=='en-US'&&locale!=='pt-BR')||!e.id.startsWith('L'))return;
  const pt=locale==='pt-BR',column=Number(pt),id=e.id.slice(0,3),index=Number(e.id.slice(-2))-1,d=e.datos,phase=Math.floor(index/5);
  const pick=(en,br)=>pt?br:en;
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  if(id==='L01'||id==='L09'){
    const voice=id==='L09',[who,...verbs]=trLexicon.PERSPECTIVAS[index];
    const noun=who==='La semilla'?pick('The seed','A semente'):who;
    const feminine=[0,1,2,3,9,10,17,19].includes(index);
    const source=voice?[who,...verbs,'Yo','mi','su']:trLexicon.MENSAJES[index].join(' ').split(/[ /]/);
    const target=voice?[noun,...trViewpoints[index][column].split('|'),pick('I','Eu'),pick('my',feminine?'minha':'meu'),
      pick(!index?'its':who==='Vanessa'?'her':'his',feminine?'sua':'seu')]:trMessages[index][column].split(' ');
    const labels=new Map(source.map((word,i)=>[word,target[i]]));
    const part=x=>labels.get(x)||String(x).split(' ').map(s=>labels.get(s)||s).join(' ');
    const sentence=xs=>cap(xs.map(x=>x?part(x):'___').join(' '))+'.';
    const guide=voice?pick('Match the verb and the owner to the speaker.','Combine o verbo e a palavra de posse com quem fala.'):
      pick('Build one row at a time. ↶ takes back the last word.','Monte uma linha por vez. ↶ retira a última palavra.');
    const instruction=voice?[
      pick('Speak as '+noun+'. Start with “I”.','Fale como '+noun+'. Comece com “Eu”.'),
      pick('Start with '+noun+' and tell us what that person does.','Comece com '+noun+' e conte o que essa pessoa faz.'),
      pick('Fix two words. Start with ','Corrija duas palavras. Comece com ')+(d.asiento==='externo'?noun:target[4])+'.',
      pick('Make two sentences. Start one with “I” and the other with ','Monte duas frases. Comece uma com “Eu” e a outra com ')+noun+'.'
    ][phase]:null;
    const hint=voice?pick('Use “I” with “my”. Use “'+noun+'” with “'+target[6]+'”.','Use “Eu” com “'+target[5]+'”. Use “'+noun+'” com “'+target[6]+'”.'):
      pick('Start with the person or thing doing the action. Then choose the verb.','Comece com quem faz a ação. Depois escolha o verbo.');
    const hint2=voice?target[4]+' '+target[1]+' … / '+noun+' '+target[2]+' …':cap(part(trLexicon.MENSAJES[index][0].split('/')[0]))+' …';
    return {part,sentence,guide,instruction,hint,hint2,rule:hint,example:answer=>voice?[sentence(['Yo',verbs[0],'mi',verbs[2]]),sentence([who,verbs[1],'su',verbs[2]])].join(' '):sentence(answer.grupos)};
  }
  if(id==='L02'){
    const words=d.tiras.map(t=>trLexicon.SILABAS.find(([w])=>w.normalize('NFD').replaceAll('\u0301','')===t.join('')));
    const instruction=pick('Tap the strongest syllable in each Spanish word. ','Toque na sílaba mais forte de cada palavra em espanhol. ')+d.tiras.map(t=>t.join('-')).join(' / ')+'.';
    const rule=pick('Count from the end. Aguda = last, llana = second to last, esdrújula = third to last.','Conte a partir do fim. Aguda = última, llana = penúltima, esdrújula = antepenúltima.');
    const hint2=pick('Say the capital letters more strongly. ','Diga as letras maiúsculas com mais força. ')+words.map(([,s])=>s).join(' / ');
    return {instruction,rule,guide:phase?pick('Choose the correct spelling too.','Escolha também a grafia correta.')+(d.cajas?' '+rule:''):pick('Say each syllable out loud.','Diga cada sílaba em voz alta.'),
      hint:pick('Try stressing each syllable. For pronunciation, open the next hint.','Teste cada sílaba. A próxima dica mostra a pronúncia.'),hint2,example:()=>hint2};
  }
  if(id==='L03'){
    const part=trVerse;
    const guide=pick('Use each line once. Match the final sounds of the two A lines and the two B lines.','Use cada verso uma vez. Combine o som final dos versos A e faça outra rima com os versos B.');
    const ending=v=>part(v).split(' ').at(-1);
    const hint2=pick('Find a rhyme for ','Procure uma rima para ')+ending(d.tiras[0])+'.';
    const example=answer=>answer.molde+' · '+answer.versos.map(ending).join(' / ');
    return {part,guide,hint2,example,rule:guide,instruction:phase===2?pick('Swap just two lines to match the ABBA rhyme pattern.','Troque apenas dois versos para formar a rima ABBA.'):null};
  }
  if(id==='L04'){
    const labels={estrella:['star','estrela'],carta:['letter','carta'],ratón:['mouse','rato'],planta:['plant','planta'],pie:['foot','pé'],
      pico:['peak','pico'],ala:['wing','asa'],cabeza:['head','cabeça'],ojo:['eye','olho'],cabo:['end','ponta'],cinta:['ribbon','fita'],brazo:['arm','braço']};
    const part=x=>d.tipos?.includes(x)?x+' · '+labels[x][column]:x;
    const guide=pick('One Spanish word can mean different things. Read each sentence to decide.','Uma palavra em espanhol pode ter vários sentidos. Leia cada frase para decidir.');
    return {part,guide,instruction:phase===0?pick('Choose what the Spanish word in bold means in each sentence.','Escolha o sentido da palavra em espanhol em negrito em cada frase.'):null};
  }
  if(id==='L07'){
    const names='Puente Faro Luna Bruma Eco Río Miga Sal Tijera Tinta Nido Perla Lana Pluma Espejo Gota Brisa Nube Cobre Torre'.split(' ');
    const local=pick('Bridge Lighthouse Moon Mist Echo River Crumb Salt Scissors Ink Nest Pearl Wool Feather Mirror Drop Breeze Cloud Copper Tower',
      'Ponte Farol Lua Névoa Eco Rio Migalha Sal Tesoura Tinta Ninho Pérola Lã Pena Espelho Gota Brisa Nuvem Cobre Torre').split(' ');
    const part=x=>local[names.indexOf(x)]||x;
    const clue=s=>{
      const words=s.slice(0,-1).split(' '),end=part(words.at(-1));
      if(words[0]==='Salí')return pick('Start at ','Comece em ')+end+'.';
      if(words[0]==='Terminé')return pick('Finish at ','Termine em ')+end+'.';
      if(words[0]==='Visité')return part(words[1])+pick(' before ',' antes de ')+end+'.';
      return part(words[2])+(words.includes('justo')?pick(' right after ',' logo depois de '):pick(' after ',' depois de '))+end+'.';
    };
    return {part,clue,hint2:clue(d.diario[0]),example:answer=>answer.rutas.map(r=>r.map(part).join(' → ')).join(' / ')};
  }
  if(id==='L05'){
    const [noun,gender]=trLexicon.EQUIPOS[index],article=gender==='m'?'el':'la';
    const guide=pick('Match the Spanish words. One uses el or la. More than one uses los or las and a verb ending in n.','Combine as palavras em espanhol. No singular use el ou la. No plural use los ou las e um verbo terminado em n.');
    return {guide,rule:guide,hint:guide,hint2:pick('For one, use ','No singular, use ')+article+' '+noun+'.',
      instruction:phase===2?pick('Change two words to match ','Mude duas palavras para combinar com ')+d.inicio[1]+'.':null,
      example:answer=>answer.lineas.map(v=>cap(v.join(' '))+'.').join(' ')};
  }
  if(id==='L06'){
    const rule=pick('Spanish punctuation. Use ¿…? to ask, ¡…! for surprise and a period for a statement.','Pontuação em espanhol. Use ¿…? para perguntar, ¡…! para mostrar surpresa e ponto final para informar.');
    return {rule,guide:rule,hint2:phase===2?pick('Split before ','Separe antes de ')+d.texto.split(/ (?=[A-ZÁÉÍÓÚ])/)[1].split(' ')[0]+'.':rule,example:answer=>answer.lineas.join(' / ')};
  }
}
function trVerse(line){
  const locale=typeof parent!=='undefined'&&parent.workshopLocale;
  if(locale!=='en-US'&&locale!=='pt-BR')return line;
  const i=trLexicon.VERSOS.findIndex(row=>row.includes(line));
  return i<0?line:trPoems[i][Number(locale==='pt-BR')].split('|')[trLexicon.VERSOS[i].indexOf(line)-1]||line;
}
