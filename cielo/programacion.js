'use strict';
function programacion(e,a={}){
 const d=e.datos,modo=d.modo;
 const pasos=[];
 let html='',ok=false,mensaje='';
 const rango=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>lo+i);
 const lista=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
 const uno=(v,n)=>Number.isInteger(v)&&v>=1&&v<=n;
 const igual=(x,y)=>Array.isArray(x)&&x.length===y.length&&y.every((v,i)=>v===x[i]);
 const cambiar=(xs,i,x)=>xs.map((v,j)=>i===j?x:v);
 const palabra=(s,alf,max)=>typeof s==='string'&&s.length>=1&&s.length<=max&&[...s].every(x=>alf.includes(x));
 const distancia=(x,y)=>x.length===y.length?[...x].filter((ch,i)=>ch!==y[i]).length:Infinity;
 const txt=x=>esc(String(x));
 const arg=obj=>JSON.stringify(obj).replaceAll('&','&amp;').replaceAll("'",'&#39;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const boton=(nombre,obj,on=false,off=false)=>`<button class="${on?'activo':''}" ${off?'disabled':`onclick='editar(${arg(obj)})'`}>${txt(nombre)}</button>`;
 const fila=(titulo,contenido)=>`<div class="fila" style="margin:7px 0"><b>${txt(titulo)}</b>${contenido}</div>`;
 const ficha=(v,on=false)=>`<span class="ficha ${on?'activo':''}">${txt(v??'·')}</span>`;
 const hilera=(xs,marcar=()=>false)=>[...xs].map((x,i)=>ficha(x,marcar(i))).join('');
 const elige=(titulo,opciones,v,update,etiqueta=x=>x)=>`<label>${txt(titulo)} <select onchange="editar(JSON.parse(this.value))"><option disabled ${opciones.includes(v)?'':'selected'}>—</option>${opciones.map(x=>`<option value='${arg(update(x))}' ${v===x?'selected':''}>${txt(etiqueta(x))}</option>`).join('')}</select></label>`;
 const bloques=(opciones,v,update,etiqueta=x=>x)=>opciones.map(x=>boton(etiqueta(x),update(x),x===v)).join('');
 function cinta(titulo,xs,opciones,max,update){
  return fila(titulo,opciones.map(x=>boton(x,update(xs.concat(x)),false,xs.length>=max)).join('')+boton('Borrar',update(xs.slice(0,-1)),false,!xs.length)+`<b>${xs.length} / ${max}</b>`)+fila('Tu cinta',hilera(xs)||'Vacía');
 }
 function resultado(correcto,bien,mal){
  ok=!!correcto;mensaje=ok?bien:mal;
 }
 function linea(s){pasos.push(String(s))}
 switch(e.id.slice(0,3)){
 case 'P02':{
  const marcos=d.marcos.map((m,i)=>({
   cuerpo:m.cuerpo_fijo??(typeof a.marcos?.[i]?.cuerpo==='string'?a.marcos[i].cuerpo:m.averia||''),
   vueltas:m.vueltas_fijas??a.marcos?.[i]?.vueltas??null
  }));
  let tela='',valido=Array.isArray(a.marcos)&&a.marcos.length===d.marcos.length;
  const dial=rango(...d.dial);
  html=fila('Modelo',`<strong style="font-size:23px;letter-spacing:5px">${txt(d.modelo)}</strong>`);
  marcos.forEach(({cuerpo,vueltas},i)=>{
   const m=d.marcos[i],paso=a.marcos?.[i];
   const poner=obj=>({marcos:cambiar(marcos,i,{cuerpo,vueltas,...obj})});
   let controles=m.cuerpo_fijo?hilera(cuerpo):m.averia?[...cuerpo].map((x,j)=>elige('',[...d.formas],x,y=>poner({cuerpo:[...cuerpo].toSpliced(j,1,y).join('')}))).join(''):cinta('Figuras',cuerpo,[...d.formas],m.tope,x=>poner({cuerpo:x}));
   html+=fila('Marco '+(i+1),controles+(m.vueltas_fijas?ficha('× '+vueltas):elige('Vueltas',dial,vueltas,x=>poner({vueltas:x}))));
   const legal=palabra(cuerpo,d.formas,m.tope)&&dial.includes(vueltas);
   valido&&=legal&&paso?.cuerpo===cuerpo&&paso.vueltas===vueltas&&(!m.averia||distancia(m.averia,cuerpo)===1);
   if(legal)for(let j=1;j<=vueltas;j++){tela+=cuerpo;linea(`Marco ${i+1}, vuelta ${j} · ${tela}`)}
  });
  const primera=[...d.modelo].findIndex((x,i)=>x!==tela[i]);
  html+=fila('Tejido',`<strong style="font-size:23px;letter-spacing:5px">${txt(tela||'…')}</strong>`);
  resultado(valido&&tela===d.modelo,'Cada vuelta encaja con el modelo.',!tela?'Completa las figuras y las vueltas.':primera!==-1?'Revisa la figura '+(primera+1)+'.':'Revisa la longitud y los candados.');
  break;
 }
 case 'P03':{
  const dial=rango(...d.limites);
  let cambios=d.bloques,listo=true;
  if(modo==='inicio')html=fila('Inicio',elige('Dial',dial,a.inicio,x=>({inicio:x})));
  if(modo==='orden'){
   cambios=Array.isArray(a.orden)?a.orden:[];
   const fichas=[...d.bloques];
   for(const c of cambios){
    const i=fichas.indexOf(c);
    if(i===-1){listo=false;break}
    fichas.splice(i,1);
   }
   html=cinta('Vagones disponibles',cambios,fichas,d.bloques.length,x=>({orden:x}));
   listo&&=!fichas.length;
  }
  if(modo==='ranura'){
   listo=d.inventario.includes(a.ficha);
   html=fila('Ficha común',bloques(d.inventario,a.ficha,x=>({ficha:x})));
   cambios=d.bloques.map(v=>v==='?'&&listo?a.ficha:v);
  }
  let fuera=false;
  for(const filaPrueba of d.pruebas||[d]){
   let v=modo==='inicio'?a.inicio:filaPrueba.inicio;
   const traza=[];
   let tramo=ficha(v);
   if(!dial.includes(v))listo=false;
   for(const c of cambios){
    tramo+=` → <b>${txt(c)}</b> → `;
    if(!dial.includes(v)||c==='?'||![...d.bloques,...(d.inventario||[])].includes(c)){tramo+=ficha('?');continue}
    const anterior=v;
    v=c==='×2'?v*2:v+Number(c);
    if(!dial.includes(v)){linea(`${anterior} ${c} sale del dial.`);fuera=true;break}
    traza.push(v);
    if(modo==='visores'){
     const i=traza.length-1;
     const visores=lista(cambios.length,k=>a.visores?.[k]??null);
     tramo+=elige('Visor '+(i+1),dial,visores[i],x=>({visores:cambiar(visores,i,x)}));
    }else tramo+=ficha(v);
    linea(`${anterior} ${c} → ${v}`);
   }
   html+=fila(filaPrueba.meta!=null?'Meta '+filaPrueba.meta:'Rueda',tramo);
   listo&&=modo==='visores'?igual(a.visores,traza):v===filaPrueba.meta;
  }
  resultado(listo&&!fuera,'Cada visor quedó calibrado.',fuera?'El dial solo acepta valores de 0 a 60.':'Aplica cada cambio al valor del visor anterior.');
  break;
 }
 case 'P04':{
  const op=d.signo??a.signo,lim=d.limite??a.limite,dial=rango(...d.dial),doble=modo==='doble';
  const carriles=lista(d.entradas.length,i=>a.carriles?.[i]??null);
  const iconos={sol:'☀ Sol',luna:'☾ Luna',estrella:'★ Estrella'};
  const pass=x=>({'<':x<lim,'≤':x<=lim,'=':x===lim,'≥':x>=lim,'>':x>lim})[op];
  const listo=doble?dial.includes(a.a)&&dial.includes(a.b)&&a.a<a.b:dial.includes(lim)&&['<','≤','=','≥','>'].includes(op)&&op!==d.averia;
  if(doble){
   html=fila('☀ Sol si x <',elige('a',dial,a.a,x=>({a:x,b:a.b}))+elige('☾ Luna si x ≤ b',dial,a.b,x=>({a:a.a,b:x}))+'<b>★ Resto</b>');
  }else{
   html=fila('☀ Sol si x', (d.signos?elige('Signo',d.signos,a.signo,x=>({signo:x})):ficha(op))+
    (modo==='umbral'?elige('Límite',dial,a.limite,x=>({limite:x})):ficha(lim))+'<b>☾ Luna en otro caso</b>');
   if(d.averia)html+=fila('Comparador averiado',ficha(d.averia));
  }
  const salidas=d.entradas.map(x=>doble?(x<a.a?'sol':x<=a.b?'luna':'estrella'):pass(x)?'sol':'luna');
  const plan=modo==='repartir'?a.carriles:d.guia;
  html+='<div class="fila">'+d.entradas.map((x,i)=>{
   if(listo)linea(`Entrada ${x} → ${salidas[i]}`);
   const opcion=modo==='repartir'?elige('', ['sol','luna'],carriles[i],v=>({carriles:cambiar(carriles,i,v)}),v=>iconos[v]):
    ficha(listo?iconos[salidas[i]]:'?',listo&&plan[i]===salidas[i]);
   return `<div class="ficha" style="text-align:center"><b>${x}</b><div>↓</div>${opcion}${d.guia?`<div>Meta ${iconos[d.guia[i]]}</div>`:''}</div>`;
  }).join('')+'</div>';
  resultado(listo&&igual(plan,salidas),'Todas las entradas llegaron a sus carriles.',!listo&&doble?'Elige dos límites con a menor que b.':'Revisa qué pasa justo en el límite.');
  break;
 }
 case 'P05':{
  const cadena=modo==='cadena',predice=modo==='predecir';
  const op=cadena?a.primera:modo==='puerta'?a.puerta:d.puerta;
  const inv=modo==='inversion'?a.invertir:(d.invertir||'ninguno');
  const valido=['Y','O','UNO'].includes(op)&&['A','B','ambos','ninguno'].includes(inv)&&(!cadena||d.opciones.includes(a.segunda));
  const puerta=(v,w,k)=>k==='Y'?v&w:k==='O'?v|w:v^w;
  const bits=lista(d.filas.length,i=>a.salidas?.[i]??'·');
  if(cadena)html=fila('A y B →',elige('Puerta 1',d.opciones,op,x=>({primera:x,segunda:a.segunda}))+elige('→ con C en puerta 2',d.opciones,a.segunda,x=>({primera:op,segunda:x})));
  else html=fila('Puerta', (modo==='puerta'?bloques(d.opciones,op,x=>({puerta:x})):ficha(op))+
   (modo==='inversion'?'<b>Invertir</b>'+bloques(d.opciones,inv,x=>({invertir:x})):ficha('Invertir · '+inv)));
  let salida='';
  html+='<div class="fila">'+d.filas.map((s,i)=>{
   const [x,y,z]=[...s].map(Number);
   const t=puerta(x^Number(inv==='A'||inv==='ambos'),y^Number(inv==='B'||inv==='ambos'),op);
   const r=cadena?puerta(t,z,a.segunda):t;
   if(valido){salida+=r;linea(s+(cadena?' → '+t:'')+' → '+r)}
   const botonera=predice?bloques(['0','1'],bits[i],v=>({salidas:cambiar(bits,i,v).join('')})):ficha(valido?r:'?',valido&&String(r)===d.objetivo[i]);
   return `<div class="ficha" style="text-align:center;min-width:68px"><small>${txt(d.orden)}</small><div><b>${s}</b></div><div>↓${cadena&&valido?' '+t+' ↓':''}</div>${botonera}${d.objetivo?`<div>Meta ${d.objetivo[i]}</div>`:''}</div>`;
  }).join('')+'</div>';
  resultado(valido&&salida===(predice?a.salidas:d.objetivo),'¡El circuito reproduce todas las filas!','Y necesita dos unos. O necesita al menos uno. UNO necesita exactamente uno.');
  break;
 }
 case 'P06':{
  const letras=['A','B','C'],reloj=rango(...d.reloj),editarToques=!d.toques;
  const demoras=modo==='componer'?a.demoras||{}:modo==='reparar'?{...d.demoras,[d.ajustar]:a.demora}:d.demoras;
  const fijas=letras.every(k=>rango(0,4).includes(demoras[k]));
  const reparto=modo!=='componer'||(Object.keys(demoras).length===3&&igual(Object.values(demoras).sort(),d.demoras_disponibles));
  html=fila('Demoras',letras.map(k=>{
   if(modo==='componer')return elige(k,d.demoras_disponibles,demoras[k],v=>({toques:a.toques||[],demoras:{...demoras,[k]:v}}));
   if(d.ajustar===k)return elige(k+' (antes '+d.demoras[k]+')',rango(0,4),a.demora,v=>({demora:v}));
   return ficha(k+' + '+demoras[k]);
  }).join(''));
  const toques=d.toques||(Array.isArray(a.toques)?a.toques:[]);
  const sonidos=d.objetivo||(Array.isArray(a.sonidos)?a.sonidos:[]);
  const legales=ev=>ev.length<=39&&ev.every(p=>Array.isArray(p)&&p.length===2&&reloj.includes(p[0])&&letras.includes(p[1]))&&new Set(ev.map(String)).size===ev.length;
  const esta=(ev,t,k)=>ev.some(p=>p?.[0]===t&&p?.[1]===k);
  const salida=legales(toques)&&fijas?toques.map(([t,k])=>[t+demoras[k],k]).sort(([t,k],[u,l])=>t-u||k.localeCompare(l)):[];
  for(const [t,k] of salida)linea(`${k} · ${t-demoras[k]} + ${demoras[k]} → pulso ${t}`);
  function pista(tipo,eventos,abierta){
   let tabla=`<b>${tipo}</b>`+reloj.map(t=>`<b>${t}</b>`).join('');
   for(const k of letras){
    tabla+=`<b>${k}</b>`;
    for(const t of reloj){
     const on=esta(eventos,t,k);
     if(abierta){
      const eventos2=on?eventos.filter(p=>p?.[0]!==t||p?.[1]!==k):eventos.concat([[t,k]]);
      const nuevo=editarToques?{toques:eventos2,demoras:a.demoras}:{sonidos:eventos2};
      tabla+=`<button aria-label="${tipo} ${k} pulso ${t}" aria-pressed="${on}" class="${on?'activo':''}" style="padding:3px;min-height:27px" onclick='editar(${arg(nuevo)})'>${on?'●':'·'}</button>`;
     }else{
      const extra=d.objetivo&&tipo==='Meta'&&esta(salida,t,k);
      tabla+=`<span class="ficha ${extra&&on?'activo':''}" style="padding:4px;background:${extra&&!on?'#ffc0a8':on&&!extra?'#f6d58e':''}">${on?'●':extra?'×':'·'}</span>`;
     }
    }
   }
   return `<div style="display:grid;grid-template-columns:78px repeat(13,minmax(26px,1fr));gap:4px;text-align:center;align-items:center;margin:8px 0">${tabla}</div>`;
  }
  html+=pista('Toques',toques,editarToques)+pista(d.objetivo?'Meta':'Sonidos',sonidos,!d.objetivo);
  const coincide=legales(toques)&&legales(sonidos)&&salida.length===sonidos.length&&salida.every(([t,k])=>esta(sonidos,t,k));
  resultado(fijas&&reparto&&coincide,'¡Las tres campanas están a tiempo!',!fijas||!reparto?'Revisa las demoras de las tres campanas.':salida.some(([t])=>t>12)?'Un sonido cae después del pulso 12.':'Marca los pulsos. Cada campana espera su propia demora.');
  break;
 }
 case 'P07':{
  const paginas=[...d.album],formas=[...d.formas];
  const mostrar=xs=>xs.map((v,i)=>ficha((i+1)+' · '+v)).join('')||'Vacío';
  html=fila('Álbum',mostrar(paginas));
  if(modo==='leer'){
   const lectura=d.indices.map(i=>{linea(`Página ${i} → ${paginas[i-1]}`);return paginas[i-1]}).join('');
   html+=fila('Lee en este orden',hilera(d.indices))+cinta('Copiar',typeof a.lectura==='string'?a.lectura:'',formas,d.indices.length,x=>({lectura:x}));
   resultado(a.lectura===lectura,'Leíste las páginas en orden.','La primera página es la número 1.');
   break;
  }
  const libre=modo==='construir';
  const receta=libre?(Array.isArray(a.receta)?a.receta:[]):d.receta;
  let legal=receta.length>0&&receta.length<=(d.presupuesto||5);
  if(d.meta)html+=fila('Meta',mostrar([...d.meta]));
  for(let i=0;i<Math.min(5,receta.length);i++){
   if(!Array.isArray(receta[i])){legal=false;break}
   let [op,p,x]=receta[i];
   const n=paginas.length,indices=rango(1,n+(op==='insertar'?1:0));
   const cambia=i===receta.length-1&&modo==='corregir';
   const pon=(pos,extra)=>({receta:cambiar(receta,i,op==='quitar'?[op,pos]:[op,pos,extra])});
   if(cambia)p=a.indice;
   let controles=libre||cambia?elige('Página',indices,p,v=>cambia?{indice:v}:pon(v,x)):ficha(p);
   if(op!=='quitar')controles+=libre?elige(op==='intercambiar'?'Con':'Figura',op==='intercambiar'?rango(1,n).filter(v=>v!==p):formas,x,v=>pon(p,v)):ficha(x);
   html+=fila((i+1)+' · '+op,controles+(cambia?`<small>Antes ${receta[i][1]}</small>`:''));
   if(!indices.includes(p)||(libre&&!d.herramientas.includes(op))||receta[i].length!==(op==='quitar'?2:3)){legal=false;break}
   if(op==='quitar')paginas.splice(p-1,1);
   else if(op==='intercambiar'&&uno(x,n)&&p!==x)[paginas[p-1],paginas[x-1]]=[paginas[x-1],paginas[p-1]];
   else if(op==='insertar'&&formas.includes(x)&&n<9)paginas.splice(p-1,0,x);
   else if(op==='cambiar'&&formas.includes(x))paginas[p-1]=x;
   else{legal=false;break}
   linea(`${op} ${p} ${x??''} → ${paginas.join('')||'vacío'}`);
  }
  if(libre){
   const quitar=boton('Retirar última',{receta:receta.slice(0,-1)},false,!receta.length);
   const herramientas=d.herramientas.map(op=>{
    const nueva=op==='quitar'?[op,null]:[op,null,null];
    const bloqueada=receta.length>=d.presupuesto||(!legal&&receta.length>0)||(op==='insertar'?paginas.length>=9:paginas.length<(op==='intercambiar'?2:1));
    return boton(op,{receta:[...receta,nueva]},false,bloqueada);
   }).join('');
   html+=fila(`${receta.length} / ${d.presupuesto}`,herramientas+quitar);
  }
  if(modo==='ejecutar')html+=cinta('Resultado',typeof a.resultado==='string'?a.resultado:'',formas,9,x=>({resultado:x}));
  else html+=fila('Ahora',mostrar(paginas));
  resultado(legal&&paginas.join('')===(d.meta??a.resultado),'Las páginas quedan en su lugar.',!legal?'Completa las posiciones de cada herramienta.':'Vuelve a contar desde 1 después de cada cambio.');
  break;
 }
 case 'P08':{
  const compone=modo==='componer',repara=modo==='reparacion';
  const molde=(v,n)=>palabra(v,d.figuras+'x',5)&&v.length===n&&v.includes('x');
  const casillas=(cadena,n,opciones,update)=>lista(n,i=>{
   const xs=lista(n,j=>cadena?.[j]??'·');
   return elige('',[...opciones],xs[i],v=>update(cambiar(xs,i,v).join('')));
  }).join('');
  const f=repara||compone?a.F:d.F,g=a.G;
  const listo=molde(f,d.largo_F||d.F.length)&&(!compone||molde(g,d.largo_G))&&(!repara||distancia(f,d.F)===1);
  if(repara)html=fila('Original',hilera(d.F));
  html+=fila('Molde F',compone||repara?casillas(f??d.F,d.largo_F||d.F.length,d.piezas,x=>({F:x,G:g})):hilera(f));
  if(compone)html+=fila('Luego G',casillas(g,d.largo_G,d.piezas,x=>({F:f,G:x})));
  if(modo==='entrada')html+=fila('Entradas',casillas(a.entradas,d.pedidos.length,d.figuras,x=>({entradas:x})));
  const entradas=d.entradas??a.entradas;
  const n=d.entradas?.length??d.pedidos.length;
  let legal=listo&&palabra(entradas,d.figuras,n)&&entradas.length===n;
  const respuesta=lista(n,i=>a.salidas?.[i]??'');
  const tiras=lista(n,i=>{
   const x=entradas?.[i];
   const intermedio=listo&&[...d.figuras].includes(x)?f.replaceAll('x',x):'';
   const salida=compone&&intermedio?g.replaceAll('x',intermedio):intermedio;
   if(salida)linea(`${x} → F → ${intermedio}`+(compone?` → G → ${salida}`:''));
   let vista=ficha(x)+' → ';
   if(modo==='imprimir')vista+=casillas(respuesta[i],d.F.length,d.figuras,v=>({salidas:cambiar(respuesta,i,v)}));
   else vista+=(compone?ficha(intermedio||'…')+' → ':'')+ficha(salida||'…',salida===d.pedidos[i])+'<b>Meta</b>'+ficha(d.pedidos[i]);
   html+=fila('Tira '+(i+1),vista);
   return salida;
  });
  resultado(legal&&igual(d.pedidos??a.salidas,tiras),'Todas las tiras coinciden.',!listo?'Cada molde necesita una x. Revisa los huecos.':'Sustituye todas las x a la vez con la misma entrada.');
  break;
 }
 case 'P09':{
  const estados=Object.keys(d.estados),eventos=Object.keys(d.eventos);
  const [origen,tecla]=d.celda||[];
  const cambio=estados.includes(a.destino)&&a.destino!==d.tabla[origen]?.[tecla];
  const destino=(s,b)=>s===origen&&b===tecla&&cambio?a.destino:d.tabla[s][b];
  html=`<div style="display:grid;grid-template-columns:repeat(4,minmax(86px,1fr));gap:4px;text-align:center;align-items:center"><b>Estado</b>${eventos.map(b=>`<b>${b} · ${d.eventos[b]}</b>`).join('')}`;
  for(const s of estados){
   html+=`<b>${s} · ${d.estados[s]}</b>`;
   for(const b of eventos)html+=s===origen&&b===tecla?elige(s+' → '+b,estados,a.destino,x=>({destino:x})):ficha(destino(s,b),s===d.inicio);
  }
  html+='</div>';
  const botones=d.cinta??(typeof a.cinta==='string'?a.cinta:'');
  const legal=palabra(botones,d.botones||eventos,d.maximo||8);
  if(d.cinta)html+=fila('Botones',hilera(botones));
  else html+=cinta('Botones',botones,[...d.botones],d.maximo,x=>({cinta:x}));
  if(modo==='predecir')html+=cinta('Estados',typeof a.huella==='string'?a.huella:'',estados,botones.length,x=>({huella:x}));
  if(d.registro)html+=fila('Registro',hilera(d.registro));
  function recorrer(inicio,meta){
   let camino=inicio;
   if(legal)for(const b of botones){
    const s=camino.at(-1),t=destino(s,b);
    camino+=t;
    linea(`${s} con ${b} → ${t}`);
   }
   if(modo!=='predecir')html+=fila(meta?'Meta '+meta:'Ensayo',hilera(camino));
   return camino;
  }
  const ruta=recorrer(d.inicio,d.meta);
  let correcto;
  if(modo==='predecir')correcto=a.huella===ruta.slice(1);
  else if(modo==='reparar')correcto=cambio&&ruta.slice(1)===d.registro;
  else{
   correcto=ruta.at(-1)===d.meta&&(!d.paso_obligatorio||ruta[d.maximo-1]===d.paso_obligatorio);
   if(modo==='pareja')correcto=recorrer(d.segundo_inicio,d.segunda_meta).at(-1)===d.segunda_meta&&correcto;
  }
  resultado(legal&&correcto,'Cada proyector llegó a su destino.','Tras cada botón, lee la fila del nuevo estado. El inicio es '+d.inicio+'.');
  break;
 }
 case 'P10':{
  function ensayo(p,x){
   const n=x+p.carga,si=n>=p.umbral,bono=si?p.si:p.no;
   return [n,si?'sí':'no',bono,n+bono];
  }
  const falla=(p,x)=>ensayo(p,x)[3]!==ensayo(d.plano,x)[3];
  const nombre=p=>`+${p.carga} → ≥ ${p.umbral} → sí +${p.si} / no +${p.no}`;
  const plano=fila('Plano',ficha(nombre(d.plano)));
  let prototipo=d.prototipo;
  html=plano;
  if(modo==='reparar'){
   html+=fila('Repuestos',bloques(rango(1,d.repuestos.length),a.repuesto,v=>({repuesto:v}),v=>v+' · '+Object.entries(d.repuestos[v-1])[0].join(' = ')));
   const legal=uno(a.repuesto,d.repuestos.length);
   if(legal)prototipo={...prototipo,...d.repuestos[a.repuesto-1]};
   html+=fila('Prototipo',ficha(nombre(prototipo)));
   const fallos=d.entradas.filter(x=>falla(prototipo,x));
   html+=fila('Pruebas',d.entradas.map(x=>{
    const bien=!fallos.includes(x);
    linea(`${x} → plano ${ensayo(d.plano,x)[3]}, prototipo ${ensayo(prototipo,x)[3]}`);
    return ficha(x+(bien?' ✓':' ×'),bien);
   }).join(''));
   resultado(legal&&!fallos.length,'Las once pruebas coinciden.',legal?'Prueba con la entrada '+fallos[0]+'.':'Elige un repuesto para hacer la prueba.');
  }else if(modo==='certificar'){
   const pruebas=Array.isArray(a.pruebas)?a.pruebas:[];
   const legal=uno(a.modulo,d.modulos.length)&&pruebas.length===d.cupos&&new Set(pruebas).size===d.cupos&&pruebas.every(x=>d.entradas.includes(x));
   html+=fila('Entradas',d.entradas.map(x=>{
    const esta=pruebas.includes(x);
    return boton(x,{pruebas:esta?pruebas.filter(v=>v!==x):[...pruebas,x],modulo:a.modulo},esta,!esta&&pruebas.length>=d.cupos);
   }).join(''));
   let cumple=legal;
   d.modulos.forEach((p,i)=>{
    const elegido=a.modulo===i+1;
    let filaModulo=boton('Módulo '+(i+1),{modulo:i+1,pruebas},elegido)+ficha(nombre(p));
    for(const x of pruebas.slice(0,2).filter(v=>d.entradas.includes(v))){
     linea(`Módulo ${i+1} · ${x} → ${ensayo(p,x)[3]} frente al plano ${ensayo(d.plano,x)[3]}`);
     filaModulo+=ficha(x+(falla(p,x)?' ×':' ✓'),!falla(p,x));
    }
    html+=fila('',filaModulo);
    cumple&&=elegido?!d.entradas.some(x=>falla(p,x)):pruebas.some(x=>falla(p,x));
   });
   resultado(cumple,'Tus dos pruebas detectan cada módulo defectuoso.','Selecciona un módulo y dos entradas distintas. Cada rival debe fallar al menos una vez.');
  }else{
   const x=d.entrada??a.entrada;
   html+=fila('Prototipo',ficha(nombre(prototipo)));
   if(modo==='detectar')html+=fila('Entrada',bloques(d.entradas,x,v=>({entrada:v})));
   else html+=fila('Primer visor diferente',bloques([1,2,3,4],a.visor,v=>({visor:v})));
   if(d.entradas.includes(x)){
    const plano=ensayo(d.plano,x),real=ensayo(prototipo,x);
    html+=fila('Plano · '+x,hilera(plano))+fila('Prototipo · '+x,hilera(real));
    for(let i=0;i<4;i++)linea(`Visor ${i+1} · plano ${plano[i]} y prototipo ${real[i]}`);
    if(modo==='detectar')resultado(falla(prototipo,x),'¡Las salidas finales son distintas!','Los dos bancos dieron '+plano[3]+'. Prueba otra entrada.');
    else resultado(a.visor===plano.findIndex((v,i)=>v!==real[i])+1,'Has localizado la primera diferencia.','Compara los cuatro visores desde la izquierda.');
   }else mensaje='Elige una entrada para activar los visores.';
  }
  break;
 }
 }
 if(!pasos.length)linea(mensaje);
 return {html,ok,mensaje,pasos};
}
