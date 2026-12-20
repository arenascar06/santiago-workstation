'use strict';
// Los tableros solo leen el enunciado y el borrador. La demostración vive en el contenedor.
function tableroTinta(e,a={}){
  const d=e.datos, id=e.id.slice(0,3), m=Math.floor((Number(e.id.slice(4))-1)/5);
  const colores=['#77cab2','#c4a6eb','#ffc96e','#fa9976','#94cbef','#efa5cd','#bada76','#b8a88d','#e9be88'];
  const ink='#17414a', vio='#563c85', mar='#08736e', oro='#ffbf56', papel='#fffae9', coral='#c34230';
  const rango=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>i+lo);
  const nros=n=>rango(1,n), en=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi;
  const igual=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  const hay=(v,x)=>v.some(y=>igual(y,x)), todos=(v,t)=>t.every(x=>hay(v,x));
  const junta=(v,f)=>v.map(f).join(''), cambia=(v,i,x)=>v.map((y,j)=>j===i?x:y);
  const alterna=(v,x)=>hay(v,x)?v.filter(y=>!igual(y,x)):[...v,x];
  const juntaPar=(v,f)=>v.slice(1).every((x,i)=>f(v[i],x));
  const cuenta=(v,x)=>v.filter(y=>igual(y,x)).length;
  const distintos=v=>new Set(v.map(x=>JSON.stringify(x))).size;
  const arr=(k,v)=>Array.isArray(a[k])?a[k]:v;
  const lista=(k,n)=>Array.isArray(a[k])&&a[k].length===n;
  const coord=(p,n)=>Array.isArray(p)&&p.length===2&&p.every(x=>en(x,1,n));
  const arg=obj=>JSON.stringify(obj).replaceAll('&','&amp;').replaceAll("'",'&#39;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const accion=s=>`onclick='poner(${arg(s)})'`;
  const boton=(nombre,s,on=false,bloq=false,titulo=nombre)=>`<button type="button" aria-pressed="${!!on}" title="${esc(titulo)}" aria-label="${esc(titulo)}" ${bloq?'disabled':accion(s)}>${esc(nombre)}</button>`;
  const elige=(titulo,v,x,actualiza,rotulo=String,bloq=false)=>`<label>${esc(titulo)}<select ${bloq?'disabled':''} onchange="poner(JSON.parse(this.value))">${hay(v,x)?'':'<option selected disabled>—</option>'}${junta(v,y=>`<option value='${arg(actualiza(y))}' ${igual(x,y)?'selected':''}>${esc(rotulo(y))}</option>`)}</select></label>`;
  const fila=(t,html)=>`<div class="tiFila">${t?`<b>${esc(t)}</b>`:''}${html}</div>`;
  const nota=t=>`<div class="tiNota">${esc(t)}</div>`;
  const svg=(w,h,contenido,t)=>`<svg viewBox="0 0 ${w} ${h}" role="group" aria-label="${esc(t)}" stroke-linejoin="round" stroke-linecap="round"><title>${esc(t)}</title>${contenido}</svg>`;
  const trazo=(p,c=ink,g=3,b='none',extra='')=>`<path d="${p}" stroke="${c}" stroke-width="${g}" fill="${b}" ${extra}/>`;
  const punto=(x,y,r,c=oro,b=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${b}" stroke-width="2"/>`;
  const rect=(x,y,w,h,c,b=ink,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${b}" stroke-width="1.7"/>`;
  const texto=(x,y,t,s=15,c=ink)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="750" fill="${c}">${esc(t)}</text>`;
  const toca=(dibujo,t,s,on=false)=>`<g role="button" tabindex="0" aria-label="${esc(t)}" aria-pressed="${!!on}" ${accion(s)} onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.dispatchEvent(new MouseEvent('click'))}"><title>${esc(t)}</title>${dibujo}</g>`;
  const red=(w,h,f,max=w*44)=>`<div class="tiRed" style="width:min(100%,${max}px);grid-template-columns:repeat(${w},1fr)">${junta(nros(h),y=>junta(nros(w),x=>f(x,y)))}</div>`;
  const ordena=(v,i,act,fijo=false,base=0)=>junta([-1,1],s=>{
    const j=i+s, prohibido=fijo||i<base||j<base||j>=v.length;
    return boton(s<0?'↑':'↓',act(cambia(cambia(v,i,v[j]),j,v[i])),false,prohibido,`${v[i]} ${s<0?'hacia el fondo':'hacia adelante'}`);
  });
  const lados=['izquierda','derecha'], accesorios=['gorra','pañuelo'];
  const perro=([x,y,z],lado,acc)=>{
    const nariz=65-20*x,cola=65-20*y;
    return `<g transform="${lado==='izquierda'?'translate(144 0) scale(-1 1)':''}">`+
      trazo(`M30 53 Q12 62 7 ${cola}`,ink,7)+trazo(`M30 53 Q12 62 7 ${cola}`,oro,3)+
      trazo('M32 68 L28 85 H35 M83 70 L90 85 H96',ink,7)+rect(20,44,86,31,oro,ink,16)+
      trazo(`M85 65 L${73+13*z} 86 h8`,ink,9)+trazo(`M85 65 L${73+13*z} 86 h8`,oro,5)+
      trazo(`M95 55 L108 ${nariz}`,ink,24)+trazo(`M95 55 L108 ${nariz}`,oro,20)+
      rect(104,nariz-5,30,14,oro,ink,7)+punto(108,nariz,14,oro)+punto(114,nariz-3,2,ink)+punto(135,nariz,4,ink)+
      trazo(`M100 ${nariz-8}q-20 2 -11 24q18 8 11 -24`,ink,2,'#a75836')+
      (acc==='gorra'?trazo(`M94 ${nariz-10}q10 -22 26 0 h9 Z`,ink,3,'#81cbb9'):trazo('M87 39l18 13 -14 12 -2 -15 -12 -8Z',ink,2,'#dc5c55'))+'</g>';
  };
  let dibujo='', mandos='', mensaje='', ok=false;
  function comprueba(bien,error){ok=!!bien;mensaje=ok?'¡Listo! Tu dibujo cumple todas las pistas.':error}
  // Los trazos se capturan solo en los puntos. Las líneas terminadas son tinta seca.
  function pluma(cuerpo){
    return `<g class="tiTrazar" onpointerdown="tiTrazar(event,this)">${cuerpo}<path class="tiPluma" fill="none" stroke="${coral}" stroke-width="5" pointer-events="none"/></g>`;
  }
  const accionPluma=p=>`data-sonido="manual" onclick='tiPaso(${arg(tiMover(e,a,String(p)))})'`;
  const puesto=(p,x,y,dibujo,t,activo=false,pista=false)=>`<g role="button" tabindex="0" aria-pressed="${activo}" aria-label="${esc(t)}" data-ti="${p}" data-pos="${x},${y}" class="${pista?'tiClave':''}" ${accionPluma(p)} onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.dispatchEvent(new MouseEvent('click'))}"><title>${esc(t)}</title>${dibujo}</g>`;
  const elegirPunto=(p,t=p,activo=false)=>`<button type="button" aria-pressed="${activo}" ${accionPluma(p)}>${esc(t)}</button>`;
  const pistaMapa=(uno,dos)=>`<button type="button" onclick="tiPista(this)" data-uno="${esc(uno)}" data-dos="${esc(dos)}">Pista del mapa</button>`;
  const avisoMapa=s=>`<div id="tiAviso" class="tiNota" role="status">${esc(s)}</div>`;
  switch(id){
    case 'D01':{
      const {v,tramos,cuotas,falta,minimo,i,x,y,t,marca,tarifa,saldo,recto}=tiRuta(e,a);
      const n=tramos.length,paso=448/n,px=j=>31+j*paso,dy={arriba:-69,recta:0,abajo:69};
      const manchas=d.manchas[t]||[],bloqueo=manchas.map(h=>marca(h)).join('  ');
      const pide=recto&&!a.billete,sale=a.punta===x,llega=sale&&(recto||a.carril);
      const titulo=pide?'Elige la suma que completa el boleto.':!sale?'Empieza en '+x+'.':llega?'Termina en '+y+'.':'Pasa por una figura libre del tramo '+t+'.';
      comprueba(lista('vías',n)&&falta<0&&!minimo,falta<0&&minimo?'Cambia '+t+'. Aún faltan curvas hacia '+minimo[0]+'.':titulo);
      const carriles=recto?[]:['arriba','recta','abajo'];
      const pista=carriles.find(h=>!manchas.includes(h)&&h===minimo?.[0])||carriles.find(h=>!manchas.includes(h));
      let via='',sellos='';
      for(const [j,[u,w]] of tramos.entries()){
        const perfil=v[j]?.[2],fijo=d.candados[u+w],rota=d.manchas[u+w]?.includes(perfil);
        if(d.perfiles.includes(perfil)){
          const p=`M${px(j)} 113 q${paso/2} ${dy[perfil]*2} ${paso} 0`;
          via+=trazo(p,fijo?vio:rota?coral:mar,8)+trazo(p,'#fff7d6',2,'none','stroke-dasharray="5 6"');
          if(fijo||rota)via+=texto(px(j+.5),95+dy[perfil],fijo?'◆':'×',19,fijo?vio:coral);
        }
        if(j!==i||ok)continue;
        via=rect(px(j)-17,14,paso+34,198,'#fff0b6','#c8a966',18)+via;
        if(sale&&a.carril&&d.perfiles.includes(a.carril))via+=trazo(`M${px(j)} 113 q${paso/4} ${dy[a.carril]} ${paso/2} ${dy[a.carril]}`,mar,6);
        for(const h of carriles){
          const cx=px(j+.5),cy=113+dy[h],elegido=a.carril===h;
          sellos+=puesto(h,cx,cy,punto(cx,cy,14,elegido?'#69d9b6':papel)+texto(cx,cy+5,marca(h),15),marca(h)+' '+h,elegido,h===pista);
        }
      }
      const estaciones=junta(d.paradas,(z,j)=>{
        const cx=px(j),activa=!ok&&z===x;
        return puesto(z,cx,113,punto(cx,113,16,activa?oro:papel)+texto(cx,119,z,18),'Parada '+z,activa&&sale,!ok&&z===(llega?y:x));
      });
      if(recto&&!ok)via+=texto(px(i+.5),64,saldo+' + ?',16)+texto(px(i+.5),164,'= '+(saldo+tarifa),17);
      dibujo=svg(510,227,pluma(via+sellos+estaciones),'Tranvía de '+d.paradas.join(' a '));
      const calculos=[tarifa,tarifa+2,tarifa-1],s=(saldo+i)%3;
      const opciones=pide?junta([0,1,2],j=>elegirPunto('+'+calculos[(j+s)%3])):!sale?elegirPunto(x,'Partir de '+x):
        (llega?elegirPunto(y,'Llegar a '+y):'')+junta(carriles,h=>elegirPunto(h,marca(h)+' '+h,a.carril===h));
      const requisitos=junta(cuotas,([h,k,lleva])=>`<span class="tiSello">${h==='arriba'?'↗':'↘'} ${h} · ${lleva}/${k}${lleva>=k?' ✓':''}</span>`);
      if(ok)mandos=nota('Ruta completa · '+d.paradas.join(' → '))+fila('',requisitos);
      else mandos=`<div class="tiBoleto"><b>Boleto ${x} → ${y}</b> ${pide?saldo+' + ¿? = '+(saldo+tarifa):recto?'✓ Listo':bloqueo?'Evita '+bloqueo:'Paso libre'}</div>`+
        (requisitos?fila('Mínimos',requisitos):'')+avisoMapa(mensaje)+`<div class="tiGuia tiFila">${opciones}</div>`+
        `<div>${recto?'Con el boleto listo, une las paradas.':'Toca salida, figura y llegada, o arrastra pasando por la figura.'} ${m===2?'◆ Fijo · × Vía dañada':''}</div>`+
        fila('',pistaMapa(pide?'Cuenta desde '+saldo+' hasta '+(saldo+tarifa)+'.':minimo?'Reserva huecos para las curvas que faltan.':'Compara el boleto con las figuras del recuadro.',
          pide?'Resta '+saldo+' de '+(saldo+tarifa)+' para saber qué sello usar.':recto?'Conecta '+x+' con '+y+'.':`Prueba la figura ${marca(pista)} en el tramo ${t}.`));
      break;
    }
    case 'D02':{
      const formas=Object.keys(d.estuche), n=d.guías.length, gira=x=>['semicírculo','triángulo'].includes(x);
      const v=arr('sellos',d.guías.map((g,i)=>d.impresos[i]||[null,null,'fija']));
      const error=d.guías.findIndex((g,i)=>{
        const [x,t,h]=v[i]||[], p=d.estuche[x];
        return !p||t!==g.medida||(g.rectas!=null&&g.rectas!==p[0])||(g.arcos!=null&&g.arcos!==p[1])||!(gira(x)?d.direcciones:['fija']).includes(h)||(g.punta&&g.punta!==h);
      });
      const curvas=v.reduce((s,[x])=>s+(d.estuche[x]?.[1]||0),0), variedad=distintos(v.map(t=>t[0]).filter(Boolean));
      comprueba(lista('sellos',n)&&error<0&&(d.curvos==null||(curvas===d.curvos&&variedad===d.distintas)),error>=0?`Compara el sello ${error+1} con su guía. Revisa borde, tamaño y punta.`:`Cuenta las formas distintas y las curvas.`);
      const formasSvg={'triángulo':'M0 -40 L40 36 H-40 Z','cuadrado':'M-40 -40 H40 V40 H-40 Z','semicírculo':'M-40 0 A40 40 0 0 1 40 0 Z','pentágono':'M0 -40 L38 -10 24 36 -24 36 -38 -10 Z'};
      dibujo=svg(n*115+10,162,junta(d.guías,(g,i)=>{
        const [x,t,h]=v[i]||[], r=d.direcciones.indexOf(h),cx=62+i*115;
        return texto(cx,19,'Guía '+(i+1))+`<g transform="translate(${cx} 78)">`+rect(-5*g.medida,-5*g.medida,g.medida*10,g.medida*10,'none','#a69277',1)+
        (x?`<g transform="rotate(${r*90}) scale(${(t||1)/8})">`+(x==='círculo'?punto(0,0,40,colores[i]):trazo(formasSvg[x],ink,3,colores[i]))+(gira(x)?punto(0,-40,4,coral):'')+'</g>':'')+'</g>'+texto(cx,142,g.medida+' pasos',16,vio);
      }),'Guías de las siluetas');
      mandos=junta(d.guías,(g,i)=>{
        const [x,t,h]=v[i]||[], act=p=>({sellos:cambia(v,i,p)});
        return fila(`${i+1} · ${g.medida} pasos`+(g.rectas!=null?` · ${g.rectas} rectas, ${g.arcos} arcos`:'')+(g.punta?' · '+g.punta:''),'')+
          fila('',elige('Sello',formas,x,y=>act([y,t,gira(y)?(h==='fija'?'arriba':h):'fija']))+elige('Pasos',nros(9),t,y=>act([x,y,h]))+(gira(x)?elige('Punta',d.direcciones,h,y=>act([x,t,y])):''));
      });
      dibujo+=nota(d.curvos==null?'El borde marrón marca la medida. El punto rojo marca la punta.':`Curvas ${curvas} de ${d.curvos} · Formas distintas ${variedad} de ${d.distintas}`);
      break;
    }
    case 'D03':{
      const puntos=d.puntos_desde_1,n=puntos.length,vs=arr('líneas',d.tinta);
      const v=vs.filter(t=>coord(t,n)&&t[0]!==t[1]),par=([x,y])=>x<y?[x,y]:[y,x],está=(t,p)=>hay(t.map(par),par(p));
      const borde=nros(n).map(x=>[x,x%n+1]),correcto=v.length===n&&borde.every(p=>está(v,p));
      const continuo=!d.continuo||juntaPar(v.concat(v.slice(0,1)),(u,w)=>u[1]===w[0]);
      const cabeza=d.continuo&&v.length?v.at(-1)[1]:a.punta,extra=v.find(t=>!está(borde,t));
      const max=j=>Math.max(...puntos.map(p=>p[j])),factor=Math.min(388/max(0),190/max(1));
      const pos=i=>puntos[i-1].map((t,j)=>Math.round((j?125:225)+(t-max(j)/2)*factor));
      const linea=([x,y])=>`M${pos(x)} L${pos(y)}`;
      const libres=borde.filter(p=>!está(v,p)),sugerido=extra||(cabeza&&libres.find(t=>t.includes(cabeza)))||libres[0];
      const indica=extra?(d.continuo?'Hay un atajo. Deshaz hasta volver al borde.':'Hay un atajo. Para borrarlo une sus puntas otra vez.'):
        cabeza?'Desde '+cabeza+' busca un vecino del borde.':d.continuo?'Elige una salida. Recorre el borde sin saltos.':'Busca extremos con huecos. Une dos que sean vecinos.';
      comprueba(lista('líneas',n)&&correcto&&continuo&&d.anclas.every(p=>está(v,p))&&v.every(p=>!d.piezas.length||está(d.anclas,p)||está(d.piezas,p)),indica);
      const niveles=i=>v.filter(t=>t.includes(i)).length;
      const estaciones=junta(nros(n),i=>{
        const [x,y]=pos(i),k=niveles(i),inicio=d.continuo&&v[0]?.[0]===i;
        const fig=(inicio?punto(x,y,22,'none',vio):'')+punto(x,y,16,cabeza===i?oro:k===2?'#acf0d2':papel)+texto(x,y+6,i,17)+
          junta([0,1],j=>punto(x-6+j*12,y+17,4,k>j?mar:papel));
        return puesto(i,x,y,fig,`Punto ${i}, ${k} de 2 enlaces${inicio?', salida':''}`,cabeza===i,sugerido?.includes(i));
      });
      dibujo=svg(450,250,pluma((ok?trazo('M'+nros(n).map(pos).join(' L')+' Z',mar,2,'#b2e0ce'):'')+
        junta(v,t=>trazo(linea(t),está(d.anclas,t)?vio:mar,6))+estaciones),'Une las esquinas · dos enlaces por punto');
      const piezas=d.piezas.length?fila('Caja',junta(d.piezas,p=>`<span class="tiSello">${está(v,p)?'✓ ':''}${p.join('–')}</span>`)):'';
      const gesto=d.continuo?'Vuelve al anillo violeta después de visitar todos los puntos.':d.anclas.length?'El violeta es fijo. Repite una pareja verde para borrarla.':'Repite una pareja para borrar su trazo.';
      mandos=fila('Borde',`${v.length} de ${n} trazos · 2 enlaces por punto`)+avisoMapa(mensaje)+piezas+
        `<div class="tiGuia tiFila">${junta(nros(n),i=>elegirPunto(i,i,cabeza===i))}</div>`+
        `<div>Arrastra entre puntos o tócalos uno a uno. ${gesto}</div>`+
        (ok?'':fila('',pistaMapa(extra?'Busca un trazo que salta una esquina.':'Cada bolita vacía indica que falta un enlace. Evita los atajos.',
          sugerido?(extra?'Revisa':'Mira')+' los puntos '+sugerido.join(' y ')+'.':'Comprueba los extremos de cada trazo.')));
      break;
    }
    case 'D04':{
      const v=arr('brazos',[...d.fijos,...d.borrador]), ancho=d.eje==='vertical', largos=distintos(v.map(p=>Math.abs(p[1])));
      const sim=v.every(([i,x])=>en(i,1,8)&&en(Math.abs(x),1,6)&&hay(v,[i,-x]));
      comprueba(lista('brazos',2*d.pares)&&todos(v,d.fijos)&&distintos(v)===v.length&&distintos(v.map(p=>p[0]))===d.pares&&largos>=d.mínimo_distinto&&sim,!sim?'Mira las dos puntas de cada muesca. Deben llegar igual de lejos.':`Necesitas ${d.pares} pares y al menos ${d.mínimo_distinto} largos distintos.`);
      dibujo=red(ancho?13:8,ancho?8:13,(x,y)=>{
        const i=ancho?y:x,j=(ancho?x:y)-7;
        if(!j)return `<b style="text-align:center;background:${vio};color:white;line-height:24px">${i}</b>`;
        const mismo=([k,r])=>i===k&&j*r>0, fijo=d.fijos.some(mismo), p=[i,j],activo=hay(v,p), ocupa=v.some(q=>mismo(q)&&Math.abs(q[1])>=Math.abs(j));
        return `<button style="height:${ancho?29:19}px;min-height:0;background:${activo?fijo?vio:mar:ocupa?'#b6e5cf':papel};color:${activo?'white':ink}" type="button" aria-label="Muesca ${i}, distancia ${j}" aria-pressed="${activo}" ${fijo?'disabled':accion({brazos:activo?alterna(v,p):v.filter(q=>!mismo(q)).concat([p])})}>${Math.abs(j)}</button>`;
      });
      mandos=nota(`Eje ${d.eje}. Elige el largo desde el centro morado hacia ${ancho?'izquierda y derecha':'arriba y abajo'}. Toca la punta verde para borrarla.`)+fila('Brazos',`${v.length} de ${2*d.pares}`)+fila('Largos distintos',`${largos} de ${d.mínimo_distinto} o más`)+fila('Fijos',d.fijos.map(([i,x])=>`${i} (${x})`).join(' · ')||'Ninguno');
      break;
    }
    case 'D05':{
      const v=arr('copia',d.medidas), [lo,hi]=d.módulo,mod=v[0]/d.modelo[0];
      const casa=([w,h,p],cx,k,t)=>{
        const W=w*k,H=h*k,P=p*k;
        return texto(cx,18,t,16,vio)+rect(cx-W/2,195-H,W,H,'#f8c382')+
          junta(nros(4),i=>trazo(`M${cx-W/2} ${195-i*H/5} h${W}`,'#c48761',1))+
          (P?rect(cx-W/8,195-P,W/4,P,mar):'')+trazo(`M${cx-101} 196 h202`,ink,3)+texto(cx,222,[w,h,p].map(x=>x||'?').join(' · '),17);
      };
      comprueba(lista('copia',3)&&en(mod,lo,hi)&&d.modelo.every((x,i)=>x*mod===v[i])&&(!d.altura_fija||d.medidas[1]===v[1]),!v.every(Boolean)?'Completa las tres medidas en pasos.':'Cada ladrillo debe medir lo mismo, también en la puerta.');
      dibujo=svg(470,235,casa(d.modelo,112,155/Math.max(...d.modelo),'Modelo · ladrillos')+casa(v,356,155/Math.max(1,...v),'Copia · pasos'),'Fachadas y altura de puerta');
      mandos=nota(`1 ladrillo = ${lo===hi?lo:`de ${lo} a ${hi}`} pasos. El rectángulo verde marca la puerta.`)+junta(['Ancho','Alto','Puerta'],(t,i)=>fila(`${t} · ${d.modelo[i]} ladrillos`,elige('Pasos',nros(Math.max(...d.modelo)*hi),v[i],x=>({copia:cambia(v,i,x)}),String,i===1&&d.altura_fija)));
      break;
    }
    case 'D06':{
      const v=arr('desplazamientos',d.puntas), letras=[...'ABCD'], [w,h]=d.frente;
      const puntoOk=i=>coord(v[i],5)&&en(v[i][0],...d.derecha)&&en(v[i][1],...d.arriba)&&(!d.flecha||igual(v[i],d.flecha))&&(!d.anclas.includes(letras[i])||igual(d.puntas[i],v[i]));
      const p=letras.map((l,i)=>[55+(i%2)*w*16,98+Math.floor(i/2)*h*16]);
      const fin=p.map(([x,y],i)=>[x+(v[i]?.[0]||0)*16,y-(v[i]?.[1]||0)*16]);
      const cara=t=>`M${t[0]} L${t[1]} L${t[3]} L${t[2]} Z`;
      comprueba(lista('desplazamientos',4)&&letras.every((l,i)=>puntoOk(i)&&igual(v[0],v[i])),v.some(q=>!q||q.includes(null))?'Elige cuánto mover cada esquina a la derecha y hacia arriba.':'Las cuatro aristas deben ir en la misma dirección y medir lo mismo.');
      dibujo=svg(202+w*16,137+h*16,trazo(cara(fin),vio,3,'#c7b5ed66','stroke-dasharray="6 4"')+
        trazo(cara(p),mar,3,'#76caad55')+junta(letras,(l,i)=>trazo(`M${p[i]} L${fin[i]}`,ink,3)+punto(...p[i],5,papel)+texto(p[i][0]-14,p[i][1]+5,l,17)+(v[i]?punto(...fin[i],6,d.anclas.includes(l)?vio:oro):'')),'Caja en perspectiva');
      mandos=nota(d.flecha?`Copia la flecha de ${d.flecha[0]} a la derecha y ${d.flecha[1]} hacia arriba.`:'Desde cada punto blanco dibuja una arista hasta el fondo. Copia los pasos de las puntas fijas, si las hay.')+
        junta(letras,(l,i)=>fila(l,junta(['derecha','arriba'],(k,j)=>elige(j?'↑ Arriba':'→ Derecha',rango(...d[k]),v[i]?.[j],x=>({desplazamientos:cambia(v,i,cambia(v[i]||[null,null],j,x))}),String,d.anclas.includes(l)))));
      break;
    }
    case 'D07':{
      const n=d.copias.length, v=arr('orden',d.orden_inicial.length?d.orden_inicial:d.copias), h=arr('alturas',d.alturas_iniciales);
      const cruce=d.flechas.find(([x,y])=>v.indexOf(x)<=v.indexOf(y));
      const cumple=lista('orden',n)&&todos(v,d.copias)&&(!d.orden_fijo||igual(v,d.orden_inicial))&&!cruce;
      comprueba(cumple&&lista('alturas',n)&&d.alturas_fijas.every((y,i)=>en(h[i],1,9)&&(y==null||h[i]===y))&&juntaPar(h,(x,y)=>x<y),cruce?`${cruce[0]} debe quedar delante de ${cruce[1]}.`:'Haz que cada altura sea mayor que la anterior.');
      dibujo=svg(460,240,trazo('M10 122 H450 M100 123 L15 234 M330 123 L440 234','#c4b085',2)+junta(v,(l,i)=>{
        const x=63+i*324/(n-1), y=131+i*86/(n-1), alto=44+10*(h[i]||1), c=colores[d.copias.indexOf(l)];
        const figura=/farol|poste/.test(d.objeto)?rect(x-21,y-alto,42,36,c):/caseta/.test(d.objeto)?rect(x-35,y-alto+25,70,alto-25,c)+trazo(`M${x-44} ${y-alto+25}l44 -25 44 25Z`,ink,2,oro):trazo(`M${x} ${y-alto}q-34 8 -44 ${alto*.61}q42 25 88 0q-10 -${alto*.55} -44 -${alto*.61}Z`,ink,2,c);
        return rect(x-5,y-alto+25,10,alto-25,'#a87856')+figura+punto(x,y,15,papel)+texto(x,y+5,l,16);
      }),'Paseo de '+d.objeto)+nota(`De lejos a cerca · ${d.flechas.map(t=>t[0]+' tapa a '+t[1]).join(' · ')}`);
      mandos=fila('Paseo de '+d.objeto,'↑ lejos · ↓ cerca')+junta(v,(l,i)=>fila(`${i+1}. ${l}`,ordena(v,i,orden=>({orden,alturas:h}),d.orden_fijo)+elige('Altura',nros(9),h[i],y=>({orden:v,alturas:cambia(h,i,y)}),String,d.alturas_fijas[i]!=null)));
      if(h.every(x=>x!=null)&&!a.orden)mandos+=fila('',boton('Usar este orden',{orden:v,alturas:h}));
      break;
    }
    case 'D08':
    case 'A05':{
      const friso=id==='A05',n=friso?d.inicio.length:d.puestos,k=friso?d.modulo:d.largo_del_motivo;
      const v=arr('tira',friso?d.inicio:d.inicial), pincel=a.pincel??d.sellos[0];
      const iconos={veta:'∿',punto:'●',arco:'∩','raya a la izquierda':'╲','raya a la derecha':'╱',sol:'☀',hoja:'❧',pez:'◀◉',copa:'♜'};
      const marca=i=>friso?v[i]:v.find(p=>p[0]===i+1)?.[1], serie=friso?v:v.map(p=>p[1]);
      const patron=friso||!d.muestra.length?serie.slice(0,k):d.muestra;
      const repite=serie.every((x,i)=>d.sellos.includes(x)&&x===patron[i%k]);
      let valido=false, pista='';
      if(friso){
        const cambios=v.filter((x,i)=>x!==d.inicio[i]).length;
        const corto=nros(k-1).some(j=>n%j===0&&v.every((x,i)=>x===v[i%j]));
        valido=lista('tira',n)&&repite&&(m<2?d.inicio.every((x,i)=>!x||v[i]===x):m===2?cambios===1:distintos(v)===d.variedad&&juntaPar(v,(x,y)=>x!==y)&&!corto);
        pista=`Bloques de ${k}. `+(m<2?'Las marcas violetas están fijas.':m===2?`Repara una marca. Cambiaste ${cambios}.`:`Usa ${d.variedad} sellos distintos. Evita vecinos iguales y bloques más cortos.`);
      }else{
        valido=lista('tira',d.marcas)&&repite&&v.every(([x],i)=>x===1+i*d.salto)&&(d.muestra.length>0||distintos(patron)===k);
        pista=`${d.marcas} marcas desde 1 · salto de ${d.salto}. `+(d.muestra.length?'Muestra '+d.muestra.join(' · '):`Inventa un bloque de ${k} sellos distintos y repítelo.`);
      }
      comprueba(valido,friso?(!repite?`Repite el mismo bloque de ${k} sellos.`:pista):v.some(([x],i)=>x!==1+i*d.salto)?'Revisa la distancia entre las marcas.':'Comprueba la cantidad y el orden de los sellos.');
      const ponerMarca=i=>{
        const valor=pincel===marca(i)?'':pincel;
        const tira=friso?cambia(v,i,valor):v.filter(p=>p[0]!==i+1).concat(valor?[[i+1,valor]]:[]).sort((p,q)=>p[0]-q[0]);
        return {tira,pincel};
      };
      dibujo=red(friso?k:Math.min(10,n),friso?n/k:Math.ceil(n/10),(x,y)=>{
        const i=x-1+(y-1)*(friso?k:10);
        if(i>=n)return '';
        const fija=friso&&m<2&&d.inicio[i],nombre=marca(i);
        return `<button style="height:54px;background:${fija?'#e4d8f3':nombre?'#beead5':papel}" title="${esc(nombre||'Vacío')}" aria-label="Puesto ${i+1}, ${esc(nombre||'vacío')}" ${fija?'disabled':accion(ponerMarca(i))}>${i+1}<br><strong style="font-size:21px">${iconos[nombre]||'·'}</strong></button>`;
      },friso?k*78:460);
      mandos=nota(pista)+fila('Sello',junta(d.sellos,x=>boton(iconos[x]+' '+x,{tira:v,pincel:x},pincel===x)))+nota('Elige un sello y toca un puesto. Repite el toque para borrar.');
      if(friso&&m===3)mandos+=fila('',boton('Imprimir tres bloques',{tira:d.inicio.map((x,i)=>v[i%k]),pincel},false,patron.some(x=>!x)));
      break;
    }
    case 'D09':{
      const v=arr('pose',d.pose_inicial),perfil=a.perfil||d.perfil_inicial,accesorio=a.accesorio||d.accesorio;
      const [x,y,z]=v, cambios=v.filter((t,i)=>t!==d.pose_inicial[i]).length,cola={encima:y>x,debajo:y<x,igual:y===x,libre:true}[d.cola];
      const act=t=>({pose:v,perfil,accesorio,...t}), alturas=['abajo','centro','arriba'],patas=['atrás','centro','adelante'];
      comprueba(lista('pose',3)&&a.perfil===d.lado&&a.accesorio===d.accesorio&&v.every(t=>en(t,0,2))&&x===d.altura&&cola&&(d.pata==null||z===d.pata)&&cambios>=d.mínimo_de_cambios,
        perfil!==d.lado||x!==d.altura?`Busca ${d.objetivo} a la ${d.lado}, altura ${d.altura}.`:!cola?'Compara la cola con el hocico.':d.pata!=null&&z!==d.pata?'Revisa la pata.':`Mueve al menos ${d.mínimo_de_cambios} articulaciones.`);
      dibujo=svg(212,99,trazo('M15 90 H198','#bcad93',1)+trazo(`M8 ${65-d.altura*20} H204`,mar,1,'none','stroke-dasharray="3 4"')+
        punto(d.lado==='izquierda'?14:198,65-d.altura*20,9,coral)+`<g transform="translate(34 0)">${perro(v,perfil,accesorio)}</g>`,'Perro con '+accesorio)+
        nota(`El punto rojo es ${d.objetivo}. Mira a la ${d.lado} en altura ${d.altura}. Cola ${d.cola}. ${d.pata==null?'':'Pata '+patas[d.pata]+'.'}`);
      mandos=fila('Perfil',junta(lados,l=>boton(l,act({perfil:l}),perfil===l)))+
        junta(['Hocico','Cola','Pata'],(t,i)=>fila(t,junta(i===2?patas:alturas,(n,j)=>boton(j+' '+n,act({pose:cambia(v,i,j)}),v[i]===j))))+nota(`Articulaciones cambiadas · ${cambios}. Mínimo ${d.mínimo_de_cambios}.`);
      break;
    }
    case 'D10':{
      const v=arr('marcas',d.posiciones),r=arr('rayas',d.rayas),acc=arr('accesorios',d.accesorios),n=d.fijas.length;
      const esperado=v.slice(1).map((x,i)=>x>v[i]?'izquierda':'derecha'), vueltas=esperado.slice(1).filter((x,i)=>x!==esperado[i]).length;
      const saltos=d.fijas.every((f,i)=>en(v[i],1,7)&&(f==null||v[i]===f))&&juntaPar(v,(x,y)=>en(Math.abs(y-x),1,3));
      const act=t=>({marcas:v,rayas:r,accesorios:acc,...t});
      comprueba(lista('marcas',n)&&lista('rayas',n-1)&&lista('accesorios',n)&&acc.every(x=>x===d.actor)&&saltos&&igual(r,esperado)&&vueltas===d.cambios_de_sentido,
        !saltos?'Cada salto debe avanzar de 1 a 3 marcas.':acc.some(x=>x!==d.actor)?`El perro siempre lleva ${d.actor}.`:!igual(r,esperado)?'Pon las rayas detrás del objeto, del lado que dejó.':`Necesitas ${d.cambios_de_sentido} cambios de sentido.`);
      dibujo=`<div class="tiPartes">`+junta(d.fijas,(f,i)=>{
        const x=20+16*(v[i]-1),s=r[i-1]==='izquierda'?-1:1;
        return `<div class="tiParte">`+svg(136,96,rect(0,0,136,96,'#fff9e3','#cab68d')+texto(14,18,i+1,16,vio)+
          `<g transform="translate(38 0) scale(.43)">${perro([1,1,1],v[i]<4?'izquierda':'derecha',acc[i])}</g>`+
          (v[i]?punto(x,57,10,oro)+punto(x-3,54,3,papel,papel)+(i&&r[i-1]?trazo(`M${x+12*s} 53 h${6*s} M${x+12*s} 60 h${5*s}`,vio,3):''):'')+
          junta(nros(7),j=>texto(4+16*j,86,j,14,v[i]===j?coral:ink)),'Viñeta '+(i+1))+'</div>';
      })+'</div>'+nota(`Sigue ${d.objeto}. Mantén ${d.actor} en toda la historia. Cambios de sentido pedidos · ${d.cambios_de_sentido}.`);
      mandos=junta(d.fijas,(f,i)=>fila(`${i+1}`,elige('Marca',nros(7),v[i],x=>act({marcas:cambia(v,i,x)}),String,f!=null)+elige('Perro',accesorios,acc[i],x=>act({accesorios:cambia(acc,i,x)}))+
        (i?elige('Rayas',lados,r[i-1],x=>act({rayas:cambia(r,i-1,x)})):'')));
      break;
    }
    case 'A01':{
      const botes=Object.keys(d.botes),pig=['#ee6559','#ff983c','#ffda52','#63b7f0','#6dc698','#bd96ed'];
      const n=d.soportes.length,nivel=Number(e.id.slice(4)),familia=d.familia;
      const v=lista('tintas',n)?a.tintas.map(x=>botes.includes(x)?x:null):d.antes||d.soportes.map(()=>null);
      const f=v.map(x=>d.botes[x]),completo=lista('tintas',n)&&v.every(Boolean),excepcion=cuenta(f,familia)===n-1;
      const cambios=v.filter((x,i)=>x!==d.antes?.[i]).length;
      const reglas=[cuenta(f,familia)===n&&distintos(v)===n,f[0]===familia&&juntaPar(f,(x,y)=>x!==y),
        excepcion&&f[d.destacar-1]!==familia&&cambios===1,
        excepcion&&distintos(v)===d.variedad&&juntaPar(v,(x,y)=>x!==y)];
      // Las pistas añaden relaciones entre lugares. El jugador puede encontrar su propia paleta.
      const punta=x=>v[0]===x||v[n-1]===x,antes=(x,y)=>v.includes(x)&&v.indexOf(x)<v.lastIndexOf(y);
      const mezcla=(a,b)=>`Mezcla de ${a} y ${b}`;
      const pistas=[
        [['Al menos un pan lleva rojo.',v.includes('rojo')]],
        [['Usa verde en uno de los chorros.',v.includes('verde')]],
        [[mezcla('rojo','amarillo')+' en una punta.',punta('naranja')],['En la otra punta va el amarillo.',punta('amarillo')]],
        [['El azul va a la izquierda del violeta.',antes('azul','violeta')],[mezcla('azul','amarillo')+' en el centro.',v[1]==='verde']],
        [['El naranja va antes del amarillo.',antes('naranja','amarillo')],['El amarillo va antes del rojo.',antes('amarillo','rojo')]],
        [['El rojo toca un toldo azul.',v[1]==='rojo'&&punta('azul')]],
        [['La última taza lleva la mezcla de rojo y azul.',v[3]==='violeta'],['El naranja va antes del amarillo.',antes('naranja','amarillo')]],
        [['El azul va en el centro.',v[2]==='azul'],['El violeta queda a la izquierda del verde.',antes('violeta','verde')]],
        [['El rojo y el violeta van en las puntas.',punta('rojo')&&punta('violeta')],['El naranja va justo antes del verde.',v.some((x,i)=>x==='naranja'&&v[i+1]==='verde')]],
        [['Repite la misma tinta en ambas puntas.',v[0]&&v[0]===v[6]],['Usa los seis botes.',v.every(Boolean)&&distintos(v)===6]],
        [[mezcla('rojo','azul')+' para la bufanda que resalta.',v[1]==='violeta']],
        [['El farol que cambies debe quedar como el último.',v[0]&&v[0]===v[4]]],
        [['El detalle frío no lleva azul puro ni verde.',v[0]==='violeta']],
        [['Al reparar, deja juntos dos gorros iguales.',v.some((x,i)=>x&&x===v[i+1])]],
        [['La casa que resalta lleva rojo mezclado con azul.',v[2]==='violeta']],
        [['El detalle cálido va en una punta.',f[0]==='cálida'||f[3]==='cálida'],['Usa verde en una maceta central.',v[1]==='verde'||v[2]==='verde']],
        [['El primer libro y el cuarto llevan el mismo color.',v[0]&&v[0]===v[3]],[mezcla('azul','amarillo')+' para el único libro frío.',v.includes('verde')]],
        [['El color del centro aparece en una punta.',v[2]&&punta(v[2])],['Usa amarillo en el lugar cálido.',v.includes('amarillo')]],
        [['El globo 4 repite el color del 1.',v[0]&&v[0]===v[3]],['El único globo frío va después del amarillo.',v.indexOf('amarillo')>=0&&f.indexOf('fría')>v.indexOf('amarillo')]],
        [['Los sellos impares llevan la misma tinta.',v[0]&&v[0]===v[2]&&v[2]===v[4]],[mezcla('amarillo','rojo')+' en una punta.',punta('naranja')]]
      ][nivel-1];
      const foco=en(a.foco,0,n-1)?a.foco:v.indexOf(null),pendiente=pistas.find(([_,hecho])=>!hecho);
      const falta=[`Usa ${n} tintas distintas de la familia ${familia}.`,`Empieza con una tinta ${familia} y alterna las familias.`,
        `Cambia solo un lugar. El ${d.destacar} debe ser el único de otra familia.`,
        `Usa ${d.variedad} tintas distintas, sin repetir vecinas. Solo una sale de la familia ${familia}.`][m];
      comprueba(completo&&reglas[m]&&!pendiente,!completo?'Toca una figura vacía y luego un bote de tinta.':!reglas[m]?falta:'Revisa esta pista. '+(pendiente?.[0]||''));
      // Una silueta y sus detalles por escena, con contorno y nombres independientes del color.
      const [forma,lineas]=[
        ['M10 58Q-3 46 13 27Q40 2 67 27Q83 46 70 58Z','M25 20l8 13M41 16l7 13M57 21l6 11'],
        ['M10 62Q6 4 42 11Q68 14 70 45Q44 8 35 62Z','M20 51Q22 22 36 21M51 47q-8 12 1 14t-1-14'],
        ['M10 10H70V41Q70 67 40 67T10 41Z','M11 20H69M19 28v14q0 9 7 12M59 30v7'],
        ['M9 17L40 6L71 17V53L40 66L9 53Z','M9 17L40 30L71 17M40 30V66'],
        ['M14 14H66L60 63H20Z','M16 24H64M23 31l3 21M45 20l9-16h12'],
        ['M18 9H62L75 46Q73 68 52 55Q40 69 28 55Q7 68 5 46Z','M5 46H75M34 10L28 50M46 10L52 50'],
        ['M10 13H57V48Q57 61 44 61H24Q10 61 10 48ZM57 20Q84 15 68 40L57 43Z','M11 23H56M20 32V43'],
        ['M4 43H76L61 62H19ZM37 5V39H10ZM43 9L68 39H43Z','M14 51H65'],
        ['M11 64V31Q11 7 40 7T69 31V64Z','M40 8V63M11 36H69M6 64H74'],
        ['M15 63V29Q15 5 40 5T65 29V63Z','M23 55V28Q23 14 40 14T57 28V55ZM48 37h3'],
        ['M9 12H65V60H43V36H9Z','M43 36V12M16 13V34M23 13V34M44 52H65M49 59V66M57 59V66'],
        ['M12 20L40 6L68 20L61 57H19Z','M12 20H68M20 57H60M28 20L31 57M52 20L49 57M33 63H47'],
        ['M6 28L40 5L74 28L40 58Z','M6 28H74M40 5V58Q42 69 55 63'],
        ['M11 51Q11 15 40 15T69 51Q78 54 70 64H10Q2 54 11 51Z','M11 51H69M41 15a6 6 0 1 1 1 0M24 42Q25 31 31 25'],
        ['M7 35L40 6L73 35H65V64H15V35Z','M18 33H62M29 64V43H49V64M40 22v2'],
        ['M8 22H72V34H65L59 64H21L15 34H8Z','M15 34H65M40 21Q19 22 19 6Q34 4 40 21Q47 3 61 6Q61 19 40 21'],
        ['M18 7H62V64H18Q12 64 12 58V13Q12 7 18 7Z','M23 7V64M32 17H54M32 24H48M14 55H62'],
        ['M11 7H69V65H11Z','M40 7L69 36L40 65L11 36ZM40 22L54 36L40 50L26 36Z'],
        ['M40 56C9 52 3 5 40 5S71 52 40 56L46 62H34Z','M23 27Q24 14 35 14M40 62q0 5-7 5'],
        ['M10 8h10l5 5 5-5h5l5 5 5-5h5l5 5 5-5h10v55H10Z','M16 20H64V55H16ZM25 44L35 31L43 39L50 33L57 44']
      ][nivel-1];
      const ancho=Math.max(n*93,315),inicio=(ancho-n*93)/2;
      dibujo=svg(ancho,144,junta(d.soportes,(t,i)=>{
        const x=inicio+93*i+6,seleccion=foco===i,color=pig[botes.indexOf(v[i])]||'#fffdf3';
        const marca=rect(0,3,81,136,seleccion?'#fff0ad':'#fffdf200',seleccion?'#b0581e':'#d7cbae',12)+
          punto(40,19,12,seleccion?oro:papel)+texto(40,24,i+1,14)+
          '<g transform="translate(0 33)">'+trazo(forma,ink,2.2,color)+trazo(lineas,ink,2)+'</g>'+
          texto(40,124,v[i]||'Pintar',15,v[i]?ink:vio);
        return toca(`<g transform="translate(${x} 0)">${marca}</g>`,t+' · '+(v[i]||'sin pintar'),{tintas:v,foco:i},seleccion);
      }),'Toca una figura para cambiar su pintura');
      const metas=[
        `${distintos(v.filter((_,i)=>f[i]===familia))}/${n} colores distintos de la familia ${familia}`,
        `Empieza con ${familia} y alterna familias`,
        `Lugar ${d.destacar} de otra familia · Cambios: ${cambios} de 1`,
        `${distintos(v.filter(Boolean))}/${d.variedad} tintas · solo una de otra familia · sin repetir vecinas`
      ];
      if(d.antes)dibujo+=fila('Antes',junta(d.antes,(x,i)=>`<span style="color:${v[i]===x?ink:coral}">${i+1}·${x}</span>`));
      dibujo+='<div style="display:grid;gap:4px;margin-top:7px">'+junta([[metas[m],completo&&reglas[m]],...pistas],([t,b])=>
        `<div style="background:${b?'#d5f0df':'#f5ead1'};color:${b?'#095345':ink};border-radius:8px;padding:5px 10px">${b?'✓':'○'} ${esc(t)}</div>`)+'</div>';
      const bote=(x,i)=>{
        const pintura=cambia(v,foco,x),sig=pintura.indexOf(null);
        const datos=sig<0?{tintas:pintura}:{tintas:pintura,foco:sig};
        const frasco=rect(8,9,40,29,pig[i],ink,7)+rect(6,4,44,9,papel,ink,4)+trazo('M15 19v9M21 8h8',ink,2.2);
        return `<button type="button" style="padding:4px 0" aria-label="${x}, tinta ${d.botes[x]}" aria-pressed="${v[foco]===x}" ${foco<0?'disabled':accion(datos)}><span style="display:block;width:60px;margin:auto">${svg(56,41,frasco,x)}</span>${x}</button>`;
      };
      const grupo=(titulo,i)=>`<b style="color:${vio}">${titulo}</b><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px">${junta(botes.slice(i,i+3),(x,j)=>bote(x,i+j))}</div>`;
      mandos=nota(ok?'¡Completaste la paleta!':foco<0?'Toca la figura que quieres cambiar. Luego elige un bote.':`Pinta el lugar ${foco+1}. Toca un bote o elige otra figura.`)+
        grupo('☀ Tintas cálidas',0)+grupo('❄ Tintas frías',3);
      if(pistas.some(([t])=>/mezcl/i.test(t)))mandos+=nota('Para una mezcla, elige el bote del color que resulta.');
      if(foco>=0&&v[foco])mandos+=fila('',boton(d.antes?'Restaurar color original':'Borrar este color',{tintas:cambia(v,foco,d.antes?.[foco]||null),foco}));
      break;
    }
    case 'A02':{
      const n=d.placas.length,v=arr('valores',d.placas.map((p,i)=>d.fijas[i+1]??(i===1?d.inicioCentral:null)??5));
      const saltos=v.slice(1).map((x,i)=>x-v[i]), salto=saltos.every(x=>Math.abs(x)>=d.salto);
      const reglas=[salto,saltos.every(x=>x*d.sentido>=d.salto),salto,salto&&distintos(v)===3&&cuenta(v,v[d.eco-1])===2];
      const pista=`Salto mínimo ${d.salto}. `+['Separa la figura del fondo.',d.sentido===1?'Aclara de izquierda a derecha.':'Oscurece de izquierda a derecha.','Distingue la figura de ambos muros.',`Repite el gris ${d.eco} en una placa más. Usa otros dos grises distintos.`][m];
      comprueba(lista('valores',n)&&v.every((x,i)=>en(x,0,9)&&(d.fijas[i+1]==null||x===d.fijas[i+1]))&&reglas[m],pista);
      dibujo=svg(110*n,191,junta(d.placas,(t,i)=>{
        const x=55+110*i,y=v[i],g=Math.round(y*255/9);
        return texto(x,20,t)+rect(x-51,35,102,102,`rgb(${g},${g},${g})`)+texto(x,98,y,38,y<5?'white':ink)+(i?punto(x-55,158,18,oro)+texto(x-55,164,Math.abs(saltos[i-1]),18):'');
      }),'Escala de grises')+nota('0 negro · 9 blanco · Los círculos miden el salto entre vecinos.');
      mandos=nota(pista)+junta(d.placas,(p,i)=>fila(`Placa ${i+1}`,elige('Gris',rango(0,9),v[i],x=>({valores:cambia(v,i,x)}),String,d.fijas[i+1]!=null)+(d.fijas[i+1]!=null?'◆ fijo':'')));
      break;
    }
    case 'A03':
    case 'A06':
    case 'A08':{
      const sombra=id==='A03', vitral=id==='A06', n=sombra?7:5, puntos=nros(n).flatMap(y=>nros(n).map(x=>[x,y]));
      const fijas=d.fijas||d.fijos, nombre=sombra?'Figura':'Filtro';
      let casilla, accionPunto;
      if(sombra||vitral){
        const k=sombra?'figuras':'origenes', cant=sombra?d.cantidad:d.filtros.length, indice=a.indice??fijas.length;
        const v=arr(k,nros(cant).map(i=>fijas[i-1]||null));
        const completo=lista(k,cant)&&v.every((p,i)=>coord(p,n)&&(!fijas[i]||igual(fijas[i],p)));
        const mueve=(i,p)=>({...a,[k]:cambia(v,i,p),indice:i+1<cant&&!v[i+1]?i+1:i});
        accionPunto=p=>indice<cant?mueve(indice,p):null;
        mandos=junta(nros(cant),(_,i)=>{
          const fijo=i<fijas.length, [x,y]=v[i]||[],filtro=vitral?`<svg viewBox="0 0 43 43" width="43" height="43" role="img" aria-label="Forma del filtro">${junta(d.filtros[i],([u,w])=>rect(1+u*14,1+w*14,12,12,colores[i],ink,2))}</svg>`:'';
          return fila('',filtro+boton(`${nombre} ${i+1}`,{...a,indice:i},i===indice,fijo)+
            elige('Col.',nros(n),x,t=>mueve(i,[t,y||1]),String,fijo)+elige('Fila',nros(n),y,t=>mueve(i,[x||1,t]),String,fijo));
        });
        if(sombra){
          const foco=a.foco, pasos=a.pasos??d.pasos[0], flechas=['←','→','↑','↓','↖','↗','↙','↘'];
          const b=v.map(p=>p&&d.rueda[foco]?p.map((x,i)=>x-pasos*d.rueda[foco][i]):null);
          const conjunto=[...v,...b], dentro=b.every(p=>coord(p,n)),libre=distintos(conjunto)===2*cant&&!conjunto.some(p=>hay(d.reserva,p));
          comprueba(completo&&d.pasos.includes(a.pasos)&&Object.keys(d.rueda).includes(foco)&&dentro&&libre&&todos(b,d.marcas)&&(m!==3||b.every(p=>p[1]===d.fila)),
            !completo||!foco?'Coloca las figuras y enciende el foco.':!dentro?'Una sombra sale del tablero.':!libre?'Separa figuras y sombras. Deja las reservas libres.':m===3?`Las dos sombras van en la fila ${d.fila}.`:'Las sombras deben caer en las cruces.');
          mandos+=fila('Foco',junta(Object.keys(d.rueda),(x,i)=>boton(`${flechas[i]} ${x}`,{...a,figuras:v,foco:x,pasos},x===foco)))+
            fila('Pasos',junta(d.pasos,x=>boton(x,{...a,figuras:v,pasos:x},x===pasos)))+
            nota('● Figura · ◆ Sombra · ✕ Destino · ▧ Reserva. La sombra va al lado opuesto del foco.'+(d.fila?` Busca la fila ${d.fila}.`:''));
          casilla=p=>{
            const i=v.findIndex(x=>igual(p,x)),j=b.findIndex(x=>igual(p,x)),reserva=hay(d.reserva,p),cruz=hay(d.marcas,p);
            return [reserva?'▧':(i>=0?'●'+(i+1):'')+(j>=0?'◆'+(j+1):'')+(cruz?'×':''),reserva?'#d7cbc2':i>=0?oro:j>=0?colores[1]:cruz?'#f4bf9b':papel];
          };
        }else{
          const capas=d.filtros.map((f,i)=>v[i]?f.map(([x,y])=>[v[i][0]+x,v[i][1]+y]):[]);
          const todas=capas.flat(), dentro=todas.every(p=>coord(p,n)), dobles=puntos.filter(p=>cuenta(todas,p)===2).length;
          const faltan=d.pedidos.find(([x,y,z])=>cuenta(todas,[x,y])!==z);
          comprueba(completo&&dentro&&!faltan&&(m!==3||dobles===d.dobles),!completo?'Coloca todos los filtros.':!dentro?'Una pieza sale del marco.':faltan?`Columna ${faltan[0]}, fila ${faltan[1]} necesita ${faltan[2]} capas.`:`Busca ${d.dobles} casillas con dos capas.`);
          mandos+=nota('Elige un filtro y toca su esquina superior izquierda. En cada casilla ves las capas actuales y, tras la barra, las pedidas.'+(m===3?` Dobles · ${dobles} de ${d.dobles}.`:''));
          casilla=p=>{
            const c=cuenta(todas,p), z=d.pedidos.find(([x,y])=>igual([x,y],p))?.[2];
            return [z==null?c:`${c}/${z}`,c>=2?oro:c?colores[capas.findIndex(f=>hay(f,p))]:papel,z!=null?(z===c?mar:coral):'#d6cdb5'];
          };
        }
      }else{
        const v=arr('piedras',d.inicio), nuevas=v.filter(p=>!hay(d.inicio,p)).length;
        const refleja=([x,y])=>[[[6-x,y]],[[x,6-y]],[[6-x,6-y]],[[6-x,y],[x,6-y],[6-x,6-y]]][m];
        const bien=lista('piedras',d.cantidad)&&v.every(p=>coord(p,5))&&distintos(v)===v.length&&todos(v,fijas);
        comprueba(bien&&v.every(p=>todos(v,refleja(p)))&&(m!==2||nuevas===1),!bien?`Usa ${d.cantidad} piedras.`:m===2&&nuevas!==1?'Mueve una sola piedra.':`Busca el reflejo de cada piedra con ${d.modo}.`);
        mandos=nota(`Modo · ${d.modo}. Toca para poner o quitar una piedra. Las marcadas con ◆ están fijas.`)+fila('Piedras',`${v.length} de ${d.cantidad}`)+(m===2?fila('Movidas',`${nuevas} de 1`):'');
        accionPunto=p=>hay(fijas,p)?null:{piedras:alterna(v,p)};
        casilla=([x,y])=>[hay(fijas,[x,y])?'◆':hay(v,[x,y])?'●':'',hay(v,[x,y])?colores[0]:(x===3&&m!==1)||(y===3&&m!==0)?'#ece1fa':papel];
      }
      dibujo=svg((n+1)*42,(n+1)*42,junta(nros(n),i=>texto(i*42+16,24,i,17,vio)+texto(16,i*42+22,i,17,vio))+junta(puntos,p=>{
        const [x,y]=p.map(q=>q*42+16),[t,c,b]=casilla(p),s=accionPunto(p);
        const celda=rect(x-19,y-19,38,38,c,b||'#acbfb3')+texto(x,y+6,t,String(t).length>2?15:18);
        return s?toca(celda,`Columna ${p[0]}, fila ${p[1]} · ${t||'vacía'}`,s):celda;
      }),sombra?'Plaza y sombras':vitral?'Ventana de filtros':'Patio de piedras');
      break;
    }
    case 'A04':{
      const nombres=Object.keys(d.pesos),v=a.ganchos||d.fijos,puestos=Object.values(v),izq=puestos.filter(x=>x<0).length;
      const valor=signo=>nombres.reduce((s,x)=>s+Math.max(0,signo*(v[x]||0))*d.pesos[x],0),uno=valor(-1),dos=valor(1);
      const completo=!!a.ganchos&&puestos.length===nombres.length&&nombres.every(x=>en(Math.abs(v[x]),1,5)&&(!d.fijos[x]||d.fijos[x]===v[x]));
      const espejo=puestos.every(x=>puestos.includes(-x)),ganchos=rango(-5,5).filter(Boolean),icono=['☾','❧','☀','☁'];
      comprueba(completo&&distintos(puestos)===nombres.length&&izq===d.izquierda&&uno===dos&&(m!==3||!espejo),!completo?'Cuelga todos los recortes.':distintos(puestos)!==nombres.length?'Separa los recortes en ganchos distintos.':izq!==d.izquierda?`Pon ${d.izquierda} a la izquierda.`:uno!==dos?'Iguala las dos sumas.':'Usa distancias distintas a cada lado.');
      dibujo=svg(468,214,trazo('M234 3 V54',ink,4)+`<g transform="rotate(${Math.max(-8,Math.min(8,dos-uno))} 234 54)">`+rect(14,48,440,10,oro)+punto(234,54,9,mar)+
        junta(ganchos,t=>punto(234+40*t,54,4,papel)+texto(234+40*t,39,t))+
        junta(nombres,(p,i)=>v[p]?`<g transform="translate(${234+40*v[p]} 57)">`+trazo('M0 0 V47',ink,2)+punto(0,54,19,colores[i])+texto(0,61,icono[i],22)+texto(0,92,d.pesos[p],17)+'</g>':'')+'</g>'+texto(113,206,'Izquierda · '+uno,18,mar)+texto(351,206,'Derecha · '+dos,18,vio),'Móvil y pesos');
      mandos=nota(`Multiplica peso por distancia al centro. Pon ${d.izquierda} a la izquierda (−) y equilibra los dos lados.`+(m===3?' Evita el efecto espejo.':''))+
        junta(nombres,(p,i)=>fila(icono[i]+' '+p+' · peso '+d.pesos[p],elige('Gancho',ganchos,v[p],x=>({ganchos:{...v,[p]:x}}),String,!!d.fijos[p])));
      break;
    }
    case 'A07':{
      const nombres=Object.keys(d.papeles), inicial=d.base?[d.base,...d.bandeja.filter(x=>x!==d.base)]:d.bandeja;
      const v=arr('orden',inicial), c=x=>colores[nombres.indexOf(x)], casillas=nros(d.casillas);
      const vistas=casillas.map(i=>[...v].reverse().find(x=>d.papeles[x]?.includes(i))),fallo=Object.keys(d.mostrar).find(i=>d.mostrar[i]!==vistas[i-1]);
      const pedido=m===3?`Deja ver todos los papeles. ${d.figura} debe aparecer en ${d.espacio} espacios.`:Object.entries(d.mostrar).map(([i,x])=>i+' · '+x).join('   ');
      comprueba(lista('orden',nombres.length)&&todos(v,nombres)&&!fallo&&(m!==2||v[0]===d.base)&&(m!==3||(todos(vistas,nombres)&&cuenta(vistas,d.figura)===d.espacio)),fallo?`En la casilla ${fallo} debe verse ${d.mostrar[fallo]}.`:m===2?'La base pegada debe quedar en el fondo.':pedido);
      dibujo=svg(d.casillas*64,116,junta(vistas,(x,i)=>rect(i*64+2,8,60,94,c(x)||papel)+texto(32+i*64,38,i+1,19)+texto(32+i*64,78,x||'—',14)),'Resultado del collage')+nota(`Objetivo · ${pedido}`);
      mandos=nota('La primera fila es el fondo. El último papel tapa a los anteriores. Cambia el orden con las flechas.')+
        junta(v,(x,i)=>fila(`${i+1} · ${x}`,`<svg width="130" height="30" viewBox="0 0 ${d.casillas*20} 26" aria-label="Cubre ${d.papeles[x]?.join(', ')}">${junta(casillas,j=>rect(20*j-19,1,18,24,d.papeles[x]?.includes(j)?c(x):papel,ink,3)+texto(20*j-10,18,j,14))}</svg>`+ordena(v,i,orden=>({orden}),false,d.base?1:0)));
      if(!a.orden)mandos+=fila('',boton('Usar esta pila',{orden:v}));
      break;
    }
    case 'A09':{
      const v=arr('visor',d.inicio), [x,y,w,h]=v, nombres=Object.keys(d.motivos), visibles=[],cortes=[];
      const dentro=([u,t])=>u>=x&&u<x+w&&t>=y&&t<y+h;
      nombres.forEach(p=>{
        const r=d.motivos[p].filter(dentro).length;
        if(r===d.motivos[p].length)visibles.push(p);else if(r)cortes.push(p);
      });
      const marco=lista('visor',4)&&v.every(q=>en(q,1,10))&&x+w<=11&&y+h<=9&&hay(d.formatos,[w,h]);
      const falta=d.incluir.find(p=>!visibles.includes(p)),sobra=d.fuera.find(p=>visibles.includes(p));
      comprueba(marco&&visibles.length&&!cortes.length&&!falta&&!sobra&&(m!==3||visibles.length===d.cantidad),cortes.length?`Cortaste un motivo (${cortes.join(', ')}).`:falta?`Incluye ${falta} en la foto.`:sobra?`Deja fuera ${sobra}.`:`Encuadra ${d.cantidad||'los'} motivos completos.`);
      const mueve=(u,t,b=w,l=h)=>({visor:[Math.min(Math.max(1,u),11-b),Math.min(Math.max(1,t),9-l),b,l]});
      dibujo=svg(366,298,junta(nros(8),t=>junta(nros(10),u=>{
        const p=[u,t],i=nombres.findIndex(q=>hay(d.motivos[q],p)),cx=u*36-15,cy=t*36-13;
        return toca(rect(cx-17,cy-17,34,34,colores[i]||papel,'#ded2b5',4)+(i>=0?texto(cx,cy+5,nombres[i].slice(0,2),16):'')+
          (dentro(p)?'':rect(cx-17,cy-17,34,34,'#17414a38','none')),`Columna ${u}, fila ${t} · ${nombres[i]||'vacía'}`,mueve(u,t));
      }))+`<g pointer-events="none">`+rect(x*36-33,y*36-31,w*36,h*36,'none',vio,2)+trazo(`M${x*36-33} ${y*36-31} h${w*36} v${h*36} h-${w*36} Z`,vio,5)+'</g>','Visor sobre el mural');
      mandos=fila('Marco',junta([['←',-1,0],['↑',0,-1],['↓',0,1],['→',1,0]],([t,u,b])=>boton(t,mueve(x+u,y+b),false,false,'Mover '+t))+elige('Formato',d.formatos,[w,h],([u,b])=>mueve(x,y,u,b),r=>r.join(' × ')))+
        fila('',junta(nombres,(p,i)=>`<span class="tiSello"><i class="tiPig" style="background:${colores[i]}"></i>${esc(p)}</span>`))+
        nota(`Toca la esquina superior izquierda. Dentro · ${visibles.join(', ')||'ninguno'}. ${cortes.length?'Cortados · '+cortes.join(', ')+'.':''}`)+
        nota(m===3?`Busca ${d.cantidad} motivos sin cortes.`:`Incluye ${d.incluir.join(', ')}.${d.fuera.length?' Evita '+d.fuera.join(', ')+'.':''}`);
      break;
    }
    case 'A10':{
      const v=arr('escenas',d.inicio), n=d.cupos.length,zonas=d.zonas;
      const fallo=d.cupos.findIndex((c,i)=>v[i]?.length!==c||distintos(v[i])!==c||!todos(v[i],d.marcas[i])||!todos(zonas,v[i]));
      const comun=(q,p)=>q.filter(x=>p.includes(x)).length;
      const enlace=juntaPar(v,(q,p)=>comun(q,p)===1),cambios=v.filter((p,i)=>!d.inicio[i]||p.length!==d.inicio[i].length||!todos(p,d.inicio[i])).length;
      const cierre=todos(v.flat(),zonas)&&!comun(v[0]||[],v.at(-1)||[]);
      comprueba(lista('escenas',n)&&fallo<0&&(!m||enlace)&&(m!==2||cambios===1)&&(m!==3||cierre),fallo>=0?`Escena ${fallo+1} · Enciende ${d.cupos[fallo]} zonas e incluye las estrellas.`:!enlace?'Comparte una sola luz entre escenas vecinas.':m===2?'Cambia una sola escena.':'Usa todas las zonas. La última no repite las de la primera.');
      const siluetas=['M-27 19V-8L0 -23L27 -8V19Z','M-3 20V9Q-31 9 -13 -9Q0 -37 13 -9Q31 9 3 9V20Z','M-27 19V-7L-13 -19L0 -7L12 -19L27 -7V19Z','M-14 19V-10L0 -25L14 -10V19Z','M-24 0Q0 23 24 0H3Q18 -29 21 -10Q16 -34 0 -11Q-16 -34 -21 -10Q-18 -29 -3 0Z'];
      dibujo=svg(478,n*67+28,rect(1,1,476,n*67+26,'#193e4a',ink,12)+junta(zonas,(z,j)=>texto(79+j*87,19,z,13,papel))+
        junta(d.cupos,(c,i)=>texto(21,67+i*67,i+1,17,papel)+junta(zonas,(z,j)=>{
          const luces=v[i]||[],on=luces.includes(z),marca=d.marcas[i].includes(z),cx=79+87*j,cy=62+67*i;
          return toca(`<g transform="translate(${cx} ${cy})">`+rect(-39,-32,78,61,on?'#685585':'#285061','none')+trazo(siluetas[j],on?papel:'#95afae',2,on?oro:'#436772')+(marca?texto(25,-15,'★',18,'white'):'')+'</g>',
            `Escena ${i+1} · ${z} ${marca?'con estrella':''}`,{escenas:cambia(v,i,alterna(luces,z))},on);
        })),'Escenas del mural');
      mandos=nota('Toca cada silueta para encenderla o apagarla. Incluye las estrellas ★.'+(m?' Las escenas vecinas comparten una sola luz.':''))+
        junta(d.cupos,(c,i)=>fila('Escena '+(i+1),`${v[i]?.length||0} de ${c} luces`+(i&&v[i]&&v[i-1]?` · ${comun(v[i],v[i-1])} en común`:'')))+
        (m===2?nota(`Repara una escena. Llevas ${cambios} cambios de escena.`):m===3?nota('Muestra todas las zonas. La última escena debe evitar las luces de la primera.'):'');
      break;
    }
  }
  return {html:`<div class="tintaTab"><div class="tiMesa"><div class="tiPapel">${dibujo}</div><div class="tiCaja">${mandos}</div></div></div>`,ok,mensaje};
}

// Al tocar, arrastrar o usar el teclado se aplican las mismas reglas de la pluma.
function tiRuta(e,a){
  const d=e.datos,etapa=Number(e.id.slice(-2)),tramos=d.paradas.slice(1).map((y,i)=>[d.paradas[i],y]);
  const v=Array.isArray(a.vías)&&a.vías.length===tramos.length?a.vías:tramos.map(([x,y])=>[x,y,d.candados[x+y]||d.tinta[x+y]||null]);
  const vale=([x,y],i)=>{
    const p=v[i],h=p?.[2],t=x+y;
    return Array.isArray(p)&&p.length===3&&p[0]===x&&p[1]===y&&d.perfiles.includes(h)&&!d.manchas[t]?.includes(h)&&(!d.candados[t]||d.candados[t]===h);
  };
  const cuotas=Object.entries(d.minimos).map(([h,k])=>[h,k,v.filter(p=>p?.[2]===h).length]);
  const falta=tramos.findIndex((p,i)=>!vale(p,i)),minimo=cuotas.find(([,k,n])=>n<k);
  const reparar=v.findIndex(p=>p?.[2]==='recta'||cuotas.some(([h,k,n])=>h===p?.[2]&&n>k));
  const i=falta>=0?falta:Math.max(0,reparar),[x,y]=tramos[i],t=x+y;
  // Las tres tintas cambian de sitio en cada tramo. La mancha del boleto indica cuáles evitar.
  const sellos=['▲','●','■'],marca=(h,j=i)=>sellos[(d.perfiles.indexOf(h)+etapa+j*2)%3];
  const tarifa=2+(etapa*3+i*5)%7,saldo=1+etapa+i;
  return {v,tramos,cuotas,falta,minimo,i,x,y,t,marca,tarifa,saldo,recto:etapa<6};
}
function tiMover(e,a,p){
  const d=e.datos,error=alerta=>({...a,alerta});
  if(e.id.startsWith('D01')){
    const {v,i,x,y,t,recto,tarifa,saldo}=tiRuta(e,a);
    if(recto&&!a.billete){
      if(!p.startsWith('+'))return error('Primero elige el sello del boleto. ¿Cuánto falta para llegar al total?');
      return Number(p)===tarifa?{vías:v,billete:true}:error(`Con ese sello tendrías ${saldo+Number(p)}. Busca el que te deja en ${saldo+tarifa}.`);
    }
    if(p===x)return {vías:v,punta:x,...(recto?{billete:true}:{})};
    if(a.punta!==x)return error('Apoya la pluma en '+x+' para iniciar el tramo.');
    if(d.perfiles.includes(p)){
      if(d.manchas[t]?.includes(p))return error('Esa figura tiene una mancha en el boleto. Prueba con otra.');
      return {...a,carril:p};
    }
    if(p!==y)return error('No saltes paradas. La siguiente es '+y+'.');
    if(!recto&&!a.carril)return error('Antes de llegar, pasa por una figura libre entre las dos paradas.');
    return {vías:v.map((q,j)=>i===j?[x,y,recto?'recta':a.carril]:q)};
  }
  const v=a.líneas||d.tinta,x=d.continuo&&v.length?v.at(-1)[1]:a.punta,y=Number(p);
  if(!x)return {líneas:v,punta:y};
  if(x===y)return d.continuo&&v.length?error('La pluma ya está ahí. Busca otro punto.'):{líneas:v};
  const mismo=([u,w])=>u===x&&w===y||u===y&&w===x;
  if(d.anclas.some(mismo))return error('El trazo violeta está fijo. Busca una abertura.');
  if(v.some(mismo))return d.continuo?error('Evita pasar dos veces. Puedes deshacer el último trazo.'):{líneas:v.filter(t=>!mismo(t))};
  if(d.piezas.length&&!d.piezas.some(mismo))return error('Esa pieza no está en la caja. Revisa las parejas disponibles.');
  if(d.continuo){
    if(v.length&&v[0][0]===y&&v.length<d.puntos_desde_1.length-1)return error('Faltan esquinas. Deja la salida para el final.');
    if(v.some(t=>t[1]===y))return error('Ya pasaste por ese punto. No repitas esquinas.');
  }
  return {líneas:[...v,[x,y]]};
}
function tiPaso(nuevo){
  if(nuevo.alerta){parent.efecto?.('error');document.getElementById('tiAviso').textContent=nuevo.alerta;return}
  const anterior=juegoActual(),termina=nuevo.líneas?nuevo.líneas.length!==(anterior.líneas||retoActual().datos.tinta).length:!nuevo.punta&&!nuevo.billete;
  parent.efecto?.(termina&&JSON.stringify(anterior)!==JSON.stringify(nuevo)?'pieza':'clic');
  poner(nuevo);
  document.querySelector('.tiGuia button:not(:disabled)')?.focus({preventScroll:true});
}
function tiPista(btn){
  if(typeof pedirPista==='function')pedirPista();
  const mesa=btn.closest('.tiMesa'),segunda=btn.dataset.paso==='1';
  mesa.classList.toggle('tiAyuda',segunda);
  btn.dataset.paso=segunda?'2':'1';
  btn.textContent=segunda?'Primera pista del mapa':'Otra pista del mapa';
  mesa.querySelector('#tiAviso').textContent=segunda?btn.dataset.dos:btn.dataset.uno;
}
function tiTrazar(ev,g){
  const origen=ev.target.closest('[data-ti]');
  if(!origen||!ev.isPrimary||ev.button!==0)return;
  const svg=g.ownerSVGElement,pluma=g.querySelector('.tiPluma'),e=retoActual(),a=juegoActual();
  let movido=false,carril=null;
  const local=p=>new DOMPoint(p.clientX,p.clientY).matrixTransform(svg.getScreenCTM().inverse());
  const inicio=local(ev),destino=p=>document.elementFromPoint(p.clientX,p.clientY)?.closest('[data-ti]');
  function mover(p){
    if(p.pointerId!==ev.pointerId)return;
    const q=local(p);
    if(!movido&&Math.hypot(q.x-inicio.x,q.y-inicio.y)<6)return;
    movido=true;
    const f=destino(p);
    if(f&&g.contains(f)&&e.datos.perfiles?.includes(f.dataset.ti))carril=f;
    pluma.setAttribute('d',`M${inicio.x} ${inicio.y}${carril?' L'+carril.dataset.pos:''} L${q.x} ${q.y}`);
  }
  function soltar(p){
    if(p.pointerId!==ev.pointerId)return;
    window.removeEventListener('pointermove',mover);
    window.removeEventListener('pointerup',soltar);
    window.removeEventListener('pointercancel',soltar);
    pluma.removeAttribute('d');
    if(!movido||!g.isConnected||p.type==='pointercancel')return;
    const omitir=ev=>ev.stopImmediatePropagation();
    g.addEventListener('click',omitir,{once:true,capture:true});
    setTimeout(()=>g.removeEventListener('click',omitir,true),0);
    const f=destino(p);
    if(!f||!g.contains(f)){
      tiPaso({alerta:'Suelta la pluma sobre el punto de llegada.'});
      return;
    }
    let s=a;
    const cabeza=e.datos.continuo&&a.líneas?.length?a.líneas.at(-1)[1]:a.punta;
    if(String(cabeza)!==origen.dataset.ti){
      if(cabeza&&e.datos.continuo)return tiPaso({alerta:'Continúa el dibujo desde '+cabeza+'.'});
      s=tiMover(e,e.datos.continuo?a:{...a,punta:null},origen.dataset.ti);
    }
    if(!s.alerta&&carril&&carril!==f)s=tiMover(e,s,carril.dataset.ti);
    tiPaso(s.alerta?s:tiMover(e,s,f.dataset.ti));
  }
  window.addEventListener('pointermove',mover);
  window.addEventListener('pointerup',soltar);
  window.addEventListener('pointercancel',soltar);
}
