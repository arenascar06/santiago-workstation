// Controls share undoable edits. Each model calculates its output without touching the DOM.
const json=JSON.stringify, esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const equal=(a,b)=>json(a)===json(b), series=n=>Array.from({length:n},(_,i)=>i);
function button(text,obj,cl='',attr=''){
 return '<button class="'+cl+'" '+attr+' onclick="edit('+esc(json(obj))+')">'+esc(text)+'</button>'
}
function control(caption,route,v,min=0,max=9999,options=null,displayOption=null){
 let attr='aria-label="'+esc(caption)+'" onchange="adjust(this,'+esc(json(route))+')"';
 if(!options)attr+=' oninput="adjust(this,'+esc(json(route))+',true)"';
 return '<label>'+esc(caption)+' '+(options?'<select '+attr+'><option value="">—</option>'+options.map(x=>'<option '+(displayOption?'translate="no" ':'')+'value="'+esc(json(x))+'" '+(v===x?'selected':'')+'>'+esc(displayOption?displayOption(x):x)+'</option>').join('')+'</select>':'<input type="number" step="any" min="'+min+'" max="'+max+'" value="'+(Number.isFinite(v)?v:'')+'" '+attr+'>')+'</label>'
}
function chart(v,w=740,h=144){return '<svg viewBox="0 0 '+w+' '+h+'" width="100%" style="max-height:'+h+'px" aria-hidden="true">'+v+'</svg>'}
function model(e,a){
 const b=e.id.slice(0,3),d=e.datos;
 if(b.slice(1)!=='01')return (b[0]==="M"?math:b[0]==="F"?physics:b[0]==="Q"?chemistry:b[0]==="P"?coding:observatory)(e,a);
 let html='',stepList=[],ok=false,message='',sceneFrames=[];
 if(b==='M01'){
  const order=a.orden||[],freeItems=[...d.sellos],savings=d.modo==='ahorra';
  let total=d.inicio,activeItems=0;
  function mold(){
   const n=Math.max(d.meta,total,1),r=Math.min(14,335/Math.min(n,25),51/Math.ceil(n/25));
   const badges=series(Math.max(total,d.meta)).map(i=>'<circle cx="'+(27+i%25*(r*2+1))+'" cy="'+(23+Math.floor(i/25)*(r*2+1))+'" r="'+(r*.87)+'" stroke="#35535a" stroke-width="1.6" fill="'+(i>=total?'#fff9e5':i>=d.meta?'#e36d4b':'#069484')+'"/>'+(i<total&&r>=7?'<text class="estrella" x="'+(27+i%25*(r*2+1))+'" text-anchor="middle" y="'+(23+Math.floor(i/25)*(r*2+1)+r*.4)+'" font-size="'+r*1.3+'" fill="#ffeeaa">★</text>':'')).join('');
   return chart('<rect width="735" height="115" rx="17" fill="#f6deaf"/>'+badges+'<text x="20" y="147" fill="#143846" font-size="21" font-weight="bold">'+total+' pulsos · Molde de '+d.meta+'</text>',740,156)
  }
  sceneFrames.push(mold());
  for(const s of order){
   const i=freeItems.indexOf(s);
   if(i<0){message='Ese sello ya está en la cinta.';break}
   freeItems.splice(i,1);
   const n=Number(s.slice(1)),nextStep={'+':total+n,'−':total-n,'×':total*n,'÷':total/n}[s[0]];
   if(!Number.isInteger(nextStep)||nextStep<0||nextStep>200){message='En el paso '+(activeItems+1)+' necesitas un número entero entre 0 y 200.';break}
   stepList.push(total+' '+s+' = '+nextStep);total=nextStep;activeItems++;sceneFrames.push(mold())
  }
  ok=!message&&total===d.meta&&activeItems===(savings?e.solucion.orden.length:d.ranuras);
  message||=ok?'¡Encajaron los pulsos!':order.length<d.ranuras&&!savings?'Coloca otro sello.':total===d.meta?'Intenta usar menos sellos.':e.id==='M01-01'&&total===6?'Tienes 6 pulsos y necesitas 5. Quita ×2 de la cinta y prueba otro sello.':'Tienes '+total+' pulsos y necesitas '+d.meta+'. Quita un sello de la cinta para cambiarlo.';
  html='<div id="vistaPaso">'+sceneFrames.at(-1)+'</div><div class="fila"><b>Tu cinta</b>'+order.map((s,i)=>button(s+' ×',{orden:order.filter((_,j)=>i!==j)},'activo')).join('')+
   series(d.ranuras-order.length).map(i=>'<span class="hueco" data-destino="sello">'+(order.length+i+1)+'</span>').join('')+'</div><div class="fila"><b>Sellos</b>'+freeItems.map(s=>button(s,{orden:[...order,s]},'pieza','draggable="true" data-origen="sello" '+(order.length>=d.ranuras?'disabled':''))).join('')+'</div>'
 }else if(b==='F01'){
  let x=0,t=0,end=0;
  const width=Math.max(1,d.ventanas_m_s.at(-1)[0],d.tramos.reduce((sum,tr,i)=>sum+(tr.rapidez??a['v'+(i+1)]??1)*(tr.segundos??a['t'+(i+1)]??1),0));
  function cart(){
   return chart('<rect width="740" height="144" fill="#cde9eb" rx="16"/><path d="M0 63Q100 18 259 74T528 62Q625 22 740 59V116H0" fill="#99ccad"/><path d="M0 93H740V144H0Z" fill="#ffda9a"/><path d="M20 96H715" stroke="#ac7140" stroke-width="15" stroke-dasharray="6 12"/><path class="riel" d="M20 91H715"/><path class="riel" d="M20 102H715"/>'+d.ventanas_m_s.map(([m,s])=>'<path d="M'+(20+670*m/width)+' 22v80" stroke="#a64126" stroke-width="3"/><path fill="#df5d45" d="M'+(20+670*m/width)+' 22l30 8-30 10Z"/><text x="'+Math.max(122,20+670*m/width)+'" y="18" text-anchor="end">'+m+' m · '+(s??'?')+' s</text>').join('')+'<g transform="translate('+(20+670*x/width)+' 70)"><g class="vagon" stroke="#164656" stroke-width="2.5"><rect x="-15" y="-33" width="30" height="35" rx="7" fill="#138274"/><rect x="-10" y="-27" width="20" height="13" rx="4" fill="#ffffd6"/><rect x="-18" y="-10" width="39" height="17" rx="6" fill="#f29543"/><circle cx="-10" cy="10" r="8" fill="#4e7078"/><circle cx="11" cy="10" r="8" fill="#4e7078"/><path d="M-13 10h27" stroke="#fff1bc"/></g></g><text x="18" y="131">'+t+' s · '+x+' m</text>')
  }
  sceneFrames.push(cart());
  d.tramos.forEach((tr,i)=>{
   let v=tr.rapidez??a['v'+(i+1)],n=tr.segundos??a['t'+(i+1)],p=d.pausa_s??a.pausa;
   html+='<div class="fila">Tramo '+(i+1)+' · '+(tr.rapidez==null?control('m/s',['v'+(i+1)],v,1,6):v+' m/s')+' '+(tr.segundos==null?control('segundos',['t'+(i+1)],n,1,8):n+' s')+'</div>';
   if(i===0&&d.tramos.length>1)html+=d.pausa_s==null?control('Pausa en segundos',['pausa'],p,0,5):'Pausa de '+p+' s';
   if(!Number.isInteger(v)||v<1||v>6||!Number.isInteger(n)||n<1||n>8||!Number.isInteger(p)||p<0||p>5){message='Completa los campos vacíos. Prueba una velocidad de 1 a 6 m/s o un tiempo de 1 a 8 segundos.';return}
   if(i&&end!==i)return;
   for(let z=i?-p:0;z<n;z++){if(z>=0)x+=v;t++;stepList.push(t+' s → '+x+' m');sceneFrames.push(cart())}
   if(x===d.ventanas_m_s[i][0]&&(d.ventanas_m_s[i][1]==null||t===d.ventanas_m_s[i][1]))end++;else message='A los '+t+' s llegaste al metro '+x+'. Mira la ventana.'
  });
  html='<div id="vistaPaso">'+sceneFrames.at(-1)+'</div>'+html;ok=end===d.tramos.length;
 }else if(b==='Q01'){
  let state=d.inicio??a.inicio??'Elige',failure=false;const strip=series(d.pasos).map(i=>d.flechas_fijas[i+1]||a.flechas?.[i]||null);
  function cupGlass(){return chart('<rect x="242" y="4" width="256" height="130" rx="15" fill="#d6ebe6"/><rect x="250" y="'+(state==='vapor'?12:51)+'" width="240" height="'+(state==='vapor'?115:76)+'" rx="9" fill="'+(state==='hielo'?'#b6d9fd':state==='vapor'?'#fff7dc':'#88d6e9')+'"/><path d="M242 5v109q0 20 18 20h220q18 0 18-20V5M239 5h262" fill="none" stroke="#275068" stroke-width="5" stroke-linecap="round"/><path d="M498 27h-15m15 24h-8m8 23h-15m15 25h-8" stroke-width="3" stroke="#275068"/>'+series(18).map(i=>'<circle class="'+(state==='hielo'?'':'burbuja')+'" r="8" stroke="#f4ffff" stroke-width="2" fill="#137598" cx="'+(state==='hielo'?305+i%6*26:260+(i*73)%217)+'" cy="'+(state==='vapor'?20+(i*41)%96:state==='hielo'?58+Math.floor(i/6)*26:68+(i*27)%55)+'"/>').join('')+'<text x="15" y="48" font-size="16">Ahora tienes</text><text x="15" y="80" font-size="24" font-weight="bold">'+state+'</text>')}
  sceneFrames.push(cupGlass());
  html=(d.inicio?'':control('Inicio',['inicio'],a.inicio,0,0,['hielo','agua líquida','vapor']))+'<div class="fila">'+strip.map((s,i)=>{
   if(!failure){
    if(!s||d.leyenda[s]?.[0]!==state){failure=true;message=s?'Para '+s+' necesitas '+d.leyenda[s]?.[0]+'. Tienes '+state+'.':'Falta la flecha '+(i+1)}
    else{state=d.leyenda[s][1];stepList.push(s+' → '+state);sceneFrames.push(cupGlass());if(d.marcas[i+1]&&state!==d.marcas[i+1]){failure=true;message='En el paso '+(i+1)+' se pide '+d.marcas[i+1]}}
   }
   return d.flechas_fijas[i+1]?'<b>🔒 '+s+'</b>':button(s?s+' ×':'Paso '+(i+1),{...a,flechas:strip.with(i,null)},s?'activo':'','data-destino="agua"')
  }).join('')+'</div>';
  const hole=strip.indexOf(null);
  const marks=Object.entries(d.marcas).map(([i,state])=>'<b>Paso '+i+' · '+state+'</b>').join('　→　');
  html='<div id="vistaPaso">'+sceneFrames.at(-1)+'</div><div class="marcasAgua">'+marks+'</div>'+html;
  if(strip.some((s,i)=>!d.flechas_fijas[i+1]))html+='<div class="fila">'+Object.keys(d.leyenda).map(s=>button(s,{...a,flechas:strip.with(hole,s)},'','draggable="true" data-origen="agua" '+(hole<0?'disabled':''))).join('')+'</div>';
  ok=!failure&&(d.inicio==null||!a.inicio||a.inicio===d.inicio)
 }else if(b==='P01'){
  const seq=a.cinta??d.cinta_averiada??'',route=[d.origen];let pos=d.origen,ring=0;
  function panelPlate(){return chart(series(25).map(i=>{
   const xy=[1+i%5,1+Math.floor(i/5)],at=p=>equal(p,xy),n=d.anillas.findIndex(at);
   const marks=(at(pos)?'★':'')+(at(d.meta)?'⚑':'')+(n>=0?'◎'+(n+1):d.tunel.some(at)?'◉':'');
   return '<g transform="translate('+(i%5*41)+' '+(Math.floor(i/5)*41)+')"><rect x="1" y="1" width="38" height="38" rx="6" stroke="#64756e" stroke-width="1.5" fill="'+(d.muros.some(at)?'#244657':route.some(at)?'#8ad4b5':'#ffe8b7')+'"/><text class="'+(at(pos)?'chispa':'')+'" x="20" y="27" font-size="'+(marks.length>2?13:marks.length===2?16:19)+'" text-anchor="middle">'+marks+'</text>'+(at(d.meta)?'<path class="enchufeMeta" d="M28 2v4m6-4v4m-8 0h10v3a5 5 0 0 1-10 0zm5 8v3" fill="#136662" stroke="#123953" stroke-width="1.8" stroke-linecap="round"><title>Enchufe de las luces</title></path>':'')+'</g>'
  }).join(''),205,205)}
  sceneFrames.push(panelPlate());
  for(const f of seq){
   let [x,y]=pos,j=d.flechas.indexOf(f);x+=[1,0,-1,0][j];y+=[0,1,0,-1][j];
   if(j<0||x<1||x>5||y<1||y>5||d.muros.some(m=>equal(m,[x,y]))){message='Paso '+route.length+' bloqueado. Cambia la flecha.';break}
   pos=equal([x,y],d.tunel[0])?d.tunel[1]:[x,y];if(equal(pos,d.anillas[ring]))ring++;
   route.push(pos);stepList.push(f+' ('+pos.join(', ')+')');sceneFrames.push(panelPlate())
  }
  let localChange=d.cinta_averiada;
  if(localChange&&(seq.length!==localChange.length||[...seq].filter((f,i)=>localChange[i]!==f).length!==1))message='Cambia exactamente una flecha de '+localChange;
  ok=!message&&seq.length<=d.maximo&&equal(pos,d.meta)&&ring===d.anillas.length;
  message||=ok?'¡La estrella llegó a la bandera!':'Llegaste a ('+pos+'). Aros '+ring+' de '+d.anillas.length+'. Meta ('+d.meta+').';
  if(localChange){
   const rows=[...localChange].map((f,i)=>{
    const options=[...d.flechas].map(x=>{
     const edit={cinta:localChange.slice(0,i)+x+localChange.slice(i+1)};
     return '<option value="'+esc(json(edit))+'" '+((seq[i]||f)===x?'selected':'')+'>'+x+'</option>'
    }).join('');
    return '<label>Paso '+(i+1)+' <select aria-label="Cambiar flecha '+(i+1)+'" onchange="edit(JSON.parse(this.value))">'+options+'</select></label>'
   });
   html='<div id="vistaPaso">'+sceneFrames.at(-1)+'</div><p>Original · '+localChange+'</p><b>Elige un solo cambio</b><div class="repararCinta">'+rows.join('')+'</div>'
  }else{
   html='<div id="vistaPaso">'+sceneFrames.at(-1)+'</div><div class="fila">Cinta '+seq.length+'/'+d.maximo+' '+[...seq].map((f,i)=>button(f,{cinta:seq.slice(0,i)+seq.slice(i+1)},'activo')).join('')+'</div><div class="fila">'+[...d.flechas].map(f=>button(f,{cinta:seq+f},'pieza',seq.length>=d.maximo?'disabled':'')).join('')+button('Borrar',{cinta:seq.slice(0,-1)})+'</div>'
  }
  if(d.tunel.length)html+='<p>Túnel · ('+d.tunel[0]+') → ('+d.tunel[1]+')</p>';
 }else{
  const pair=d.modo==='pareja',group=a.pareja||[],labels={...d.anotaciones,...a.etiquetas},allItems=Object.entries(d.sellos);
  function className(s){const ks=Object.keys(d.criterio);return ks.some(k=>s[k]==='?')?'revisar':ks.every(k=>s[k]===d.criterio[k])?'entra':'fuera'}
  html='<b>Regla · '+Object.entries(d.criterio).map(x=>x.join(' ')).join(' y ')+'</b><div class="fila">'+allItems.map(([k,s])=>{
   const v=labels[k];
   if(!pair&&className(s)!==v&&!message)message='Revisa la ficha '+k+'. Mira solo los rasgos de la regla.';
   stepList.push(k+' → '+(pair?group.indexOf(k)+1||'—':v||'—'));
   return '<div class="ficha selloCielo"><b>'+k+'</b><div class="muestra '+(s.borde==='dentado'?'dientes ':'')+(s.fondo==='rayas'?'rayas':s.fondo==='cuadros'?'cuadros':'')+'"><span>'+(s.puntos==='?'?'?':'●'.repeat(s.puntos))+'</span></div><p>'+s.borde+' · '+s.fondo+'</p>'+(pair?button(group.includes(k)?'Quitar '+(group.indexOf(k)+1):'Colocar',{pareja:group.includes(k)?group.filter(x=>x!==k):group.concat(k).slice(-2)},group.includes(k)?'activo':''):control(k,['etiquetas',k],v,0,0,d.bandejas))+'</div>'
  }).join('')+'</div>';
  ok=pair?group.length===2&&group.every((k,i)=>d.sellos[k]?.fondo===d['fondo pedido']&&className(d.sellos[k])===(i?'fuera':'entra')):!message;
  if(pair&&!ok)message='Elige dos sellos con fondo de '+d['fondo pedido']+'. Primero entra, luego fuera.'
 }
 return {html,ok,mensaje:message||'¡El montaje funciona!',pasos:stepList,cuadros:sceneFrames}
}
