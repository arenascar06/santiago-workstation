// Chemistry controls and simulations for Q02–Q10 in the local script.
function chemistry(e,a={}){
 const d=e.datos,id=e.id.slice(0,3),steps=[];
 const entries=Object.entries,keys=Object.keys;
 const str=v=>esc(String(v));
 const json=v=>JSON.stringify(v).replace(/&/g,'&amp;').replace(/'/g,'&#39;').replace(/</g,'&lt;');
 const arr=v=>Array.isArray(v)?v:[];
 const sum=xs=>xs.reduce((n,x)=>n+x,0);
 const unique=xs=>[...new Set(xs)];
 const ints=(n,start=0)=>Array.from({length:n-start+1},(_,i)=>start+i);
 const valid=(v,min=0,max=999)=>Number.isInteger(v)&&v>=min&&v<=max;
 const same=(xs,ys)=>xs.length===ys.length&&unique(xs).length===xs.length&&xs.every(x=>ys.includes(x));
 const ids=(xs,n,k)=>xs.length===k&&unique(xs).length===k&&xs.every(i=>valid(i,1,n));
 const toggle=(xs,x)=>xs.includes(x)?xs.filter(y=>y!==x):[...xs,x];
 const change=(xs,i,x)=>xs.map((v,j)=>i===j?x:v);
 const fill=(xs,n)=>Array.from({length:n},(_,i)=>arr(xs)[i]??null);
 const row=(content,extra='')=>'<div class="fila" style="align-items:center;margin:7px 0;'+extra+'">'+content+'</div>';
 const card=(title,content)=>'<div class="ficha"><strong>'+title+'</strong>'+content+'</div>';
 const button=(html,obj,on=false,disabled=false)=>'<button class="'+(on?'activo':'')+'" aria-pressed="'+!!on+'" '+(disabled?'disabled':'onclick=\'edit('+json(obj)+')\'')+'>'+html+'</button>';
 const pick=(name,options,selected,update,locked=false)=>'<label>'+str(name)+' <select '+(locked?'disabled':"onchange='edit(JSON.parse(this.value))'")+'><option disabled '+(!options.includes(selected)?'selected':'')+'>—</option>'+options.map(v=>'<option value=\''+json(update(v))+'\' '+(selected===v?'selected':'')+'>'+str(v)+'</option>').join('')+'</select></label>';
 const svg=(w,h,inside)=>'<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'" style="display:block;width:'+w+'px;max-width:100%;height:auto">'+inside+'</svg>';
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="#174753" stroke-width="1.5"/>';
 const box=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="3"/>';
 const text=(x,y,t,c='#153847')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="14" font-weight="bold" fill="'+c+'">'+str(t)+'</text>';
 const done=(html,ok,message)=>({html,ok:!!ok,mensaje:message,pasos:steps.length?steps:[message]});
 const atoms=f=>{
  const counts={};
  for(const [,symbol,n] of f.matchAll(/([A-Z])(\d*)/g))counts[symbol]=(counts[symbol]||0)+Number(n||1);
  return counts;
 };
 const badge=(symbol,n)=>'<span style="display:inline-block;padding:4px 7px;margin:2px;border:1.5px solid #174753;border-radius:'+({H:'45%',O:'6px',C:'12px',N:'2px'}[symbol]||'8px')+';font-weight:700;color:#143846;background:'+({O:'#ffac8d',N:'#9dd9ff',H:'#fff4d8',C:'#cbbedb',X:'#feae82',Y:'#82deb3',Z:'#a7ccff'}[symbol]||'#ffd478')+'">'+str(symbol)+(n==null?'':' × '+str(n))+'</span>';
 const formula=f=>str(f).replace(/\d+/g,'<sub>$&</sub>');
 const molecule=f=>entries(atoms(f)).map(([k,v])=>badge(k,v)).join('');

 if(id==='Q02'){
  const mold=atoms(d.formula),tray=keys(d.cajon),max=d.copias==='máximo';
  const copies=max?Math.min(...entries(mold).map(([k,v])=>Math.floor(d.cajon[k]/v))):d.copias;
  const n=a.copias??(max?1:d.copias),placed=a.por_molde??d.encajadas;
  function stamp(per,num){
   const by_mold={},add={};
   for(const k of tray){
    if(per[k])by_mold[k]=per[k];
    const need=(per[k]||0)*num-(d.encajadas[k]||0);
    if(need>0)add[k]=need;
   }
   return {copias:num,por_molde:by_mold,agregar:add};
  }
  const fields=tray.map(k=>{
   const stock=d.cajon[k],fixed=d.encajadas[k]||0,current=placed[k]||0,left=stock+fixed-current*n;
   steps.push(k+' · '+current+' × '+n+' en los sellos. Quedan '+left+' en el cajón.');
   return card(badge(k)+' '+({H:'Hidrógeno',O:'Oxígeno',C:'Carbono',N:'Nitrógeno'}[k]),row(pick('Por sello',ints(stock+fixed,fixed),current,v=>stamp({...placed,[k]:v},n)))+'Libres '+left+' de '+stock+(fixed?' · '+fixed+' fijas':''));
  }).join('');
  const controls=max?pick('Copias',ints(Math.max(...Object.values(d.cajon)),1),n,v=>stamp(placed,v)):'Copias × '+n;
  const view=row('<b>Molde '+formula(d.formula)+'</b> · '+controls)+row(fields)+row('Tu sello '+(entries(placed).map(([k,v])=>badge(k,v)).join('')||'vacío'));
  const fits=entries(a.agregar??{}).every(([k,v])=>valid(v,1,d.cajon[k]||0));
  const correct=a.por_molde&&same(keys(a.por_molde),keys(mold))&&tray.every(k=>(a.por_molde[k]??0)===(mold[k]??0));
  const count=a.agregar&&tray.every(k=>(a.agregar[k]??0)+(d.encajadas[k]||0)===(mold[k]||0)*n);
  const ok=fits&&correct&&count&&a.copias===copies;
  return done(view,ok,!fits?'No quedan fichas suficientes. Baja las copias o revisa el molde.':!correct?'El número pequeño indica cuántas fichas del símbolo anterior lleva cada sello.':ok?'Cada sello tiene las fichas correctas y el cajón alcanza.':'El molde encaja. Comprueba cuántas copias caben en el cajón.');
 }
 if(id==='Q03'){
  const xs=d.motas,remove=arr(a.retirar),keep=arr(a.conservar),tag=!d.meta,add=!!d.reserva.length,cut=!tag&&!add&&Number(e.id.slice(-2))<=10;
  const classify=v=>!v.length?'vacía':unique(v).length>1?'mezcla':keys(atoms(v[0])).length===1?'elemento':'compuesto';
  const kept=xs.filter((x,i)=>cut?!remove.includes(i+1):keep.includes(i+1));
  const now=tag?xs:add?xs.concat(d.reserva.includes(a.agregar)?[a.agregar]:[]):kept;
  const largest=Math.max(...xs.filter(x=>classify([x])===d.meta).map(x=>xs.filter(y=>x===y).length));
  const check=tag?a.etiqueta===classify(xs):add?d.reserva.includes(a.agregar):cut?ids(remove,xs.length,1):ids(keep,xs.length,largest);
  const ok=check&&(tag||classify(now)===d.meta);
  const piece=(x,i)=>'<b>'+i+' · '+formula(x)+'</b><br>'+molecule(x);
  const samples=row(xs.map((x,i)=>{
   const num=i+1,mini=piece(x,num);
   return tag||add?card(mini,''):cut?button((remove.includes(num)?'✕ ':'')+mini,{retirar:remove.includes(num)?[]:[num]},remove.includes(num)):button(mini,{conservar:toggle(keep,num)},keep.includes(num));
  }).join(''));
  const control=tag?['elemento','compuesto','mezcla'].map(x=>button(x,{etiqueta:x},x===a.etiqueta)).join(''):add?'Reserva '+d.reserva.map(x=>button(formula(x),{agregar:x},x===a.agregar)).join(''):cut?'Toca una partícula para quitarla o devolverla.':'Toca las partículas que quieras conservar.';
  steps.push('Partículas de la muestra · '+now.length+'.','Fórmulas distintas · '+unique(now).length+'.');
  return done(samples+row(control)+row(steps.join(' ')),ok,ok?'La muestra es '+classify(now)+'.':!now.length?'Hace falta al menos una partícula.':tag?'Compara las fórmulas y los símbolos dentro de cada círculo.':'Revisa las fórmulas y la cantidad de partículas de tu grupo.');
 }
 if(id==='Q04'){
  const envelopes=d.sobres_g,selected=arr(a.sobres);
  const gross=envelopes?d.carga_g:d.piezas_g?sum(d.piezas_g):d.bruto_g??d.antes_g;
  const known=d.tara_g??(d.envase_g||0)+Object.values(d.despues_g||{}).filter(Number.isInteger).reduce((x,y)=>x+y,0);
  const mass=envelopes?sum(selected.map(i=>envelopes[i-1]||0)):known+(a.gramos??0);
  const details=d.piezas_g?'Piezas · '+d.piezas_g.join(' g + ')+' g':d.tara_g?'Peso total '+gross+' g · Estuche '+d.tara_g+' g':d.despues_g?'Antes '+gross+' g · Envase '+d.envase_g+' g · '+entries(d.despues_g).map(([n,v])=>str(n)+' '+v+' g').join(' · '):'Meta '+d.carga_g+' g';
  const control=envelopes?envelopes.map((v,i)=>button('Sobre '+(i+1)+' · '+v+' g',{sobres:toggle(selected,i+1)},selected.includes(i+1),selected.length>=d.cantidad&&!selected.includes(i+1))).join(''):pick('Tu pesada en gramos',ints(Math.max(60,gross)),a.gramos,v=>({gramos:v}));
  const dy=Math.sign(mass-gross)*17;
  const scale=svg(410,130,box(197,42,16,83,'#1b5459')+box(132,116,146,12,'#1b5459')+'<path d="M80 '+(54-dy)+' L330 '+(54+dy)+'" stroke="#143846" stroke-width="8"/>'+dot(205,54,9,'#ffbc4b')+box(9,28-dy,142,28,'#ffc850')+text(80,47-dy,d.piezas_g?'Todas las piezas':gross+' g')+box(259,28+dy,142,28,'#93dbc8')+text(330,47+dy,mass+' g'));
  const ok=(envelopes?ids(selected,envelopes.length,d.cantidad):valid(a.gramos))&&mass===gross;
  steps.push(details,(envelopes?'Carga':'Contenido y envase')+' · '+mass+' g');
  return done(row(details)+row(scale)+row(control),ok,ok?'Los dos platos pesan lo mismo.':mass===gross?'Comprueba la cantidad de sobres.':mass>gross?'El plato derecho pesa demasiado.':'Al plato derecho aún le falta masa.');
 }

 if(id==='Q05'){
  const route=fill(a.ruta,d.pasos).map((p,i)=>p||{maquina:i?null:d.primera_fija,salida:i?null:d.salida_inicial});
  const used=[],branches=['retiene','pasa'];
  let left=keys(d.fichas),error='',ok=arr(a.ruta).length===d.pasos;
  const pieces=entries(d.fichas).map(([name,bits])=>card(str(name),svg(63,25,bits.map((v,i)=>dot(10+21*i,12,8,v?['#fb9162','#60bcdd','#ffc24e'][i]:'#fff')).join('')))).join('');
  const controls=route.map(({maquina:machine,salida:output},i)=>{
   const index=d.maquinas.indexOf(machine),locked=!i&&!!d.primera_fija;
   if(!error){
    if(index<0||!branches.includes(output))error='Elige máquina y salida en el paso '+(i+1)+'.';
    else if(used.includes(machine))error='Cada máquina funciona una sola vez. Cambia el paso '+(i+1)+'.';
    else if(locked&&machine!==d.primera_fija)error='Conserva la primera máquina.';
   }
   let side=[];
   if(!error){
    used.push(machine);
    const pass=v=>d.fichas[v][index]===+(output==='retiene');
    side=left.filter(x=>!pass(x));left=left.filter(pass);
    steps.push('Tras '+machine+' · '+(left.join(', ')||'cinta vacía')+'. A la bandeja · '+(side.join(', ')||'nada')+'.');
   }
   const set=obj=>({ruta:change(route,i,obj)});
   return card((i+1)+' · '+(locked?'Máquina fija':'Separación'),
    row(pick('',d.maquinas,machine,v=>set({maquina:v,salida:output}),locked)+pick('',branches,output,v=>set({maquina:machine,salida:v})))+
    'Bandeja · '+(side.map(str).join(', ')||'—'));
  }).join('');
  const view='Una marca llena significa que la máquina retiene la ficha.'+row(d.maquinas.map((m,i)=>badge(i+1)+' '+str(m)+' · '+str(d.columnas[i])).join(' '))+row(pieces)+row(controls)+row('<b>En la cinta</b> '+(left.map(str).join(', ')||'vacía'));
  ok=ok&&!error&&same(left,d.meta);
  return done(view,ok,error||(ok?'La cinta conserva exactamente el grupo pedido.':'Compara la cinta con la meta. Prueba la otra salida.'));
 }
 if(id==='Q06'){
  const design=d.max_vasitos!=null,add=d.reserva_agua!=null,remove=!design&&d.meta_visibles!=null,predict=!design&&!add&&!remove;
  const cups=design?a.vasitos??0:d.vasitos+(add?(a.agregar??0):remove?-(a.retirar??0):0),count=design?a.cuentas??0:d.cuentas;
  const cap=cups*d.cupo,dissolved=Math.min(cap,count),visible=count-dissolved;
  let controls,ok;
  if(predict){
   controls=pick('Disueltas',ints(count),a.disueltas,v=>({...a,disueltas:v}))+pick('En el fondo',ints(count),a.visibles,v=>({...a,visibles:v}));
   ok=a.disueltas===dissolved&&a.visibles===visible;
  }else if(add){
   controls=pick('Añadir agua',ints(d.reserva_agua),a.agregar,v=>({agregar:v}));
   ok=valid(a.agregar,0,d.reserva_agua)&&!visible&&cap-d.cupo<count;
  }else if(remove){
   controls=pick('Retirar agua',ints(d.vasitos),a.retirar,v=>({retirar:v}));
   ok=valid(a.retirar,0,d.vasitos)&&visible===d.meta_visibles;
  }else{
   controls=pick('Vasitos',ints(d.max_vasitos,1),a.vasitos,v=>({...a,vasitos:v}))+pick('Cuentas',ints(d.max_cuentas,1),a.cuentas,v=>({...a,cuentas:v}));
   ok=valid(a.vasitos,1,d.max_vasitos)&&valid(a.cuentas,1,d.max_cuentas)&&visible===d.meta_visibles&&dissolved>=d.min_disueltas;
  }
  const h=130*Math.min(1,Math.max(0,cups)/Math.max(1,d.max_vasitos||d.vasitos+(d.reserva_agua||0)));
  const reveal=!predict||ok;
  const tank=svg(285,168,box(11,147-h,262,h,'#8cd3de')+
   '<path d="M8 6V151H276V6" stroke="#245264" stroke-width="5" fill="none"/>'+
   Array.from({length:Math.min(80,Math.max(0,count))},(_,i)=>{
    if(!reveal)return dot(24+i%13*19,28+Math.floor(i/13)*25,6,'#e7ad56');
    return i<dissolved?dot(25+i%11*23,145-h*(.24+.65*((i*7)%13)/13),3,'#398598'):dot(23+(i-dissolved)%14*18,139-Math.floor((i-dissolved)/14)*13,6,'#b96758');
   }).join(''));
  steps.push(cups+' vasitos × '+d.cupo+' por vasito. Caben '+cap+' cuentas.');
  if(reveal)steps.push('Se disuelven '+dissolved+' y quedan '+visible+' en el fondo.');
  const view=row('Cada vasito admite '+d.cupo+' cuentas. '+(add||remove?'Al empezar hay '+d.vasitos+' vasitos.':''))+row(controls)+row(tank+card(cups+' vasitos · '+count+' cuentas','<p>'+steps.join(' ')+'</p>'));
  return done(view,ok,ok?'El reparto cumple el encargo.':!cups?'Repón el agua o comprueba el fondo de la cubeta.':add&&!visible?'Prueba con un vasito menos.':'Comprueba el cupo total y las cuentas que sobran.');
 }

 if(id==='Q07'){
  const names=keys(d.catalogo),k=d.tintas_por_hipotesis,list=arr(a.hipotesis).map(arr),latest=list.at(-1)||[];
  const bands=h=>unique(h.flatMap(x=>names.includes(x)?d.catalogo[x]:[]));
  const fits=h=>h.length===k&&unique(h).length===k&&h.every(x=>names.includes(x))&&same(bands(h).filter(v=>v!==d.fila_oculta),d.bandas_visibles);
  const all=names.flatMap((x,i)=>k===1?[[x]]:names.slice(i+1).map(y=>[x,y])).filter(fits);
  const ok=list.length===(d.todas?all.length:1)&&list.every(fits)&&unique(list.map(h=>[...h].sort().join('|'))).length===list.length;
  function strip(heights,mask=false){
   return svg(65,103,ints(6,1).map(v=>{
    const cover=mask&&d.fila_oculta===v,y=101-16*v;
    const color=['#ff8862','#ffcf4a','#6fcc82','#60c0d7','#ae99dc','#de8cc2'][v-1];
    return box(1,y,63,15,cover?'#425363':heights.includes(v)?color:'#ebe5d7')+text(33,y+13,cover?'?':v,cover?'white':'#193e48');
   }).join(''));
  }
  const stickers=names.map(x=>{
   const build=latest.length&&latest.length<k;
   const h=build?[...latest,x]:[x],saved=list.findIndex(h2=>same(h2,h));
   const next=saved>=0?list.filter((_,i)=>i!==saved):build?[...list.slice(0,-1),h]:d.todas?[...list,h]:[h];
   return button(str(x)+strip(d.catalogo[x]),{hipotesis:next},latest.includes(x)||k===1&&saved>=0,build&&(latest.includes(x)||saved>=0));
  }).join('');
  const pills=list.map((h,i)=>button(h.map(str).join(' + ')+' ×',{hipotesis:list.filter((_,j)=>j!==i)},true)).join('');
  const view=row(card('Modelo',strip(d.bandas_visibles,true))+card('Tu tira',strip(bands(latest),true))+
   '<div style="flex:1">Elige '+(k===2?'dos tintas distintas':'una tinta')+' por hipótesis. Toca una hipótesis para quitarla.'+row(pills)+'</div>')+row(stickers);
  list.forEach(h=>steps.push(h.join(' + ')+' · Bandas '+bands(h).sort().join(', ')+'.'));
  return done(view,ok,ok?'Las alturas visibles coinciden.':!list.length?'Elige una tinta del banco.':latest.length<k?'Completa esta pareja.':!list.every(fits)?'Revisa qué alturas sobran o faltan. La fila tapada no cuenta.':'Aún hay otra posibilidad que encaja.');
 }
 if(id==='Q08'){
  function tank(n,t,v){
   if(!v)return card(n,' · Vacío');
   const w=182/v;
   const cells=ints(v,1).map(i=>box(3+(i-1)*w,12,w-2,75,'#ddd7ef')+box(3+(i-1)*w,87-Math.min(75,12*t/v),w-2,Math.min(75,12*t/v),'#776ab3')).join('');
   steps.push(n+' · '+t+' unidades de tinte en '+v+' casillas.');
   return card(n,svg(190,97,cells)+'Tinte '+t+' · Casillas '+v);
  }
  let ok,html;
  if(d.A){
   const diff=d.A.tinte*d.B.volumen-d.B.tinte*d.A.volumen;
   ok=a.mayor===(diff===0?'igual':diff>0?'A':'B');
   html=row(tank('A',d.A.tinte,d.A.volumen)+tank('B',d.B.tinte,d.B.volumen))+row(d.opciones.map(v=>button(v,{mayor:v},a.mayor===v)).join(''));
  }else if(d.original){
   const t=a.tinte_nuevo??0;
   html=row(tank('Original',d.original.tinte,d.original.volumen)+tank('Copia',t,d.volumen_nuevo))+row(pick('Tinte de la copia',ints(d.max_tinte),a.tinte_nuevo,v=>({tinte_nuevo:v})));
   ok=valid(a.tinte_nuevo,0,d.max_tinte)&&t*d.original.volumen===d.original.tinte*d.volumen_nuevo;
  }else if(d.cartuchos){
   const chosen=arr(a.cartuchos),pairs=chosen.filter(i=>valid(i,1,d.cartuchos.length)).map(i=>d.cartuchos[i-1]);
   const vol=sum(pairs.map(v=>v.volumen)),t=sum(pairs.map(v=>v.tinte));
   html=row(d.cartuchos.map((v,i)=>button('Cartucho '+(i+1)+'<br>'+v.tinte+' tinte · '+v.volumen+' casillas',{cartuchos:toggle(chosen,i+1)},chosen.includes(i+1),chosen.length>=2&&!chosen.includes(i+1))).join(''))+row(tank('Mezcla',t,vol)+' Meta · '+d.volumen_meta+' casillas con '+d.meta_por_casilla+' en cada una.');
   ok=ids(chosen,d.cartuchos.length,2)&&vol===d.volumen_meta&&t===d.meta_por_casilla*vol;
  }else{
   const vol=d.volumen+(a.agregar_agua??0);
   ok=valid(a.agregar_agua,0,d.reserva_agua)&&d.tinte===vol*d.meta_por_casilla;
   html=row(tank('Inicio',d.tinte,d.volumen)+tank('Final',d.tinte,vol))+row(pick('Agua añadida',ints(d.reserva_agua),a.agregar_agua,v=>({agregar_agua:v})));
  }
  return done(html,ok,ok?'La proporción es correcta.':'Reparte el tinte en partes iguales entre las casillas. Compara cuánto hay en cada una.');
 }

 if(id==='Q09'){
  const groups=[...d.antes,...d.despues],m=groups.map(atoms),symbols=unique(m.flatMap(keys));
  const values=d.fijos.map((x,i)=>arr(a.perillas)[i]??x??d.inicio?.[i]??null);
  const side=(v,k,left)=>sum(m.map((g,i)=>(i<d.antes.length)===left?(v[i]||0)*(g[k]||0):0));
  const balanced=v=>symbols.every(k=>side(v,k,true)===side(v,k,false));
  const legal=v=>v.every((n,i)=>valid(n,1,d.tope)&&(d.fijos[i]==null||n===d.fijos[i]))&&(!d.inicio||v.filter((n,i)=>n!==d.inicio[i]).length===1);
  if(d.minimo){
   const cache=chemistry.minimos??=new WeakMap();
   if(!cache.has(d)){
    let min=Infinity;
    // The script sets up to four dials between 1 and 6. Search once per scenario.
    for(let i=0;i<d.tope**groups.length;i++){
     const v=groups.map((_,j)=>1+Math.floor(i/d.tope**j)%d.tope);
     if(legal(v)&&balanced(v))min=Math.min(min,sum(v));
    }
    cache.set(d,min);
   }
  }
  const chosen=arr(a.perillas),checked=chosen.length===groups.length&&legal(chosen);
  const ok=checked&&balanced(values)&&(!d.minimo||sum(values)===chemistry.minimos.get(d));
  const knobs=groups.map((g,i)=>{
   const sep=i===d.antes.length?'➜':i?'+':'';
   return sep+card(formula(g),row(pick('×',ints(d.tope,1),values[i],v=>({perillas:change(values,i,v)}),d.fijos[i]!=null))+molecule(g));
  }).join('');
  const counts=symbols.map(k=>{
   const left=side(values,k,true),right=side(values,k,false);
   steps.push(k+' · '+left+' antes y '+right+' después.');
   return card(badge(k),left+' '+(left===right?'=':'≠')+' '+right);
  }).join('');
  const view=row(knobs)+row(counts)+row('Total de grupos · '+sum(values)+(d.inicio?' · Inicio '+d.inicio.join(', '):''));
  return done(view,ok,ok?'Los dos lados tienen la misma cantidad de cada símbolo.':!checked?(d.inicio?'Cambia solo una perilla del inicio.':'Ajusta todas las perillas libres.'):!balanced(values)?'Busca el símbolo con cantidades distintas.':'Prueba con menos grupos en total.');
 }
 if(id==='Q10'){
  const names=keys(d.catalogo),slots=fill(a.capas,d.capas);
  if(!slots[0]&&d.base_fija)slots[0]=d.base_fija;
  function evaluate(choices){
   const layers=choices.filter(v=>names.includes(v)).map(v=>d.catalogo[v]);
   const cost=sum(layers.map(v=>v.coste)),flex=layers.every(v=>v.flexible),protect=!!layers.at(-1)?.protege;
   const out=[...'RVA'].filter(c=>layers.every(v=>v.deja.includes(c))).join('');
   const valid=choices.length===d.capas&&layers.length===d.capas&&unique(choices).length===d.capas&&(!d.base_fija||choices[0]===d.base_fija)&&
    out===d.salida&&(!d.enrollable||flex)&&(!d.proteccion||protect)&&cost<=d.presupuesto;
   return {cost,flex,protect,out,valid};
  }
  const {out,cost,flex,protect}=evaluate(slots),legal=evaluate(arr(a.capas)).valid;
  const min=d.minimo?Math.min(...names.flatMap(x=>names.map(y=>evaluate([x,y]))).filter(r=>r.valid).map(r=>r.cost)):0;
  const ok=legal&&(!d.minimo||cost===min);
  const controls=slots.map((x,i)=>pick(i?'Cubierta':'Base',['Quitar',...names],x,v=>({capas:change(slots,i,v==='Quitar'?null:v)}),!i&&d.base_fija)).join('');
  const beams=[...'RVA'].map((c,i)=>{
   const stop=slots.findIndex(x=>names.includes(x)&&!d.catalogo[x].deja.includes(c)),y=12+21*i;
   return text(14,y+5,c,'white')+box(29,y-5,stop<0?266:91+stop*85,10,['#ff715e','#6ceb91','#6dcaff'][i]);
  }).join('');
  const light=svg(320,70,box(0,0,320,70,'#153847')+beams+slots.map((x,i)=>x?box(118+i*85,2,7,65,'#fff1bb'):'').join(''));
  const catalogue=entries(d.catalogo).map(([name,v])=>card(str(name)+' · '+v.coste+' fichas','<br>'+v.deja+' · '+(v.flexible?'Flexible':'Rígida')+(v.protege?'<br>Protege':''))).join('');
  steps.push('Luz de entrada RVA. Salida '+(out||'oscura')+'.','Gasto '+cost+' de '+d.presupuesto+' fichas.');
  if(slots.every(Boolean))steps.push((flex?'Se enrolla.':'No se enrolla.')+(protect?' La cubierta protege.':' Sin protección exterior.'));
  return done(row(controls)+row(light+steps.join(' '))+row(catalogue),ok,ok?'La luz y las propiedades coinciden.':!slots.every(Boolean)?'Elige las capas en orden.':!out?'No pasa luz. Retira la cubierta para probar otra.':legal?'Consigue el mismo efecto con menos fichas.':'Comprueba la salida, el costo y las propiedades de las capas.');
 }
}

