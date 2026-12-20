// Tren de papel. El borrador solo guarda decisiones del jugador.
const trEscala=['do','re','mi','fa','sol','la','si'];
let trAudio,trReloj,trPanel;
const trVoces=new Set();
function pararTren(){
  if(trReloj!=null)clearTimeout(trReloj);
  trReloj=null;
  for(const voz of trVoces){voz.onended=null;voz.stop();voz.disconnect()}
  trVoces.clear();
  if(trPanel){trPanel.querySelectorAll('.sonando').forEach(x=>x.classList.remove('sonando'));trPanel=null}
}
if(typeof window!=='undefined'&&window.addEventListener){
  window.addEventListener('pagehide',pararTren);
  window.addEventListener('blur',pararTren);
  window.document?.addEventListener('visibilitychange',()=>{if(document.hidden)pararTren()});
}
function trSonido(n,duracion){
  if(!trAudio||!n||['o','·','=','?'].includes(n))return;
  const hz=[261.63,293.66,329.63,349.23,392,440,493.88][trEscala.indexOf(n)];
  const [inicio,fin,tipo]=hz?[hz,hz,'triangle']:({
    tin:[1050,960,'sine'],toc:[480,155,'triangle'],poc:[300,95,'sine'],
    rrac:[180,65,'sawtooth'],zinn:[980,830,'triangle'],fras:[540,130,'sawtooth']
  })[n]||[230,70,'sine'];
  const t=trAudio.currentTime,voz=trAudio.createOscillator(),g=trAudio.createGain();
  const s=duracion/1000,vol=(typeof n==='number'?n/4:0.65)*(tipo==='sawtooth'?0.08:0.29);
  voz.type=tipo;voz.frequency.setValueAtTime(inicio,t);voz.frequency.exponentialRampToValueAtTime(fin,t+s*0.4);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+0.012);
  g.gain.exponentialRampToValueAtTime(0.0001,t+s);
  voz.connect(g);g.connect(trAudio.destination);
  trVoces.add(voz);voz.onended=()=>{trVoces.delete(voz);voz.disconnect();g.disconnect()};
  voz.start(t);voz.stop(t+s);
}
function trOir(btn,paso){
  pararTren();
  const panel=trPanel=btn.closest('.trAudio'),tira=JSON.parse(panel.dataset.tira);
  const pasos=panel.querySelectorAll('.trNota'),aviso=panel.querySelector('output'),ms=+panel.dataset.tiempo;
  try{
    if(!trAudio)trAudio=new (window.AudioContext||window.webkitAudioContext)();
    if(trAudio.state==='suspended')trAudio.resume().catch(()=>aviso.textContent='Sin audio');
  }catch{aviso.textContent='Sin audio'}
  const inicio=Number(panel.dataset.indice||0);
  let i=paso<0?Math.max(0,inicio-2):inicio%tira.length;
  function pulso(){
    pasos.forEach((x,k)=>x.classList.toggle('sonando',i===k));
    if(i===tira.length){panel.dataset.indice=0;return}
    if(trAudio)aviso.textContent=(i+1)+' / '+tira.length;
    let hasta=i+1;
    while(tira[hasta]==='=')hasta++;
    for(const nota of [tira[i]].flat())trSonido(nota,ms*(hasta-i)*0.96);
    panel.dataset.indice=++i;
    if(!paso)trReloj=setTimeout(pulso,ms);
  }
  pulso();
}
function trEditar(obj){
  pararTren();
  const origen=document.activeElement,tab=origen?.closest('.trenTab');
  const k=tab?[...tab.querySelectorAll('button,select')].indexOf(origen):-1;
  poner(obj);
  if(k>=0&&document.activeElement===document.body)document.querySelectorAll('.trenTab button,.trenTab select')[k]?.focus({preventScroll:true});
}

