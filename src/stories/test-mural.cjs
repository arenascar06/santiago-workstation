'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const gameSave={obra:{},decisiones:{},creaciones:{}};
let html='',confirmAction=false,premiere=-1,persisted,finalSaved,loss;
const benchView={},ghost={},sheet={setPointerCapture(){},focus(){},getBoundingClientRect:()=>({left:0,top:0,width:800,height:432})};
const voices=[];
const context=vm.createContext({
  listenDecision:(cap,id)=>voices.push([cap,id]),
  parent:{portraitGuest:name=>`<svg aria-label="${name}"></svg>`},
  gameSave,pageData:s=>html=s,saveStory(){persisted=JSON.stringify(gameSave.obra);finalSaved=gameSave.decisiones.CI12;return true},
  chapterView:n=>premiere=n,confirm:()=>confirmAction,
  document:{getElementById:()=>benchView,querySelector:s=>s.endsWith('#muralGesto')?ghost:sheet},
  window:{addEventListener(k,f){if(k==='blur')loss=f},removeEventListener(){loss=null}}
});
vm.runInContext(read('scenes.js')+'\n'+read('mural.js'),context);
const {workshopMural,muralSign,muralSheet,muralReady}=context;
const press=(mural,v='')=>benchView.onclick({target:{closest:()=>({dataset:{mural,v}})}});
const pointer=(x,y,i=null)=>({clientX:x,clientY:y,button:0,pointerId:1,preventDefault(){},target:{closest:()=>i==null?null:{dataset:{marca:i},style:{}}}});
const gesture=(i=null)=>{
  sheet.onpointerdown(pointer(200,216,i));
  sheet.onpointermove(pointer(300,108,i));
  sheet.onpointerup(pointer(400,216,i));
};
workshopMural();
assert.match(html,/id="muralHoja"/);
assert.equal(muralReady(),false);
press('cerrar');
assert.equal(premiere,-1);
confirmAction=true;
press('cerrar');
assert.equal(premiere,11);
assert.equal(muralReady(),true);
workshopMural();
sheet.onpointerdown(pointer(30,30));
loss();
sheet.onpointerup(pointer(45,45));
assert.equal(gameSave.obra.marcas.length,0);
gesture();
assert.equal(gameSave.obra.vacia,false);
assert.deepEqual(JSON.parse(persisted).marcas[0].puntos,[[.25,.5],[.375,.25],[.5,.5]]);
press('capa','0');press('color','3');press('tipo','flor');press('tam','2');
gesture();
assert.equal(gameSave.obra.marcas[1].tipo,'flor');
assert.equal(gameSave.obra.marcas[1].escala,1.65);
assert.ok(html.indexOf('data-marca="1"')<html.indexOf('data-marca="0"'));
press('tipo','mover');gesture(1);
assert.equal(gameSave.obra.marcas[1].x,.75);
press('tipo','goma');gesture(0);
assert.equal(gameSave.obra.marcas.length,1);
press('deshacer');
assert.equal(gameSave.obra.marcas.length,2);
press('limpiar');
assert.equal(muralReady(),false);
press('deshacer');
press('tipo','trama');
sheet.onkeydown({key:' ',preventDefault(){}});
assert.equal(gameSave.obra.marcas.at(-1).tipo,'trama');
press('mostrar');
assert.doesNotMatch(html,/muralRegreso|data-mural="escuchar"/);
assert.equal(voices.length,0,'el ensayo no revela el cierre');
assert.equal(html.match(/<figure>/g).length,4);
press('modo','CI12-B');
assert.match(html,/muralCalle/);
assert.doesNotMatch(html,/Usar este final/);
assert.equal(voices.length,0,'cambiar de formato durante el ensayo no estrena el mural');
assert.equal(gameSave.decisiones.CI12,undefined);
press('paso','1');
assert.equal(html.match(/<figure>/g).length,1);
press('editar');
assert.match(html,/muralHoja/);
gameSave.obra=JSON.parse(persisted);
for(let n=1;n<=12;n++){
  const id='CI'+String(n).padStart(2,'0');
  gameSave.decisiones[id]=id+'-A';
  const original=muralSign();
  gameSave.decisiones[id]=id+'-B';
  assert.notEqual(muralSign(),original,id);
}
for(const j of require('../../locales/es-419/stories/catalog.json').juegos.filter(j=>/^[DA]/.test(j.id))){
  const e=j.escenarios.at(-1);
  gameSave.creaciones[e.id]=e.solucion;
}
const canvas=muralSign();
assert.doesNotMatch(canvas,/NaN|undefined/);
for(let i=0;i<3;i++){
  const drawingSheet=artwork=>muralSheet(i,artwork,gameSave.decisiones,gameSave.creaciones);
  assert.equal(drawingSheet(gameSave.obra),drawingSheet({marcas:[]}));
}
workshopMural();
assert.match(html,/muralCalle/);
assert.equal(JSON.stringify(gameSave.obra),persisted);
for(const id of ['CI12-A','CI12-B']){
  gameSave.decisiones.CI12=id;
  voices.length=0;
  workshopMural();
  assert.deepEqual(voices,[['CI12',id]],'al abrir el estreno se oye a Gabriela');
  assert.match(html,/data-personaje="Gabriela"/);
  assert.match(html,/data-mural="escuchar"/);
  press('paso',1);
  assert.equal(voices.length,1,'recorrer las imágenes no repite la frase');
  const other=id==='CI12-A'?'CI12-B':'CI12-A',version=gameSave.version||0;
  press('modo',other);
  assert.match(html,/Vista previa/);
  assert.match(html,/Usar este final/);
  assert.equal(gameSave.decisiones.CI12,id,'explorar conserva el final guardado');
  assert.deepEqual(voices.at(-1),['CI12',other],'la voz sigue el formato visible');
  press('escuchar');
  assert.deepEqual(voices,[['CI12',id],['CI12',other],['CI12',other]],'la repetición corresponde a la vista previa');
  press('restaurar',id);
  assert.doesNotMatch(html,/Usar este final/);
  assert.deepEqual(voices.at(-1),['CI12',id]);
  press('modo',other);
  press('guardar');
  assert.equal(gameSave.decisiones.CI12,other);
  assert.equal(finalSaved,other);
  assert.equal(gameSave.version,version+1);
  assert.match(html,/Final guardado/);
  assert.doesNotMatch(html,/Usar este final/);
  workshopMural();
  assert.match(html,other==='CI12-A'?/muralLibro/:/muralCalle/);
  assert.deepEqual(voices.at(-1),['CI12',other],'al volver se oye el nuevo final');
}
for(const flag of [true,false])for(const isEmpty of [true,false]){
  gameSave.decisiones.CI02=flag?'CI02-B':'CI02-A';
  gameSave.obra=isEmpty?{marcas:[],vacia:true}:JSON.parse(persisted);
  const before=JSON.stringify(gameSave);
  workshopMural();
  for(const mode of ['CI12-A','CI12-B']){
    press('modo',mode);
    const scene=html.match(/<aside class="muralRegreso".*?<\/aside>/s)?.[0];
    assert.ok(scene);
    assert.equal(scene.match(/class="perroHistoria"/g).length,2);
    assert.match(scene,/aria-label="Gabriela"/);
    assert.match(scene,/Tú la completaste, Santiago/);
    assert.match(scene,flag?/la bandera de rombos/:/el farol con luna/);
    assert.match(scene,isEmpty?/reservaste la esquina/:mode==='CI12-A'?/abre el álbum/:/sigue con el dedo/);
    assert.equal(/tu dibujo|el tuyo/.test(scene),!isEmpty);
    press('paso','1');
    assert.ok(html.includes(scene));
    assert.equal(JSON.stringify(gameSave),before);
  }
  press('editar');
  assert.doesNotMatch(html,/muralRegreso/);
}
console.log('Mural · 12 elecciones, dibujo y capas, vista previa, voz y guardado de ambos finales, ocho variantes del regreso.');
