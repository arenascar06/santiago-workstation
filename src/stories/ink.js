'use strict';
// Boards read only the task and draft. The container owns the demonstration.
function tiThumbnail(e,a){return boardInk(e,a||{},true).html}
function boardInk(e,a={},thumbnail=false){
  const d=e.datos, id=e.id.slice(0,3), number=Number(e.id.slice(4)), m=Math.floor((number-1)/5);
  const colors=['#77cab2','#c4a6eb','#ffc96e','#fa9976','#94cbef','#efa5cd','#bada76','#b8a88d','#e9be88'];
  const ink='#17414a', vio='#563c85', sea='#08736e', gold='#ffbf56', paper='#fffae9', coral='#c34230';
  const range=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>i+lo);
  const nums=n=>range(1,n), en=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi;
  const equal=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  const has=(v,x)=>v.some(y=>equal(y,x)), all=(v,t)=>t.every(x=>has(v,x));
  const joint=(v,f)=>v.map(f).join(''), switchTo=(v,i,x)=>v.map((y,j)=>j===i?x:y);
  const toggle=(v,x)=>has(v,x)?v.filter(y=>!equal(y,x)):[...v,x];
  const jointPair=(v,f)=>v.slice(1).every((x,i)=>f(v[i],x));
  const count=(v,x)=>v.filter(y=>equal(y,x)).length;
  const distinct=v=>new Set(v.map(x=>JSON.stringify(x))).size;
  const arr=(k,v)=>Array.isArray(a[k])?a[k]:v;
  const itemList=(k,n)=>Array.isArray(a[k])&&a[k].length===n;
  const coord=(p,n)=>Array.isArray(p)&&p.length===2&&p.every(x=>en(x,1,n));
  const arg=obj=>JSON.stringify(obj).replaceAll('&','&amp;').replaceAll("'",'&#39;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const action=s=>`onclick='setValue(${arg(s)})'`;
  const button=(name,s,on=false,blockedItem=false,title=name)=>`<button type="button" aria-pressed="${!!on}" title="${esc(title)}" aria-label="${esc(title)}" ${blockedItem?'disabled':action(s)}>${esc(name)}</button>`;
  const pickItem=(title,v,x,refreshView,caption=String,blockedItem=false)=>`<label>${esc(title)}<select ${blockedItem?'disabled':''} onchange="setValue(JSON.parse(this.value))">${has(v,x)?'':'<option selected disabled>—</option>'}${joint(v,y=>`<option value='${arg(refreshView(y))}' ${equal(x,y)?'selected':''}>${esc(caption(y))}</option>`)}</select></label>`;
  const row=(t,html)=>`<div class="tiFila">${t?`<b>${esc(t)}</b>`:''}${html}</div>`;
  const note=t=>`<div class="tiNota">${esc(t)}</div>`;
  const svg=(w,h,content,t)=>`<svg viewBox="0 0 ${w} ${h}" role="group" aria-label="${esc(t)}" stroke-linejoin="round" stroke-linecap="round"><title>${esc(t)}</title>${content}</svg>`;
  const stroke=(p,c=ink,g=3,b='none',extra='')=>`<path d="${p}" stroke="${c}" stroke-width="${g}" fill="${b}" ${extra}/>`;
  const point=(x,y,r,c=gold,b=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${b}" stroke-width="2"/>`;
  const rect=(x,y,w,h,c,b=ink,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${b}" stroke-width="1.7"/>`;
  const text=(x,y,t,s=15,c=ink)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="750" fill="${c}">${esc(t)}</text>`;
  const playNote=(drawing,t,s,on=false)=>`<g role="button" tabindex="0" aria-label="${esc(t)}" aria-pressed="${!!on}" ${action(s)} onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.dispatchEvent(new MouseEvent('click'))}"><title>${esc(t)}</title>${drawing}</g>`;
  const network=(w,h,f,max=w*44)=>`<div class="tiRed" style="width:min(100%,${max}px);grid-template-columns:repeat(${w},1fr)">${joint(nums(h),y=>joint(nums(w),x=>f(x,y)))}</div>`;
  const sort=(v,i,act,fixed=false,base=0)=>joint([-1,1],s=>{
    const j=i+s, forbidden=fixed||i<base||j<base||j>=v.length;
    return button(s<0?'↑':'↓',act(switchTo(switchTo(v,i,v[j]),j,v[i])),false,forbidden,`${v[i]} ${s<0?'hacia el fondo':'hacia adelante'}`);
  });
  const sides=['izquierda','derecha'], accessories=['gorra','pañuelo'];
  const dog=([x,y,z],side,acc)=>{
    const nose=65-20*x,queue=65-20*y;
    return `<g transform="${side==='izquierda'?'translate(144 0) scale(-1 1)':''}">`+
      stroke(`M30 53 Q12 62 7 ${queue}`,ink,7)+stroke(`M30 53 Q12 62 7 ${queue}`,gold,3)+
      stroke('M32 68 L28 85 H35 M83 70 L90 85 H96',ink,7)+rect(20,44,86,31,gold,ink,16)+
      stroke(`M85 65 L${73+13*z} 86 h8`,ink,9)+stroke(`M85 65 L${73+13*z} 86 h8`,gold,5)+
      stroke(`M95 55 L108 ${nose}`,ink,24)+stroke(`M95 55 L108 ${nose}`,gold,20)+
      rect(104,nose-5,30,14,gold,ink,7)+point(108,nose,14,gold)+point(114,nose-3,2,ink)+point(135,nose,4,ink)+
      stroke(`M100 ${nose-8}q-20 2 -11 24q18 8 11 -24`,ink,2,'#a75836')+
      (acc==='gorra'?stroke(`M94 ${nose-10}q10 -22 26 0 h9 Z`,ink,3,'#81cbb9'):stroke('M87 39l18 13 -14 12 -2 -15 -12 -8Z',ink,2,'#dc5c55'))+'</g>';
  };
  let drawing='', inputs='', message='', ok=false;
  function assertThat(localOk,error){ok=!!localOk;message=ok?'¡Listo! Tu dibujo cumple todas las pistas.':error}
  // Capture strokes only at dots. Completed lines are dry ink.
  function pen(body){
    return `<g class="tiTrazar" onpointerdown="tiTrace(event,this)">${body}<path class="tiPluma" fill="none" stroke="${coral}" stroke-width="5" pointer-events="none"/></g>`;
  }
  const actionPen=p=>`data-sonido="manual" onclick='tiStep(${arg(tiMove(e,a,String(p)))})'`;
  const slot=(p,x,y,drawing,t,localActive=false,localHint=false)=>`<g role="button" tabindex="0" aria-pressed="${localActive}" aria-label="${esc(t)}" data-ti="${p}" data-pos="${x},${y}" class="${localHint?'tiClave':''}" ${actionPen(p)} onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.dispatchEvent(new MouseEvent('click'))}"><title>${esc(t)}</title>${drawing}</g>`;
  const choosePoint=(p,t=p,localActive=false)=>`<button type="button" aria-pressed="${localActive}" ${actionPen(p)}>${esc(t)}</button>`;
  const hintMap=(one,two)=>`<button type="button" onclick="tiHint(this)" data-uno="${esc(one)}" data-dos="${esc(two)}">Pista del mapa</button>`;
  const noticeMap=s=>`<div id="tiAviso" class="tiNota" role="status">${esc(s)}</div>`;
  switch(id){
    case 'D01':{
      const {v,tramos:segments,cuotas:quotas,falta:missing,minimo:minimum,i,x,y,t,marca:marker,tarifa:fee,saldo:balance,recto:straight}=tiRoute(e,a);
      const n=segments.length,step=448/n,px=j=>31+j*step,dy={arriba:-69,recta:0,abajo:69};
      const stains=d.manchas[t]||[],lock=stains.map(h=>marker(h)).join('  ');
      const ask=straight&&!a.billete,exitsAt=a.punta===x,arrives=exitsAt&&(straight||a.carril);
      const title=ask?'Elige la suma que completa el boleto.':!exitsAt?'Empieza en '+x+'.':arrives?'Termina en '+y+'.':'Pasa por una figura libre del tramo '+t+'.';
      assertThat(itemList('vías',n)&&missing<0&&!minimum,missing<0&&minimum?'Cambia '+t+'. Aún faltan curvas hacia '+minimum[0]+'.':title);
      const lanes=straight?[]:['arriba','recta','abajo'];
      const localHint=lanes.find(h=>!stains.includes(h)&&h===minimum?.[0])||lanes.find(h=>!stains.includes(h));
      let track='',stamps='';
      for(const [j,[u,w]] of segments.entries()){
        const profile=v[j]?.[2],fixed=d.candados[u+w],isBroken=d.manchas[u+w]?.includes(profile);
        if(d.perfiles.includes(profile)){
          const p=`M${px(j)} 113 q${step/2} ${dy[profile]*2} ${step} 0`;
          track+=stroke(p,fixed?vio:isBroken?coral:sea,8)+stroke(p,'#fff7d6',2,'none','stroke-dasharray="5 6"');
          if(fixed||isBroken)track+=text(px(j+.5),95+dy[profile],fixed?'◆':'×',19,fixed?vio:coral);
        }
        if(j!==i||ok)continue;
        track=rect(px(j)-17,14,step+34,198,'#fff0b6','#c8a966',18)+track;
        if(exitsAt&&a.carril&&d.perfiles.includes(a.carril))track+=stroke(`M${px(j)} 113 q${step/4} ${dy[a.carril]} ${step/2} ${dy[a.carril]}`,sea,6);
        for(const h of lanes){
          const cx=px(j+.5),cy=113+dy[h],chosen=a.carril===h;
          stamps+=slot(h,cx,cy,point(cx,cy,14,chosen?'#69d9b6':paper)+text(cx,cy+5,marker(h),15),marker(h)+' '+h,chosen,h===localHint);
        }
      }
      const stations=joint(d.paradas,(z,j)=>{
        const cx=px(j),isActive=!ok&&z===x;
        return slot(z,cx,113,point(cx,113,16,isActive?gold:paper)+text(cx,119,z,18),'Parada '+z,isActive&&exitsAt,!ok&&z===(arrives?y:x));
      });
      if(straight&&!ok)track+=text(px(i+.5),64,balance+' + ?',16)+text(px(i+.5),164,'= '+(balance+fee),17);
      const tx=Math.min(488,px(ok?n:i));
      const tram=rect(tx-19,2,38,21,gold,ink,4)+rect(tx-14,6,12,10,'#e1f2ef')+rect(tx+2,6,12,10,'#e1f2ef')+point(tx-11,23,3,vio)+point(tx+11,23,3,vio);
      drawing=svg(510,227,pen(track+tram+stamps+stations),'Tranvía de '+d.paradas.join(' a '));
      const calculations=[fee,fee+2,fee-1],s=(balance+i)%3;
      const options=ask?joint([0,1,2],j=>choosePoint('+'+calculations[(j+s)%3])):!exitsAt?choosePoint(x,'Partir de '+x):
        (arrives?choosePoint(y,'Llegar a '+y):'')+joint(lanes,h=>choosePoint(h,marker(h)+' '+h,a.carril===h));
      const requirements=joint(quotas,([h,k,carry])=>`<span class="tiSello">${h==='arriba'?'↗':'↘'} ${h} · ${carry}/${k}${carry>=k?' ✓':''}</span>`);
      if(ok)inputs=note('Ruta completa · '+d.paradas.join(' → '))+row('',requirements);
      else inputs=`<div class="tiBoleto"><b>Boleto ${x} → ${y}</b> ${ask?balance+' + ¿? = '+(balance+fee):straight?'✓ Listo':lock?'Evita '+lock:'Paso libre'}</div>`+
        (requirements?row('Mínimos',requirements):'')+noticeMap(message)+`<div class="tiGuia tiFila">${options}</div>`+
        `<div>${straight?'Con el boleto listo, une las paradas.':'Toca salida, figura y llegada, o arrastra pasando por la figura.'} ${m===2?'◆ Fijo · × Vía dañada':''}</div>`+
        row('',hintMap(ask?'Cuenta desde '+balance+' hasta '+(balance+fee)+'.':minimum?'Reserva huecos para las curvas que faltan.':'Compara el boleto con las figuras del recuadro.',
          ask?'Resta '+balance+' de '+(balance+fee)+' para saber qué sello usar.':straight?'Conecta '+x+' con '+y+'.':`Prueba la figura ${marker(localHint)} en el tramo ${t}.`));
      break;
    }
    case 'D02':{
      const shapes=Object.keys(d.estuche), n=d.guías.length, rotate=x=>['semicírculo','triángulo'].includes(x);
      const v=arr('sellos',d.guías.map((g,i)=>d.impresos[i]||[null,null,'fija']));
      const error=d.guías.findIndex((g,i)=>{
        const [x,t,h]=v[i]||[], p=d.estuche[x];
        return !p||t!==g.medida||(g.rectas!=null&&g.rectas!==p[0])||(g.arcos!=null&&g.arcos!==p[1])||!(rotate(x)?d.direcciones:['fija']).includes(h)||(g.punta&&g.punta!==h);
      });
      const curves=v.reduce((s,[x])=>s+(d.estuche[x]?.[1]||0),0), variety=distinct(v.map(t=>t[0]).filter(Boolean));
      assertThat(itemList('sellos',n)&&error<0&&(d.curvos==null||(curves===d.curvos&&variety===d.distintas)),error>=0?`Compara el sello ${error+1} con su guía. Revisa borde, tamaño y punta.`:`Cuenta las formas distintas y las curvas.`);
      const shapesSvg={'triángulo':'M0 -40 L40 36 H-40 Z','cuadrado':'M-40 -40 H40 V40 H-40 Z','semicírculo':'M-40 0 A40 40 0 0 1 40 0 Z','pentágono':'M0 -40 L38 -10 24 36 -24 36 -38 -10 Z'};
      const stamp=(x,t,h,guide=false)=>{
        const r=Math.max(0,d.direcciones.indexOf(h));
        const color=guide?'#e2d3bd':gold,b=guide?'#aa9271':ink;
        const drawing=x==='círculo'?point(0,0,40,color,b):stroke(shapesSvg[x],b,3,color);
        return `<g data-sello="${x}" transform="rotate(${r*90}) scale(${t/8})">${drawing}${rotate(x)?point(0,-40,4,coral):''}</g>`;
      };
      drawing=svg(n*115+10,162,joint(d.guías,(g,i)=>{
        const [x,t,h]=v[i]||[],cx=62+i*115;
        const sample=shapes.find(f=>g.rectas===d.estuche[f][0]&&g.arcos===d.estuche[f][1]);
        const reference=sample?stamp(sample,g.medida,g.punta,true):rect(-5*g.medida,-5*g.medida,g.medida*10,g.medida*10,'none','#a69277',1);
        return text(cx,19,'Guía '+(i+1))+`<g transform="translate(${cx} 78)">`+reference+
          (x?stamp(x,t||1,h):'')+'</g>'+text(cx,142,g.medida+' pasos',16,vio);
      }),'Guías de las siluetas');
      inputs=joint(d.guías,(g,i)=>{
        const [x,t,h]=v[i]||[], act=p=>({sellos:switchTo(v,i,p)});
        return row(`${i+1} · ${g.medida} pasos`+(g.rectas!=null?` · ${g.rectas} recta${g.rectas===1?'':'s'}, ${g.arcos} arco${g.arcos===1?'':'s'}`:'')+(g.punta?' · '+g.punta:''),'')+
          row('',pickItem('Sello',shapes,x,y=>act([y,t,rotate(y)?(h==='fija'?'arriba':h):'fija']))+pickItem('Pasos',nums(9),t,y=>act([x,y,h]))+(rotate(x)?pickItem('Punta',d.direcciones,h,y=>act([x,t,y])):''));
      });
      const place=Math.max(0,error),[,dimension,orientation]=v[place]||[];
      const swatches=joint(shapes,x=>{
        const turnA=rotate(x)?(d.direcciones.includes(orientation)?orientation:'arriba'):'fija';
        const state={sellos:switchTo(v,place,[x,dimension,turnA])};
        return `<button class="tiModelo" type="button" title="${x}" aria-label="Sello ${place+1}, ${x}" aria-pressed="${v[place]?.[0]===x}" ${action(state)}>`+
          svg(50,46,`<g transform="translate(25 23)">${stamp(x,4,'arriba')}</g>`,x)+'</button>';
      });
      inputs=row('Sello '+(place+1),swatches)+inputs;
      drawing+=note(d.curvos==null?'Busca la forma que cubra la sombra y elige su medida. El punto rojo marca la punta.':`Curvas ${curves} de ${d.curvos} · Formas distintas ${variety} de ${d.distintas}`);
      break;
    }
    case 'D03':{
      const points=d.puntos_desde_1,n=points.length,vs=arr('líneas',d.tinta);
      const v=vs.filter(t=>coord(t,n)&&t[0]!==t[1]),pair=([x,y])=>x<y?[x,y]:[y,x],isPresent=(t,p)=>has(t.map(pair),pair(p));
      const border=nums(n).map(x=>[x,x%n+1]),correct=v.length===n&&border.every(p=>isPresent(v,p));
      const continuous=!d.continuo||jointPair(v.concat(v.slice(0,1)),(u,w)=>u[1]===w[0]);
      const head=d.continuo&&v.length?v.at(-1)[1]:a.punta,extra=v.find(t=>!isPresent(border,t));
      const max=j=>Math.max(...points.map(p=>p[j])),factor=Math.min(388/max(0),190/max(1));
      const pos=i=>points[i-1].map((t,j)=>Math.round((j?125:225)+(t-max(j)/2)*factor));
      const line=([x,y])=>`M${pos(x)} L${pos(y)}`;
      const freeItems=border.filter(p=>!isPresent(v,p)),suggested=extra||(head&&freeItems.find(t=>t.includes(head)))||freeItems[0];
      const indicates=extra?(d.continuo?'Hay un atajo. Deshaz hasta volver al borde.':'Hay un atajo. Para borrarlo une sus puntas otra vez.'):
        head?'Desde '+head+' busca un vecino del borde.':d.continuo?'Elige una salida. Recorre el borde sin saltos.':'Busca extremos con huecos. Une dos que sean vecinos.';
      assertThat(itemList('líneas',n)&&correct&&continuous&&d.anclas.every(p=>isPresent(v,p))&&v.every(p=>!d.piezas.length||isPresent(d.anclas,p)||isPresent(d.piezas,p)),indicates);
      const levels=i=>v.filter(t=>t.includes(i)).length;
      const stations=joint(nums(n),i=>{
        const [x,y]=pos(i),k=levels(i),startPoint=d.continuo&&v[0]?.[0]===i;
        const fig=(startPoint?point(x,y,22,'none',vio):'')+point(x,y,16,head===i?gold:k===2?'#acf0d2':paper)+text(x,y+6,i,17)+
          joint([0,1],j=>point(x-6+j*12,y+17,4,k>j?sea:paper));
        return slot(i,x,y,fig,`Punto ${i}, ${k} de 2 enlaces${startPoint?', salida':''}`,head===i,suggested?.includes(i));
      });
      const cup=e.id==='D03-17'?'<g data-recorte="taza" pointer-events="none">'+
        stroke('M294 76 C411 51 398 197 276 174',ink,24)+stroke('M294 76 C411 51 398 197 276 174',gold,14)+
        stroke('M'+nums(n).map(pos).join(' L')+' Z','#cc8959',3,ok?'#ffca69':'#fff5d5')+'</g>':'';
      drawing=svg(450,250,pen((cup||(ok?stroke('M'+nums(n).map(pos).join(' L')+' Z',sea,2,'#b2e0ce'):''))+
        joint(v,t=>stroke(line(t),isPresent(d.anclas,t)?vio:sea,6))+stations),'Une las esquinas · dos enlaces por punto');
      const pieces=d.piezas.length?row('Caja',joint(d.piezas,p=>`<span class="tiSello">${isPresent(v,p)?'✓ ':''}${p.join('–')}</span>`)):'';
      const gesture=d.continuo?'Vuelve al anillo violeta después de visitar todos los puntos.':d.anclas.length?'El violeta es fijo. Repite una pareja verde para borrarla.':'Repite una pareja para borrar su trazo.';
      inputs=row('Borde',`${v.length} de ${n} trazos · 2 enlaces por punto`)+noticeMap(message)+pieces+
        `<div class="tiGuia tiFila">${joint(nums(n),i=>choosePoint(i,i,head===i))}</div>`+
        `<div>Arrastra entre puntos o tócalos uno a uno. ${gesture}</div>`+
        (ok?'':row('',hintMap(extra?'Busca un trazo que salta una esquina.':'Cada bolita vacía indica que falta un enlace. Evita los atajos.',
          suggested?(extra?'Revisa':'Mira')+' los puntos '+suggested.join(' y ')+'.':'Comprueba los extremos de cada trazo.')));
      break;
    }
    case 'D04':{
      const v=arr('brazos',[...d.fijos,...d.borrador]), width=d.eje==='vertical', long=distinct(v.map(p=>Math.abs(p[1])));
      const sim=v.every(([i,x])=>en(i,1,8)&&en(Math.abs(x),1,6)&&has(v,[i,-x]));
      assertThat(itemList('brazos',2*d.pares)&&all(v,d.fijos)&&distinct(v)===v.length&&distinct(v.map(p=>p[0]))===d.pares&&long>=d.mínimo_distinto&&sim,!sim?'Mira las dos puntas de cada marca. Deben llegar igual de lejos.':`Necesitas ${d.pares} pares y al menos ${d.mínimo_distinto} largos distintos.`);
      drawing=network(width?13:8,width?8:13,(x,y)=>{
        const i=width?y:x,j=(width?x:y)-7;
        if(!j)return `<b style="text-align:center;background:${vio};color:white;line-height:24px">${i}</b>`;
        const same=([k,r])=>i===k&&j*r>0, fixed=d.fijos.some(same), p=[i,j],localActive=has(v,p), occupies=v.some(q=>same(q)&&Math.abs(q[1])>=Math.abs(j));
        return `<button style="height:${width?29:19}px;min-height:0;background:${localActive?fixed?vio:sea:occupies?'#b6e5cf':paper};color:${localActive?'white':ink}" type="button" aria-label="Marca ${i}, distancia ${j}" aria-pressed="${localActive}" ${fixed?'disabled':action({brazos:localActive?toggle(v,p):v.filter(q=>!same(q)).concat([p])})}>${Math.abs(j)}</button>`;
      });
      const grid=svg(305,118,rect(1,1,303,116,'#deebd3','#a1bd9e')+`<g transform="translate(152 59) ${width?'':'rotate(90) scale(.66 -1.45)'}">`+
        stroke('M0 -51V51',vio,5)+joint(v,([i,x])=>{
          const y=(i-4.5)*12,endpoint=x*20,c=has(d.fijos,[i,x])?vio:sea;
          return stroke(`M0 ${y}H${endpoint}`,c,5)+point(endpoint,y,4,gold,c);
        })+'</g>','Reja construida con tus trazos');
      inputs=grid+note(`Toca un número para alargar una barra. Completa su reflejo desde el eje morado hacia ${width?'izquierda y derecha':'arriba y abajo'}. Toca la punta verde para borrarla.`)+row('Pares',`${v.filter(([i,x])=>x>0&&has(v,[i,-x])).length} de ${d.pares}`)+row('Largos distintos',`${long} de ${d.mínimo_distinto} o más`)+row('Fijos',d.fijos.map(([i,x])=>`${i} (${x})`).join(' · ')||'Ninguno');
      break;
    }
    case 'D05':{
      const v=arr('copia',d.medidas), [lo,hi]=d.módulo,mod=v[0]/d.modelo[0];
      const house=([w,h,p],cx,k,t)=>{
        const W=w*k,H=h*k,P=p*k,doorWidth=Math.max(16,W*.28),x=cx-W/2,y=195-H;
        const rows=h?Math.min(h,12):0;
        const guide=rect(cx-88,37,176,158,'#e3eced','#b4cfca')+stroke(`M${cx-98} 196 h196`,ink,3);
        let facade='';
        if(w&&h){
          facade=rect(x,y,W,H,'#f8c382',ink,2)+
            joint(nums(rows-1),i=>stroke(`M${x} ${y+i*H/rows}h${W}`,'#c48761',1))+
            joint(nums(Math.min(10,w)-1),j=>stroke(`M${x+j*W/Math.min(10,w)} ${y}v${H}`,'#c48761',1))+
            stroke(`M${x-5} ${y}L${cx} ${y-15}L${cx+W/2+5} ${y}Z`,ink,2,'#dc785d');
        }else facade=text(cx,96,w?'Elige el alto':'Elige el ancho',16,vio);
        if(p)facade+=rect(cx-doorWidth/2,195-P,doorWidth,P,sea,ink,2)+point(cx+doorWidth*.25,195-P*.5,2,gold);
        return text(cx,18,t,16,vio)+guide+facade+text(cx,222,[w,h,p].map(x=>x||'?').join(' · '),17);
      };
      assertThat(itemList('copia',3)&&en(mod,lo,hi)&&d.modelo.every((x,i)=>x*mod===v[i])&&(!d.altura_fija||d.medidas[1]===v[1]),!v.every(Boolean)?'Completa las tres medidas en pasos.':'Cada ladrillo debe medir lo mismo, también en la puerta.');
      drawing=svg(470,235,house(d.modelo,112,136/Math.max(...d.modelo),'Modelo · ladrillos')+house(v,356,136/(Math.max(...d.modelo)*hi),'Copia · pasos'),'Fachadas y altura de puerta')+note('Ancho · Alto · Puerta, en ese orden. La puerta verde debe caber en la fachada.');
      inputs=note(`1 ladrillo = ${lo===hi?lo:`de ${lo} a ${hi}`} pasos. El rectángulo verde marca la puerta.`)+joint(['Ancho','Alto','Puerta'],(t,i)=>row(`${t} · ${d.modelo[i]} ladrillos`,pickItem('Pasos',nums(Math.max(...d.modelo)*hi),v[i],x=>({copia:switchTo(v,i,x)}),String,i===1&&d.altura_fija)));
      break;
    }
    case 'D06':{
      const v=arr('desplazamientos',d.puntas), letters=[...'ABCD'], [w,h]=d.frente;
      const pointOk=i=>coord(v[i],5)&&en(v[i][0],...d.derecha)&&en(v[i][1],...d.arriba)&&(!d.flecha||equal(v[i],d.flecha))&&(!d.anclas.includes(letters[i])||equal(d.puntas[i],v[i]));
      const p=letters.map((l,i)=>[55+(i%2)*w*16,98+Math.floor(i/2)*h*16]);
      const end=p.map(([x,y],i)=>[x+(v[i]?.[0]||0)*16,y-(v[i]?.[1]||0)*16]);
      const face=t=>`M${t[0]} L${t[1]} L${t[3]} L${t[2]} Z`;
      assertThat(itemList('desplazamientos',4)&&letters.every((l,i)=>pointOk(i)&&equal(v[0],v[i])),v.some(q=>!q||q.includes(null))?'Elige cuánto mover cada esquina a la derecha y hacia arriba.':'Las cuatro líneas deben ir en la misma dirección y medir lo mismo.');
      const arrow=d.flecha||d.puntas[letters.indexOf(d.anclas[0])];
      let sample='';
      if(arrow){
        const [u,t]=arrow,dx=u*16,dy=-t*16;
        sample=`<g transform="translate(${105+w*16} 99)" data-flecha="${u},${t}">`+
          stroke(`M0 0H${dx}V${dy}`,sea,2,'none','stroke-dasharray="3 3"')+
          stroke(`M0 0L${dx} ${dy}`,coral,3)+stroke('M-8 -4L0 0L-8 4',coral,3,'none',`transform="translate(${dx} ${dy}) rotate(${Math.atan2(dy,dx)*180/Math.PI})"`)+
          text(dx/2,17,u,15)+text(dx+10,dy/2+3,t,15)+'</g>';
      }
      drawing=svg(216+w*16,137+h*16,sample+stroke('M'+[p[0],p[1],end[1],end[0]].join(' L')+' Z',ink,2,'#ffda86')+
        stroke('M'+[p[1],p[3],end[3],end[1]].join(' L')+' Z',ink,2,'#d9bee9')+stroke(face(end),vio,3,'#c7b5ed66','stroke-dasharray="6 4"')+
        stroke(face(p),sea,3,'#76caad55')+joint(letters,(l,i)=>stroke(`M${p[i]} L${end[i]}`,ink,3)+point(...p[i],5,paper)+text(p[i][0]-14,p[i][1]+5,l,17)+(v[i]?point(...end[i],6,d.anclas.includes(l)?vio:gold):'')),'Caja en perspectiva');
      inputs=note(d.flecha?`Copia la flecha de ${d.flecha[0]} a la derecha y ${d.flecha[1]} hacia arriba.`:'Desde cada punto blanco dibuja una línea hasta el fondo. Copia los pasos de las puntas fijas, si las hay.')+
        joint(letters,(l,i)=>row(l,joint(['derecha','arriba'],(k,j)=>pickItem(j?'↑ Arriba':'→ Derecha',range(...d[k]),v[i]?.[j],x=>({desplazamientos:switchTo(v,i,switchTo(v[i]||[null,null],j,x))}),String,d.anclas.includes(l)))));
      break;
    }
    case 'D07':{
      const n=d.copias.length, v=arr('orden',d.orden_inicial.length?d.orden_inicial:d.copias), h=arr('alturas',d.alturas_iniciales);
      const crossing=d.flechas.find(([x,y])=>v.indexOf(x)<=v.indexOf(y));
      const meets=itemList('orden',n)&&all(v,d.copias)&&(!d.orden_fijo||equal(v,d.orden_inicial))&&!crossing;
      assertThat(meets&&itemList('alturas',n)&&d.alturas_fijas.every((y,i)=>en(h[i],1,9)&&(y==null||h[i]===y))&&jointPair(h,(x,y)=>x<y),crossing?`${crossing[0]} debe quedar delante de ${crossing[1]}.`:'Haz que cada altura sea mayor que la anterior.');
      const iconName=['álamo','sombrilla','farol','banco','maceta','poste','glorieta','fuente','pino','arco','tronco','fuente','glorieta','estatua','silla','árbol','farol','sombrilla','estatua','quiosco'][number-1];
      drawing=svg(460,240,rect(1,1,458,238,'#daefef','#9fc1c2')+
        stroke('M1 111H459V239H1Z','none',0,'#c6e2b1')+stroke('M30 111H170L447 239H313Z','none',0,'#e7cca2')+joint(v,(l,i)=>{
        const x=65+i*320/(n-1), y=144+i*76/(n-1), height=38+10*(h[i]||1), c=colors[d.copias.indexOf(l)];
        return stroke(`M${x-25} ${y-8}H${x+25}`,'#678567',6)+tiCrop(iconName,x,y-height/2-8,Math.min(114,height*1.06),height,c)+
          rect(x-33,y-14,66,28,paper,ink,12)+text(x,y+5,l+' · '+(h[i]||'?'),16);
      }),'Paseo de '+d.objeto)+note(`De lejos a cerca · ${d.flechas.map(t=>t[0]+' tapa a '+t[1]).join(' · ')}`);
      inputs=row('Paseo de '+d.objeto,'↑ lejos · ↓ cerca')+joint(v,(l,i)=>row(`${i+1}. ${l}`,sort(v,i,order=>({orden:order,alturas:h}),d.orden_fijo)+pickItem('Altura',nums(9),h[i],y=>({orden:v,alturas:switchTo(h,i,y)}),String,d.alturas_fijas[i]!=null)));
      if(h.every(x=>x!=null)&&!a.orden)inputs+=row('',button('Usar este orden',{orden:v,alturas:h}));
      break;
    }
    case 'D08':
    case 'A05':{
      const frieze=id==='A05',n=frieze?d.inicio.length:d.puestos,k=frieze?d.modulo:d.largo_del_motivo;
      const v=arr('tira',frieze?d.inicio:d.inicial), brush=a.pincel??d.sellos[0];
      const sampleStamp=(t,sizeHint)=>`<svg aria-hidden="true" width="${sizeHint}" height="${sizeHint}" viewBox="0 0 40 40">`+tiCrop(t,20,20,37,37,frieze?colors[d.sellos.indexOf(t)]:vio)+'</svg>';
      const marker=i=>frieze?v[i]:v.find(p=>p[0]===i+1)?.[1], series=frieze?v:v.map(p=>p[1]);
      const pattern=frieze||!d.muestra.length?series.slice(0,k):d.muestra;
      const replay=series.every((x,i)=>d.sellos.includes(x)&&x===pattern[i%k]);
      let valid=false, localHint='';
      if(frieze){
        const changes=v.filter((x,i)=>x!==d.inicio[i]).length;
        const short=nums(k-1).some(j=>n%j===0&&v.every((x,i)=>x===v[i%j]));
        valid=itemList('tira',n)&&replay&&(m<2?d.inicio.every((x,i)=>!x||v[i]===x):m===2?changes===1:distinct(v)===d.variedad&&jointPair(v,(x,y)=>x!==y)&&!short);
        localHint=`Bloques de ${k}. `+(m<2?'Las marcas violetas están fijas.':m===2?`Repara una marca. Cambiaste ${changes}.`:`Usa ${d.variedad} sellos distintos. Evita vecinos iguales y bloques más cortos.`);
      }else{
        valid=itemList('tira',d.marcas)&&replay&&v.every(([x],i)=>x===1+i*d.salto)&&(d.muestra.length>0||distinct(pattern)===k);
        localHint=`${d.marcas} marcas desde 1 · salto de ${d.salto}. `+(d.muestra.length?'Muestra '+d.muestra.join(' · '):`Inventa un bloque de ${k} sellos distintos y repítelo.`);
      }
      assertThat(valid,frieze?(!replay?`Repite el mismo bloque de ${k} sellos.`:localHint):v.some(([x],i)=>x!==1+i*d.salto)?'Revisa la distancia entre las marcas.':'Comprueba la cantidad y el orden de los sellos.');
      const placeMark=i=>{
        const value=brush===marker(i)?'':brush;
        const strip=frieze?switchTo(v,i,value):v.filter(p=>p[0]!==i+1).concat(value?[[i+1,value]]:[]).sort((p,q)=>p[0]-q[0]);
        return {tira:strip,pincel:brush};
      };
      drawing=network(frieze?k:Math.min(10,n),frieze?n/k:Math.ceil(n/10),(x,y)=>{
        const i=x-1+(y-1)*(frieze?k:10);
        if(i>=n)return '';
        const fixedValue=frieze&&m<2&&d.inicio[i],name=marker(i);
        return `<button style="height:54px;background:${fixedValue?'#e4d8f3':name?'#beead5':paper}" title="${esc(name||'Vacío')}" aria-label="Puesto ${i+1}, ${esc(name||'vacío')}" ${fixedValue?'disabled':action(placeMark(i))}>${i+1}<br>${name?sampleStamp(name,27):'<b style="font-size:20px;color:#8b927f">+</b>'}</button>`;
      },frieze?k*78:460);
      const band=frieze?n:d.puestos,width=Math.min(68,470/band),border=width*band;
      const stampPaper=(x,y,t,sizeHint)=>tiCrop(t,x,y,sizeHint,sizeHint,frieze?colors[d.sellos.indexOf(t)]:vio);
      const magnifier=!frieze&&d.muestra.length?
        svg(490,50,point(24,20,14,paper)+stroke('M34 31L46 43',ink,5)+text(89,27,'Lupa')+
          joint(d.muestra,(x,i)=>stampPaper(161+55*i,20,x,29)),'Muestra de la lupa'):'';
      const patternPrint=svg(border+4,57,rect(2,2,border,53,frieze?'#e5e1fa':'#f5d292','#a3836a')+
        joint(range(0,band-1),i=>{
          const x=2+width*i;
          return (frieze&&i%k===0?stroke(`M${x} 2V55`,vio,3):'')+(marker(i)?stampPaper(x+width/2,28,marker(i),Math.min(33,width*.86)):point(x+width/2,28,2,paper,'#b7a587'));
        }),frieze?'Tu friso impreso':'Tu textura');
      drawing=magnifier+patternPrint+drawing;
      const buttonStamp=x=>`<button class="tiSelloBoton" type="button" aria-pressed="${brush===x}" ${action({tira:v,pincel:x})}>${sampleStamp(x,26)}${x}</button>`;
      inputs=note(localHint)+row('Sello',joint(d.sellos,buttonStamp))+note('Elige un sello. Toca + para imprimirlo y vuelve a tocarlo para borrarlo.');
      if(frieze&&m===3)inputs+=row('',button('Imprimir tres bloques',{tira:d.inicio.map((x,i)=>v[i%k]),pincel:brush},false,pattern.some(x=>!x)));
      break;
    }
    case 'D09':{
      const v=arr('pose',d.pose_inicial),profile=a.perfil||d.perfil_inicial,accessory=a.accesorio||d.accesorio;
      const [x,y,z]=v, changes=v.filter((t,i)=>t!==d.pose_inicial[i]).length,queue={encima:y>x,debajo:y<x,igual:y===x,libre:true}[d.cola];
      const act=t=>({pose:v,perfil:profile,accesorio:accessory,...t}), heights=['abajo','centro','arriba'],legs=['atrás','centro','adelante'];
      assertThat(itemList('pose',3)&&a.perfil===d.lado&&a.accesorio===d.accesorio&&v.every(t=>en(t,0,2))&&x===d.altura&&queue&&(d.pata==null||z===d.pata)&&changes>=d.mínimo_de_cambios,
        profile!==d.lado||x!==d.altura?`Busca ${d.objetivo} a la ${d.lado}, altura ${d.altura}.`:!queue?'Compara la cola con el hocico.':d.pata!=null&&z!==d.pata?'Revisa la pata.':`Mueve al menos ${d.mínimo_de_cambios} articulaciones.`);
      const object=['miga','abeja','perro','pelota','avión','huella','mariposa','perro','hoja','palo','galleta','pájaro','cartero','hueso','cometa','cartero','caracol','burbuja','gato','gorra'][number-1];
      const tx=d.lado==='izquierda'?20:204,ty=66-d.altura*20;
      drawing=svg(224,100,rect(1,1,222,98,'#e1f1f0','#aacfd0')+stroke('M5 91H219','#a4c987',9)+stroke(`M8 ${ty}H216`,sea,1,'none','stroke-dasharray="3 4"')+
        point(tx,ty,17,paper,coral)+tiCrop(object,tx,ty,30,30,object==='pelota'?colors[4]:gold)+`<g transform="translate(40 0)">${dog(v,profile,accessory)}</g>`,'Perro con '+accessory+' y '+d.objetivo)+
        note(`El círculo rojo marca ${d.objetivo}. Mira a la ${d.lado} en altura ${d.altura}. Cola ${d.cola}. ${d.pata==null?'':'Pata '+legs[d.pata]+'.'}`);
      inputs=row('Perfil',joint(sides,l=>button(l,act({perfil:l}),profile===l)))+
        joint(['Hocico','Cola','Pata'],(t,i)=>row(t,joint(i===2?legs:heights,(n,j)=>button(j+' '+n,act({pose:switchTo(v,i,j)}),v[i]===j))))+note(`Articulaciones cambiadas · ${changes}. Mínimo ${d.mínimo_de_cambios}.`);
      break;
    }
    case 'D10':{
      const v=arr('marcas',d.posiciones),r=arr('rayas',d.rayas),acc=arr('accesorios',d.accesorios),n=d.fijas.length;
      const expected=v.slice(1).map((x,i)=>x>v[i]?'izquierda':'derecha'), turns=expected.slice(1).filter((x,i)=>x!==expected[i]).length;
      const jumps=d.fijas.every((f,i)=>en(v[i],1,7)&&(f==null||v[i]===f))&&jointPair(v,(x,y)=>en(Math.abs(y-x),1,3));
      const act=t=>({marcas:v,rayas:r,accesorios:acc,...t});
      assertThat(itemList('marcas',n)&&itemList('rayas',n-1)&&itemList('accesorios',n)&&acc.every(x=>x===d.actor)&&jumps&&equal(r,expected)&&turns===d.cambios_de_sentido,
        !jumps?'Cada salto debe avanzar de 1 a 3 marcas.':acc.some(x=>x!==d.actor)?`El perro siempre lleva ${d.actor}.`:!equal(r,expected)?'Pon las rayas detrás del objeto, del lado que dejó.':`Necesitas ${d.cambios_de_sentido} cambios de sentido.`);
      const iconName=['pelota','hoja','aro','patineta','lata','lata','rueda','botón','patín','disco','pelota','pelota','gorra','ovillo','trompo','burbuja','limón','pelota','paraguas','rueda'][number-1];
      drawing=`<div class="tiPartes">`+joint(d.fijas,(f,i)=>{
        const x=20+16*(v[i]-1),s=r[i-1]==='izquierda'?-1:1;
        return `<div class="tiParte">`+svg(136,96,rect(0,0,136,96,'#fff9e3','#cab68d')+text(14,18,i+1,16,vio)+
          `<g transform="translate(38 0) scale(.43)">${dog([1,1,1],v[i]<4?'izquierda':'derecha',acc[i])}</g>`+
          (v[i]?tiCrop(iconName,x,56,28,28,gold)+(i&&r[i-1]?stroke(`M${x+13*s} 53h${5*s}M${x+13*s} 60h${4*s}`,vio,3):''):text(68,62,'¿Marca?',13,vio))+
          joint(nums(7),j=>f!=null?text(4+16*j,86,j,14,v[i]===j?coral:ink):playNote(rect(16*j-4,72,16,19,v[i]===j?gold:'transparent','none',4)+text(4+16*j,86,j,14),`Viñeta ${i+1} · marca ${j}`,
            act({marcas:switchTo(v,i,j)}),v[i]===j)),'Viñeta '+(i+1)+' · '+d.objeto)+'</div>';
      })+'</div>'+note(`Sigue ${d.objeto}. Coloca las rayas en el lado que acaba de dejar. Mantén ${d.actor}. Cambios de sentido · ${d.cambios_de_sentido}.`);
      inputs=joint(d.fijas,(f,i)=>row(`${i+1}`,pickItem('Marca',nums(7),v[i],x=>act({marcas:switchTo(v,i,x)}),String,f!=null)+pickItem('Perro',accessories,acc[i],x=>act({accesorios:switchTo(acc,i,x)}))+
        (i?pickItem('Rayas',sides,r[i-1],x=>act({rayas:switchTo(r,i-1,x)})):'')));
      break;
    }
    case 'A01':{
      const jars=Object.keys(d.botes),pig=['#ee6559','#ff983c','#ffda52','#63b7f0','#6dc698','#bd96ed'];
      const n=d.soportes.length,level=Number(e.id.slice(4)),family=d.familia;
      const v=itemList('tintas',n)?a.tintas.map(x=>jars.includes(x)?x:null):d.antes||d.soportes.map(()=>null);
      const f=v.map(x=>d.botes[x]),complete=itemList('tintas',n)&&v.every(Boolean),exception=count(f,family)===n-1;
      const changes=v.filter((x,i)=>x!==d.antes?.[i]).length;
      const rules=[count(f,family)===n&&distinct(v)===n,f[0]===family&&jointPair(f,(x,y)=>x!==y),
        exception&&f[d.destacar-1]!==family&&changes===1,
        exception&&distinct(v)===d.variedad&&jointPair(v,(x,y)=>x!==y)];
      // Hints describe relationships between locations. Players may choose their own palette.
      const tipPoint=x=>v[0]===x||v[n-1]===x,before=(x,y)=>v.includes(x)&&v.indexOf(x)<v.lastIndexOf(y);
      const mix=(a,b)=>`Mezcla de ${a} y ${b}`;
      const cues=[
        [['Al menos un pan lleva rojo.',v.includes('rojo')]],
        [['Usa verde en uno de los chorros.',v.includes('verde')]],
        [[mix('rojo','amarillo')+' en una punta.',tipPoint('naranja')],['En la otra punta va el amarillo.',tipPoint('amarillo')]],
        [['El azul va a la izquierda del violeta.',before('azul','violeta')],[mix('azul','amarillo')+' en el centro.',v[1]==='verde']],
        [['El naranja va antes del amarillo.',before('naranja','amarillo')],['El amarillo va antes del rojo.',before('amarillo','rojo')]],
        [['El rojo toca un toldo azul.',v[1]==='rojo'&&tipPoint('azul')]],
        [['La última taza lleva la mezcla de rojo y azul.',v[3]==='violeta'],['El naranja va antes del amarillo.',before('naranja','amarillo')]],
        [['El azul va en el centro.',v[2]==='azul'],['El violeta queda a la izquierda del verde.',before('violeta','verde')]],
        [['El rojo y el violeta van en las puntas.',tipPoint('rojo')&&tipPoint('violeta')],['El naranja va justo antes del verde.',v.some((x,i)=>x==='naranja'&&v[i+1]==='verde')]],
        [['Repite la misma tinta en ambas puntas.',v[0]&&v[0]===v[6]],['Usa los seis colores.',v.every(Boolean)&&distinct(v)===6]],
        [[mix('rojo','azul')+' para la bufanda que resalta.',v[1]==='violeta']],
        [['El farol que cambies debe quedar como el último.',v[0]&&v[0]===v[4]]],
        [['El detalle frío no lleva azul puro ni verde.',v[0]==='violeta']],
        [['Al reparar, deja juntos dos gorros iguales.',v.some((x,i)=>x&&x===v[i+1])]],
        [['La casa que resalta lleva rojo mezclado con azul.',v[2]==='violeta']],
        [['El detalle cálido va en una punta.',f[0]==='cálida'||f[3]==='cálida'],['Usa verde en una maceta central.',v[1]==='verde'||v[2]==='verde']],
        [['El primer libro y el cuarto llevan el mismo color.',v[0]&&v[0]===v[3]],[mix('azul','amarillo')+' para el único libro frío.',v.includes('verde')]],
        [['El color del centro aparece en una punta.',v[2]&&tipPoint(v[2])],['Usa amarillo en el lugar cálido.',v.includes('amarillo')]],
        [['El globo 4 repite el color del 1.',v[0]&&v[0]===v[3]],['El único globo frío va después del amarillo.',v.indexOf('amarillo')>=0&&f.indexOf('fría')>v.indexOf('amarillo')]],
        [['Los sellos impares llevan la misma tinta.',v[0]&&v[0]===v[2]&&v[2]===v[4]],[mix('amarillo','rojo')+' en una punta.',tipPoint('naranja')]]
      ][level-1];
      const focusArea=en(a.foco,0,n-1)?a.foco:v.indexOf(null),pending=cues.find(([_,done])=>!done);
      const missing=[`Usa ${n} tintas distintas de la familia ${family}.`,`Empieza con una tinta ${family} y alterna las familias.`,
        `Cambia solo un lugar. El ${d.destacar} debe ser el único de otra familia.`,
        `Usa ${d.variedad} tintas distintas, sin repetir vecinas. Solo una sale de la familia ${family}.`][m];
      assertThat(complete&&rules[m]&&!pending,!complete?'Toca una figura vacía y luego un bote de tinta.':!rules[m]?missing:'Revisa esta pista. '+(pending?.[0]||''));
      // One silhouette and its details per scene. Outlines and names remain independent of color.
      const [shape,lines]=[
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
      ][level-1];
      const width=Math.max(n*93,315),startPoint=(width-n*93)/2;
      drawing=svg(width,144,joint(d.soportes,(t,i)=>{
        const x=startPoint+93*i+6,selection=focusArea===i,color=pig[jars.indexOf(v[i])]||'#fffdf3';
        const marker=rect(0,3,81,136,selection?'#fff0ad':'#fffdf200',selection?'#b0581e':'#d7cbae',12)+
          point(40,19,12,selection?gold:paper)+text(40,24,i+1,14)+
          '<g transform="translate(0 33)">'+stroke(shape,ink,2.2,color)+stroke(lines,ink,2)+'</g>'+
          text(40,124,v[i]||'Pintar',15,v[i]?ink:vio);
        return playNote(`<g transform="translate(${x} 0)">${marker}</g>`,t+' · '+(v[i]||'sin pintar'),{tintas:v,foco:i},selection);
      }),'Toca una figura para cambiar su pintura');
      const goals=[
        `${distinct(v.filter((_,i)=>f[i]===family))}/${n} colores distintos de la familia ${family}`,
        `Empieza con ${family} y alterna familias`,
        `Lugar ${d.destacar} de otra familia · Cambios: ${changes} de 1`,
        `${distinct(v.filter(Boolean))}/${d.variedad} tintas · solo una de otra familia · sin repetir vecinas`
      ];
      if(d.antes)drawing+=row('Antes',joint(d.antes,(x,i)=>`<span style="color:${v[i]===x?ink:coral}">${i+1}·${x}</span>`));
      drawing+='<div style="display:grid;gap:4px;margin-top:7px">'+joint([[goals[m],complete&&rules[m]],...cues],([t,b])=>
        `<div style="background:${b?'#d5f0df':'#f5ead1'};color:${b?'#095345':ink};border-radius:8px;padding:5px 10px">${b?'✓':'○'} ${esc(t)}</div>`)+'</div>';
      const jar=(x,i)=>{
        const artworkColor=switchTo(v,focusArea,x),nextStep=artworkColor.indexOf(null);
        const data=nextStep<0?{tintas:artworkColor}:{tintas:artworkColor,foco:nextStep};
        const bottle=rect(8,9,40,29,pig[i],ink,7)+rect(6,4,44,9,paper,ink,4)+stroke('M15 19v9M21 8h8',ink,2.2);
        return `<button type="button" style="padding:4px 0" aria-label="${x}, tinta ${d.botes[x]}" aria-pressed="${v[focusArea]===x}" ${focusArea<0?'disabled':action(data)}><span style="display:block;width:60px;margin:auto">${svg(56,41,bottle,x)}</span>${x}</button>`;
      };
      const group=(title,i)=>`<b style="color:${vio}">${title}</b><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px">${joint(jars.slice(i,i+3),(x,j)=>jar(x,i+j))}</div>`;
      inputs=note(ok?'¡Completaste la paleta!':focusArea<0?'Toca la figura que quieres cambiar. Luego elige un bote.':`Pinta el lugar ${focusArea+1}. Toca un bote o elige otra figura.`)+
        group('☀ Tintas cálidas',0)+group('❄ Tintas frías',3);
      if(cues.some(([t])=>/mezcl/i.test(t)))inputs+=note('Para una mezcla, elige el bote del color que resulta.');
      if(focusArea>=0&&v[focusArea])inputs+=row('',button(d.antes?'Restaurar color original':'Borrar este color',{tintas:switchTo(v,focusArea,d.antes?.[focusArea]||null),foco:focusArea}));
      break;
    }
    case 'A02':{
      const level=number,n=d.placas.length,hub=m===0||m===2;
      const startPoint=d.placas.map((_,i)=>d.fijas[i+1]??(i===1?d.inicioCentral:null)??d.fijas[1]??5);
      const v=itemList('valores',n)?a.valores:startPoint,jumps=v.slice(1).map((x,i)=>x-v[i]);
      const measurements=jumps.map(x=>m===1?x*d.sentido:Math.abs(x));
      const errorState=measurements.findIndex(x=>x<d.salto),several=distinct(v),echo=m===3&&count(v,v[d.eco-1]);
      const valid=errorState<0&&(m!==3||several===3&&echo===2);
      const figures=['perro','bigote','charco','antena','luna','gorra','maleta','balcón','gato','puente'];
      const title=hub?figures[level-1-(m===2?5:0)]:'';
      const gray=x=>{const g=Math.round(255*x/9);return `rgb(${g},${g},${g})`};
      const name=i=>hub?(i===1?title:n===2?'fondo':i?'muro derecho':'muro izquierdo'):(m===1?'placa ':'vitrina ')+(i+1);
      const tone=(i,x)=>({valores:switchTo(v,i,x)});
      const remainder=i=>d.salto-measurements[i],setting=m===1?(d.sentido===1?'Aclara':'Oscurece'):'Cambia';
      const guide=errorState<0?(m===3?(echo!==2?`Repite el gris de la vitrina ${d.eco} en otra.`:'Usa exactamente tres grises distintos.'):'Revisa la separación.'):
        hub?`${name(errorState)} y ${name(errorState+1)} están a ${measurements[errorState]} de distancia. Separa sus tonos al menos ${d.salto} pasos.`:
        m===1?`${setting} la placa ${errorState+2} respecto a la ${errorState+1}. Deja al menos ${d.salto} pasos.`:`Separa las vitrinas ${errorState+1} y ${errorState+2} al menos ${d.salto} pasos.`;
      assertThat(itemList('valores',n)&&v.every((x,i)=>en(x,0,9)&&(d.fijas[i+1]==null||x===d.fijas[i+1]))&&valid,guide);
      const detail=i=>measurements[i]>=d.salto?'✓':(remainder(i)===1?'Falta 1':'Faltan '+remainder(i));
      const step=i=>`<span class="tiLuzPaso ${remainder(i)<=0?'cumple':''}"><b>${hub?(n===2?'Diferencia':i?'A la derecha':'A la izquierda'):(i+1)+' → '+(i+2)}</b> ${measurements[i]} / ${d.salto} · ${detail(i)}</span>`;
      const changes=joint(d.placas,(_,i)=>{
        if(d.fijas[i+1]!=null)return '';
        return `<div class="tiDial"><b>${name(i)} · gris ${v[i]}</b><div class="tiEscala">`+joint(range(0,9),x=>
          `<button type="button" aria-pressed="${v[i]===x}" aria-label="${name(i)}, gris ${x}" data-gris="${i}-${x}" style="background:${gray(x)};color:${x<5?'white':'#102c35'}" ${action(tone(i,x))}>${x}</button>`)+'</div></div>';
      });
      let scene='';
      if(hub){
        const bright=v[1]>=5, line=bright?'#132534':'#fff2cf',lit=gray(v[1]);
        const background=gray(v[0]),light=v[0]<5?'#ebfafd':'#365667';
        const legs=(s,t)=>stroke(s,line,2.5,t||'none');
        const shape=p=>stroke(p,line,2.6,lit);
        const stain=(x,y,r)=>point(x,y,r,line,'none');
        const skyline=`<g opacity=".16" fill="${light}">`+stroke('M0 147V98H22V65H52V98H93V78H126V181H0ZM335 180V106H365V86H389V57H421V107H464V184Z','none',0,light)+
          joint([16,35,70,101,350,392,413,443],x=>rect(x,116,8,18,background,'none',0))+stroke('M0 183H464',light,2)+'</g>';
        const frame=label=>rect(10,10,130,27,ink,'none',11)+text(75,29,label,15,paper);
        scene=rect(1,1,462,196,background,ink,10)+(m===2?rect(232,2,230,194,gray(v[2]),'none',6)+
          joint([56,94,132,170],(y,i)=>stroke(`M4 ${y}H125 M339 ${y}H460M${40+i%2*45} ${y}v-37M${370+i%2*46} ${y}v-37`,'#887e76',1.3))+
          frame('Izquierda · '+v[0])+rect(326,10,128,27,ink,'none',11)+text(390,29,'Derecha · '+v[2],15,paper):
          point(387,53,26,'#ffd579','none')+skyline+frame('Fondo fijo · '+v[0]));
        let art='';
        switch(title){
          case 'perro':
            scene+=stroke('M48 66q9-10 18 0q8-10 17 0M95 52q6-7 12 0q6-7 13 0',light,2)+stroke('M25 171H438M61 171q-4-19-11-20m11 20q2-23 12-29m308 29q-7-20-14-20m14 20q0-23 11-30',light,2);
            art=shape('M170 109Q122 106 123 64Q139 91 174 81Z')+
              shape('M169 114L189 119L209 158Q222 163 216 170H194L162 134ZM252 122L270 114L278 157Q292 159 290 170H263Z')+
              shape('M150 114Q145 79 181 78L234 81Q253 78 256 56L293 76L273 121L255 135L247 157Q261 158 258 170H229L230 129Q203 134 181 126L164 146L166 158Q181 157 176 170H147L144 138Z')+
              stroke('M240 77L280 100L286 88L249 65Z',ink,2,'#ed6c4c')+point(272,105,7,gold)+
              shape('M255 59C248 21 307 8 321 47L345 51Q351 72 330 78L293 82Q267 83 255 59Z')+
              stroke('M272 32Q235 32 233 74Q249 93 270 61Z',line,2.4,bright?'#88654c':'#9c7457')+
              stain(307,46,4)+stain(345,55,6)+legs('M319 64q6 7 15 3M180 98q6-8 13-4M302 36l8-2')+
              stroke('M319 70q-2 19 8 18q7 0 5-18Z',line,1.5,'#ed7966');
            break;
          case 'bigote':
            scene+=stroke('M118 160Q72 89 137 63M349 63Q415 89 351 160M137 64Q174 5 320 33',light,3)+stroke('M128 149Q233 191 341 149',light,3);
            art=shape('M232 86C205 46 179 101 156 97Q131 98 139 76C93 121 177 159 232 116C286 159 370 121 325 76Q333 98 307 97C282 101 256 46 232 86Z')+legs('M167 119Q196 120 212 99M299 119Q270 120 254 99')+point(256,64,5,'white')+point(270,58,3,'white');
            break;
          case 'charco':
            scene+=stroke('M88 94V51H137V83Q186 84 175 103H88Z',ink,3,gold)+stroke('M85 94H170M88 60H135',ink,4);
            art=shape('M126 134C103 113 185 102 229 117C322 77 390 134 340 143C366 175 248 185 191 165C127 181 52 145 126 134Z')+legs('M163 136q28 14 57 0M233 155q40 9 69-6M270 125q20-6 39 0')+shape('M218 76Q189 108 218 109Q240 107 218 76Z');
            break;
          case 'antena':
            scene+=stroke('M8 173L211 136L432 173Z',light,2,'#865643')+stroke('M128 66Q109 38 153 34Q177 10 206 41Q241 30 242 66Z',light,2,'#d6e7f2');
            art=shape('M239 143L251 40H260L255 145ZM187 52L324 32L326 43L188 63Z')+legs('M204 40L217 79M235 34L248 71M273 29L286 65M302 24L315 60');
            break;
          case 'luna':
            scene+=stroke('M86 132Q236 179 379 132Q357 191 232 188Q117 191 86 132Z',ink,3,'#69aea3')+stroke('M85 132Q198 107 376 132',light,2)+stroke('M121 112Q109 106 123 94T126 74M343 114q15-9 0-21t1-17',light,2);
            art=shape('M249 27C172 21 156 133 241 142Q290 145 301 97Q236 131 225 73Q219 42 249 27Z')+stain(199,86,4)+legs('M205 107q9 8 18 0');
            break;
          case 'gorra':
            art=shape('M116 122C117 16 301 -3 321 121Z')+shape('M128 118L316 111Q395 128 348 148H168Q131 147 128 118Z')+legs('M254 46Q230 59 226 114M131 103L306 96')+point(230,42,7,gold);
            break;
          case 'maleta':
            art=stroke('M195 70V44H268V70',line,8)+rect(123,64,218,94,lit,line,14)+legs('M161 65V157M304 65V157M124 102H338')+rect(210,88,47,31,'#d9aa55',ink)+stain(169,164,7)+stain(298,164,7);
            break;
          case 'balcón':
            art=shape('M174 142V83A58 58 0 0 1 290 83V142Z')+legs('M175 84H289M232 25V135')+rect(126,100,212,10,lit,line)+rect(121,148,222,13,lit,line)+joint(nums(9),x=>rect(119+22*x,110,5,38,lit,line,0));
            break;
          case 'gato':
            art=shape('M184 163Q117 157 127 103Q149 147 177 136Q180 100 194 88Q169 65 181 29L211 46Q228 41 249 46L279 29Q290 76 266 88Q292 118 276 163Z')+stain(213,65,4)+stain(253,65,4)+legs('M226 75h11l-5 5ZM209 121V163M250 121V163M204 81l-41-4M204 85l-41 8M260 81l41-4M260 85l41 8');
            break;
          case 'puente':
            art=shape('M72 148V100Q230 43 392 100V148H332Q230 39 132 148Z')+legs('M74 74Q230 14 390 74')+joint(nums(9),x=>rect(28+40*x,68-23*Math.sin((x-1)*Math.PI/8),7,30,lit,line,0))+legs('M91 164q22 9 44 0t44 0t44 0t44 0t44 0t44 0');
            break;
        }
        scene+=thumbnail?art:playNote(`<g data-figura="${title}">${art}</g>`,`${title}, gris ${v[1]}. Toca para avanzar un tono.`,tone(1,(v[1]+1)%10));
      }else{
        const width=450/n;
        scene=rect(1,1,462,196,'#184055',ink,12)+joint(v,(g,i)=>{
          const x=7+width*i,c=g>4?'#223b47':'#fff7d5',cx=x+width/2;
          const nameArt=['humo','túnel','sol','patio','ventana','luciérnaga','vitrina','toldo','fuente','luna'][level-6-(m===3?5:0)];
          const tp=nameArt==='humo'?stroke('M-33 37h24V20h20V3h24M-16 -7Q-28 -10 -12 -20T-12 -39',c,3):
            nameArt==='túnel'?joint([1,2,3],q=>stroke(`M${-q*11} 27v-35a${q*11} ${q*11} 0 0 1 ${22*q} 0v35`,c,2)):
            nameArt==='sol'?point(0,0,20,'none',c)+joint(range(0,7),j=>stroke('M0 -27V-36',c,3,'none',`transform="rotate(${45*j})"`)):
            nameArt==='patio'?stroke('M-31 37V-28H31V37M-32 12H32M-10 -28V12M10 -28V12M0 32Q-28 22 -19 17Q0 18 0 32Q20 29 24 19Q4 17 0 32',c,2.5):
            nameArt==='ventana'?stroke('M-30 24V-10A30 30 0 0 1 30 -10V24ZM0 -40V24M-30 -9H30M-34 31H34',c,3):
            nameArt==='luciérnaga'?stroke('M0 5C-43 -34 -38 22 0 5C43 -34 38 22 0 5M-10 -25L0 -10L10 -25',c,2.5)+point(0,9,8,'#ffe36e',c)+point(0,-4,5,c,c):
            nameArt==='vitrina'?stroke('M-32 -34H32V30H-32ZM-19 -15L-9 -26M-14 -10L-5 -20M-19 23V0L-10 2V-6H14V0L22 6V23ZM-22 8H21',c,2.5):
            nameArt==='toldo'?stroke('M-29 0V36H29V0M-36 0L-24 -27H24L36 0Q24 15 12 0Q0 15 -12 0Q-24 15 -36 0ZM-12 0L-8 -27M12 0L8 -27',c,3):
            nameArt==='fuente'?stroke('M-32 2Q0 41 32 2ZM0 20V31M-16 31H16M0 2Q-18 -38 -34 -12M0 2Q18 -38 34 -12M0 2V-33',c,2.4):
            stroke('M7 -31A32 32 0 1 0 32 16Q-15 10 7 -31ZM19 -21L22 -12L32 -11L24 -4L26 6L19 1L10 6L13 -4L6 -11L16 -12Z',c,2.5);
          const panelPlate=rect(x+2,6,width-4,186,gray(g),c,8)+text(cx,32,(i+1)+(d.fijas[i+1]!=null?' · fijo':''),16,c)+
            `<g transform="translate(${cx} 97)" data-figura="${nameArt}">${tp}</g>`+text(cx,174,g,26,c);
          return thumbnail||d.fijas[i+1]!=null?panelPlate:playNote(panelPlate,name(i)+' · gris '+g,tone(i,(g+1)%10));
        });
      }
      if(thumbnail)return {html:svg(464,198,scene,e.nombre).replace('<svg ','<svg class="selloLibro" '),ok,mensaje:message};
      drawing=svg(464,198,scene,e.nombre+' · '+v.join(', '))+`<div class="tiLuzPasos" role="status">${joint(jumps,(_,i)=>step(i))}</div>`;
      if(m===3)drawing+=row('',`Grises distintos · ${several}/3　 Repeticiones del gris de la ${d.eco} · ${echo}/2`);
      const instruction=hub?`Toca un número para cambiar el gris de la figura. Toca el dibujo para avanzar un tono.`:
        m===1?`${setting} de izquierda a derecha. Cada número cambia la placa de su fila. Deja al menos ${d.salto} pasos entre vecinas.`:
        `Toca un gris por vitrina. Repite una vez el de la ${d.eco}. Separa los vecinos por ${d.salto} pasos o más.`;
      inputs=note(instruction)+`<div class="tiLuzLeyenda"><span>0 · negro</span><span>9 · blanco</span></div>`+changes;
      if(hub)inputs+=note(ok?'¡Ya se distingue la figura!':`${measurements.includes(0)?'El contorno te ayuda a encontrar la figura. ':''}Busca ${d.salto} pasos de diferencia ${m===2?'con los dos muros':'con el fondo'}.`);
      break;
    }
    case 'A03':
    case 'A06':
    case 'A08':{
      const shadow=id==='A03', stainedGlass=id==='A06', n=shadow?7:5, points=nums(n).flatMap(y=>nums(n).map(x=>[x,y]));
      const fixedItems=d.fijas||d.fijos, name=shadow?'Figura':'Filtro';
      let square, actionPoint;
      if(shadow||stainedGlass){
        const k=shadow?'figuras':'origenes', qty=shadow?d.cantidad:d.filtros.length, index=a.indice??fixedItems.length;
        const v=arr(k,nums(qty).map(i=>fixedItems[i-1]||null));
        const complete=itemList(k,qty)&&v.every((p,i)=>coord(p,n)&&(!fixedItems[i]||equal(fixedItems[i],p)));
        const moveBy=(i,p)=>({...a,[k]:switchTo(v,i,p),indice:i+1<qty&&!v[i+1]?i+1:i});
        actionPoint=p=>index<qty?moveBy(index,p):null;
        inputs=joint(nums(qty),(_,i)=>{
          const fixed=i<fixedItems.length, [x,y]=v[i]||[],filter=stainedGlass?`<svg viewBox="0 0 43 43" width="43" height="43" role="img" aria-label="Forma del filtro">${joint(d.filtros[i],([u,w])=>rect(1+u*14,1+w*14,12,12,colors[i],ink,2))}</svg>`:'';
          return row('',filter+button(`${name} ${i+1}`,{...a,indice:i},i===index,fixed)+
            pickItem('Col.',nums(n),x,t=>moveBy(i,[t,y||1]),String,fixed)+pickItem('Fila',nums(n),y,t=>moveBy(i,[x||1,t]),String,fixed));
        });
        if(shadow){
          const focusArea=a.foco, stepList=a.pasos??d.pasos[0], arrows=['←','→','↑','↓','↖','↗','↙','↘'];
          const b=v.map(p=>p&&d.rueda[focusArea]?p.map((x,i)=>x-stepList*d.rueda[focusArea][i]):null);
          const setOfItems=[...v,...b], inside=b.every(p=>coord(p,n)),free=distinct(setOfItems)===2*qty&&!setOfItems.some(p=>has(d.reserva,p));
          assertThat(complete&&d.pasos.includes(a.pasos)&&Object.keys(d.rueda).includes(focusArea)&&inside&&free&&all(b,d.marcas)&&(m!==3||b.every(p=>p[1]===d.fila)),
            !complete||!focusArea?'Coloca las figuras y enciende el foco.':!inside?'Una sombra sale del tablero.':!free?'Separa figuras y sombras. Deja las reservas libres.':m===3?`Las dos sombras van en la fila ${d.fila}.`:'Las sombras deben caer en las cruces.');
          inputs+=row('Foco',joint(Object.keys(d.rueda),(x,i)=>button(`${arrows[i]} ${x}`,{...a,figuras:v,foco:x,pasos:stepList},x===focusArea)))+
            row('Pasos',joint(d.pasos,x=>button(x,{...a,figuras:v,pasos:x},x===stepList)))+
            note('Amarillo · figura. Violeta · sombra. ✕ Destino · ▧ Reserva. La sombra se aleja del foco.'+(d.fila?` Busca la fila ${d.fila}.`:''));
          square=p=>{
            const i=v.findIndex(x=>equal(p,x)),j=b.findIndex(x=>equal(p,x)),reserve=has(d.reserva,p),cross=has(d.marcas,p);
            return [reserve?'▧':(i>=0?'●'+(i+1):'')+(j>=0?'◆'+(j+1):'')+(cross?'×':''),reserve?'#d7cbc2':i>=0?gold:j>=0?colors[1]:cross?'#f4bf9b':paper,undefined,i,j];
          };
        }else{
          const layers=d.filtros.map((f,i)=>v[i]?f.map(([x,y])=>[v[i][0]+x,v[i][1]+y]):[]);
          const allItems=layers.flat(), inside=allItems.every(p=>coord(p,n)), doubles=points.filter(p=>count(allItems,p)===2).length;
          const missingCount=d.pedidos.find(([x,y,z])=>count(allItems,[x,y])!==z);
          assertThat(complete&&inside&&!missingCount&&(m!==3||doubles===d.dobles),!complete?'Coloca todos los filtros.':!inside?'Una pieza sale del marco.':missingCount?`Columna ${missingCount[0]}, fila ${missingCount[1]} necesita ${missingCount[2]} capas.`:`Busca ${d.dobles} casillas con dos capas.`);
          inputs+=note('Elige un filtro y toca su esquina superior izquierda. En cada casilla ves las capas actuales y, tras la barra, las pedidas.'+(m===3?` Dobles · ${doubles} de ${d.dobles}.`:''));
          square=p=>{
            const c=count(allItems,p), z=d.pedidos.find(([x,y])=>equal([x,y],p))?.[2];
            return [z==null?c:`${c}/${z}`,c>=2?gold:c?colors[layers.findIndex(f=>has(f,p))]:paper,z!=null?(z===c?sea:coral):'#d6cdb5'];
          };
        }
      }else{
        const v=arr('piedras',d.inicio), newEntries=v.filter(p=>!has(d.inicio,p)).length;
        const reflect=([x,y])=>[[[6-x,y]],[[x,6-y]],[[6-x,6-y]],[[6-x,y],[x,6-y],[6-x,6-y]]][m];
        const localOk=itemList('piedras',d.cantidad)&&v.every(p=>coord(p,5))&&distinct(v)===v.length&&all(v,fixedItems);
        assertThat(localOk&&v.every(p=>all(v,reflect(p)))&&(m!==2||newEntries===1),!localOk?`Usa ${d.cantidad} piedras.`:m===2&&newEntries!==1?'Mueve una sola piedra.':`Busca el reflejo de cada piedra con ${d.modo}.`);
        inputs=note(`Modo · ${d.modo}. Toca para poner o quitar una piedra. Las marcadas con ◆ están fijas.`)+row('Piedras',`${v.length} de ${d.cantidad}`)+(m===2?row('Movidas',`${newEntries} de 1`):'');
        actionPoint=p=>has(fixedItems,p)?null:{piedras:toggle(v,p)};
        square=([x,y])=>[has(fixedItems,[x,y])?'◆':has(v,[x,y])?'●':'',has(v,[x,y])?colors[0]:(x===3&&m!==1)||(y===3&&m!==0)?'#ece1fa':paper];
      }
      const side=(n+1)*42;
      drawing=svg(side,side,joint(nums(n),i=>text(i*42+16,24,i,17,vio)+text(16,i*42+22,i,17,vio))+joint(points,p=>{
        const [x,y]=p.map(q=>q*42+16),[t,c,b,figure,figShadow]=square(p),s=actionPoint(p);
        let detail=text(x,y+6,t,String(t).length>2?15:18);
        if(shadow&&(figure>=0||figShadow>=0)){
          const i=figure>=0?figure:figShadow;
          const crop=['taza','sombrilla','poste','bici','banco','reloj','pájaro','farol','flor','hueso','árbol','banco','sombrilla','estatua','poste','árbol','arco','perro','estatua','glorieta'][number-1];
          detail=tiCrop(crop,x-2,y+1,29,31,figure>=0?'#ffeab3':vio,figure>=0?ink:vio)+
            point(x+12,y-12,8,paper)+text(x+12,y-8,i+1,12)+
            (has(d.marcas,p)?text(x+11,y+16,'✕',14,ink):'');
          if(figure>=0&&figShadow>=0)detail+=text(x-12,y-8,'!',20,coral);
        }else if(stainedGlass){
          detail=stroke(`M${x-18} ${y+17}l34 -35M${x-15} ${y+18}l34 -35`,'#ffffff88',2)+
            (t===0?'':text(x,y+6,t,16,b===sea||b===coral?b:ink));
        }else if(!shadow&&t){
          detail=point(x,y,15,t==='◆'?vio:sea,ink)+stroke(`M${x-9} ${y-4}q2-6 8-6`,'#92ece9',3)+(t==='◆'?text(x,y+5,'◆',14,paper):'');
        }
        const cell=rect(x-19,y-19,38,38,c,b||'#acbfb3',stainedGlass?1:6)+detail;
        return s?playNote(cell,`Columna ${p[0]}, fila ${p[1]} · ${t||'vacía'}`,s):cell;
      }),shadow?'Plaza y sombras':stainedGlass?'Ventana de filtros':'Patio de piedras');
      if(shadow){
        const route=d.rueda[a.foco];
        drawing+=note(route?`Luz desde el ${a.foco} · sombra ${['↘','↓','↙','→','','←','↗','↑','↖'][4+route[1]*3+route[0]]} · ${a.pasos} pasos`:'Elige de dónde viene la luz. Observa la sombra violeta.');
      }
      break;
    }
    case 'A04':{
      const names=Object.keys(d.pesos),v=a.ganchos||d.fijos,positions=Object.values(v),leftEdge=positions.filter(x=>x<0).length;
      const value=signMark=>names.reduce((s,x)=>s+Math.max(0,signMark*(v[x]||0))*d.pesos[x],0),one=value(-1),two=value(1);
      const complete=!!a.ganchos&&positions.length===names.length&&names.every(x=>en(Math.abs(v[x]),1,5)&&(!d.fijos[x]||d.fijos[x]===v[x]));
      const mirror=positions.every(x=>positions.includes(-x)),hooks=range(-5,5).filter(Boolean),iconName=['☾','❧','☀','☁'];
      assertThat(complete&&distinct(positions)===names.length&&leftEdge===d.izquierda&&one===two&&(m!==3||!mirror),!complete?'Cuelga todos los recortes.':distinct(positions)!==names.length?'Separa los recortes en ganchos distintos.':leftEdge!==d.izquierda?`Pon ${d.izquierda} a la izquierda.`:one!==two?'Iguala las dos sumas.':'Usa distancias distintas a cada lado.');
      drawing=svg(468,214,stroke('M234 3 V54',ink,4)+`<g transform="rotate(${Math.max(-8,Math.min(8,two-one))} 234 54)">`+rect(14,48,440,10,gold)+point(234,54,9,sea)+
        joint(hooks,t=>point(234+40*t,54,4,paper)+text(234+40*t,39,t))+
        joint(names,(p,i)=>v[p]?`<g transform="translate(${234+40*v[p]} 57)">`+stroke('M0 0 V47',ink,2)+point(0,54,19,colors[i])+tiCrop(p,0,54,33,33,paper)+text(0,92,d.pesos[p],17)+'</g>':'')+'</g>'+text(113,206,'Izquierda · '+one,18,sea)+text(351,206,'Derecha · '+two,18,vio),'Móvil y pesos');
      inputs=note(`Multiplica peso por distancia al centro. Pon ${d.izquierda} a la izquierda (−) y equilibra los dos lados.`+(m===3?' Evita el efecto espejo.':''))+
        joint(names,(p,i)=>row(iconName[i]+' '+p+' · peso '+d.pesos[p],pickItem('Gancho',hooks,v[p],x=>({ganchos:{...v,[p]:x}}),String,!!d.fijos[p])));
      break;
    }
    case 'A07':{
      const names=Object.keys(d.papeles), initial=d.base?[d.base,...d.bandeja.filter(x=>x!==d.base)]:d.bandeja;
      const v=arr('orden',initial), c=x=>colors[names.indexOf(x)], squares=nums(d.casillas);
      const views=squares.map(i=>[...v].reverse().find(x=>d.papeles[x]?.includes(i))),failure=Object.keys(d.mostrar).find(i=>d.mostrar[i]!==views[i-1]);
      const requestOrder=m===3?`Deja ver todos los papeles. ${d.figura} debe aparecer en ${d.espacio} espacios.`:Object.entries(d.mostrar).map(([i,x])=>i+' · '+x).join('   ');
      assertThat(itemList('orden',names.length)&&all(v,names)&&!failure&&(m!==2||v[0]===d.base)&&(m!==3||(all(views,names)&&count(views,d.figura)===d.espacio)),failure?`En la casilla ${failure} debe verse ${d.mostrar[failure]}.`:m===2?'La base pegada debe quedar en el fondo.':requestOrder);
      drawing=svg(d.casillas*64,141,joint(views,(x,i)=>{
        const cx=32+i*64,pending=d.mostrar[i+1],ok=pending===x;
        const crop=x==='parque'?'árbol':x;
        return rect(cx-30,5,60,105,c(x)||paper,pending?(ok?sea:coral):ink)+text(cx,25,i+1,17)+
          (x?tiCrop(crop,cx,57,46,46,paper):'')+text(cx,99,x||'—',14)+
          (pending?text(cx,132,ok?'✓':pending,14,ok?sea:coral):'');
      }),'Resultado del collage')+note(`Objetivo · ${requestOrder}`);
      inputs=note('Pulsa ↓ para poner el papel más cerca. La última fila queda encima. Las casillas rojas aún no muestran el motivo pedido.')+
        joint(v,(x,i)=>row(`${i+1} · ${x}`,`<svg width="130" height="30" viewBox="0 0 ${d.casillas*20} 26" aria-label="Cubre ${d.papeles[x]?.join(', ')}">${joint(squares,j=>rect(20*j-19,1,18,24,d.papeles[x]?.includes(j)?c(x):paper,ink,3)+text(20*j-10,18,j,14))}</svg>`+sort(v,i,order=>({orden:order}),false,d.base?1:0)));
      if(!a.orden)inputs+=row('',button('Usar esta pila',{orden:v}));
      break;
    }
    case 'A09':{
      const v=arr('visor',d.inicio), [x,y,w,h]=v, names=Object.keys(d.motivos), visibleItems=[],cuts=[];
      const inside=([u,t])=>u>=x&&u<x+w&&t>=y&&t<y+h;
      names.forEach(p=>{
        const r=d.motivos[p].filter(inside).length;
        if(r===d.motivos[p].length)visibleItems.push(p);else if(r)cuts.push(p);
      });
      const frame=itemList('visor',4)&&v.every(q=>en(q,1,10))&&x+w<=11&&y+h<=9&&has(d.formatos,[w,h]);
      const missing=d.incluir.find(p=>!visibleItems.includes(p)),excess=d.fuera.find(p=>visibleItems.includes(p));
      assertThat(frame&&visibleItems.length&&!cuts.length&&!missing&&!excess&&(m!==3||visibleItems.length===d.cantidad),cuts.length?`Cortaste un motivo (${cuts.join(', ')}).`:missing?`Incluye ${missing} en la foto.`:excess?`Deja fuera ${excess}.`:`Encuadra ${d.cantidad||'los'} motivos completos.`);
      const moveBy=(u,t,b=w,l=h)=>({visor:[Math.min(Math.max(1,u),11-b),Math.min(Math.max(1,t),9-l),b,l]});
      const icons=joint(names,(k,i)=>{
        const p=d.motivos[k],ox=p[0][0]*36-15,oy=p[0][1]*36-13;
        const w=36*(p.at(-1)[0]-p[0][0]+1),h=36*(p.at(-1)[1]-p[0][1]+1);
        return rect(ox-16,oy-16,w-4,h-4,colors[i],'#45686d',6)+
          tiCrop(k,ox+(w-36)/2,oy+(h-36)/2,w-6,h-6,paper);
      });
      drawing=svg(366,298,rect(1,1,364,296,'#e8f0da','#b6b589')+icons+joint(nums(8),t=>joint(nums(10),u=>{
        const p=[u,t],i=names.findIndex(q=>has(d.motivos[q],p)),cx=u*36-15,cy=t*36-13;
        return playNote(rect(cx-17,cy-17,34,34,inside(p)?'transparent':'#17414a55',i<0?'#b2ba9b':'#f7eed085',2),`Columna ${u}, fila ${t} · ${names[i]||'vacía'}`,moveBy(u,t));
      }))+`<g pointer-events="none">`+rect(x*36-33,y*36-31,w*36,h*36,'none',vio,2)+stroke(`M${x*36-33} ${y*36-31} h${w*36} v${h*36} h-${w*36} Z`,vio,5)+'</g>','Visor sobre el mural');
      inputs=row('Marco',joint([['←',-1,0],['↑',0,-1],['↓',0,1],['→',1,0]],([t,u,b])=>button(t,moveBy(x+u,y+b),false,false,'Mover '+t))+pickItem('Formato',d.formatos,[w,h],([u,b])=>moveBy(x,y,u,b),r=>r.join(' × ')))+
        row('',joint(names,(p,i)=>`<span class="tiSello"><i class="tiPig" style="background:${colors[i]}"></i>${esc(p)}</span>`))+
        note(`Toca una casilla para colocar allí la esquina superior izquierda del marco. Dentro · ${visibleItems.join(', ')||'ninguno'}. ${cuts.length?'Cortados · '+cuts.join(', ')+'.':''}`)+
        note(m===3?`Busca ${d.cantidad} motivos sin cortes.`:`Incluye ${d.incluir.join(', ')}.${d.fuera.length?' Evita '+d.fuera.join(', ')+'.':''}`);
      break;
    }
    case 'A10':{
      const v=arr('escenas',d.inicio), n=d.cupos.length,zones=d.zonas;
      const failure=d.cupos.findIndex((c,i)=>v[i]?.length!==c||distinct(v[i])!==c||!all(v[i],d.marcas[i])||!all(zones,v[i]));
      const common=(q,p)=>q.filter(x=>p.includes(x)).length;
      const link=jointPair(v,(q,p)=>common(q,p)===1),changes=v.filter((p,i)=>!d.inicio[i]||p.length!==d.inicio[i].length||!all(p,d.inicio[i])).length;
      const ending=all(v.flat(),zones)&&!common(v[0]||[],v.at(-1)||[]);
      assertThat(itemList('escenas',n)&&failure<0&&(!m||link)&&(m!==2||changes===1)&&(m!==3||ending),failure>=0?`Escena ${failure+1} · Enciende ${d.cupos[failure]} zonas e incluye las estrellas.`:!link?'Comparte una sola luz entre escenas vecinas.':m===2?'Cambia una sola escena.':'Usa todas las zonas. La última no repite las de la primera.');
      const silhouettes=['glorieta','árbol','teja','torre','fuente'];
      drawing=svg(478,n*67+28,rect(1,1,476,n*67+26,'#193e4a',ink,12)+joint(zones,(z,j)=>text(79+j*87,19,z,13,paper))+
        joint(d.cupos,(c,i)=>text(21,67+i*67,i+1,17,paper)+joint(zones,(z,j)=>{
          const lights=v[i]||[],on=lights.includes(z),marker=d.marcas[i].includes(z),cx=79+87*j,cy=62+67*i;
          return playNote(`<g transform="translate(${cx} ${cy})">`+rect(-39,-32,78,61,on?'#685585':'#285061','none')+tiCrop(silhouettes[j],0,0,55,52,on?gold:'#436772',on?paper:'#a8c6be')+(marker?text(25,-15,'★',18,'white'):'')+'</g>',
            `Escena ${i+1} · ${z} ${marker?'con estrella':''}`,{escenas:switchTo(v,i,toggle(lights,z))},on);
        })),'Escenas del mural');
      inputs=note('Toca cada silueta para encenderla o apagarla. Incluye las estrellas ★.'+(m?' Las escenas vecinas comparten una sola luz.':''))+
        joint(d.cupos,(c,i)=>row('Escena '+(i+1),`${v[i]?.length||0} de ${c} luces`+(i&&v[i]&&v[i-1]?` · ${common(v[i],v[i-1])} en común`:'')))+
        (m===2?note(`Repara una escena. Llevas ${changes} cambios de escena.`):m===3?note('Muestra todas las zonas. La última escena debe evitar las luces de la primera.'):'');
      break;
    }
  }
  return {html:`<div class="tintaTab"><div class="tiMesa"><div class="tiPapel">${drawing}</div><div class="tiCaja">${inputs}</div></div></div>`,ok,mensaje:message};
}

// Taps, drags and keyboard input follow the same pen rules.
function tiRoute(e,a){
  const d=e.datos,stage=Number(e.id.slice(-2)),segments=d.paradas.slice(1).map((y,i)=>[d.paradas[i],y]);
  const v=Array.isArray(a.vías)&&a.vías.length===segments.length?a.vías:segments.map(([x,y])=>[x,y,d.candados[x+y]||d.tinta[x+y]||null]);
  const matchesValue=([x,y],i)=>{
    const p=v[i],h=p?.[2],t=x+y;
    return Array.isArray(p)&&p.length===3&&p[0]===x&&p[1]===y&&d.perfiles.includes(h)&&!d.manchas[t]?.includes(h)&&(!d.candados[t]||d.candados[t]===h);
  };
  const quotas=Object.entries(d.minimos).map(([h,k])=>[h,k,v.filter(p=>p?.[2]===h).length]);
  const missing=segments.findIndex((p,i)=>!matchesValue(p,i)),minimum=quotas.find(([,k,n])=>n<k);
  const repair=v.findIndex(p=>p?.[2]==='recta'||quotas.some(([h,k,n])=>h===p?.[2]&&n>k));
  const i=missing>=0?missing:Math.max(0,repair),[x,y]=segments[i],t=x+y;
  // The three inks swap places each round. The ticket stain shows which ones to avoid.
  const stamps=['▲','●','■'],marker=(h,j=i)=>stamps[(d.perfiles.indexOf(h)+stage+j*2)%3];
  const fee=2+(stage*3+i*5)%7,balance=1+stage+i;
  return {v,tramos:segments,cuotas:quotas,falta:missing,minimo:minimum,i,x,y,t,marca:marker,tarifa:fee,saldo:balance,recto:stage<6};
}
function tiMove(e,a,p){
  const d=e.datos,error=noticeText=>({...a,alerta:noticeText});
  if(e.id.startsWith('D01')){
    const {v,i,x,y,t,recto:straight,tarifa:fee,saldo:balance}=tiRoute(e,a);
    if(straight&&!a.billete){
      if(!p.startsWith('+'))return error('Primero elige el sello del boleto. ¿Cuánto falta para llegar al total?');
      return Number(p)===fee?{vías:v,billete:true}:error(`Con ese sello tendrías ${balance+Number(p)}. Busca el que te deja en ${balance+fee}.`);
    }
    if(p===x)return {vías:v,punta:x,...(straight?{billete:true}:{})};
    if(a.punta!==x)return error('Apoya la pluma en '+x+' para iniciar el tramo.');
    if(d.perfiles.includes(p)){
      if(d.manchas[t]?.includes(p))return error('Esa figura tiene una mancha en el boleto. Prueba con otra.');
      return {...a,carril:p};
    }
    if(p!==y)return error('No saltes paradas. La siguiente es '+y+'.');
    if(!straight&&!a.carril)return error('Antes de llegar, pasa por una figura libre entre las dos paradas.');
    return {vías:v.map((q,j)=>i===j?[x,y,straight?'recta':a.carril]:q)};
  }
  const v=a.líneas||d.tinta,x=d.continuo&&v.length?v.at(-1)[1]:a.punta,y=Number(p);
  if(!x)return {líneas:v,punta:y};
  if(x===y)return d.continuo&&v.length?error('La pluma ya está ahí. Busca otro punto.'):{líneas:v};
  const same=([u,w])=>u===x&&w===y||u===y&&w===x;
  if(d.anclas.some(same))return error('El trazo violeta está fijo. Busca una abertura.');
  if(v.some(same))return d.continuo?error('Evita pasar dos veces. Puedes deshacer el último trazo.'):{líneas:v.filter(t=>!same(t))};
  if(d.piezas.length&&!d.piezas.some(same))return error('Esa pieza no está en la caja. Revisa las parejas disponibles.');
  if(d.continuo){
    if(v.length&&v[0][0]===y&&v.length<d.puntos_desde_1.length-1)return error('Faltan esquinas. Deja la salida para el final.');
    if(v.some(t=>t[1]===y))return error('Ya pasaste por ese punto. No repitas esquinas.');
  }
  return {líneas:[...v,[x,y]]};
}
function tiStep(newValue){
  if(newValue.alerta){parent.effect?.('error');document.getElementById('tiAviso').textContent=newValue.alerta;return}
  const previous=currentGame(),ends=newValue.líneas?newValue.líneas.length!==(previous.líneas||currentChallenge().datos.tinta).length:!newValue.punta&&!newValue.billete;
  parent.effect?.(ends&&JSON.stringify(previous)!==JSON.stringify(newValue)?'pieza':'clic');
  setValue(newValue);
  document.querySelector('.tiGuia button:not(:disabled)')?.focus({preventScroll:true});
}
function tiHint(btn){
  if(typeof requestHint==='function')requestHint();
  const benchView=btn.closest('.tiMesa'),secondEntry=btn.dataset.paso==='1';
  benchView.classList.toggle('tiAyuda',secondEntry);
  btn.dataset.paso=secondEntry?'2':'1';
  btn.textContent=secondEntry?'Primera pista del mapa':'Otra pista del mapa';
  benchView.querySelector('#tiAviso').textContent=secondEntry?btn.dataset.dos:btn.dataset.uno;
}
function tiTrace(ev,g){
  const sourceOrigin=ev.target.closest('[data-ti]');
  if(!sourceOrigin||!ev.isPrimary||ev.button!==0)return;
  const svg=g.ownerSVGElement,pen=g.querySelector('.tiPluma'),e=currentChallenge(),a=currentGame();
  let moved=false,lane=null;
  const local=p=>new DOMPoint(p.clientX,p.clientY).matrixTransform(svg.getScreenCTM().inverse());
  const startPoint=local(ev),destination=p=>document.elementFromPoint(p.clientX,p.clientY)?.closest('[data-ti]');
  function move(p){
    if(p.pointerId!==ev.pointerId)return;
    const q=local(p);
    if(!moved&&Math.hypot(q.x-startPoint.x,q.y-startPoint.y)<6)return;
    moved=true;
    const f=destination(p);
    if(f&&g.contains(f)&&e.datos.perfiles?.includes(f.dataset.ti))lane=f;
    pen.setAttribute('d',`M${startPoint.x} ${startPoint.y}${lane?' L'+lane.dataset.pos:''} L${q.x} ${q.y}`);
  }
  function release(p){
    if(p.pointerId!==ev.pointerId)return;
    window.removeEventListener('pointermove',move);
    window.removeEventListener('pointerup',release);
    window.removeEventListener('pointercancel',release);
    pen.removeAttribute('d');
    if(!moved||!g.isConnected||p.type==='pointercancel')return;
    const skip=ev=>ev.stopImmediatePropagation();
    g.addEventListener('click',skip,{once:true,capture:true});
    setTimeout(()=>g.removeEventListener('click',skip,true),0);
    const f=destination(p);
    if(!f||!g.contains(f)){
      tiStep({alerta:'Suelta la pluma sobre el punto de llegada.'});
      return;
    }
    let s=a;
    const head=e.datos.continuo&&a.líneas?.length?a.líneas.at(-1)[1]:a.punta;
    if(String(head)!==sourceOrigin.dataset.ti){
      if(head&&e.datos.continuo)return tiStep({alerta:'Continúa el dibujo desde '+head+'.'});
      s=tiMove(e,e.datos.continuo?a:{...a,punta:null},sourceOrigin.dataset.ti);
    }
    if(!s.alerta&&lane&&lane!==f)s=tiMove(e,s,lane.dataset.ti);
    tiStep(s.alerta?s:tiMove(e,s,f.dataset.ti));
  }
  window.addEventListener('pointermove',move);
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
}
// 40 × 40 crops for the walk, panels, stamps and camera.
const tiCutouts={
  taza:['M3 9H28V12H32C42 12 42 29 30 29H26Q25 35 20 35H11Q6 35 5 29ZM28 16V25H30C37 25 37 16 31 16Z','M7 14H24'],
  árbol:['M17 37V27Q0 24 9 12Q19-6 29 9Q43 21 24 27V37Z','M20 30V14M13 18L20 23L27 15'],
  álamo:['M18 37V29Q5 27 12 11Q20-7 28 11Q35 27 22 29V37Z','M20 31V12M15 16L20 20L26 14'],
  pino:['M17 38V31H3L11 21H6L13 13H10L20 2L30 13H27L34 21H29L37 31H23V38Z','M20 13V31M14 23L20 27L27 21'],
  tronco:['M11 35L12 23L4 12L9 9L15 15V3H24V18L33 8L36 12L24 26L28 35Z','M17 24V30M19 10V5'],
  flor:['M20 22C-6 30 3 5 14 12Q20-7 26 12C40 4 43 30 20 22M20 23V37Q5 36 10 28L20 35L31 27Q37 35 20 37','M16 17a4 4 0 1 1 8 0a4 4 0 1 1-8 0'],
  maceta:['M7 21H33L29 37H11ZM20 20Q0 21 8 6Q18 6 20 20Q19 2 34 3Q36 16 20 20','M9 26H31M20 20L14 13M20 20L28 9'],
  sombrilla:['M2 19Q4 6 20 5Q37 6 38 19Q33 24 28 19Q21 25 15 19Q7 24 2 19ZM18 21H22V36H18Z','M12 19Q13 7 20 5Q28 7 28 19M12 36H28'],
  paraguas:['M2 21Q6 5 20 5Q34 5 38 21Q28 17 24 21Q19 17 14 21Q8 17 2 21Z','M20 5V2M13 20Q14 9 20 5Q27 10 27 20M20 20V33Q15 40 12 32'],
  banco:['M5 9H35V21H5ZM2 23H38V29H2ZM6 30H11V36H6ZM29 30H34V36H29Z','M5 15H35M10 10V22M30 10V22'],
  silla:['M9 4H29V17H12V22H32V28H9Z','M11 28V37M29 28V37M12 11H26'],
  farol:['M18 36V23H11L8 9L20 2L32 9L29 23H22V36Z','M8 10H32M20 10V22M14 36H26'],
  poste:['M18 3H22V36H18ZM6 8H34V13H6Z','M8 4V8M32 4V8M13 35H27'],
  fuente:['M3 20H37Q34 29 23 29V35H29V38H11V35H17V29Q5 28 3 20Z','M20 17Q9-2 4 12M20 17Q30-2 36 12M20 17V2M8 17V15M31 17V15'],
  arco:['M5 37V18A15 15 0 0 1 35 18V37H28V18A8 8 0 0 0 12 18V37Z','M3 20H13M26 20H37M20 3V10'],
  glorieta:['M2 15L20 3L38 15ZM6 15H10V34H6ZM30 15H34V34H30ZM3 34H37V38H3Z','M11 15L20 3L29 15M10 27H30'],
  estatua:['M13 36H27V30H25L24 21L32 16L28 12L22 16A6 6 0 1 0 17 15L8 11L5 15L16 22L15 30H13Z','M10 36H30M15 30H25'],
  quiosco:['M7 14H33V36H7ZM2 14L9 4H31L38 14Q34 20 29 14Q25 20 20 14Q16 20 11 14Q6 20 2 14Z','M8 27H32M11 14L15 4M20 14V4M29 14L25 4M12 31H23'],
  miga:['M5 25L12 13L21 9L34 15L33 28L16 33Z','M12 23L14 20M22 16L25 18M24 25H25'],
  abeja:['M8 23Q2 11 17 14Q22 1 29 7Q34 11 28 18C43 29 17 39 8 23Z','M17 15L28 18M16 16L11 26M22 17L17 30M29 23H30M7 23H2'],
  perro:['M2 22L7 25L11 19H23V8L30 10L32 15H38L36 21H30L28 33H24V27H13L10 33H6L8 27Z','M25 10L23 17L19 16L23 8M29 14H30'],
  gato:['M7 35Q0 28 6 22L14 30L16 21L11 15V3L19 9H25L32 4V16L28 21L33 35Z','M17 14H18M25 14H26M22 17V18M20 29V35'],
  pelota:['M4 20A16 16 0 1 0 36 20A16 16 0 1 0 4 20Z','M6 13Q21 16 28 33M13 35Q14 16 31 9M20 18L16 5'],
  avión:['M2 17L38 4L24 36L17 24L10 31L11 20Z','M11 20L38 4L17 24'],
  huella:['M7 29Q20 7 33 29Q36 37 20 34Q4 37 7 29ZM4 13a4 5 0 1 0 1 0M14 5a4 5 0 1 0 1 0M25 5a4 5 0 1 0 1 0M35 13a4 5 0 1 0 1 0',''],
  mariposa:['M20 18C5-7 -5 11 10 22C-2 32 13 42 20 25C28 42 41 32 30 22C45 12 34-6 20 18Z','M20 15V29M13 6L20 15L27 6M10 16L13 18M30 16L27 18'],
  hoja:['M5 34Q-4 8 35 4Q40 35 5 34Z','M3 37L28 12M13 27V19M21 20H29'],
  palo:['M4 30L22 14L23 5L28 4V11L34 7L37 12L24 20L8 35Z','M11 29L18 23'],
  galleta:['M34 12A16 16 0 1 0 35 24Q26 23 25 16Q33 18 34 12Z','M13 14H15M20 27H22M11 24H12M21 10H22'],
  pájaro:['M3 16L14 19Q20 3 29 9L37 14L31 18C34 34 11 35 3 16Z','M23 20L16 25L12 22M25 13H26M18 32V36M24 31V36'],
  cartero:['M7 34Q7 25 15 23A10 10 0 1 1 25 23Q34 25 34 34Z','M7 11H33L25 5H14ZM16 16H17M24 16H25M12 26L25 34M24 29L27 25'],
  hueso:['M7 16Q-2 11 7 6Q13 0 17 9L31 23Q40 26 35 33Q29 40 24 32L10 18Z','M10 10L12 10M25 25L29 29'],
  cometa:['M4 14L20 2L36 14L20 28Z','M4 14H36M20 2V28Q14 34 22 34T28 38'],
  caracol:['M6 30C-5 12 23 2 23 21L30 23L30 15H36V26Q34 37 5 34L3 32Z','M10 28Q20 29 19 21Q15 13 10 18Q6 23 15 23M32 15L29 10M35 15L37 10'],
  burbuja:['M4 20A16 16 0 1 0 36 20A16 16 0 1 0 4 20Z','M10 17Q12 11 17 10M26 29L29 25'],
  gorra:['M3 26C3-2 30-2 32 24Q42 28 37 31H19Z','M4 24H32M16 23Q16 11 22 8M16 5H20'],
  pañuelo:['M2 8L35 11L34 23L30 21L26 35Z','M30 21L35 10M12 13L23 26'],
  globo:['M18 30A13 15 0 1 1 22 30L24 33H16Z','M20 33Q15 36 23 38M12 15Q13 10 17 8'],
  nube:['M8 30C-1 28 0 15 11 17C10 4 26 4 28 15C39 13 42 30 31 30Z','M13 21Q16 14 20 14'],
  teja:['M2 13L10 5H30L38 13V32H2Z','M2 14H38M2 22H38M10 14V22M23 14V22M18 23V32M32 23V32'],
  cartel:['M3 5H37V31H22V38H18V31H3Z','M10 12H29M10 18H25M10 24H30'],
  aro:['M3 20A17 17 0 1 0 37 20A17 17 0 1 0 3 20ZM10 20A10 10 0 1 0 30 20A10 10 0 1 0 10 20Z',''],
  patineta:['M2 20L9 23H32L38 19L35 26H5ZM10 27a4 4 0 1 0 1 0M29 27a4 4 0 1 0 1 0',''],
  lata:['M10 5H30V35H10Z','M10 10H30M10 30H30M16 17L24 23'],
  rueda:['M3 20A17 17 0 1 0 37 20A17 17 0 1 0 3 20Z','M20 4V36M4 20H36M9 9L31 31M9 31L31 9'],
  botón:['M4 20A16 16 0 1 0 36 20A16 16 0 1 0 4 20Z','M14 14H16M24 14H26M14 24H16M24 24H26'],
  patín:['M6 4H20L25 15H34L37 25H6ZM10 27a4 4 0 1 0 1 0M29 27a4 4 0 1 0 1 0','M6 12H20M17 16H24M16 20H23'],
  disco:['M2 20C4 6 36 6 38 20C36 34 4 34 2 20Z','M4 19Q20 27 36 19M15 15H25'],
  ovillo:['M4 20A16 16 0 1 0 36 20A16 16 0 1 0 4 20Z','M11 9L32 30M6 13L25 34M23 5L6 22M30 9L23 16'],
  trompo:['M3 15Q7 6 17 7V3H23V7Q35 8 37 15L20 37Z','M4 14H36M9 22H30'],
  limón:['M4 30Q3 10 27 9L32 5Q42 21 20 32L9 35Z','M10 24L14 19M20 9Q8 9 7 4Q12 1 20 9'],
  sol:['M9 20A11 11 0 1 0 31 20A11 11 0 1 0 9 20Z','M20 2V5M20 35V38M2 20H5M35 20H38M6 6L9 9M31 9L34 6M6 34L9 31M31 31L34 34'],
  luna:['M24 4A16 16 0 1 0 37 25Q13 27 24 4Z','M13 22V23M18 29H19'],
  pez:['M12 21Q24 0 38 20Q26 38 12 21L3 30V11Z','M28 12Q23 20 28 28M31 18H32'],
  copa:['M4 4H36L32 18Q28 26 23 24V33H30V37H10V33H17V24Q9 24 7 18Z','M7 12H33M13 8V11'],
  veta:['M3 24Q10 9 19 20T37 16L37 21Q29 35 19 24T3 30Z',''],
  punto:['M9 20A11 11 0 1 0 31 20A11 11 0 1 0 9 20Z',''],
  'raya a la izquierda':['M6 3L37 33L32 37L3 8Z',''],
  'raya a la derecha':['M3 32L33 3L37 8L7 37Z',''],
  reloj:['M4 20A16 16 0 1 0 36 20A16 16 0 1 0 4 20Z','M20 9V20L28 24'],
  torre:['M10 38L14 14H26L30 38ZM10 14L20 1L30 14Z','M19 18V23M18 36V31H22V36'],
  bici:['M2 28a7 7 0 1 0 14 0a7 7 0 1 0-14 0M24 28a7 7 0 1 0 14 0a7 7 0 1 0-14 0','M9 28L13 16H27L31 28M13 16L11 10H6M26 15L27 8H31M13 16L20 26L26 15']
};
function tiCrop(name,x,y,w,h,c='#ffbc59',b='#163d48'){
  const [outline,detail]=tiCutouts[name];
  return `<g data-recorte="${name}" transform="translate(${x-w/2} ${y-h/2}) scale(${w/40} ${h/40})" stroke="${b}" stroke-width="2.25" pointer-events="none"><path d="${outline}" fill="${c}" fill-rule="evenodd"/>${detail?`<path d="${detail}" fill="none"/>`:''}</g>`;
}
