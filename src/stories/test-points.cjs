'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const games=require('../../locales/es-419/stories/catalog.json').juegos;
const {boardInk:see,tiMove:move,tiRoute:route}=vm.runInNewContext(fs.readFileSync(require.resolve('./ink.js'),'utf8')+'\n;({boardInk,tiMove,tiRoute})',{esc:String});
const bench=id=>games.find(j=>j.id===id).escenarios;
let tours=0,choices=0,errors=0;
function error(e,a,p){
  const copy=JSON.stringify(a),r=move(e,a,String(p));
  assert.ok(r.alerta,e.id+' no detecta el gesto incorrecto');
  assert.equal(JSON.stringify(a),copy);errors++;
}
for(const e of [...bench('D01'),...bench('D03')]){
  const h=see(e,{}).html;
  assert.match(h,/onpointerdown="tiTrace/);
  assert.match(h,/Pista del mapa/);
  assert.match(h,/role="status"/);
  assert.doesNotMatch(h,/<path[^>]+onclick|onclick='setValue/);
  assert.ok(see(e,e.solucion).ok);
}
function tracePath(e,answer){
  let a={};
  const goal=answer.vías;
  for(let j=0;j<12&&!see(e,a).ok;j++){
    const {v,i,x,y,recto:straight,tarifa:fee,t}=route(e,a);
    if(straight){
      error(e,a,x);error(e,a,'+'+(fee+1));
      a=move(e,a,'+'+fee);
    }
    error(e,a,y);
    const gameSave=move(e,a,x);
    assert.equal(gameSave.punta,x);
    if(!straight){
      error(e,gameSave,y);
      for(const h of e.datos.manchas[t]||[])error(e,gameSave,h);
    }
    const half=straight?gameSave:move(e,gameSave,goal[i][2]);
    assert.equal(see(e,half).ok,false);
    a=move(e,half,y);
    assert.equal(a.vías[i][2],goal[i][2]);
    for(let k=0;k<v.length;k++)if(i!==k)assert.equal(JSON.stringify(a.vías[k]),JSON.stringify(v[k]));
  }
  assert.ok(see(e,a).ok,e.id+' recorrido');
  tours++;
}
for(const e of bench('D01')){
  tracePath(e,e.solucion);
  if(e.datos.candados.AB){
    const broken=structuredClone(e.solucion);
    broken.vías[0][2]='recta';
    assert.ok(!see(e,broken).ok);
  }
  if(Object.keys(e.datos.minimos).length){
    const startPoint={vías:e.solucion.vías.map(([x,y])=>[x,y,'recta'])};
    assert.ok(!see(e,startPoint).ok,e.id+' debe exigir mínimos');
    const other=structuredClone(e.solucion);
    const i=other.vías.findIndex(t=>t[2]!==other.vías[0][2]);
    [other.vías[0][2],other.vías[i][2]]=[other.vías[i][2],other.vías[0][2]];
    assert.ok(see(e,other).ok);tracePath(e,other);choices++;
  }
}
for(const e of bench('D03')){
  const d=e.datos,n=d.puntos_desde_1.length;
  if(!d.continuo){
    if(d.anclas.length){
      const [x,y]=d.anclas[0];
      error(e,move(e,{},String(x)),y);
    }
    if(d.piezas.length)error(e,move(e,{},'2'),'4');
    const missing=e.solucion.líneas.find(([x,y])=>!d.tinta.some(([u,v])=>x===u&&y===v||x===v&&y===u));
    const tipPoint=move(e,{},String(missing[1])),final=move(e,tipPoint,String(missing[0]));
    assert.ok(!see(e,tipPoint).ok);
    const deleted=move(e,move(e,final,String(missing[0])),String(missing[1]));
    assert.equal(JSON.stringify(deleted.líneas),JSON.stringify(d.tinta));
    continue;
  }
  for(const step of [1,-1])for(let startPoint=0;startPoint<n;startPoint++){
    let a={};
    for(let j=0;j<=n;j++){
      assert.ok(!see(e,a).ok);
      a=move(e,a,String((startPoint+step*j+n)%n+1));
      if(j===2)error(e,a,startPoint+1);
    }
    assert.ok(see(e,a).ok,e.id+' vuelta');
    tours++;choices++;
  }
}
console.log(`Puntos · 40 mapas, ${tours} rutas, ${choices} alternativas, ${errors} acciones incorrectas detectadas.`);
