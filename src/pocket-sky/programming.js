'use strict';
function coding(e,a={}){
 const d=e.datos,mode=d.modo;
 const stepList=[];
 let html='',ok=false,message='';
 const range=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>lo+i);
 const itemList=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
 const one=(v,n)=>Number.isInteger(v)&&v>=1&&v<=n;
 const equal=(x,y)=>Array.isArray(x)&&x.length===y.length&&y.every((v,i)=>v===x[i]);
 const changeTo=(xs,i,x)=>xs.map((v,j)=>i===j?x:v);
 const word=(s,alf,max)=>typeof s==='string'&&s.length>=1&&s.length<=max&&[...s].every(x=>alf.includes(x));
 const distance=(x,y)=>x.length===y.length?[...x].filter((ch,i)=>ch!==y[i]).length:Infinity;
 const txt=x=>esc(String(x));
 const arg=obj=>JSON.stringify(obj).replaceAll('&','&amp;').replaceAll("'",'&#39;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const button=(name,obj,on=false,off=false)=>`<button class="${on?'activo':''}" ${off?'disabled':`onclick='edit(${arg(obj)})'`}>${txt(name)}</button>`;
 const row=(title,content)=>`<div class="fila" style="margin:7px 0"><b>${txt(title)}</b>${content}</div>`;
 const sheetCard=(v,on=false)=>`<span class="ficha ${on?'activo':''}">${txt(v??'·')}</span>`;
 const rowItems=(xs,mark=()=>false)=>[...xs].map((x,i)=>sheetCard(x,mark(i))).join('');
 const pickItem=(title,options,v,update,label=x=>x)=>`<label>${txt(title)} <select onchange="edit(JSON.parse(this.value))"><option disabled ${options.includes(v)?'':'selected'}>—</option>${options.map(x=>`<option value='${arg(update(x))}' ${v===x?'selected':''}>${txt(label(x))}</option>`).join('')}</select></label>`;
 const blocks=(options,v,update,label=x=>x)=>options.map(x=>button(label(x),update(x),x===v)).join('');
 function belt(title,xs,options,max,update){
  return row(title,options.map(x=>button(x,update(xs.concat(x)),false,xs.length>=max)).join('')+button('Borrar',update(xs.slice(0,-1)),false,!xs.length)+`<b>${xs.length} / ${max}</b>`)+row('Tu cinta',rowItems(xs)||'Vacía');
 }
 function result(correct,localOk,wrong){
  ok=!!correct;message=ok?localOk:wrong;
 }
 function line(s){stepList.push(String(s))}
 switch(e.id.slice(0,3)){
 case 'P02':{
  const frames=d.marcos.map((m,i)=>({
   cuerpo:m.cuerpo_fijo??(typeof a.marcos?.[i]?.cuerpo==='string'?a.marcos[i].cuerpo:m.averia||''),
   vueltas:m.vueltas_fijas??a.marcos?.[i]?.vueltas??null
  }));
  let cloth='',valid=Array.isArray(a.marcos)&&a.marcos.length===d.marcos.length;
  const dial=range(...d.dial);
  html=row('Modelo',`<strong style="font-size:23px;letter-spacing:5px">${txt(d.modelo)}</strong>`);
  frames.forEach(({cuerpo:body,vueltas:turns},i)=>{
   const m=d.marcos[i],step=a.marcos?.[i];
   const setValue=obj=>({marcos:changeTo(frames,i,{cuerpo:body,vueltas:turns,...obj})});
   let controls=m.cuerpo_fijo?rowItems(body):m.averia?[...body].map((x,j)=>pickItem('',[...d.formas],x,y=>setValue({cuerpo:[...body].toSpliced(j,1,y).join('')}))).join(''):belt('Figuras',body,[...d.formas],m.tope,x=>setValue({cuerpo:x}));
   html+=row('Marco '+(i+1),controls+(m.vueltas_fijas?sheetCard('× '+turns):pickItem('Vueltas',dial,turns,x=>setValue({vueltas:x}))));
   const legal=word(body,d.formas,m.tope)&&dial.includes(turns);
   valid&&=legal&&step?.cuerpo===body&&step.vueltas===turns&&(!m.averia||distance(m.averia,body)===1);
   if(legal)for(let j=1;j<=turns;j++){cloth+=body;line(`Marco ${i+1}, vuelta ${j} · ${cloth}`)}
  });
  const firstEntry=[...d.modelo].findIndex((x,i)=>x!==cloth[i]);
  html+=row('Tejido',`<strong style="font-size:23px;letter-spacing:5px">${txt(cloth||'…')}</strong>`);
  result(valid&&cloth===d.modelo,'Cada vuelta encaja con el modelo.',!cloth?'Completa las figuras y las vueltas.':firstEntry!==-1?'Revisa la figura '+(firstEntry+1)+'.':'Revisa la longitud y los candados.');
  break;
 }
 case 'P03':{
  const dial=range(...d.limites);
  let changes=d.bloques,ready=true;
  if(mode==='inicio')html=row('Inicio',pickItem('Dial',dial,a.inicio,x=>({inicio:x})));
  if(mode==='orden'){
   changes=Array.isArray(a.orden)?a.orden:[];
   const sheets=[...d.bloques];
   for(const c of changes){
    const i=sheets.indexOf(c);
    if(i===-1){ready=false;break}
    sheets.splice(i,1);
   }
   html=belt('Vagones disponibles',changes,sheets,d.bloques.length,x=>({orden:x}));
   ready&&=!sheets.length;
  }
  if(mode==='ranura'){
   ready=d.inventario.includes(a.ficha);
   html=row('Ficha común',blocks(d.inventario,a.ficha,x=>({ficha:x})));
   changes=d.bloques.map(v=>v==='?'&&ready?a.ficha:v);
  }
  let outside=false;
  for(const rowTest of d.pruebas||[d]){
   let v=mode==='inicio'?a.inicio:rowTest.inicio;
   const trace=[];
   let segment=sheetCard(v);
   if(!dial.includes(v))ready=false;
   for(const c of changes){
    segment+=` → <b>${txt(c)}</b> → `;
    if(!dial.includes(v)||c==='?'||![...d.bloques,...(d.inventario||[])].includes(c)){segment+=sheetCard('?');continue}
    const previous=v;
    v=c==='×2'?v*2:v+Number(c);
    if(!dial.includes(v)){line(`${previous} ${c} sale del dial.`);outside=true;break}
    trace.push(v);
    if(mode==='visores'){
     const i=trace.length-1;
     const viewers=itemList(changes.length,k=>a.visores?.[k]??null);
     segment+=pickItem('Visor '+(i+1),dial,viewers[i],x=>({visores:changeTo(viewers,i,x)}));
    }else segment+=sheetCard(v);
    line(`${previous} ${c} → ${v}`);
   }
   html+=row(rowTest.meta!=null?'Meta '+rowTest.meta:'Rueda',segment);
   ready&&=mode==='visores'?equal(a.visores,trace):v===rowTest.meta;
  }
  result(ready&&!outside,'Cada visor quedó calibrado.',outside?'El dial solo acepta valores de 0 a 60.':'Aplica cada cambio al valor del visor anterior.');
  break;
 }
 case 'P04':{
  const op=d.signo??a.signo,lim=d.limite??a.limite,dial=range(...d.dial),double=mode==='doble';
  const lanes=itemList(d.entradas.length,i=>a.carriles?.[i]??null);
  const icons={sol:'☀ Sol',luna:'☾ Luna',estrella:'★ Estrella'};
  const pass=x=>({'<':x<lim,'≤':x<=lim,'=':x===lim,'≥':x>=lim,'>':x>lim})[op];
  const ready=double?dial.includes(a.a)&&dial.includes(a.b)&&a.a<a.b:dial.includes(lim)&&['<','≤','=','≥','>'].includes(op)&&op!==d.averia;
  if(double){
   html=row('☀ Sol si x <',pickItem('a',dial,a.a,x=>({a:x,b:a.b}))+pickItem('☾ Luna si x ≤ b',dial,a.b,x=>({a:a.a,b:x}))+'<b>★ Resto</b>');
  }else{
   html=row('☀ Sol si x', (d.signos?pickItem('Signo',d.signos,a.signo,x=>({signo:x})):sheetCard(op))+
    (mode==='umbral'?pickItem('Límite',dial,a.limite,x=>({limite:x})):sheetCard(lim))+'<b>☾ Luna en otro caso</b>');
   if(d.averia)html+=row('Comparador averiado',sheetCard(d.averia));
  }
  const exits=d.entradas.map(x=>double?(x<a.a?'sol':x<=a.b?'luna':'estrella'):pass(x)?'sol':'luna');
  const plan=mode==='repartir'?a.carriles:d.guia;
  html+='<div class="fila">'+d.entradas.map((x,i)=>{
   if(ready)line(`Entrada ${x} → ${exits[i]}`);
   const option=mode==='repartir'?pickItem('', ['sol','luna'],lanes[i],v=>({carriles:changeTo(lanes,i,v)}),v=>icons[v]):
    sheetCard(ready?icons[exits[i]]:'?',ready&&plan[i]===exits[i]);
   return `<div class="ficha" style="text-align:center"><b>${x}</b><div>↓</div>${option}${d.guia?`<div>Meta ${icons[d.guia[i]]}</div>`:''}</div>`;
  }).join('')+'</div>';
  result(ready&&equal(plan,exits),'Todas las entradas llegaron a sus carriles.',!ready&&double?'Elige dos límites con a menor que b.':'Revisa qué pasa justo en el límite.');
  break;
 }
 case 'P05':{
  const chain=mode==='cadena',predict=mode==='predecir';
  const op=chain?a.primera:mode==='puerta'?a.puerta:d.puerta;
  const inv=mode==='inversion'?a.invertir:(d.invertir||'ninguno');
  const valid=['Y','O','UNO'].includes(op)&&['A','B','ambos','ninguno'].includes(inv)&&(!chain||d.opciones.includes(a.segunda));
  const door=(v,w,k)=>k==='Y'?v&w:k==='O'?v|w:v^w;
  const bits=itemList(d.filas.length,i=>a.salidas?.[i]??'·');
  if(chain)html=row('A y B →',pickItem('Puerta 1',d.opciones,op,x=>({primera:x,segunda:a.segunda}))+pickItem('→ con C en puerta 2',d.opciones,a.segunda,x=>({primera:op,segunda:x})));
  else html=row('Puerta', (mode==='puerta'?blocks(d.opciones,op,x=>({puerta:x})):sheetCard(op))+
   (mode==='inversion'?'<b>Invertir</b>'+blocks(d.opciones,inv,x=>({invertir:x})):sheetCard('Invertir · '+inv)));
  let output='';
  html+='<div class="fila">'+d.filas.map((s,i)=>{
   const [x,y,z]=[...s].map(Number);
   const t=door(x^Number(inv==='A'||inv==='ambos'),y^Number(inv==='B'||inv==='ambos'),op);
   const r=chain?door(t,z,a.segunda):t;
   if(valid){output+=r;line(s+(chain?' → '+t:'')+' → '+r)}
   const buttonPanel=predict?blocks(['0','1'],bits[i],v=>({salidas:changeTo(bits,i,v).join('')})):sheetCard(valid?r:'?',valid&&String(r)===d.objetivo[i]);
   return `<div class="ficha" style="text-align:center;min-width:68px"><small>${txt(d.orden)}</small><div><b>${s}</b></div><div>↓${chain&&valid?' '+t+' ↓':''}</div>${buttonPanel}${d.objetivo?`<div>Meta ${d.objetivo[i]}</div>`:''}</div>`;
  }).join('')+'</div>';
  result(valid&&output===(predict?a.salidas:d.objetivo),'¡El circuito reproduce todas las filas!','Y necesita dos unos. O necesita al menos uno. UNO necesita exactamente uno.');
  break;
 }
 case 'P06':{
  const letters=['A','B','C'],clock=range(...d.reloj),editTaps=!d.toques;
  const delays=mode==='componer'?a.demoras||{}:mode==='reparar'?{...d.demoras,[d.ajustar]:a.demora}:d.demoras;
  const fixedItems=letters.every(k=>range(0,4).includes(delays[k]));
  const cast=mode!=='componer'||(Object.keys(delays).length===3&&equal(Object.values(delays).sort(),d.demoras_disponibles));
  html=row('Demoras',letters.map(k=>{
   if(mode==='componer')return pickItem(k,d.demoras_disponibles,delays[k],v=>({toques:a.toques||[],demoras:{...delays,[k]:v}}));
   if(d.ajustar===k)return pickItem(k+' (antes '+d.demoras[k]+')',range(0,4),a.demora,v=>({demora:v}));
   return sheetCard(k+' + '+delays[k]);
  }).join(''));
  const taps=d.toques||(Array.isArray(a.toques)?a.toques:[]);
  const sounds=d.objetivo||(Array.isArray(a.sonidos)?a.sonidos:[]);
  const allowedItems=ev=>ev.length<=39&&ev.every(p=>Array.isArray(p)&&p.length===2&&clock.includes(p[0])&&letters.includes(p[1]))&&new Set(ev.map(String)).size===ev.length;
  const thisItem=(ev,t,k)=>ev.some(p=>p?.[0]===t&&p?.[1]===k);
  const output=allowedItems(taps)&&fixedItems?taps.map(([t,k])=>[t+delays[k],k]).sort(([t,k],[u,l])=>t-u||k.localeCompare(l)):[];
  for(const [t,k] of output)line(`${k} · ${t-delays[k]} + ${delays[k]} → pulso ${t}`);
  function localHint(type,events,openState){
   let table=`<b>${type}</b>`+clock.map(t=>`<b>${t}</b>`).join('');
   for(const k of letters){
    table+=`<b>${k}</b>`;
    for(const t of clock){
     const on=thisItem(events,t,k);
     if(openState){
      const events2=on?events.filter(p=>p?.[0]!==t||p?.[1]!==k):events.concat([[t,k]]);
      const newValue=editTaps?{toques:events2,demoras:a.demoras}:{sonidos:events2};
      table+=`<button aria-label="${type} ${k} pulso ${t}" aria-pressed="${on}" class="${on?'activo':''}" style="padding:3px;min-height:27px" onclick='edit(${arg(newValue)})'>${on?'●':'·'}</button>`;
     }else{
      const extra=d.objetivo&&type==='Meta'&&thisItem(output,t,k);
      table+=`<span class="ficha ${extra&&on?'activo':''}" style="padding:4px;background:${extra&&!on?'#ffc0a8':on&&!extra?'#f6d58e':''}">${on?'●':extra?'×':'·'}</span>`;
     }
    }
   }
   return `<div style="display:grid;grid-template-columns:78px repeat(13,minmax(26px,1fr));gap:4px;text-align:center;align-items:center;margin:8px 0">${table}</div>`;
  }
  html+=localHint('Toques',taps,editTaps)+localHint(d.objetivo?'Meta':'Sonidos',sounds,!d.objetivo);
  const matches=allowedItems(taps)&&allowedItems(sounds)&&output.length===sounds.length&&output.every(([t,k])=>thisItem(sounds,t,k));
  result(fixedItems&&cast&&matches,'¡Las tres campanas están a tiempo!',!fixedItems||!cast?'Revisa las demoras de las tres campanas.':output.some(([t])=>t>12)?'Un sonido cae después del pulso 12.':'Marca los pulsos. Cada campana espera su propia demora.');
  break;
 }
 case 'P07':{
  const pages=[...d.album],shapes=[...d.formas];
  const show=xs=>xs.map((v,i)=>sheetCard((i+1)+' · '+v)).join('')||'Vacío';
  html=row('Álbum',show(pages));
  if(mode==='leer'){
   const reading=d.indices.map(i=>{line(`Página ${i} → ${pages[i-1]}`);return pages[i-1]}).join('');
   html+=row('Lee en este orden',rowItems(d.indices))+belt('Copiar',typeof a.lectura==='string'?a.lectura:'',shapes,d.indices.length,x=>({lectura:x}));
   result(a.lectura===reading,'Leíste las páginas en orden.','La primera página es la número 1.');
   break;
  }
  const free=mode==='construir';
  const recipe=free?(Array.isArray(a.receta)?a.receta:[]):d.receta;
  let legal=recipe.length>0&&recipe.length<=(d.presupuesto||5);
  if(d.meta)html+=row('Meta',show([...d.meta]));
  for(let i=0;i<Math.min(5,recipe.length);i++){
   if(!Array.isArray(recipe[i])){legal=false;break}
   let [op,p,x]=recipe[i];
   const n=pages.length,indices=range(1,n+(op==='insertar'?1:0));
   const switchTo=i===recipe.length-1&&mode==='corregir';
   const put=(pos,extra)=>({receta:changeTo(recipe,i,op==='quitar'?[op,pos]:[op,pos,extra])});
   if(switchTo)p=a.indice;
   let controls=free||switchTo?pickItem('Página',indices,p,v=>switchTo?{indice:v}:put(v,x)):sheetCard(p);
   if(op!=='quitar')controls+=free?pickItem(op==='intercambiar'?'Con':'Figura',op==='intercambiar'?range(1,n).filter(v=>v!==p):shapes,x,v=>put(p,v)):sheetCard(x);
   html+=row((i+1)+' · '+op,controls+(switchTo?`<small>Antes ${recipe[i][1]}</small>`:''));
   if(!indices.includes(p)||(free&&!d.herramientas.includes(op))||recipe[i].length!==(op==='quitar'?2:3)){legal=false;break}
   if(op==='quitar')pages.splice(p-1,1);
   else if(op==='intercambiar'&&one(x,n)&&p!==x)[pages[p-1],pages[x-1]]=[pages[x-1],pages[p-1]];
   else if(op==='insertar'&&shapes.includes(x)&&n<9)pages.splice(p-1,0,x);
   else if(op==='cambiar'&&shapes.includes(x))pages[p-1]=x;
   else{legal=false;break}
   line(`${op} ${p} ${x??''} → ${pages.join('')||'vacío'}`);
  }
  if(free){
   const remove=button('Retirar última',{receta:recipe.slice(0,-1)},false,!recipe.length);
   const tools=d.herramientas.map(op=>{
    const newEntry=op==='quitar'?[op,null]:[op,null,null];
    const isBlocked=recipe.length>=d.presupuesto||(!legal&&recipe.length>0)||(op==='insertar'?pages.length>=9:pages.length<(op==='intercambiar'?2:1));
    return button(op,{receta:[...recipe,newEntry]},false,isBlocked);
   }).join('');
   html+=row(`${recipe.length} / ${d.presupuesto}`,tools+remove);
  }
  if(mode==='ejecutar')html+=belt('Resultado',typeof a.resultado==='string'?a.resultado:'',shapes,9,x=>({resultado:x}));
  else html+=row('Ahora',show(pages));
  result(legal&&pages.join('')===(d.meta??a.resultado),'Las páginas quedan en su lugar.',!legal?'Completa las posiciones de cada herramienta.':'Vuelve a contar desde 1 después de cada cambio.');
  break;
 }
 case 'P08':{
  const compose=mode==='componer',fix=mode==='reparacion';
  const mold=(v,n)=>word(v,d.figuras+'x',5)&&v.length===n&&v.includes('x');
  const squares=(chain,n,options,update)=>itemList(n,i=>{
   const xs=itemList(n,j=>chain?.[j]??'·');
   return pickItem('',[...options],xs[i],v=>update(changeTo(xs,i,v).join('')));
  }).join('');
  const f=fix||compose?a.F:d.F,g=a.G;
  const ready=mold(f,d.largo_F||d.F.length)&&(!compose||mold(g,d.largo_G))&&(!fix||distance(f,d.F)===1);
  if(fix)html=row('Original',rowItems(d.F));
  html+=row('Molde F',compose||fix?squares(f??d.F,d.largo_F||d.F.length,d.piezas,x=>({F:x,G:g})):rowItems(f));
  if(compose)html+=row('Luego G',squares(g,d.largo_G,d.piezas,x=>({F:f,G:x})));
  if(mode==='entrada')html+=row('Entradas',squares(a.entradas,d.pedidos.length,d.figuras,x=>({entradas:x})));
  const entries=d.entradas??a.entradas;
  const n=d.entradas?.length??d.pedidos.length;
  let legal=ready&&word(entries,d.figuras,n)&&entries.length===n;
  const answer=itemList(n,i=>a.salidas?.[i]??'');
  const strips=itemList(n,i=>{
   const x=entries?.[i];
   const intermediate=ready&&[...d.figuras].includes(x)?f.replaceAll('x',x):'';
   const output=compose&&intermediate?g.replaceAll('x',intermediate):intermediate;
   if(output)line(`${x} → F → ${intermediate}`+(compose?` → G → ${output}`:''));
   let view=sheetCard(x)+' → ';
   if(mode==='imprimir')view+=squares(answer[i],d.F.length,d.figuras,v=>({salidas:changeTo(answer,i,v)}));
   else view+=(compose?sheetCard(intermediate||'…')+' → ':'')+sheetCard(output||'…',output===d.pedidos[i])+'<b>Meta</b>'+sheetCard(d.pedidos[i]);
   html+=row('Tira '+(i+1),view);
   return output;
  });
  result(legal&&equal(d.pedidos??a.salidas,strips),'Todas las tiras coinciden.',!ready?'Cada molde necesita una x. Revisa los huecos.':'Sustituye todas las x a la vez con la misma entrada.');
  break;
 }
 case 'P09':{
  const states=Object.keys(d.estados),events=Object.keys(d.eventos);
  const [sourceOrigin,keyPress]=d.celda||[];
  const localChange=states.includes(a.destino)&&a.destino!==d.tabla[sourceOrigin]?.[keyPress];
  const destination=(s,b)=>s===sourceOrigin&&b===keyPress&&localChange?a.destino:d.tabla[s][b];
  html=`<div style="display:grid;grid-template-columns:repeat(4,minmax(86px,1fr));gap:4px;text-align:center;align-items:center"><b>Estado</b>${events.map(b=>`<b>${b} · ${d.eventos[b]}</b>`).join('')}`;
  for(const s of states){
   html+=`<b>${s} · ${d.estados[s]}</b>`;
   for(const b of events)html+=s===sourceOrigin&&b===keyPress?pickItem(s+' → '+b,states,a.destino,x=>({destino:x})):sheetCard(destination(s,b),s===d.inicio);
  }
  html+='</div>';
  const buttons=d.cinta??(typeof a.cinta==='string'?a.cinta:'');
  const legal=word(buttons,d.botones||events,d.maximo||8);
  if(d.cinta)html+=row('Botones',rowItems(buttons));
  else html+=belt('Botones',buttons,[...d.botones],d.maximo,x=>({cinta:x}));
  if(mode==='predecir')html+=belt('Estados',typeof a.huella==='string'?a.huella:'',states,buttons.length,x=>({huella:x}));
  if(d.registro)html+=row('Registro',rowItems(d.registro));
  function traverse(startPoint,goal){
   let pathway=startPoint;
   if(legal)for(const b of buttons){
    const s=pathway.at(-1),t=destination(s,b);
    pathway+=t;
    line(`${s} con ${b} → ${t}`);
   }
   if(mode!=='predecir')html+=row(goal?'Meta '+goal:'Ensayo',rowItems(pathway));
   return pathway;
  }
  const route=traverse(d.inicio,d.meta);
  let correct;
  if(mode==='predecir')correct=a.huella===route.slice(1);
  else if(mode==='reparar')correct=localChange&&route.slice(1)===d.registro;
  else{
   correct=route.at(-1)===d.meta&&(!d.paso_obligatorio||route[d.maximo-1]===d.paso_obligatorio);
   if(mode==='pareja')correct=traverse(d.segundo_inicio,d.segunda_meta).at(-1)===d.segunda_meta&&correct;
  }
  result(legal&&correct,'Cada proyector llegó a su destino.','Tras cada botón, lee la fila del nuevo estado. El inicio es '+d.inicio+'.');
  break;
 }
 case 'P10':{
  function trial(p,x){
   const n=x+p.carga,si=n>=p.umbral,bonus=si?p.si:p.no;
   return [n,si?'sí':'no',bonus,n+bonus];
  }
  const errorState=(p,x)=>trial(p,x)[3]!==trial(d.plano,x)[3];
  const name=p=>`+${p.carga} → ≥ ${p.umbral} → sí +${p.si} / no +${p.no}`;
  const blueprint=row('Plano',sheetCard(name(d.plano)));
  let prototypeData=d.prototipo;
  html=blueprint;
  if(mode==='reparar'){
   html+=row('Repuestos',blocks(range(1,d.repuestos.length),a.repuesto,v=>({repuesto:v}),v=>v+' · '+Object.entries(d.repuestos[v-1])[0].join(' = ')));
   const legal=one(a.repuesto,d.repuestos.length);
   if(legal)prototypeData={...prototypeData,...d.repuestos[a.repuesto-1]};
   html+=row('Prototipo',sheetCard(name(prototypeData)));
   const failures=d.entradas.filter(x=>errorState(prototypeData,x));
   html+=row('Pruebas',d.entradas.map(x=>{
    const localOk=!failures.includes(x);
    line(`${x} → plano ${trial(d.plano,x)[3]}, prototipo ${trial(prototypeData,x)[3]}`);
    return sheetCard(x+(localOk?' ✓':' ×'),localOk);
   }).join(''));
   result(legal&&!failures.length,'Las once pruebas coinciden.',legal?'Prueba con la entrada '+failures[0]+'.':'Elige un repuesto para hacer la prueba.');
  }else if(mode==='certificar'){
   const tests=Array.isArray(a.pruebas)?a.pruebas:[];
   const legal=one(a.modulo,d.modulos.length)&&tests.length===d.cupos&&new Set(tests).size===d.cupos&&tests.every(x=>d.entradas.includes(x));
   html+=row('Entradas',d.entradas.map(x=>{
    const thisItem=tests.includes(x);
    return button(x,{pruebas:thisItem?tests.filter(v=>v!==x):[...tests,x],modulo:a.modulo},thisItem,!thisItem&&tests.length>=d.cupos);
   }).join(''));
   let meets=legal;
   d.modulos.forEach((p,i)=>{
    const chosen=a.modulo===i+1;
    let rowModuleData=button('Módulo '+(i+1),{modulo:i+1,pruebas:tests},chosen)+sheetCard(name(p));
    for(const x of tests.slice(0,2).filter(v=>d.entradas.includes(v))){
     line(`Módulo ${i+1} · ${x} → ${trial(p,x)[3]} frente al plano ${trial(d.plano,x)[3]}`);
     rowModuleData+=sheetCard(x+(errorState(p,x)?' ×':' ✓'),!errorState(p,x));
    }
    html+=row('',rowModuleData);
    meets&&=chosen?!d.entradas.some(x=>errorState(p,x)):tests.some(x=>errorState(p,x));
   });
   result(meets,'Tus dos pruebas detectan cada módulo defectuoso.','Selecciona un módulo y dos entradas distintas. Cada rival debe fallar al menos una vez.');
  }else{
   const x=d.entrada??a.entrada;
   html+=row('Prototipo',sheetCard(name(prototypeData)));
   if(mode==='detectar')html+=row('Entrada',blocks(d.entradas,x,v=>({entrada:v})));
   else html+=row('Primer visor diferente',blocks([1,2,3,4],a.visor,v=>({visor:v})));
   if(d.entradas.includes(x)){
    const blueprint=trial(d.plano,x),real=trial(prototypeData,x);
    html+=row('Plano · '+x,rowItems(blueprint))+row('Prototipo · '+x,rowItems(real));
    for(let i=0;i<4;i++)line(`Visor ${i+1} · plano ${blueprint[i]} y prototipo ${real[i]}`);
    if(mode==='detectar')result(errorState(prototypeData,x),'¡Las salidas finales son distintas!','Los dos bancos dieron '+blueprint[3]+'. Prueba otra entrada.');
    else result(a.visor===blueprint.findIndex((v,i)=>v!==real[i])+1,'Has localizado la primera diferencia.','Compara los cuatro visores desde la izquierda.');
   }else message='Elige una entrada para activar los visores.';
  }
  break;
 }
 }
 if(!stepList.length)line(message);
 return {html,ok,mensaje:message,pasos:stepList};
}
