'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const leer=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const partida={obra:{},decisiones:{},creaciones:{}};
let html='',confirmar=false,estreno=-1,persistida,finalGuardado,perdida;
const mesa={},fantasma={},hoja={setPointerCapture(){},focus(){},getBoundingClientRect:()=>({left:0,top:0,width:800,height:432})};
const voces=[];
const contexto=vm.createContext({
  escucharDecision:(cap,id)=>voces.push([cap,id]),
  parent:{retratoInvitado:nombre=>`<svg aria-label="${nombre}"></svg>`},
  partida,pagina:s=>html=s,guardarHistoria(){persistida=JSON.stringify(partida.obra);finalGuardado=partida.decisiones.CI12;return true},
  capituloVista:n=>estreno=n,confirm:()=>confirmar,
  document:{getElementById:()=>mesa,querySelector:s=>s.endsWith('#muralGesto')?fantasma:hoja},
  window:{addEventListener(k,f){if(k==='blur')perdida=f},removeEventListener(){perdida=null}}
});
vm.runInContext(leer('escenas.js')+'\n'+leer('mural.js'),contexto);
const {tallerMural,muralCartel,muralLamina,muralListo}=contexto;
const pulsar=(mural,v='')=>mesa.onclick({target:{closest:()=>({dataset:{mural,v}})}});
const puntero=(x,y,i=null)=>({clientX:x,clientY:y,button:0,pointerId:1,preventDefault(){},target:{closest:()=>i==null?null:{dataset:{marca:i},style:{}}}});
const gesto=(i=null)=>{
  hoja.onpointerdown(puntero(200,216,i));
  hoja.onpointermove(puntero(300,108,i));
  hoja.onpointerup(puntero(400,216,i));
};
tallerMural();
assert.match(html,/id="muralHoja"/);
assert.equal(muralListo(),false);
pulsar('cerrar');
assert.equal(estreno,-1);
confirmar=true;
pulsar('cerrar');
assert.equal(estreno,11);
assert.equal(muralListo(),true);
tallerMural();
hoja.onpointerdown(puntero(30,30));
perdida();
hoja.onpointerup(puntero(45,45));
assert.equal(partida.obra.marcas.length,0);
gesto();
assert.equal(partida.obra.vacia,false);
assert.deepEqual(JSON.parse(persistida).marcas[0].puntos,[[.25,.5],[.375,.25],[.5,.5]]);
pulsar('capa','0');pulsar('color','3');pulsar('tipo','flor');pulsar('tam','2');
gesto();
assert.equal(partida.obra.marcas[1].tipo,'flor');
assert.equal(partida.obra.marcas[1].escala,1.65);
assert.ok(html.indexOf('data-marca="1"')<html.indexOf('data-marca="0"'));
pulsar('tipo','mover');gesto(1);
assert.equal(partida.obra.marcas[1].x,.75);
pulsar('tipo','goma');gesto(0);
assert.equal(partida.obra.marcas.length,1);
pulsar('deshacer');
assert.equal(partida.obra.marcas.length,2);
pulsar('limpiar');
assert.equal(muralListo(),false);
pulsar('deshacer');
pulsar('tipo','trama');
hoja.onkeydown({key:' ',preventDefault(){}});
assert.equal(partida.obra.marcas.at(-1).tipo,'trama');
pulsar('mostrar');
assert.doesNotMatch(html,/muralRegreso|data-mural="escuchar"/);
assert.equal(voces.length,0,'el ensayo no revela el cierre');
assert.equal(html.match(/<figure>/g).length,4);
pulsar('modo','CI12-B');
assert.match(html,/muralCalle/);
assert.doesNotMatch(html,/Usar este final/);
assert.equal(voces.length,0,'cambiar de formato durante el ensayo no estrena el mural');
assert.equal(partida.decisiones.CI12,undefined);
pulsar('paso','1');
assert.equal(html.match(/<figure>/g).length,1);
pulsar('editar');
assert.match(html,/muralHoja/);
partida.obra=JSON.parse(persistida);
for(let n=1;n<=12;n++){
  const id='CI'+String(n).padStart(2,'0');
  partida.decisiones[id]=id+'-A';
  const original=muralCartel();
  partida.decisiones[id]=id+'-B';
  assert.notEqual(muralCartel(),original,id);
}
for(const j of require('./catalogo.json').juegos.filter(j=>/^[DA]/.test(j.id))){
  const e=j.escenarios.at(-1);
  partida.creaciones[e.id]=e.solucion;
}
const lienzo=muralCartel();
assert.doesNotMatch(lienzo,/NaN|undefined/);
for(let i=0;i<3;i++){
  const lamina=obra=>muralLamina(i,obra,partida.decisiones,partida.creaciones);
  assert.equal(lamina(partida.obra),lamina({marcas:[]}));
}
tallerMural();
assert.match(html,/muralCalle/);
assert.equal(JSON.stringify(partida.obra),persistida);
for(const id of ['CI12-A','CI12-B']){
  partida.decisiones.CI12=id;
  voces.length=0;
  tallerMural();
  assert.deepEqual(voces,[['CI12',id]],'al abrir el estreno se oye a Gabriela');
  assert.match(html,/data-personaje="Gabriela"/);
  assert.match(html,/data-mural="escuchar"/);
  pulsar('paso',1);
  assert.equal(voces.length,1,'recorrer las imágenes no repite la frase');
  const otro=id==='CI12-A'?'CI12-B':'CI12-A',version=partida.version||0;
  pulsar('modo',otro);
  assert.match(html,/Vista previa/);
  assert.match(html,/Usar este final/);
  assert.equal(partida.decisiones.CI12,id,'explorar conserva el final guardado');
  assert.deepEqual(voces.at(-1),['CI12',otro],'la voz sigue el formato visible');
  pulsar('escuchar');
  assert.deepEqual(voces,[['CI12',id],['CI12',otro],['CI12',otro]],'la repetición corresponde a la vista previa');
  pulsar('restaurar',id);
  assert.doesNotMatch(html,/Usar este final/);
  assert.deepEqual(voces.at(-1),['CI12',id]);
  pulsar('modo',otro);
  pulsar('guardar');
  assert.equal(partida.decisiones.CI12,otro);
  assert.equal(finalGuardado,otro);
  assert.equal(partida.version,version+1);
  assert.match(html,/Final guardado/);
  assert.doesNotMatch(html,/Usar este final/);
  tallerMural();
  assert.match(html,otro==='CI12-A'?/muralLibro/:/muralCalle/);
  assert.deepEqual(voces.at(-1),['CI12',otro],'al volver se oye el nuevo final');
}
for(const bandera of [true,false])for(const vacia of [true,false]){
  partida.decisiones.CI02=bandera?'CI02-B':'CI02-A';
  partida.obra=vacia?{marcas:[],vacia:true}:JSON.parse(persistida);
  const antes=JSON.stringify(partida);
  tallerMural();
  for(const modo of ['CI12-A','CI12-B']){
    pulsar('modo',modo);
    const escena=html.match(/<aside class="muralRegreso".*?<\/aside>/s)?.[0];
    assert.ok(escena);
    assert.equal(escena.match(/class="perroHistoria"/g).length,2);
    assert.match(escena,/aria-label="Gabriela"/);
    assert.match(escena,/Tú la completaste, Santiago/);
    assert.match(escena,bandera?/la bandera de rombos/:/el farol con luna/);
    assert.match(escena,vacia?/reservaste la esquina/:modo==='CI12-A'?/abre el álbum/:/sigue con el dedo/);
    assert.equal(/tu dibujo|el tuyo/.test(escena),!vacia);
    pulsar('paso','1');
    assert.ok(html.includes(escena));
    assert.equal(JSON.stringify(partida),antes);
  }
  pulsar('editar');
  assert.doesNotMatch(html,/muralRegreso/);
}
console.log('Mural · 12 elecciones, dibujo y capas, vista previa, voz y guardado de ambos finales, ocho variantes del regreso.');