// Imágenes junto al control que representan. Se dibujan también al volver a un borrador.
const trEstampas={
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
function trSello(tipo,arte=trEstampas[tipo==='paso'?'pisada':tipo]){
  return `<svg class="trSello" data-dibujo="${esc(tipo)}" viewBox="0 0 32 32" aria-hidden="true" stroke="#163d46" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${arte}</svg>`;
}
function trPerro(nombre){
  if(!['Gorra','Pañuelo'].includes(nombre))return '';
  return trSello(nombre,`<path d="M8 17Q5 5 17 6l6 8 7 1q1 7-10 8L14 30 6 27Z" fill="#c6834c"/><path d="M13 10C2 4 0 26 9 23Q14 21 13 10" fill="#7b4840"/><circle cx="19" cy="13" r=".9"/><circle cx="29" cy="16" r="2"/>
    ${nombre==='Gorra'?'<path d="M5 8Q10 -4 20 5l7 3Z" fill="#6acac3"/>':'<path d="M5 20l16 6-10 5-6-5Z" fill="#f45640"/>'}`);
}
function trAltura(piso,nota){
  const nivel=trEscala.indexOf(nota)+1;
  const y=x=>31-4*x;
  return trSello('altura',`<path d="${trEscala.map((_,k)=>`M3 ${y(k+1)}h26`).join('')}" stroke="#a4855e" stroke-width="1"/>${piso?`<path d="M2 ${y(piso)}h28" stroke="#126676" stroke-width="3"/>`:''}${nivel?`<circle cx="16" cy="${y(nivel)}" r="4" fill="#ffb039"/>`:''}`);
}
function trVagon(letra){
  return trSello('vagón',`<rect x="2" y="4" width="28" height="21" rx="3" fill="${({A:'#ffd361',B:'#90decd',C:'#e6accc',D:'#ffae7b'})[letra]||'#fffbe6'}"/><circle cx="8" cy="27" r="3"/><circle cx="24" cy="27" r="3"/><text stroke="none" x="16" y="20" font-size="16" fill="#163d46" text-anchor="middle">${esc(letra)}</text>`);
}

function tableroTren(e,a={}){
  const d=e.datos,id=e.id.slice(0,3),indice=Number(e.id.slice(-2))-1,fase=Math.floor(indice/5),m=d.modo;
  const lista=x=>Array.isArray(x)?x:[],rango=(n,inicio=1)=>Array.from({length:n},(_,k)=>k+inicio);
  const igual=(x,y)=>JSON.stringify(x)===JSON.stringify(y),unicos=x=>[...new Set(x)];
  const bolsa=(x,y)=>igual([...x].sort(),[...y].sort()),cuenta=(x,z)=>[...x].filter(t=>t===z).length;
  const cabe=(x,y)=>x.every(z=>cuenta(x,z)<=cuenta(y,z)),cambios=(x,y)=>x.filter((t,k)=>t!==y[k]).length;
  const primera=(x,y)=>x.findIndex((t,k)=>!igual(t,y[k]))+1||Math.min(x.length,y.length)+1;
  const valor=(x,n,ini=[])=>rango(n,0).map(k=>lista(x)[k]??ini[k]??'');
  const ponerEn=(x,k,z)=>x.map((v,j)=>j===k?z:v);
  const json=x=>JSON.stringify(x).replaceAll('&','&amp;').replaceAll("'",'&#39;').replaceAll('<','&lt;');
  const boton=(txt,obj,on,ayuda=txt,off=false,marca='')=>`<button type="button" aria-label="${esc(String(ayuda))}"${on==null?'':' aria-pressed="'+!!on+'"'}${off?' disabled':''} onclick='trEditar(${json(obj)})'>${marca}${esc(txt)}</button>`;
  const sel=(titulo,op,v,cambiar,fijo=false,marca='')=>`<label class="trEl">${marca}<small>${esc(titulo)}</small>${fijo?`<strong>${esc(v)} · fijo</strong>`:`<select aria-label="${esc(titulo)}" onchange="trEditar(JSON.parse(this.value))"><option disabled${op.includes(v)?'':' selected'}>Elegir</option>${op.map(x=>`<option value='${json(cambiar(x))}'${v===x?' selected':''}>${esc(x)}</option>`).join('')}</select>`}</label>`;
  const fila=(...x)=>`<div class="trFila">${x.flat().join('')}</div>`;
  const bancoVisible=items=>`<div class="trTarjetas">${items.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`;
  const cinta=(txt)=>`<div class="trCinta">${esc(txt)}</div>`;
  const audio=(titulo,notas,ms=380)=>!notas.length?'':`<div class="trAudio" role="group" aria-label="${esc(titulo)}" data-tira='${json(notas)}' data-tiempo="${ms}"><button type="button" onclick="trOir(this,false)">▶ ${esc(titulo)}</button><button type="button" onclick="trOir(this,-1)" aria-label="Paso anterior">‹</button><button type="button" onclick="trOir(this,1)" aria-label="Paso siguiente">Paso ›</button><button type="button" aria-label="Detener" onclick="pararTren();this.closest('.trAudio').dataset.indice=0">■</button><output></output><div>${notas.map(x=>`<span class="trNota">${esc((Array.isArray(x)?x.join('+'):x)===''?'·':Array.isArray(x)?x.join('+'):x)}</span>`).join('')}</div></div>`;
  function fin(claves,guia,tablero,valido,error){
    const ok=!!valido&&bolsa(Object.keys(a),claves.split(' '));
    return {html:`<div class="trenTab" data-mesa="${id}"><div class="trGuia"><svg viewBox="0 0 104 50" aria-hidden="true"><g stroke="#183e45" stroke-width="2.4" stroke-linejoin="round"><path fill="#c94a3b" d="M6 36l8-12h46V9h26v27Z"/><path fill="#fabd60" d="M20 24V13l-4-5h17l-4 5v11M56 10l4-6h27l4 6Z"/><path fill="#fbf2d9" d="M66 15h14v10H66Z"/><path d="M2 46h98M38 27v6m6-6v6m6-6v6" fill="none"/><g fill="#448889"><circle cx="24" cy="38" r="7"/><circle cx="45" cy="38" r="7"/><circle cx="73" cy="36" r="9"/></g><path d="M24 38h21l28-2" stroke="#fff1bf"/></g></svg><span>${esc(guia)}</span></div>${tablero}</div>`,ok,mensaje:ok?'¡Listo para viajar!':error};
  }
  const casillas=(nombre,n,op,et,marca=()=>'',ini=[],fijas=[])=>{
    const v=valor(a[nombre],n,ini);
    return fila(v.map((x,k)=>sel((k+1)+' · '+(et?.[k]??''),op,x,z=>({[nombre]:ponerEn(v,k,z)}),fijas.includes(k+1),marca(k,x))));
  };
  function rueda(nombre,linea){
    return fila(`<strong>${trPerro(nombre)}${nombre}</strong>`,[...linea].map((x,i)=>`<span class="trFicha" title="Pulso ${i+1}">${esc(x)}</span>`));
  }
  const interruptor=(x,f,t)=>fila(`<strong>${trPerro(t)}${t}</strong>`,[...x].map((z,k)=>boton((k+1)+' · '+z,f(ponerEn([...x],k,z==='X'?'o':'X').join('')),z==='X',t+' '+(k+1)+(z==='X'?' golpe':' silencio'))));
  const voz=k=>d.voz?.includes(k+1),pulsos=x=>[...x].map((z,k)=>z==='X'?k+1:0).filter(Boolean);
  if(id==='R01'){
    const n=d.casillas||d.plano.length,v=typeof a.fila==='string'?a.fila:d.montaje||'o'.repeat(n);
    const patron=d.plano||d.rastros?.map(t=>t==='pisada'?'X':'o').join('')||d.muestra?.repeat(d.vueltas);
    const meta=[d.rastros?.join(' · '),`${d.muestra} × ${d.vueltas} vueltas`,`Plano  ${d.plano}  ·  Un cambio`,`${d.golpes} golpes · Inicio ${d.inicio} · Fin ${d.fin} · Evita ${d.vetado}`][fase];
    const ok=patron?v===patron&&(!d.montaje||cambios([...v],d.montaje)===d.cambios):
      /^[Xo]+$/.test(v)&&v.length===n&&cuenta(v,'X')===d.golpes&&v[0]===d.inicio&&v.at(-1)===d.fin&&!v.includes(d.vetado);
    return fin('fila','Toca X para un golpe y o para una pausa. Las fichas rojas son tu ritmo. Pruébalo con Marcha.',cinta(meta)+
      fila([...v].map((z,k)=>`<div class="trCol">${d.rastros?trSello(d.rastros[k]):''}<small>${k+1}</small>${['X','o'].map(x=>boton(x,{fila:ponerEn([...v],k,x).join('')},z===x,'Paso '+(k+1)+(x==='X'?' golpe':' silencio'))).join('')}</div>`))+audio('Marcha',[...v]),ok,
      patron?'Revisa el paso '+primera([...v],patron)+'.':`Hay ${cuenta(v,'X')} golpes. Revisa también los extremos y las parejas.`);
  }
  if(id==='R02'){
    const b=d.banco,f=lista(a.fuentes),op=d.seleccion||Object.keys(b),g=a.grupos||{};
    const banco=fila(op.map(x=>`<div class="trPapel"><b>${x} · ${b[x][2]}</b><small>${b[x][0]} · ${b[x][1]}</small><small>${trSello(b[x][3])}${b[x][3]}</small></div>`));
    if(m==='bandejas'){
      const tab=fila(d.tarjetas.map(x=>sel(x,d.bandejas,d.bandejas.find(y=>lista(g[y]).includes(x)),y=>({
        grupos:Object.fromEntries(d.bandejas.map(z=>[z,[...lista(g[z]).filter(w=>w!==x),...(z===y?[x]:[])] ]))
      }))));
      const ok=bolsa(Object.keys(g),d.bandejas)&&bolsa(Object.values(g).flat(),d.tarjetas)&&d.bandejas.every(k=>Array.isArray(g[k])&&g[k].every(x=>b[x]?.[0]===k));
      return fin('grupos','Elige la bandeja de cada instrumento según su material.',banco+tab+audio('Timbres',d.tarjetas.map(x=>b[x][2])),ok,'Mira el material escrito debajo de cada sonido.');
    }
    const n=d.pasos||d.sellos?.length||d.originales.length;
    const guia=['Busca el instrumento que corresponde a cada sello.','', 'Cambia de material y conserva el golpe o el roce.',`Empieza por ${d.abre}. Usa todos sin repetir el mismo dos veces seguidas.`][fase];
    const ok=f.length===n&&f.every((x,k)=>op.includes(x)&&(m==='calcos'?b[x][3]===d.sellos[k]:m==='relevo'?
      b[x][0]!==b[d.originales[k]][0]&&b[x][1]===b[d.originales[k]][1]:x!==f[k-1]))&&(m!=='solo'||(f[0]===d.abre&&bolsa(unicos(f),op)));
    return fin('fuentes',guia,banco+casillas('fuentes',n,op,d.sellos||d.originales,k=>d.sellos?trSello(d.sellos[k]):'')+audio('Escuchar',valor(f,n).map(x=>b[x]?.[2]||'')),ok,guia);
  }
  if(id==='R03'||id==='R10'&&m==='mezcla'){
    const toma=id==='R10',n=d.golpes||d.trazos?.length||d.toma?.length||d.caja.length;
    const nv=lista(a.niveles),v=valor(nv,n,d.toma),op=toma?[3,2,1,0]:[4,3,2,1];
    const meta=toma?[...d.caja].map((z,k)=>z==='o'?0:voz(k)?d.con_voz:d.libre):d.trazos?.map(x=>x.length)||d.toma?.map((x,k)=>voz(k)?Math.min(x,d.tope):x);
    const guia=toma?`En o marca 0. En X usa ${d.con_voz} con voz y ${d.libre} sin voz.`:[
      'Cuenta las rayas y elige la misma fuerza en cada columna.',`De ${d.inicio} a ${d.fin}, un nivel por paso.`,
      `Solo donde hay voz baja el volumen si pasa de ${d.tope}.`,`De ${d.inicio} a ${d.fin}. Una sola cima de ${d.altura} en el paso ${d.cima}. Sube o baja de uno en uno. Puedes repetir niveles.`][fase];
    const ok=nv.length===n&&nv.every(x=>op.includes(x))&&(meta?igual(nv,meta):nv[0]===d.inicio&&nv.at(-1)===d.fin&&
      nv.slice(1).every((z,k)=>m==='rampa'?z-nv[k]===Math.sign(d.fin-d.inicio):[0,k+1<d.cima?1:-1].includes(z-nv[k]))&&
      (m!=='ola'||nv[d.cima-1]===d.altura&&cuenta(nv,d.altura)===1));
    return fin('niveles',guia,(toma?cinta(d.texto):'')+fila(v.map((z,k)=>`<div class="trCol"><small>${d.trazos?trSello('abanico',Array.from(d.trazos[k],(_,i)=>`<path d="M16 29 16 3" transform="rotate(${(i-(d.trazos[k].length-1)/2)*22} 16 29)" stroke-width="3"/>`).join('')):''}${k+1} ${d.caja?.[k]||''}${voz(k)?' voz':''}</small>${op.map(x=>boton(x,{niveles:ponerEn(v,k,x)},x===z,`Pulso ${k+1}, nivel ${x}`)).join('')}</div>`))+
      audio('Volumen',v),ok,meta?'Ajusta la columna '+primera(v,meta)+'.':'Revisa cuánto cambia la fuerza entre dos golpes vecinos.');
  }
  if(id==='R04'){
    const piezas=Object.keys(d.caja),r=lista(a.piezas??d.montaje),rodar=x=>x.map(k=>d.caja[k]).join(''),z=rodar(r);
    const n=d.riel?.length||d.pulsos*2||rodar(d.montaje).length;
    const guia=['Copia el riel. X inicia, = alarga y o deja silencio. Dos casillas forman un pulso.',`Carga ${d.piezas} piezas con ${d.calladas} silencios en total.`,`Une dos tic en un tan para quitar el golpe de la casilla ${d.ataque_sobrante}.`,`Usa ${d.ataques} golpes y ${d.calladas} silencios. Empieza una nota larga en casilla par.`][fase];
    const valido=r.every(x=>piezas.includes(x))&&z.length===n&&(m==='calco'?z===d.riel:m==='unir'?
      d.montaje.some((x,k)=>x==='tic'&&d.montaje[k+1]==='tic'&&rodar(d.montaje.slice(0,k)).length+2===d.ataque_sobrante&&igual(r,[...d.montaje.slice(0,k),'tan',...d.montaje.slice(k+2)])):
      cuenta(z,'o')===d.calladas&&(m==='carga'?r.length===d.piezas&&cabe(r,d.cajon):cuenta(z,'X')===d.ataques&&[...z].some((x,k)=>k%2===1&&z.slice(k,k+2)==='X=')));
    const controles=m==='unir'?fila(d.montaje.map((x,k)=>x==='tic'&&d.montaje[k+1]==='tic'?boton(`Unir piezas ${k+1} y ${k+2}`,{piezas:[...d.montaje.slice(0,k),'tan',...d.montaje.slice(k+2)]}):''),boton('Restaurar',{piezas:d.montaje})):
      fila(piezas.map(x=>{const quedan=d.cajon?cuenta(d.cajon,x)-cuenta(r,x):null;
        return boton(x+' '+d.caja[x]+(quedan==null?'':' × '+quedan),{piezas:[...r,x]},null,'Añadir '+x,quedan===0||z.length+d.caja[x].length>n)}));
    const montaje=m==='unir'?cinta(r.join(' · ')):fila('<small>Toca para quitar</small>',r.map((x,k)=>boton(x,{piezas:r.filter((_,i)=>i!==k)},null,'Quitar pieza '+(k+1))));
    return fin('piezas',guia,(d.riel?rueda('Riel',d.riel):'')+controles+montaje+rueda(z.length+' / '+n,z.padEnd(n,'·'))+audio('Tocar',[...z],280),valido,z.length!==n?'Completa el riel sin dejar huecos.':guia);
  }
  if(id==='R06'&&m==='buscar'){
    const n=d.motivo.length,i=a.desde,j=a.hasta;
    const ok=Number.isInteger(i)&&i>=1&&j===i+n-1&&j<=d.tira.length&&igual(d.tira.slice(i-1,j),d.motivo);
    return fin('desde hasta','Escucha el modelo. Toca la primera nota de la tira donde coincidan las tres notas seguidas.',audio('Modelo',d.motivo)+
      fila(d.tira.map((x,k)=>boton((k+1)+' · '+x,{desde:k+1,hasta:k+n},k+1>=i&&k<j,'Empezar en '+(k+1),k+n>d.tira.length)))+audio('Tira',d.tira),ok,'Compara las tres notas seguidas con el modelo.');
  }
  if(id==='R06'&&m==='coser'){
    const v=lista(a.orden),t=d.tiras,op=Object.keys(t);
    const ok=bolsa(v,op)&&v.every((x,k)=>op.includes(x)&&t[x][0]===(k?t[v[k-1]].at(-1):d.inicio))&&t[v.at(-1)].at(-1)===d.fin;
    const notas=v.flatMap((x,k)=>t[x]?.slice(k&&t[x][0]===t[v[k-1]]?.at(-1)?1:0)||[]);
    return fin('orden',`Une todas las tiras desde ${d.inicio} hasta ${d.fin}. Las dos notas que se tocan deben ser iguales.`,
      fila(op.map(x=>boton(x+' · '+t[x].join(' '),{orden:[...v,x]},v.includes(x),'Añadir tira '+x,v.includes(x))))+
      fila('Quitar',v.map((x,k)=>boton(x+' ×',{orden:v.filter((_,j)=>j!==k)})))+audio('Canción',notas),ok,'Comprueba las uniones y los dos extremos de la canción.');
  }
  if(id==='R05'||id==='R06'){
    const v=lista(a.notas),escala=d.escala||trEscala,alturas=x=>x.map(z=>escala.indexOf(z)+1);
    const p=alturas(v),b=alturas(d.frase||[]),modelo=d.frase||d.original||d.llamada;
    const n=d.pisos?.length||(d.tarjetas&&d.tarjetas.length+1)||d.pulsos||modelo.length;
    const guia=({pisos:'Busca el número de cada piso. Elige abajo la nota que lleve la bolita hasta la marca azul.',flechas:`Parte de ${d.salida}. Cada flecha sube o baja un piso. → repite.`,
      espejo:`Usa el piso ${d.eje} como espejo. Por cada paso arriba, baja uno desde el espejo.`,
      mudanza:`Empieza en ${d.salida} y copia los saltos de la melodía.`,
      reversa:'Toca la melodía de derecha a izquierda.',respuesta:`Parte de ${d.llamada?.at(-1)}, sube a una única cima y baja hasta ${d.llamada?.[0]}. Sin repetir notas seguidas.`})[m];
    const cima=p.indexOf(Math.max(...p));
    const ok=v.length===n&&p.every(x=>x>0)&&(m==='pisos'?igual(p,d.pisos):m==='flechas'?v[0]===d.salida&&d.tarjetas.every((x,k)=>p[k+1]-p[k]===cuenta(x,'↑')-cuenta(x,'↓')):
      m==='espejo'?p.every((x,k)=>x+b[k]===2*d.eje):m==='mudanza'?v[0]===d.salida&&p.every((x,k)=>x-b[k]===p[0]-b[0]):
      m==='reversa'?igual(v,[...modelo].reverse()):v[0]===modelo.at(-1)&&v.at(-1)===modelo[0]&&cima>0&&cima<n-1&&p.slice(1).every((x,k)=>k<cima?x>p[k]:x<p[k]));
    const rotulos=d.tarjetas?[d.salida,...d.tarjetas]:d.pisos?.map(x=>'Piso '+x)||d.frase;
    return fin('notas',guia,(modelo?audio('Modelo',modelo):'')+cinta(escala.map((x,k)=>(k+1)+' '+x).join('   ·   '))+
      casillas('notas',n,escala,rotulos,(k,x)=>trAltura(d.pisos?.[k],x))+audio('Mi melodía',valor(v,n)),ok,v.length<n||v.includes('')?'Faltan notas en tu melodía.':guia);
  }
  if(id==='R07'){
    const n=d.pulsos||d.pañuelo.length,g=a.giros||0,filaVacia='o'.repeat(n);
    const x=d.pañuelo||(typeof a.pañuelo==='string'?a.pañuelo:filaVacia);
    const y=m==='aro'?d.gorra.slice(g)+d.gorra.slice(0,g):d.gorra||(typeof a.gorra==='string'?a.gorra:filaVacia);
    const marcas=lista(a.pulsos),juntos=pulsos(x).filter(k=>y[k-1]==='X');
    let tab=d.guia?rueda('Guía',d.guia):'';
    tab+=m==='reparto'?interruptor(x,z=>({pañuelo:z,gorra:y}),'Pañuelo'):rueda('Pañuelo',x);
    tab+=d.gorra?rueda('Gorra',y):interruptor(y,z=>m==='reparto'?{pañuelo:x,gorra:z}:{gorra:z},'Gorra');
    if(m==='broches')tab+=fila('<strong>Broches</strong>',rango(n).map(k=>boton(k,{pulsos:marcas.includes(k)?marcas.filter(x=>x!==k):[...marcas,k]},marcas.includes(k),'Broche '+k)));
    tab='<div class="trDuo">'+tab+'</div>';
    if(m==='aro')tab+=fila('Giros a la izquierda',rango(n,0).map(k=>boton(k,{giros:k},a.giros===k)));
    const guia=['X es un golpe. Toca el número de cada columna donde los dos perros hagan X.','Toca la gorra para que los dos juntos copien la guía sin pisarse.',
      `Gira la gorra. Los dos deben sonar juntos solo en ${d.encuentros}.`,`Pon ${d.arriba} golpes arriba y ${d.abajo} abajo. Juntos solo en ${d.encuentros}. Sin columnas vacías.`][fase];
    const ok=x.length===n&&y.length===n&&/^[Xo]+$/.test(x+y)&&(m==='broches'?bolsa(marcas,juntos)&&marcas.length>0:
      m==='relevo'?[...x].every((z,k)=>cuenta(z+y[k],'X')===+(d.guia[k]==='X')):igual(juntos,d.encuentros)&&
      (m==='aro'?Number.isInteger(a.giros)&&g>=0&&g<n:cuenta(x,'X')===d.arriba&&cuenta(y,'X')===d.abajo&&[...x].every((z,k)=>z==='X'||y[k]==='X')));
    return fin(['pulsos','gorra','giros','pañuelo gorra'][fase],guia,tab+audio('Dúo',[...x].map((z,k)=>[z==='X'?'toc':'o',y[k]==='X'?'tin':'o'])),ok,m==='broches'?'Busca dos X en una misma columna.':guia);
  }
  if(id==='R08'){
    const tic=(x,n)=>audio('Reloj',rango(n+1,0).map(k=>x.includes(k)?'X':'o'),145);
    if(m==='banderas'||m==='ajuste'){
      const n=d.meta||d.fijos[1],marcas=lista(a.marcas??d.cinta??[0,n]),set=[...marcas].sort((a,b)=>a-b);
      const tab=fila(rango(n+1,0).map(k=>boton(k,{marcas:set.includes(k)?set.filter(z=>z!==k):[...set,k].sort((a,b)=>a-b)},set.includes(k),'Bandera '+k,k===0||k===n,set.includes(k)?trSello('bandera'):'<span class="trMastil"></span>')));
      const ok=marcas[0]===0&&marcas.at(-1)===n&&marcas.every(Number.isInteger)&&marcas.slice(1).every((x,k)=>x-marcas[k]===marcas[1])&&
        (d.cinta?marcas.length===d.cinta.length&&cambios(marcas,d.cinta)===1:marcas.length===d.pulsos+1&&marcas[1]===d.engranaje);
      return fin('marcas',d.cinta?'Quita una bandera y ponla en otra casilla. Deja todos los saltos iguales.':`Pon una bandera cada ${d.engranaje} casillas desde 0 hasta ${n}.`,tab+tic(set,n),ok,'Cuenta el espacio entre cada par de banderas.');
    }
    if(m==='cambio'){
      const g=a.engranaje,v=a.meta,ok=d.engranes.includes(g)&&g===d.inicial*(d.tempo==='doble'?0.5:2)&&v===g*d.pulsos;
      return fin('engranaje meta',`El motor salta ${d.inicial} casillas. Cambia la velocidad a ${d.tempo} y calcula dónde caerá tras ${d.pulsos} saltos.`,
        fila(sel('Casillas por salto',d.engranes,g,x=>({engranaje:x,meta:v})),sel('Meta',rango(Math.max(...d.engranes)*d.pulsos),v,x=>({engranaje:g,meta:x})))+
        (d.engranes.includes(g)?tic(rango(d.pulsos+1,0).map(x=>x*g),d.pulsos*g):''),ok,'Más velocidad significa menos casillas de espera. Multiplica el salto por el número de pulsos.');
    }
    const mot=lista(a.motores),op=rango(d.maximo-d.minimo+1,d.minimo);
    const tab=rango(2,0).map(k=>{
      const v=valor(mot[k],2),cambia=(i,x)=>({motores:ponerEn(valor(mot,2,[[],[]]),k,ponerEn(v,i,x))});
      return fila('<b>Motor '+(k+1)+'</b>',sel('Casillas',d.engranes,v[0],x=>cambia(0,x)),' × ',sel('Saltos',op,v[1],x=>cambia(1,x)),' = '+(v[0]*v[1]||'?'))+
        (d.engranes.includes(v[0])&&op.includes(v[1])?tic(rango(v[1]+1,0).map(x=>x*v[0]),v[0]*v[1]):'');
    }).join('');
    return fin('motores',`Llega a ${d.meta} con dos motores de distinto salto.`,tab,mot.length===2&&mot.every(v=>lista(v).length===2&&d.engranes.includes(v[0])&&op.includes(v[1])&&v[0]*v[1]===d.meta)&&mot[0][0]!==mot[1][0],'Busca dos multiplicaciones distintas que den '+d.meta+'.');
  }
  if(id==='R09'){
    const op=Object.keys(d.catalogo),meta=d.paquete?d.paquete.repeat(d.veces)+d.cierre:'';
    const n=d.vagones?.length||d.montaje?.length||(d.aventuras&&d.aventuras.length*2+1)||meta.length;
    const v=typeof a.forma==='string'?a.forma:d.montaje||'·'.repeat(n),par=[...v].filter((_,k)=>k%2);
    const guia=['Elige una letra para cada vagón. Lee las tres notas de cada uno.',`Repite ${d.paquete}  ${d.veces} veces y termina con ${d.cierre}.`,`Repara un regreso de ${d.estribillo}. Los vagones pares quedan fijos.`,`Alterna ${d.estribillo} con las aventuras ${d.aventuras}. Usa todas sin repetir dos aventuras seguidas.`][fase];
    const ok=v.length===n&&[...v].every(x=>op.includes(x))&&(d.vagones?igual([...v].map(x=>d.catalogo[x]),d.vagones):d.paquete?v===meta:
      [...v].every((x,k)=>k%2||x===d.estribillo)&&(d.montaje?cambios([...v],d.montaje)===1&&[...v].every((x,k)=>!(k%2)||x===d.montaje[k]):
      bolsa(par,d.aventuras)&&par.every((x,k)=>x!==par[k-1])));
    const tab=fila([...v].map((x,k)=>sel((k+1)+' '+(d.vagones?.[k].join(' ')||''),op,x,z=>({forma:ponerEn([...v],k,z).join('')}),!!d.montaje&&k%2,trVagon(x))));
    return fin('forma',guia,cinta(op.map(x=>x+' = '+d.catalogo[x].join(' ')).join('   ·   '))+tab+
      audio('Vagones',[...v].flatMap(x=>d.catalogo[x]||['·']),250),ok,v.includes('·')?'Hay vagones sin letra.':guia);
  }
  if(id==='R10'){
    if(m==='efectos'){
      const op=Object.keys(d.mesa),v=lista(a.efectos),meta=d.marcas.map(x=>d.mesa[x]);
      return fin('efectos','Escoge el sonido de cada dibujo.',cinta(op.map(x=>x+' = '+d.mesa[x]).join('   ·   '))+
        casillas('efectos',meta.length,Object.values(d.mesa),d.marcas,k=>trSello(d.marcas[k]))+audio('Efectos',valor(v,meta.length)),igual(v,meta),'Compara el dibujo '+primera(valor(v,meta.length),meta)+' con la leyenda.');
    }
    const n=d.pulsos,et=rango(n,0).map(k=>voz(k)?'voz':'libre'),texto=cinta('Voz · '+d.texto);
    if(m==='montaje'){
      const i=a.entrada,v=d.silbido;
      return fin('entrada','Elige el inicio del silbido. Necesitas '+v.length+' espacios seguidos sin voz.',texto+audio('Silbido',v)+
        fila(et.map((x,k)=>boton((k+1)+' '+x,{entrada:k+1},k+1>=i&&k<i+v.length-1,'Iniciar silbido en '+(k+1),k+v.length>n)))+
        audio('Escena',et.map((x,k)=>v[k+1-i]||'o')),Number.isInteger(i)&&i>=1&&i+v.length-1<=n&&v.every((_,k)=>!voz(i+k-1)),'Busca un hueco donde el silbido no tape la voz.');
    }
    const v=lista(a.toma),op=['o',...d.efectos,...d.escala],p=rango(v.length,0).filter(k=>d.escala.includes(v[k]));
    const [x,y,z]=p.map(k=>d.escala.indexOf(v[k]));
    const ok=v.length===n&&v.every((x,k)=>op.includes(x)&&(x==='o')===voz(k))&&d.efectos.every(x=>v.includes(x))&&p.length===3&&p[2]===p[0]+2&&x<y&&z<y;
    return fin('toma','Donde hay voz pon o. Usa toc y tin. Pon tres notas seguidas que suban y luego bajen.',texto+
      casillas('toma',n,op,et,k=>voz(k)?trSello('voz'):'')+audio('Función',valor(v,n)),ok,v.some((x,k)=>(x==='o')!==voz(k))?'Solo la voz necesita silencio.':'Junta tres notas con la más alta en el centro y añade ambos efectos.');
  }
  const may=s=>s.charAt(0).toUpperCase()+s.slice(1);
  const frase=v=>may(v.map(x=>x||'___').join(' '))+'.';
  function cambiar(v,i,x){
    const j=v.indexOf(x),n=ponerEn(v,i,x);
    if(j>=0)n[j]=v[i];
    return n;
  }
  const filas=(v,n,m)=>lista(v).length===n&&v.every(x=>lista(x).length===m);
  if(id==='L01'){
    const n=d.bandejas.length,v=valor(a.grupos,n),palabras=v.flatMap(x=>String(x).split(' ').filter(Boolean));
    const moldes=trLexico.MENSAJES[indice].slice(0,n).map(x=>x.split('/'));
    const fallo=v.findIndex((x,k)=>!moldes[k].includes(x));
    const ok=lista(a.grupos).length===n&&fallo<0&&cabe(palabras,d.fichas);
    const tab=v.map((x,k)=>fila(`<b>${esc(d.bandejas[k])}</b>`,d.fichas.map(w=>boton(w,{grupos:ponerEn(v,k,(x+' '+w).trim())},null,w+' en '+d.bandejas[k],cuenta(palabras,w)>=cuenta(d.fichas,w))),
      boton('↶',{grupos:ponerEn(v,k,String(x).split(' ').slice(0,-1).join(' '))},null,'Quitar la última de '+d.bandejas[k],!x))).join('');
    return fin('grupos','Añade palabras en cada fila y lee el sobre. Con ↶ recuperas la última palabra de una fila.',cinta(frase(v))+tab,ok,'Revisa la fila «'+d.bandejas[Math.max(fallo,0)]+'» y el orden de sus palabras.');
  }
  if(id==='L02'){
    const n=d.tiras.length,g=valor(a.golpes,n,[d.marca_inicial]),p=valor(a.impresion,n);
    const datos=d.tiras.map(t=>trLexico.SILABAS.find(([w])=>w.normalize('NFD').replaceAll('\u0301','')===t.join('')));
    const marcas=datos.map(([,s])=>s.split('-').findIndex(x=>x.toUpperCase()===x)+1);
    const clase=['aguda','llana','esdrújula'][d.tiras[0].length-marcas[0]];
    const estado=(golpes,impresion)=>({golpes,...(fase?{impresion}:{}),...(d.cajas?{caja:a.caja}:{})});
    const tab=d.tiras.map((t,k)=>{
      const w=t.join(''),op=[w,...[...w].flatMap((z,i)=>'aeiou'.includes(z)?[w.slice(0,i+1)+'\u0301'+w.slice(i+1)]:[]).map(x=>x.normalize('NFC'))];
      return fila('<b>Golpe</b>',t.map((s,j)=>boton(s,estado(ponerEn(g,k,j+1),p),g[k]===j+1,'Palabra '+(k+1)+', sílaba '+s)),
        fase?sel('Impresión '+(k+1),op,p[k],x=>estado(g,ponerEn(p,k,x))):'');
    }).join('')+(d.cajas?fila(sel('Clase',d.cajas,a.caja,x=>({...estado(g,p),caja:x}))):'');
    const ok=igual(a.golpes,marcas)&&(!fase||lista(a.impresion).length===n&&p.every((z,k)=>typeof z==='string'&&z.normalize('NFC')===datos[k][0]))&&(!d.cajas||a.caja===clase);
    return fin(['golpes','golpes impresion','golpes impresion caja','golpes impresion'][fase],
      'Toca la sílaba que suena más fuerte.'+(fase?' Elige la palabra con tilde o sin ella.':'')+(n===2?' Compara desde el final.':''),tab,ok,
      !igual(a.golpes,marcas)?'Di la palabra '+primera(g,marcas)+' despacio y escucha dónde cae el golpe.':'Revisa la tilde y cuenta desde el final.');
  }
  if(id==='L03'){
    const v=valor(a.versos,4,fase===2?d.tiras:[]),molde=a.molde||d.moldes[0];
    const rimas=v.map(x=>trLexico.VERSOS.find(([r,...frases])=>frases.includes(x)&&x.endsWith(r))?.[0]);
    const ok=d.moldes.includes(a.molde)&&lista(a.versos).length===4&&unicos(v).length===4&&v.every(x=>d.tiras.includes(x))&&
      rimas.every((x,k)=>x&&rimas.every((y,j)=>(x===y)===(molde[k]===molde[j])))&&(fase!==2||cambios(v,d.tiras)===2);
    const tab=bancoVisible(d.tiras)+fila('Molde',d.moldes.map(x=>boton(x,{molde:x,versos:v},molde===x)))+
      `<div class="trPoema">${v.map((x,k)=>sel((k+1)+' · '+molde[k],d.tiras,x,z=>({molde,versos:cambiar(v,k,z)}))).join('')}</div>`;
    return fin('molde versos','Elige versos en las cuatro listas. Las letras iguales piden la misma rima. '+(fase===2?'Intercambia solo dos versos.':'Si eliges un verso usado, los dos cambian de lugar.'),tab,ok,'Lee las últimas palabras de A y luego las de B. Cada pareja debe sonar distinta de la otra.');
  }
  if(id==='L04'){
    const dic=new Map(trLexico.DOBLES.flatMap(([w,k,x,j,y])=>[[x,[w,k]],[y,[w,j]]]));
    const frases=d.frases.map(x=>x.replace('___',a.tipo||'___')),n=d.pegados?4:2;
    const pagina=lista(a.pagina??d.pegados),etiqueta=z=>pagina.find(t=>t?.[0]===z)?.[1]||'';
    const sellos=pagina.map(t=>t?.[1]);
    const ok=filas(a.pagina,n,2)&&(!d.tipos||d.tipos.includes(a.tipo))&&unicos(pagina.map(x=>x[0])).length===n&&
      pagina.every(([z,k])=>frases.includes(z)&&dic.get(z)?.[1]===k)&&cabe(sellos,d.sellos)&&
      (d.pegados?d.pegados.filter(([z,k])=>etiqueta(z)!==k).length===2:unicos(pagina.map(([z])=>dic.get(z)?.[0])).length===1&&unicos(sellos).length===2);
    const tipo=d.tipos?fila('Completa ambos huecos',d.tipos.map(x=>boton(x,{tipo:x,pagina:d.frases.map((z,k)=>[z.replace('___',x),etiqueta(frases[k])])},a.tipo===x))):'';
    const tab=frases.map(z=>fila(`<span class="trSentido">${esc(z)}</span>`,sel('Sentido',fase===3?['Apartar',...d.sellos]:d.sellos,etiqueta(z),x=>({
      ...(d.tipos?{tipo:a.tipo}:{}),pagina:[...pagina.filter(t=>t?.[0]!==z),...(x==='Apartar'?[]:[[z,x]])]
    })))).join('');
    return fin(d.tipos?'tipo pagina':'pagina',['Elige un sentido para cada frase.','Busca una palabra que sirva en ambas frases. Luego elige sus sentidos.','Corrige los dos sellos cambiados.','Pon sello solo a dos frases con una palabra en común y sentidos distintos.'][fase],
      tipo+tab,ok,pagina.length>n?'Aparta frases hasta quedarte con dos.':'Lee la frase completa para elegir lo que significa la palabra.');
  }
  if(id==='L06'){
    const signos=trLexico.SIGNOS,op=Object.keys(signos),n=fase>=2?2:1;
    const tonos=valor(a.tonos,n),lineas=valor(a.lineas,n),dialogo=fase===2;
    const quitar=s=>String(s).replace(/^—?[¿¡]?/,'').replace(/[?!.]$/,'');
    const partes=lineas.map(quitar),base=partes.map(s=>s||(!dialogo?d.texto:''));
    const texto=(x,t)=>(dialogo?'—':'')+(signos[t]?.[0]||'')+x+(signos[t]?.[1]||'');
    const armar=(v,t)=>({tonos:t,lineas:v.map((z,k)=>texto(z,t[k]))});
    const saludo={inicio:d.nombre+', '+d.texto,final:may(d.texto)+', '+d.nombre};
    const esperado=dialogo?d.texto.split(/ (?=[A-ZÁÉÍÓÚ])/):base.map(()=>d.nombre?saludo[d.lugar]:d.texto);
    const ok=lista(a.tonos).length===n&&lista(a.lineas).length===n&&tonos.every(t=>op.includes(t))&&
      (fase===3?tonos[0]!==tonos[1]:igual(tonos,d.encargo))&&igual(a.lineas,armar(esperado,tonos).lineas);
    const palabras=d.texto.split(' ');
    const ajustes=d.nombre?fila('Nombre',Object.keys(saludo).map(x=>boton(saludo[x],armar([saludo[x]],tonos),saludo[x]===partes[0]))):
      dialogo?fila('Parte aquí',palabras.slice(1).map((x,k)=>boton('│ '+x,armar([palabras.slice(0,k+1).join(' '),palabras.slice(k+1).join(' ')],tonos),partes[1]?.startsWith(x+' '),'Cortar antes de '+x))):'';
    const tab=tonos.map((t,k)=>fila(`<b>${fase===3?'Voz '+(k+1):d.encargo[k]}</b>`,op.map(z=>boton(signos[z][0]+'…'+signos[z][1],armar(base,ponerEn(tonos,k,z)),z===t,signos[z].join(' '))),
      `<span class="trSentido">${esc(lineas[k]||'___')}</span>`)).join('');
    return fin('tonos lineas',['Elige los signos para leer con el tono que se pide.',`Pon a ${d.nombre} al ${d.lugar} y elige los signos del aviso.`,'Separa los dos turnos y elige los signos de cada uno.','Lee la misma frase con dos tonos distintos.'][fase],
      cinta(d.texto)+ajustes+tab,ok,'Revisa dónde empieza y termina cada frase y cómo suena.');
  }
  // Las tarjetas fijas se conservan y las repetidas se intercambian en su misma fila.
  const n=fase===3?2:1;
  function carriles(nombre,op,rotulos,ini=[],fijas=[],intercambiar=false,leer=null){
    const filas=rango(n,0).map(k=>valor(lista(a[nombre])[k],op.length,ini));
    return filas.map((v,k)=>fila(n>1?`<strong>${k+1}</strong>`:'',v.map((x,j)=>sel(rotulos[j],op[j],x,z=>({
      [nombre]:ponerEn(filas,k,intercambiar?cambiar(v,j,z):ponerEn(v,j,z))
    }),fijas.includes(j+1),id==='L07'?trSello('pin'):'')))+(leer?cinta(leer(v)):'')).join('');
  }
  if(id==='L05'||id==='L09'){
    const vozPropia=id==='L09',campo=vozPropia?'tomas':'lineas',arr=lista(a[campo]),op=d.ruedas||d.carriles;
    const ini=vozPropia?d.toma||['','','',d.objeto]:d.inicio.map(x=>x==='libre'?'':x);
    const fijas=vozPropia?[4]:d.fijas||[];
    const [s,g,adj,v]=trLexico.EQUIPOS[indice],[quien,yo,otro,obj]=trLexico.PERSPECTIVAS[indice];
    const cualidad=g==='f'?adj.replace(/o$/,'a'):adj,plural=x=>x+(x.endsWith('l')?'es':'s');
    const formas=vozPropia?[['Yo',yo,'mi',obj],[quien,otro,'su',obj]]:
      [[g==='m'?'el':'la',s,cualidad,v],[g==='m'?'los':'las',plural(s),plural(cualidad),v+'n']];
    const meta=vozPropia?+(d.asiento==='externo'):+(d.meta==='plural');
    const ok=filas(arr,n,4)&&arr.every(r=>r.every((x,k)=>op[k].includes(x)&&(!fijas.includes(k+1)||x===ini[k]))&&
      (fase===3||!vozPropia&&fase!==1?formas.some(f=>igual(f,r)):igual(r,formas[meta]))&&(fase!==2||cambios(r,ini)===2))&&(n===1||!igual(...arr));
    const guia=vozPropia?`${d.personaje} es quien actúa. ${['Habla en primera persona.','Cuenta desde fuera.','Corrige dos palabras. Voz '+(meta?'externa.':'propia.'),'Cuenta una vez desde dentro y otra desde fuera.'][fase]}`:
      ['Ajusta las palabras a las dos que están fijas.',`Transforma la frase a ${d.meta}.`,'Corrige dos palabras para que todas concuerden.','Haz una frase en singular y otra en plural.'][fase];
    return fin(campo,guia,carriles(campo,op,vozPropia?['Quién','Acción','De quién','Objeto']:['Artículo','Nombre','Cualidad','Acción'],ini,fijas,false,frase),
      ok,vozPropia?'Revisa quién habla, qué hace y a quién pertenece el objeto.':'Comprueba si todas las palabras hablan de uno o de varios.');
  }
  if(id==='L07'){
    const rutas=lista(a.rutas),p=d.pines;
    const falla=r=>d.diario.find(linea=>{
      const w=linea.slice(0,-1).split(' '),z=w.at(-1),salto=r.indexOf(w[2])-r.indexOf(z);
      if(w[0]==='Salí')return r[0]!==z;
      if(w[0]==='Terminé')return r.at(-1)!==z;
      if(w[0]==='Visité')return r.indexOf(w[1])>=r.indexOf(z);
      return salto<1||w.includes('justo')&&salto!==1;
    });
    const ok=filas(rutas,n,p.length)&&rutas.every(r=>bolsa(r,p)&&!falla(r)&&(fase!==2||cambios(r,d.inicio)===2))&&(n===1||!igual(...rutas));
    const error=rutas.map(r=>bolsa(lista(r),p)&&falla(r)).find(Boolean);
    return fin('rutas',['Ordena las paradas según el diario.','Justo después significa que no hay paradas en medio.','Intercambia dos paradas para que el recorrido siga el diario.','Traza dos rutas distintas que cumplan todas las pistas.'][fase],
      bancoVisible(d.pines)+cinta(d.diario.join('   '))+carriles('rutas',p.map(()=>p),p.map((_,k)=>'Parada '+(k+1)),d.inicio,[],true),ok,
      error?'Vuelve a leer esta pista. '+error:n===2?'Revisa que las rutas estén completas y sean distintas.':'Cada parada se visita una vez.');
  }
  if(id==='L08'){
    const [hecho,causa,sorpresa]=trLexico.PUENTES[indice],uniones=lista(a.uniones);
    const relaciones={porque:[hecho,causa],'por eso':[causa,hecho],aunque:[hecho,sorpresa],'después de que':[hecho,causa]};
    const meta=[['porque'],['por eso'],['aunque'],['porque','después de que']][fase];
    const ok=filas(uniones,n,3)&&bolsa(uniones.map(t=>t[1]),meta)&&uniones.every(([x,z,y])=>d.tramos.includes(x)&&d.tramos.includes(y)&&d.bisagras.includes(z)&&igual([x,y],relaciones[z]));
    const leer=([x,t,y])=>t==='por eso'?may(x||'___')+'. Por eso '+(y||'___').toLowerCase()+'.':frase([x,t,y]);
    return fin('uniones',['Cuenta un hecho y explica su causa.','Empieza por la causa y cuenta el resultado.','Cuenta lo que pasó a pesar de un obstáculo.','Cuenta dos veces lo mismo. Una vez explica el motivo y otra el orden.'][fase],
      bancoVisible(d.tramos)+carriles('uniones',[d.tramos,d.bisagras,d.tramos],['Inicio','Enlace','Final'],[],[],false,leer),ok,'Lee el enlace y comprueba qué parte debe ir primero.');
  }
  if(id==='L10'){
    const cuentos=lista(a.cuentos),tarjetas=d.tarjetas,ini=d.inicio||(d.fijas?[d.fijas[0],'',d.fijas[1]]:[]);
    const ok=filas(cuentos,n,3)&&cuentos.every(r=>r.every(x=>tarjetas.includes(x))&&
      trLexico.CUENTOS.some(([p,x,y,z])=>p===r[0]&&[x,y].includes(r[1])&&z===r[2])&&
      (!d.fijas||igual([r[0],r[2]],d.fijas))&&(fase!==2||cambios(r,d.inicio)===1))&&
      (n===1||cuentos[0].every((x,k)=>(x===cuentos[1][k])===(k!==1)));
    return fin('cuentos',['Abre las listas y ordena las tres tarjetas del cuento.','Elige una idea que conecte principio y final.','Cambia una tarjeta que se escapó de otro cuento.','Mismo problema y mismo final. Cuenta dos ideas distintas que lo resuelvan.'][fase],
      bancoVisible(tarjetas)+carriles('cuentos',[tarjetas,tarjetas,tarjetas],['Problema','Idea','Resultado'],ini,d.fijas?[1,3]:[],false,v=>v.map(x=>x||'___').join(' ')),ok,
      'Busca la idea que resuelve ese problema y explica el final.');
  }
}

// Vocabulario y relaciones semánticas de la autoría del Tren de papel.
const trLexico={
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
