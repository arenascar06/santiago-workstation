// Los controles comparten edición reversible. Cada modelo calcula la salida sin tocar el DOM.
const json=JSON.stringify, esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const igual=(a,b)=>json(a)===json(b), serie=n=>Array.from({length:n},(_,i)=>i);
function boton(texto,obj,cl='',attr=''){
 return '<button class="'+cl+'" '+attr+' onclick="editar('+esc(json(obj))+')">'+esc(texto)+'</button>'
}
function mando(rotulo,ruta,v,min=0,max=9999,opciones=null){
 let attr='aria-label="'+esc(rotulo)+'" onchange="ajustar(this,'+esc(json(ruta))+')"';
 return '<label>'+esc(rotulo)+' '+(opciones?'<select '+attr+'><option value="">—</option>'+opciones.map(x=>'<option value="'+esc(json(x))+'" '+(v===x?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select>':'<input type="number" step="any" min="'+min+'" max="'+max+'" value="'+(Number.isFinite(v)?v:'')+'" '+attr+'>')+'</label>'
}
function grafico(v,w=740,h=144){return '<svg viewBox="0 0 '+w+' '+h+'" width="100%" style="max-height:'+h+'px" aria-hidden="true">'+v+'</svg>'}
function modelo(e,a){
 const b=e.id.slice(0,3),d=e.datos;
 if(b.slice(1)!=='01')return (b[0]==="M"?matematica:b[0]==="F"?fisica:b[0]==="Q"?quimica:b[0]==="P"?programacion:observatorio)(e,a);
 let html='',pasos=[],ok=false,mensaje='',cuadros=[];
 if(b==='M01'){
  const orden=a.orden||[],libres=[...d.sellos],ahorro=d.modo==='ahorra';
  let total=d.inicio,activos=0;
  function molde(){
   const n=Math.max(d.meta,total,1),r=Math.min(14,335/Math.min(n,25),51/Math.ceil(n/25));
   return grafico(serie(n).map(i=>'<circle cx="'+(27+i%25*(r*2+1))+'" cy="'+(23+Math.floor(i/25)*(r*2+1))+'" r="'+(r*.87)+'" stroke="#35535a" stroke-width="1.6" fill="'+(i>=total?'#fff9e5':i>=d.meta?'#e36d4b':'#069484')+'"/>').join('')+'<text x="20" y="147" fill="#143846" font-size="21" font-weight="bold">'+total+' pulsos · Molde de '+d.meta+'</text>',740,156)
  }
  cuadros.push(molde());
  for(const s of orden){
   const i=libres.indexOf(s);
   if(i<0){mensaje='Ese sello ya está en la cinta.';break}
   libres.splice(i,1);
   const n=Number(s.slice(1)),sig={'+':total+n,'−':total-n,'×':total*n,'÷':total/n}[s[0]];
   if(!Number.isInteger(sig)||sig<0||sig>200){mensaje='En el paso '+(activos+1)+' necesitas un número entero entre 0 y 200.';break}
   pasos.push(total+' '+s+' = '+sig);total=sig;activos++;cuadros.push(molde())
  }
  ok=!mensaje&&total===d.meta&&activos===(ahorro?e.solucion.orden.length:d.ranuras);
  mensaje||=ok?'¡Encajaron los pulsos!':orden.length<d.ranuras&&!ahorro?'Coloca otro sello.':total===d.meta?'Intenta usar menos sellos.':e.id==='M01-01'&&total===6?'A este le falta pareja. ¿Y si volvemos a tres?':'El contador marca '+total+'. La meta es '+d.meta+'.';
  html='<div id="vistaPaso">'+cuadros.at(-1)+'</div><div class="fila"><b>Tu cinta</b>'+orden.map((s,i)=>boton(s+' ×',{orden:orden.filter((_,j)=>i!==j)},'activo')).join('')+
   serie(d.ranuras-orden.length).map(i=>'<span class="hueco" data-destino="sello">'+(orden.length+i+1)+'</span>').join('')+'</div><div class="fila"><b>Sellos</b>'+libres.map(s=>boton(s,{orden:[...orden,s]},'pieza','draggable="true" data-origen="sello" '+(orden.length>=d.ranuras?'disabled':''))).join('')+'</div>'
 }else if(b==='F01'){
  let x=0,t=0,fin=0;
  const ancho=Math.max(1,d.ventanas_m_s.at(-1)[0],d.tramos.reduce((sum,tr,i)=>sum+(tr.rapidez??a['v'+(i+1)]??1)*(tr.segundos??a['t'+(i+1)]??1),0));
  function carro(){
   return grafico('<path d="M20 91H715" stroke="#436376" stroke-width="6"/>'+d.ventanas_m_s.map(([m,s])=>'<path d="M'+(20+670*m/ancho)+' 22v80" stroke="#d55c3b" stroke-width="3"/><text x="'+(20+670*m/ancho)+'" y="18" text-anchor="end">'+m+' m · '+(s??'?')+' s</text>').join('')+'<g transform="translate('+(20+670*x/ancho)+' 70)"><rect x="-19" y="-24" width="38" height="30" rx="7" fill="#138274"/><circle cx="-10" cy="10" r="8"/><circle cx="10" cy="10" r="8"/></g><text x="18" y="131">'+t+' s · '+x+' m</text>')
  }
  cuadros.push(carro());
  d.tramos.forEach((tr,i)=>{
   let v=tr.rapidez??a['v'+(i+1)],n=tr.segundos??a['t'+(i+1)],p=d.pausa_s??a.pausa;
   html+='<div class="fila">Tramo '+(i+1)+' · '+(tr.rapidez==null?mando('m/s',['v'+(i+1)],v,1,6):v+' m/s')+' '+(tr.segundos==null?mando('segundos',['t'+(i+1)],n,1,8):n+' s')+'</div>';
   if(i===0&&d.tramos.length>1)html+=d.pausa_s==null?mando('Pausa en segundos',['pausa'],p,0,5):'Pausa de '+p+' s';
   if(!Number.isInteger(v)||v<1||v>6||!Number.isInteger(n)||n<1||n>8||!Number.isInteger(p)||p<0||p>5){mensaje='Ajusta todos los mandos dentro de su escala.';return}
   if(i&&fin!==i)return;
   for(let z=i?-p:0;z<n;z++){if(z>=0)x+=v;t++;pasos.push(t+' s → '+x+' m');cuadros.push(carro())}
   if(x===d.ventanas_m_s[i][0]&&(d.ventanas_m_s[i][1]==null||t===d.ventanas_m_s[i][1]))fin++;else mensaje='A los '+t+' s llegaste al metro '+x+'. Mira la ventana.'
  });
  html='<div id="vistaPaso">'+cuadros.at(-1)+'</div>'+html;ok=fin===d.tramos.length;
 }else if(b==='Q01'){
  let estado=d.inicio??a.inicio??'Elige',fallo=false;const tira=serie(d.pasos).map(i=>d.flechas_fijas[i+1]||a.flechas?.[i]||null);
  function vaso(){return grafico('<rect x="242" y="4" width="256" height="130" rx="15" fill="#c1e5e4"/>'+serie(18).map(i=>'<circle r="8" fill="#137598" cx="'+(estado==='hielo'?305+i%6*26:260+(i*73)%217)+'" cy="'+(estado==='vapor'?20+(i*41)%96:estado==='hielo'?58+Math.floor(i/6)*26:68+(i*27)%55)+'"/>').join('')+'<text x="15" y="74" font-size="24">'+estado+'</text>')}
  cuadros.push(vaso());
  html=(d.inicio?'':mando('Inicio',['inicio'],a.inicio,0,0,['hielo','agua líquida','vapor']))+'<div class="fila">'+tira.map((s,i)=>{
   if(!fallo){
    if(!s||d.leyenda[s]?.[0]!==estado){fallo=true;mensaje=s?'Para '+s+' necesitas '+d.leyenda[s]?.[0]+'. Tienes '+estado+'.':'Falta la flecha '+(i+1)}
    else{estado=d.leyenda[s][1];pasos.push(s+' → '+estado);cuadros.push(vaso());if(d.marcas[i+1]&&estado!==d.marcas[i+1]){fallo=true;mensaje='En el paso '+(i+1)+' se pide '+d.marcas[i+1]}}
   }
   return d.flechas_fijas[i+1]?'<b>🔒 '+s+'</b>':boton(s?s+' ×':'Paso '+(i+1),{...a,flechas:tira.with(i,null)},s?'activo':'','data-destino="agua"')
  }).join('')+'</div>';
  const hueco=tira.indexOf(null);
  html='<div id="vistaPaso">'+cuadros.at(-1)+'</div>'+html+'<div class="fila">'+Object.keys(d.leyenda).map(s=>boton(s,{...a,flechas:hueco<0?tira:tira.with(hueco,s)},'','draggable="true" data-origen="agua"')).join('')+'</div>';
  ok=!fallo&&(d.inicio==null||!a.inicio||a.inicio===d.inicio)
 }else if(b==='P01'){
  const seq=a.cinta??d.cinta_averiada??'',ruta=[d.origen];let pos=d.origen,anilla=0;
  function placa(){return grafico(serie(25).map(i=>{
   const xy=[1+i%5,1+Math.floor(i/5)],at=p=>igual(p,xy),n=d.anillas.findIndex(at);
   return '<g transform="translate('+(i%5*41)+' '+(Math.floor(i/5)*41)+')"><rect x="1" y="1" width="38" height="38" rx="6" fill="'+(d.muros.some(at)?'#244657':ruta.some(at)?'#8ad4b5':'#ffe8b7')+'"/><text x="20" y="27" font-size="19" text-anchor="middle">'+(at(pos)?'★':at(d.meta)?'⚑':n>=0?'◎'+(n+1):d.tunel.some(at)?'◉':'')+'</text></g>'
  }).join(''),205,205)}
  cuadros.push(placa());
  for(const f of seq){
   let [x,y]=pos,j=d.flechas.indexOf(f);x+=[1,0,-1,0][j];y+=[0,1,0,-1][j];
   if(j<0||x<1||x>5||y<1||y>5||d.muros.some(m=>igual(m,[x,y]))){mensaje='Paso '+ruta.length+' bloqueado. Cambia la flecha.';break}
   pos=igual([x,y],d.tunel[0])?d.tunel[1]:[x,y];if(igual(pos,d.anillas[anilla]))anilla++;
   ruta.push(pos);pasos.push(f+' ('+pos.join(', ')+')');cuadros.push(placa())
  }
  let cambio=d.cinta_averiada;
  if(cambio&&(seq.length!==cambio.length||[...seq].filter((f,i)=>cambio[i]!==f).length!==1))mensaje='Cambia exactamente una flecha de '+cambio;
  ok=!mensaje&&seq.length<=d.maximo&&igual(pos,d.meta)&&anilla===d.anillas.length;
  mensaje||=ok?'La chispa llegó al enchufe.':'Llegaste a ('+pos+'). Anillas '+anilla+' de '+d.anillas.length+'. Meta ('+d.meta+').';
  html='<div id="vistaPaso">'+cuadros.at(-1)+'</div><div class="fila">Cinta '+seq.length+'/'+d.maximo+' '+[...seq].map((f,i)=>boton(f,{cinta:seq.slice(0,i)+seq.slice(i+1)},'activo')).join('')+'</div><div class="fila">'+[...d.flechas].map(f=>boton(f,{cinta:seq+f},'pieza',seq.length>=d.maximo?'disabled':'')).join('')+boton('Borrar',{cinta:seq.slice(0,-1)})+'</div>'
 }else{
  const par=d.modo==='pareja',grupo=a.pareja||[],labels={...d.anotaciones,...a.etiquetas},todas=Object.entries(d.sellos);
  function clase(s){const ks=Object.keys(d.criterio);return ks.some(k=>s[k]==='?')?'revisar':ks.every(k=>s[k]===d.criterio[k])?'entra':'fuera'}
  html='<b>Regla · '+Object.entries(d.criterio).map(x=>x.join(' ')).join(' y ')+'</b><div class="fila">'+todas.map(([k,s])=>{
   const v=labels[k];
   if(!par&&clase(s)!==v&&!mensaje)mensaje='Revisa la ficha '+k+'. Mira solo los rasgos de la regla.';
   pasos.push(k+' → '+(par?grupo.indexOf(k)+1||'—':v||'—'));
   return '<div class="ficha"><b>'+k+' · '+(s.puntos==='?'?'?':'●'.repeat(s.puntos))+'</b><p>'+s.borde+' · '+s.fondo+'</p>'+(par?boton(grupo.includes(k)?'Quitar '+(grupo.indexOf(k)+1):'Colocar',{pareja:grupo.includes(k)?grupo.filter(x=>x!==k):grupo.concat(k).slice(-2)},grupo.includes(k)?'activo':''):mando(k,['etiquetas',k],v,0,0,d.bandejas))+'</div>'
  }).join('')+'</div>';
  ok=par?grupo.length===2&&grupo.every((k,i)=>d.sellos[k]?.fondo===d['fondo pedido']&&clase(d.sellos[k])===(i?'fuera':'entra')):!mensaje;
  if(par&&!ok)mensaje='Elige dos sellos con fondo de '+d['fondo pedido']+'. Primero entra, luego fuera.'
 }
 return {html,ok,mensaje:mensaje||'¡El montaje funciona!',pasos,cuadros}
}
