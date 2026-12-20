'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const juegos=require('./catalogo.json').juegos;
const {tableroTinta:ver,tiMover:mover,tiRuta:ruta}=vm.runInNewContext(fs.readFileSync(require.resolve('./tinta.js'),'utf8')+'\n;({tableroTinta,tiMover,tiRuta})',{esc:String});
const banco=id=>juegos.find(j=>j.id===id).escenarios;
let recorridos=0,alternativas=0,errores=0;
function error(e,a,p){
  const copia=JSON.stringify(a),r=mover(e,a,String(p));
  assert.ok(r.alerta,e.id+' no detecta el gesto incorrecto');
  assert.equal(JSON.stringify(a),copia);errores++;
}
for(const e of [...banco('D01'),...banco('D03')]){
  const h=ver(e,{}).html;
  assert.match(h,/onpointerdown="tiTrazar/);
  assert.match(h,/Pista del mapa/);
  assert.match(h,/role="status"/);
  assert.doesNotMatch(h,/<path[^>]+onclick|onclick='poner/);
  assert.ok(ver(e,e.solucion).ok);
}
function trazar(e,respuesta){
  let a={};
  const meta=respuesta.vías;
  for(let j=0;j<12&&!ver(e,a).ok;j++){
    const {v,i,x,y,recto,tarifa,t}=ruta(e,a);
    if(recto){
      error(e,a,x);error(e,a,'+'+(tarifa+1));
      a=mover(e,a,'+'+tarifa);
    }
    error(e,a,y);
    const partida=mover(e,a,x);
    assert.equal(partida.punta,x);
    if(!recto){
      error(e,partida,y);
      for(const h of e.datos.manchas[t]||[])error(e,partida,h);
    }
    const mitad=recto?partida:mover(e,partida,meta[i][2]);
    assert.equal(ver(e,mitad).ok,false);
    a=mover(e,mitad,y);
    assert.equal(a.vías[i][2],meta[i][2]);
    for(let k=0;k<v.length;k++)if(i!==k)assert.equal(JSON.stringify(a.vías[k]),JSON.stringify(v[k]));
  }
  assert.ok(ver(e,a).ok,e.id+' recorrido');
  recorridos++;
}
for(const e of banco('D01')){
  trazar(e,e.solucion);
  if(e.datos.candados.AB){
    const roto=structuredClone(e.solucion);
    roto.vías[0][2]='recta';
    assert.ok(!ver(e,roto).ok);
  }
  if(Object.keys(e.datos.minimos).length){
    const inicio={vías:e.solucion.vías.map(([x,y])=>[x,y,'recta'])};
    assert.ok(!ver(e,inicio).ok,e.id+' debe exigir mínimos');
    const otro=structuredClone(e.solucion);
    const i=otro.vías.findIndex(t=>t[2]!==otro.vías[0][2]);
    [otro.vías[0][2],otro.vías[i][2]]=[otro.vías[i][2],otro.vías[0][2]];
    assert.ok(ver(e,otro).ok);trazar(e,otro);alternativas++;
  }
}
for(const e of banco('D03')){
  const d=e.datos,n=d.puntos_desde_1.length;
  if(!d.continuo){
    if(d.anclas.length){
      const [x,y]=d.anclas[0];
      error(e,mover(e,{},String(x)),y);
    }
    if(d.piezas.length)error(e,mover(e,{},'2'),'4');
    const falta=e.solucion.líneas.find(([x,y])=>!d.tinta.some(([u,v])=>x===u&&y===v||x===v&&y===u));
    const punta=mover(e,{},String(falta[1])),final=mover(e,punta,String(falta[0]));
    assert.ok(!ver(e,punta).ok);
    const borrado=mover(e,mover(e,final,String(falta[0])),String(falta[1]));
    assert.equal(JSON.stringify(borrado.líneas),JSON.stringify(d.tinta));
    continue;
  }
  for(const paso of [1,-1])for(let inicio=0;inicio<n;inicio++){
    let a={};
    for(let j=0;j<=n;j++){
      assert.ok(!ver(e,a).ok);
      a=mover(e,a,String((inicio+paso*j+n)%n+1));
      if(j===2)error(e,a,inicio+1);
    }
    assert.ok(ver(e,a).ok,e.id+' vuelta');
    recorridos++;alternativas++;
  }
}
console.log(`Puntos · 40 mapas, ${recorridos} rutas, ${alternativas} alternativas, ${errores} acciones incorrectas detectadas.`);
