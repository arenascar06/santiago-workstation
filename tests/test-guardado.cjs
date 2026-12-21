'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const fuente=f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8');
const entre=(t,a,b)=>{const i=t.indexOf(a),j=t.indexOf(b,i+1);assert(i>=0&&j>i,a);return t.slice(i,j)};
const menu=fuente('menu.html'),lab=fuente('laboratorio/lab.js');
const padre=entre(menu,'const key=','function fit(')+fuente('laboratorio/respaldo.js')+'\n'+
  entre(lab,'const estaciones=','function callar(')+
  entre(lab,'function guardarPartida(','function iniciarLab(')+fuente('historias/avance.js');
const prefijo='tallerInventosRemake.',manual=prefijo+'manual';
const datos=new Map();
let denegar=false,fallo='',silencioso='';
const localStorage={
  get length(){return datos.size},
  key:i=>[...datos.keys()][i]??null,
  getItem(k){if(denegar)throw Error('Sin lectura');return datos.get(k)??null},
  setItem(k,v){
    if(denegar||fallo===k)throw Error('Sin espacio');
    if(silencioso!==k)datos.set(k,String(v))
  },
  removeItem(k){if(denegar)throw Error('Sin permiso');datos.delete(k)}
};
function abrir(){
  const ctx=vm.createContext({
    window:{addEventListener(){}},Audio:class{},$:()=>({}),localStorage,btoa,
    capitulos:JSON.parse(fuente('laboratorio/capitulos.json')),location:{reload(){ctx.recarga=true}},
    dialogo:s=>ctx.aviso=s
  });
  vm.runInContext(padre,ctx);
  return ctx;
}
const leer=(p,k)=>JSON.parse(JSON.stringify(p.readSession(k,{})));
function comprobarManual(p,esperado){
  assert.equal(p.guardarPartida(),esperado);
  assert.equal(p.aviso.includes('Partida guardada'),esperado);
  assert.equal(p.aviso.includes('No se pudo guardar'),!esperado);
}
const libro=require('../src/historias/catalogo.json');
function resolverLibro(p,historia,id){
  const parent={...p,activaLibro:()=>historia,callar(){}};
  const elementos={},document={addEventListener(){},getElementById:k=>elementos[k]??={scrollIntoView(){}}};
  const ctx=vm.createContext({parent,libro,document,structuredClone,window:{scrollTo(){},addEventListener(){}},requestAnimationFrame(){},cancelAnimationFrame(){},pararMusica(){},pararTren(){},pararRadio(){}});
  const js=['libro','retos',historia].map(k=>fuente('historias/'+k+'.js')).join('\n;\n');
  vm.runInContext(js+'\n;confetiLibro=()=>{};pagina=()=>{};',ctx);
  const reto=libro.juegos.find(j=>j.id===id.slice(0,3)).escenarios.find(e=>e.id===id);
  ctx.jugarReto(id);
  ctx.poner(reto.solucion);
  assert.match(elementos.veredicto.innerHTML,/Lo lograste/);
  return elementos;
}
function resolverCielo(parent){
  const guion=require('../src/cielo/Guion.json'),premios=require('../src/cielo/logros.json');
  const nada=()=>{},nodos={};
  const ctx=vm.createContext({parent,guion,premios,structuredClone,document:{getElementById:k=>nodos[k]??={scrollIntoView(){}}},
    resultado:{pasos:[]},detener:nada,preparar:nada,mostrarPaso:nada,sonido:nada,pasosVisibles:nada,celebrar:nada,mensaje:nada,igual:()=>true,cartaGanada:()=>guion.cartas_y_desenlace[0].tomas[2],
    esc:String,relatoCielo:tomas=>tomas.map(t=>t.texto).join(' '),narrar:tomas=>{nodos.frases=tomas.map(t=>t.texto)}});
  const plaza=fuente('cielo/plaza.js'),editor=fuente('cielo/editor.js');
  const js=fuente('cielo/progreso.js')+'\n'+fuente('cielo/guia.js')+'\n'+plaza.slice(0,plaza.indexOf('function sonido('))+'\n'+editor.slice(editor.indexOf('function completar('));
  vm.runInContext(js+`
    jugador=perfil(parent.readSession(clave,null));
    for(const id of guion.juegos.M01.misiones[0].escenarios){
      actual=niveles.get(id);
      ensayo={cerrado:false,pista:0,demo:false,variantes:[],a:actual.solucion};
      jugador.borradores[id]=ensayo;
      completar({ok:true});
    }
  `,ctx);
  assert.equal(leer(parent,'cielo.v1').resueltos.length,5);
  assert.equal(nodos.frases[0],guion.juegos.M01.misiones[0].escena_de_cierre.texto);
  assert.equal(nodos.frases[1],guion.cartas_y_desenlace[0].tomas[2].texto);
}
// Cada apertura usa una VM nueva, sin pasar por home, pagehide ni el botón Guardar.
let p=abrir();
for(const [historia,id] of [['tren','R01-01'],['tinta','D01-01']]){
  resolverLibro(p,historia,id);
  p=abrir();
  const estado=leer(p,historia+'.v1');
  assert.deepEqual(estado.ganados,[id]);
  assert.ok(estado.creaciones[id]);
}
resolverCielo(p);
p=abrir();
assert.ok(leer(p,'cielo.v1').resueltos.includes('M01-01'));
vm.runInContext("cur=0;award(0,0);cur=6;award(6,0);avanceExtra('maquinas','MAQ-01')",p);
p=abrir();
assert.ok(p.progress(0)[0]&&p.progress(6)[0]);
assert.equal(p.marcasExtra('maquinas').length,1);
p.saveSession('aventuraActiva.v1','tren');
const privadas=['diario','bitacora','notas','borradorNota','borradorFicha'].map(k=>prefijo+'sala.'+k+'.v1');
for(const k of privadas)datos.set(k,'["privado"]');
datos.set(prefijo+'otro.juego','datos ajenos');
comprobarManual(p,true);
const primera=datos.get(manual);
const copia=JSON.parse(primera).copia;
for(const k of [...privadas,prefijo+'otro.juego'])assert(!Object.hasOwn(copia,k),k);
for(const k of ['cielo.v1','tren.v1','tinta.v1','aventura.v1','logros.v1','misiones.v1'])assert.ok(copia[prefijo+k],k);
p=abrir();
p.recuperacion();
assert.match(p.aviso,/Guardar ahora/);
assert.match(p.aviso,/Recuperar copia/);
resolverLibro(p,'tren','R01-02');
fallo=manual;
comprobarManual(p,false);
assert.equal(datos.get(manual),primera);
assert.equal(leer(abrir(),'tren.v1').ganados.length,2);
fallo='';silencioso=manual;
comprobarManual(p,false);
assert.equal(datos.get(manual),primera);
silencioso='';
comprobarManual(p,true);
assert.notEqual(datos.get(manual),primera);
const segunda=datos.get(manual);
fallo=prefijo+'tinta.v1';
resolverLibro(p,'tinta','D01-02');
assert.equal(leer(p,'tinta.v1').ganados.length,2);
assert.equal(leer(abrir(),'tinta.v1').ganados.length,1);
comprobarManual(p,false);
assert.equal(datos.get(manual),segunda);
fallo='';
comprobarManual(p,true);
assert.equal(leer(abrir(),'tinta.v1').ganados.length,2);
datos.set('otraAplicacion','conservar');
resolverLibro(p,'tinta','D01-03');
assert.equal(leer(abrir(),'tinta.v1').ganados.length,3);
const sinRecuperar=new Map(datos);
silencioso=prefijo+'tinta.v1';
p.recuperarManual();
assert.match(p.aviso,/No se pudo recuperar/);
assert.deepEqual(datos,sinRecuperar);
silencioso='';
const heredada=JSON.parse(datos.get(manual));
for(const k of [...privadas,prefijo+'otro.juego'])heredada.copia[k]='["antiguo"]';
datos.set(manual,JSON.stringify(heredada));
datos.delete(privadas[0]);
p.recuperarManual();
assert.equal(p.recarga,true);
assert(!datos.has(privadas[0]));
for(const k of privadas.slice(1))assert.equal(datos.get(k),sinRecuperar.get(k));
assert.equal(datos.get(prefijo+'otro.juego'),'datos ajenos');
assert.equal(leer(abrir(),'tinta.v1').ganados.length,2);
assert.equal(datos.get('otraAplicacion'),'conservar');
const estable=datos.get(manual);
fallo=prefijo+'album.v1';
assert.equal(p.photo('Mi avión','data:image/png;base64,AA=='),'temporal');
assert.equal(p.fotoTemporal(),true);
assert.equal(p.album()[0].title,'Mi avión');
assert.equal(datos.has(fallo),false);
fallo='';
assert.equal(p.reintentarGuardado(),true);
assert.equal(p.fotoTemporal(),false);
assert.equal(abrir().album()[0].title,'Mi avión');
denegar=true;
p=abrir();
resolverLibro(p,'tinta','D01-01');
const elementos=resolverLibro(p,'tinta','D01-01');
assert.equal(elementos.temporal.hidden,false);
assert.doesNotMatch(elementos.veredicto.innerHTML,/quedó guardada/);
assert.equal(leer(p,'tinta.v1').ganados.length,1);
comprobarManual(p,false);
assert.equal(datos.get(manual),estable);
console.log('Autoguardado · Cielo, Tren, Tinta, retos y campaña. Copia y recuperación manual, cuota, escritura silenciosa, reintento y bloqueo total.');
