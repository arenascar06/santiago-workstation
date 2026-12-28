'use strict';
// Run with node test-devices.cjs. Uses only Node built-ins.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createHash}=require('node:crypto');
const local=name=>path.join(__dirname,name);
const html=fs.readFileSync(local('index.html'),'utf8');
const result={
 actividad:'Aparatos · Remake',archivo:'index.html',
 sha256:createHash('sha256').update(html).digest('hex'),node:process.version,estado:'Pendiente',
 metodo:'Ejecución del script del HTML con vm. Controles, teclado y reloj simulados. Oráculo independiente con máscaras de ocho bits. Se incluye el espacio vacío y se permiten piezas repetidas.',
 limites:[
  'El cableado admitido por el juego es una cadena de izquierda a derecha. Se prueban todos los subconjuntos de uniones y también los intentos individuales de salto, retorno y bucle.',
  'La cobertura exhaustiva de los tres primeros retos se refiere a tableros y operaciones individuales. Se ensayan secuencias representativas de historial, navegación y reproducción, sin enumerar las infinitas secuencias posibles.',
  'Sin navegador. Se comprueba el marcado generado y la lógica de sus controles. Quedan fuera el dibujo en pantalla, el reloj real y la integración del menú externo.'
 ],
 comprobaciones:0,retos:[],regresiones:[],patrones:{},recorridos:{misiones:[]}
};
let context='';
function check(ok,what){
 result.comprobaciones++;
 if(!ok)throw Error(context+' — '+what);
}
function eq(got,want,what){check(got===want,what+' ('+String(got)+' frente a '+String(want)+')')}
const parts=['inv','mem','beat','ext'];
const cases=[
 ['Faro','10000000','11111111','mem'],
 ['Ventilador','11001101','00111011','inv ext'],
 ['Alarma','11011111','00101010','inv mem beat']
];
const bits=x=>x.toString(2).padStart(8,'0');
function ref(x,k){
 if(k==='inv')return 255-x;
 if(k==='mem')return x?(2**(Math.floor(Math.log2(x))+1))-1:0;
 if(k==='beat')return x&170;
 if(k==='ext')return x|(x>>1);
 if(k==='ret')return x>>1;
 if(k==='cambio')return x^(x>>1);
 throw Error('Componente desconocido '+k);
}
function products(options,n){
 let p=[[]];while(n--)p=p.flatMap(a=>options.map(k=>a.concat(k)));return p;
}
const ui=new Map(),timers=new Map(),events=new Map();
const el=s=>{if(!ui.has(s))ui.set(s,{style:{}});return ui.get(s)};
let timerId=0;
const env=vm.createContext({
 document:{querySelector:el},window:{addEventListener:(k,v)=>events.set(k,v)},
 innerWidth:1366,innerHeight:768,
 setInterval(fn,ms){const id=++timerId;timers.set(id,{fn,ms});return id},
 clearInterval(id){timers.delete(id)}
});
let g;
const click=id=>{const b=el(id);if(!b.disabled)b.onclick()};
function esc(){
 const e={key:'Escape',defaultPrevented:false,preventDefault(){this.defaultPrevented=true}};
 events.get('keydown')(e);
 return e.defaultPrevented;
}
function press(sel,code){
 check(el(sel).innerHTML.includes('onclick="'+code+'"'),'Falta el control '+code);
 vm.runInContext(code,env);
}
function advance(){
 eq(timers.size,1,'Relojes activos');const timer=timers.values().next().value;
 eq(timer.ms,540,'Intervalo de señal');timer.fn();
}
function start(k){g.won.clear();g.begin(k);eq(timers.size,0,'Inicio sin reloj previo')}
function renderMatch(regexp,selector,n,what){eq((el(selector).innerHTML.match(regexp)||[]).length,n,what)}
function board(slots,links){g.load(slots.slice(),links.slice())}
function shape(slots,links){
 eq(g.s.slots.join('.'),slots.join('.'),'Piezas');
 eq(g.s.links.join('.'),links.join('.'),'Uniones');
}
function checkEmpty(k){
 const s=g.s;eq(s.level,k,'Reto activo');
 const n=cases[k][3].split(' ').length;
 shape(Array(n).fill(''),Array(n+1).fill(false));
 check(!s.run&&!s.done&&!s.shown&&s.tick===-1&&s.port===-1&&s.chosen===-1&&!s.pick&&!s.history,'Estado inicial');
 eq(timers.size,0,'Reloj detenido');eq(el('#go').disabled,false,'Probar disponible');
 renderMatch(/ unknown/g,'#tracks',8,'Pasos por descubrir');
}
function launch(){
 context='Carga';
 check(html.includes('href="../Inicio.html"')&&html.includes('won=new Set()')&&html.includes('won.add(level);'),'Enlaces para el menú');
 check(!/<(?:script|img|iframe|audio|source|video)\b[^>]*\bsrc\s*=|<link\b[^>]*href\s*=|\b(?:fetch|WebSocket|XMLHttpRequest)\s*\(/i.test(html),'Sin recursos externos');
 const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
 eq(scripts.length,1,'Script de juego');
 vm.runInContext(scripts[0][1],env,{filename:'index.html'});
 g=vm.runInContext('({levels,parts,tray,orderHelp,comp,won,begin,connect,choose,setSlot,undo,test,help,pulse,signals,drawAll,'+
  'get s(){return {slots,links,level,port,pick,chosen,done,shown,run,tick,feedback,hintN,history:historyA.length}},'+
  'load(a,b){slots=a;links=b;historyA=[];edit()},'+
  'paint(on){drawAll=on?this.drawAll:()=>{}}})',env);
 eq(g.tray().join(','),parts.join(','),'Bandeja de piezas iniciales');
 for(let i=3;i<g.levels.length;i++){
  const l=g.levels[i];cases.push([l.tab,l.input,l.target,g.orderHelp[i].join(' ')])
 }
 eq(g.levels.length,50,'Retos');checkEmpty(0);
 for(const [i,[tab,input,target]] of cases.entries()){
  const l=g.levels[i];eq(l.tab,tab,'Nombre');eq(l.input,input,'Entrada');eq(l.target,target,'Meta');
 }
 for(const [w,h] of [[1366,768],[683,768],[1920,1080],[1024,384],[320,720]]){
  env.innerWidth=w;env.innerHeight=h;events.get('resize')();
  eq(el('#cabina').style.transform,'translate(-50%,-50%) scale('+Math.min(w/1366,h/768)+')','Escala');
 }
}
function patterns(){
 context='Operadores';
 let count=0;
 for(let n=1;n<=3;n++)for(const chain of products(parts,n))for(let x=0;x<256;x++){
  let y=x,s=bits(x).split('').map(Number);
  for(const k of chain){
   const old=s.join('');const next=g.comp[k][2](s);
   eq(s.join(''),old,'La pieza conserva la entrada');s=next;y=ref(y,k);
   eq(s.join(''),bits(y),'Señal de '+chain.join('/'));
  }
  count++;
 }
 eq(count,84*256,'Cadenas por patrón');result.patrones={entradasDeOchoBits:256,cadenas:84,combinaciones:count};
}
function playback(r,slots){
 const s0=g.s;let x=parseInt(cases[s0.level][1],2);
 const seq=[bits(x)];
 for(const k of slots){x=ref(x,k);seq.push(bits(x))}
 const target=cases[s0.level][2],out=bits(x),diff=[...target].findIndex((c,i)=>out[i]!==c);
 eq(g.signals().map(row=>row.join('')).join('/'),seq.join('/'),'Señales intermedias');
 for(let t=0;t<8;t++){
  const s=g.s;check(s.run&&s.shown&&!s.done&&s.tick===t,'Fase '+t);
  check(el('#go').disabled&&el('#help').disabled&&el('#back').disabled,'Controles protegidos');
  renderMatch(/ disabled/g,'.pieces',4,'Bandeja bloqueada');
  renderMatch(/ disabled/g,'#bench',slots.length+2*(slots.length+1),'Puertos y piezas bloqueados');
  renderMatch(/ unknown/g,'#tracks',7-t,'Pasos pendientes');
  renderMatch(/ current/g,'#tracks',3,'Paso actual');
  renderMatch(/ bad/g,'#tracks',[...out].filter((c,j)=>j<=t&&c!==target[j]).length,'Diferencias visibles');
  renderMatch(/class="flow"/g,'#bench',seq.filter(row=>row[t]==='1').length,'Flujo de las uniones');
  const before=JSON.stringify(s);
  g.connect(0,false);g.connect(1,true);g.setSlot(0,'beat');g.choose('mem');g.undo();g.test();g.help();esc();
  eq(JSON.stringify(g.s),before,'Edición bloqueada mientras se prueba');
  eq(g.won.size,0,'Aún no ha terminado');advance();r.pasosAnimados++;
 }
 const s=g.s;
 check(!s.run&&s.shown&&!el('#go').disabled,'Fin de prueba');eq(timers.size,0,'Fin del reloj');
 eq(s.done,diff===-1,'Resultado');eq(g.won.has(s.level),s.done,'Logro');
 renderMatch(/ unknown/g,'#tracks',0,'Resultado completo');
 renderMatch(/ current/g,'#tracks',0,'Sin paso activo');
 if(diff<0){
  eq(s.feedback[2],'ok','Explicación de éxito');r.soluciones.push(slots.join(' '));
 }else{
  eq(s.feedback[0],'Revisa el paso '+(diff+1),'Primera diferencia');eq(s.feedback[2],'no','Retroalimentación');r.sinExito++;
 }
 const stop=JSON.stringify(s);g.pulse();eq(JSON.stringify(g.s),stop,'Pulso tras terminar');
}
function matrix(k){
 const n=k+1,len=n+1;start(k);
 const r={reto:cases[k][0],tableros:0,faltaPieza:0,faltaUnion:0,completos:0,sinExito:0,soluciones:[],pasosAnimados:0,
  elecciones:0,paresPuertos:0,adyacentes:0,bucles:0,retrocesos:0,saltos:0,entradasSolas:0,cancelaciones:0};
 result.retos.push(r);
 for(const slots of products(['',...parts],n))for(const links of products([false,true],len)){
  context=r.reto+' '+slots.join('.')+' '+links.map(Number).join('');r.tableros++;
  // Skip drawing only while enumerating individual edits.
  g.paint(false);
  for(let i=0;i<n;i++)for(const p of parts){
   board(slots,links);g.choose(p);g.setSlot(i,g.s.pick);
   let a=slots.slice();a[i]=p;shape(a,links);eq(g.s.history,+(slots[i]!==p),'Historial de pieza');
   g.undo();shape(slots,links);r.elecciones++;
  }
  for(let i=0;i<len;i++){
   board(slots,links);g.connect(i,false);g.connect(i,false);eq(g.s.port,-1,'Cancelar una salida');shape(slots,links);r.cancelaciones++;
   board(slots,links);g.connect(i+1,true);
   const removed=links.slice();removed[i]=false;shape(slots,removed);eq(g.s.history,+links[i],'Retirar por entrada');
   g.undo();shape(slots,links);r.entradasSolas++;
   for(let j=1;j<=len;j++){
    board(slots,links);g.connect(i,false);g.connect(j,true);r.paresPuertos++;
    const b=links.slice();
    if(j===i+1){b[i]=!b[i];r.adyacentes++}
    else if(j===i)r.bucles++;
    else if(j<i)r.retrocesos++;
    else r.saltos++;
    shape(slots,b);eq(g.s.port,j===i+1?-1:i,'Salida tras intento');eq(g.s.history,+(j===i+1),'Historial de unión');
    g.undo();shape(slots,links);
   }
  }
  g.paint(true);g.won.clear();board(slots,links);g.drawAll();
  renderMatch(/class="port /g,'#bench',2*len,'Cantidad de puertos');
  renderMatch(/ linked/g,'#bench',2*links.filter(Boolean).length,'Marcas de unión');
  renderMatch(/ unknown/g,'#tracks',8,'Salida oculta');
  click('#go');shape(slots,links);
  if(slots.includes('')){
   eq(g.s.feedback[0],'Falta una pieza','Detecta huecos');r.faltaPieza++;
  }else if(links.includes(false)){
   eq(g.s.feedback[0],'Falta una unión','Detecta el cable que falta');r.faltaUnion++;
   eq(g.s.port,links.indexOf(false),'Elige la salida que falta');renderMatch(/ target/g,'#bench',1,'Una entrada resaltada');
   g.connect(g.s.port+1,true);eq(g.s.links[links.indexOf(false)],true,'Completa la unión sugerida');
   g.undo();shape(slots,links);
  }else{
   r.completos++;playback(r,slots);continue;
  }
  check(!g.s.run&&!g.s.done&&!g.s.shown&&!g.won.size&&!timers.size,'Sin arranque incompleto');
 }
 eq(r.tableros,5**n*2**len,'Total de tableros');
 eq(r.faltaPieza,(5**n-4**n)*2**len,'Tableros sin pieza');
 eq(r.faltaUnion,4**n*(2**len-1),'Tableros sin unión con piezas completas');
 eq(r.completos,4**n,'Tableros completos');eq(r.soluciones.length,1,'Solución única');eq(r.soluciones[0],cases[k][3],'Orden ganador');
 eq(r.paresPuertos,r.tableros*len*len,'Pares de puertos');
}
function assemble(bySlot=false){
 const k=g.s.level;
 for(const [i,p] of cases[k][3].split(' ').entries()){
  const select=()=>press('.pieces',"choose('"+p+"')"),place=()=>press('#bench','setSlot('+i+',pick)');
  if(bySlot){place();select()}else{select();place()}
 }
 for(let i=0;i<=g.s.slots.length;i++){
  press('#bench','connect('+i+',false)');press('#bench','connect('+(i+1)+',true)');
 }
 eq(g.s.feedback[0],'Todo listo','Preparado para jugar');click('#go');
}
function finish(){for(let i=0;i<8;i++)advance();check(g.s.done,'Reto superado')}
function regressions(){
 context='Regresiones';
 const ok=name=>result.regresiones.push(name);
 start(1);g.setSlot(1,'mem');
 check(el('#coachText').textContent.includes('Santiago'),'Primer paso visible');
 const phrases=require('../../locales/es-419/laboratory/cues-devices.json');
 let key;
 env.parent={howardHint:k=>{key=k;return phrases[k];}};
 function hear(expected){
  click('#voice');eq(key,expected,'Pista solicitada');eq(el('#coachText').textContent,phrases[key],'Texto de la pista');
 }
 const phaseExpected=n=>eq(el('#cabina').className,'fase'+n,'Paso del montaje');
 hear('ap-elegir');phaseExpected(1);click('#example');hear('ap-extensor');
 check(el('.pieces').innerHTML.includes('id="pieza-ext" class="guide"'),'El ejemplo resalta Extensor');
 renderMatch(/aria-current="step"/g,'#steps',1,'Una sola acción en curso');
 g.choose('ext');hear('ap-colocar');phaseExpected(2);
 renderMatch(/ empty ready/g,'#bench',1,'Vista previa del espacio elegido');
 g.setSlot(0,g.s.pick);phaseExpected(3);
 check(el('#coachText').textContent.includes('amarillo'),'Indicación del primer puerto');
 for(let i=0;i<2;i++){
  hear('ap-amarillo');renderMatch(/ out guide/g,'#bench',1,'Una salida marcada');
  g.connect(i,false);hear('ap-verde');renderMatch(/ in target/g,'#bench',1,'Una entrada marcada');
  g.connect(i+1,true);
 }
 hear('ap-probar');phaseExpected(4);eq(el('#go').className,'listo','Luz para probar');click('#go');hear('ap-mirar');finish();hear('ap-bien');eq(g.won.size,0,'Ejemplo sin logro');
 click('#go');eq(g.s.level,1,'Recupera reto');shape(['','mem'],[false,false,false]);click('#back');checkEmpty(1);
 ok('Ejemplo guiado de Howard, voz, cableado, vuelta sin logros e historial intacto');
 start(0);g.choose('inv');g.choose('inv');eq(g.s.pick,'','Desmarcar ficha');
 g.connect(0,false);g.connect(0,false);eq(g.s.port,-1,'Desmarcar salida');
 g.setSlot(0,'');g.setSlot(0,'');eq(g.s.chosen,-1,'Desmarcar espacio');
 g.choose('inv');check(esc(),'Cancelar sin salir del taller');eq(g.s.pick,'','Cancelar selección');
 g.connect(0,false);check(esc(),'Cancelar cable sin salir del taller');eq(g.s.port,-1,'Cancelar salida');
 g.setSlot(0,'');check(esc(),'Cancelar espacio sin salir del taller');eq(g.s.chosen,-1,'Cancelar espacio');
 check(!esc(),'Sin selección, Escape vuelve al laboratorio');
 ok('Cancelar por segunda pulsación o Escape');
 g.setSlot(0,'mem');g.setSlot(0,'mem');click('#back');checkEmpty(0);
 ok('Repetir una pieza conserva el historial útil');
 for(const i of [-1,50,77,NaN,Infinity,0.5,null,undefined,'0']){
  g.begin(i);g.connect(i,true);g.connect(i,false);g.setSlot(i,'inv');checkEmpty(0);
 }
 for(const p of ['invalid','toString','__proto__',null,undefined,4]){
  g.choose(p);g.setSlot(0,p);checkEmpty(0);
 }
 g.connect(0,true);g.connect(2,false);g.connect(0,'false');checkEmpty(0);
 ok('Rechazo de índices, puertos y piezas ajenos al tablero');
 for(let i=0;i<4;i++){click('#help');eq(g.s.feedback[1],g.levels[0].hints[Math.min(i,1)],'Límite de pistas')}
 check(el('.pieces').innerHTML.includes('id="pieza-mem" class="guide"'),'La segunda pista señala la pieza útil');
 click('#clear');click('#help');eq(g.s.hintN,1,'Pistas desde el principio');
 for(let i=0;i<43;i++)g.setSlot(0,parts[i%4]);
 eq(g.s.history,40,'Historial máximo');
 for(let i=0;i<40;i++)click('#back');
 eq(g.s.slots[0],parts[2],'Última edición conservada al truncar');eq(g.s.history,0,'Sin acciones pendientes');g.undo();
 ok('Pistas, reinicio y deshacer hasta el límite de 40 cambios');
 start(0);g.connect(1,false);g.connect(2,true);g.connect(0,false);g.connect(1,true);
 g.setSlot(0,'inv');eq(g.s.feedback[0],'Todo listo','Uniones previas a las piezas');click('#go');
 for(let i=0;i<8;i++)advance();
 check(!g.s.done&&g.s.shown,'Intento fallido');hear('ap-fallo');g.setSlot(0,'mem');shape(['mem'],[true,true]);
 check(!g.s.shown,'Se oculta la prueba anterior');click('#go');finish();click('#back');shape(['inv'],[true,true]);
 check(g.won.has(0)&&!g.s.done,'Logro persiste al deshacer');
 ok('Unir antes de colocar, fallar, cambiar una pieza, ganar y deshacer');
 let interrupted=0;
 for(let k=0;k<3;k++)for(let t=0;t<8;t++)for(let dest=-1;dest<3;dest++){
  start(k);assemble(t%2===0);
  for(let i=0;i<t;i++)advance();
  if(dest<0)click('#clear');else press('nav','begin('+dest+')');
  checkEmpty(dest<0?k:dest);g.pulse();checkEmpty(dest<0?k:dest);eq(g.won.size,0,'Interrumpir no otorga logro');interrupted++;
 }
 result.recorridos.interrupciones=interrupted;
 ok('Reiniciar o cambiar de reto en cada uno de los ocho pasos detiene la reproducción');
 let routes=0;
 for(const order of products([0,1,2],3).filter(a=>new Set(a).size===3)){
  start(order[0]);
  for(const [j,k] of order.entries()){
   el('#mission').onchange({target:{value:String(k)}});assemble(j===1);finish();
   eq(g.won.size,j+1,'Logros distintos');renderMatch(/class="ok"/g,'nav',j+1,'Marcas de logro');
   eq(el('#go').textContent,'Siguiente →','Quedan retos sin resolver');
   click('#go');if(j<2)check(!g.won.has(g.s.level),'Siguiente reto pendiente');
   checkEmpty(g.s.level);eq(g.won.size,j+1,'Conserva logros tras cambiar');
  }
  routes++;
 }
 result.recorridos.ordenesDeVictoria=routes;
 ok('Los seis órdenes de victoria ofrecen avanzar al siguiente reto pendiente');
 start(0);
 for(let k=0;k<3;k++){
  checkEmpty(k);assemble();finish();click('#go');
 }
 checkEmpty(3);g.begin(0);assemble();finish();eq(g.won.size,3,'Repetición sin duplicar logros');click('#clear');checkEmpty(0);
 ok('Completar los tres retos, volver a jugar y repetir sin duplicar logros');
}
function campaign(){
 start(0);
 const ids=new Set(),shapes=new Set();
 for(const [i,l] of g.levels.entries()){
  context='Circuito '+(i+1)+' · '+l.name;
  checkEmpty(i);
  eq(el('#mission').value,String(i),'Selector de misiones');
  renderMatch(/<option /g,'#mission',50,'Total de misiones');
  check(!ids.has(l.name)&&!shapes.has(l.input+l.target),'Objetivo y título únicos');
  ids.add(l.name);shapes.add(l.input+l.target);
  check(l.goal.length>30&&l.hints.length===2&&l.hints.every(h=>h.length>20)&&l.learn.length>20,'Consigna, pistas y cierre');
  const n=cases[i][3].split(' ').length,options=[...g.tray()];
  const solutions=[];
  for(let sizeHint=0;sizeHint<=n;sizeHint++)for(const chain of products(options,sizeHint)){
   if(bits(chain.reduce(ref,parseInt(l.input,2)))===l.target)solutions.push(chain.join(' '))
  }
  eq(solutions.length,1,'Solución única sin atajos');
  eq(solutions[0],cases[i][3],'Pistas y resultado calculado de forma independiente');
  click('#help');click('#help');
  check(el('.pieces').innerHTML.includes('id="pieza-'+solutions[0].split(' ')[0]+'" class="guide"'),'La pista resalta el inicio');
  assemble(i%2===0);finish();
  eq(g.won.size,i+1,'Logro del reto');
  eq(g.signals().at(-1).join(''),l.target,'Señal del montaje');
  if(i===49){
   eq(el('#go').textContent,'Volver a jugar','Cierre de las misiones');
   eq(g.s.feedback[0],'¡50 circuitos listos!','Final de los circuitos')
  }
  result.recorridos.misiones.push({numero:i+1,nombre:l.name,solucion:solutions[0],resultado:l.target});
  click('#go')
 }
 checkEmpty(0);eq(g.won.size,50,'Logros al volver al inicio');
 console.log('Circuitos · 50/50 misiones resueltas mediante controles y oráculo de ocho bits.')
}
try{
 launch();patterns();for(let k=0;k<3;k++)matrix(k);regressions();campaign();
 result.totales={};
 for(const key of Object.keys(result.retos[0]))if(typeof result.retos[0][key]==='number')
  result.totales[key]=result.retos.reduce((a,r)=>a+r[key],0);
 result.estado='Correcto';console.log(result.estado,result.comprobaciones,result.totales);
}catch(e){
 result.estado='Error';result.error=e.message;console.error(e.stack);process.exitCode=1;
}finally{if(!process.argv.includes('--sin-informe'))fs.writeFileSync(local('resultados-aparatos.json'),JSON.stringify(result,null,2)+'\n','utf8')}
