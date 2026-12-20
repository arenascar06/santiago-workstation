'use strict';
// Ejecutar con node tests/pruebas-carreras.cjs. Sin módulos de terceros ni conexión.
// Se ejecutan los scripts de las páginas en un contexto aislado. El DOM y el reloj
// son dobles de prueba. No se emula el trazado de píxeles ni la calidad del audio.
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), crypto=require('node:crypto');
const files=['banco/Banco de motores.html','hangar/Hangar.html'];
const expected=[['100 110 200 201 202 210 211 212','112','221'],['120 121 122 210 211 221 222','021 022 121 122','002 102 202']];
const report={alcance:'Modelos, decisiones, estados de interfaz y animación en Node VM con reloj y DOM simulados. Sin renderizado, audio real ni prueba del equipo de usuario.',opciones:'Índices 0,1,2. Auto: motor, ruedas, carga. Avión: alas, motor, batería.',actividades:[],fallos:[]};
const $=s=>path.join(__dirname,'../src',s);
const round=n=>n==null?null:Math.round(n*10000)/10000;
const eq=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<1e-7;
let where='',tests=0,checkedFrames=0,plays=0;
function check(ok,msg){tests++;if(!ok&&report.fallos.length<200)report.fallos.push(where+' — '+msg)}
function launch(src,plane,reduce){
  // Sólo se aceptan identificadores presentes en el documento real.
  class Element{
    constructor(){this.children=[];this.attr={};this.style={};this.textContent='';this.innerHTML='';this.disabled=false}
    setAttribute(k,v){this.attr[k]=String(v)}
    append(b){this.children.push(b)}
    click(){if(!this.disabled)this.onclick()}
  }
  const ids=new Map([...src.matchAll(/\bid=["']([^"']+)["']/g)].map(m=>[m[1],new Element()]));
  function id(name){if(!ids.has(name))throw Error('ID inexistente '+name);return ids.get(name)}
  const sels=new Map(['nav','h2','#hint p','#hint h3','#rail div'].map(s=>[s,new Element()]));
  const select=s=>{if(!sels.has(s))throw Error('selector '+s);return sels.get(s)};
  const opts=Array.from({length:[...src.matchAll(/class="options"/g)].length},()=>Object.assign(new Element(),{previousElementSibling:{lastElementChild:new Element()}}));
  const controls=()=>[id('prueba'),...select('nav').children,...opts.flatMap(e=>e.children)];
  const multi=s=>{
    if(s==='.options')return opts;
    if(s==='nav button,.options button')return controls().slice(1);
    if(s==='.spin'||s==='#battery .cell')return [new Element(),new Element()];
    throw Error('selector múltiple '+s)
  };
  let clock=0,uid=0,started=0,stopped=0;
  const queue=new Map(),ticks=ms=>{clock+=ms;const pending=[...queue.values()];queue.clear();pending.forEach(f=>f(clock))};
  const param={value:0,setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
  class AudioContext{
    get currentTime(){return clock/1000}
    resume(){}
    createOscillator(){return {frequency:{...param},connect(){},start(){started++},stop(){stopped++}}}
    createGain(){return {gain:{...param},connect(){}}}
  }
  const w={document:{getElementById:id,querySelector:select,querySelectorAll:multi,createElement:()=>new Element()},
    performance:{now:()=>clock},requestAnimationFrame(fn){queue.set(++uid,fn);return uid},cancelAnimationFrame(i){queue.delete(i)},
    matchMedia:()=>({matches:reduce}),addEventListener(){},innerWidth:reduce?800:1366,innerHeight:reduce?600:768,AudioContext};
  const script=[...src.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).find(s=>s.includes('function simulate('));
  if(!script)throw Error('No se encontró el modelo');
  const suffix=';globalThis.testApi={stages,simulate,done,state:()=>({stage,p:p.slice(),next,busy:'+(plane?'flying':'running')+'}),spec:'+(plane?'model':'specs')+'};';
  vm.runInNewContext(script+suffix,w,{timeout:1500});
  const nav=select('nav').children,groups=opts.map(a=>a.children);
  check(nav.length===3&&groups.length===3&&groups.every(a=>a.length===3),'faltan niveles o piezas');
  const choose=p=>p.forEach((j,i)=>groups[i][j].click());
  return {...w.testApi,id,select,nav,controls,groups,choose,ticks,queue,sound:()=>[started,stopped]};
}
function testOne(plane){
  const k=+plane,file=files[k],src=fs.readFileSync($(file),'utf8');
  where=file;
  check(src.includes('href="../Inicio.html"')&&src.includes('done=Array(stages.length).fill(false)')&&src.includes('done[stage]=true;'),'enlace o ganchos alterados');
  const item={archivo:file,sha256:crypto.createHash('sha256').update(src).digest('hex'),niveles:[],bordes:[]};
  report.actividades.push(item);
  const m=launch(src,plane,false);
  const runs=[];
  check(m.stages.length===50&&m.done.length===50,'faltan pruebas');
  check(new Set(m.stages.map(a=>a.name)).size===50,'título repetido');
  check(new Set(m.stages.map(a=>a.goal)).size===50,'meta repetida');
  for(let j=0;j<m.stages.length;j++){
    const a=m.stages[j],results=[],solutions=[];
    for(let q=0;q<27;q++){
      const p=[Math.floor(q/9),Math.floor(q/3)%3,q%3],code=p.join('');
      where=file+' / '+a.name+' / '+code;
      const r=m.simulate(a,p),b=m.spec(a,p),last=r.frames.at(-1);
      const ok=plane?r.result==='ok':r.win;
      const reason=plane?r.result:ok?'ok':r.error;
      const physically=last[1]>=a.d&&last[0]<=a.t+1e-8&&(plane?
        last[3]>=a.h&&(!a.techo||last[3]<=a.techo)&&(!a.reserva||Math.floor(last[4])>=a.reserva)&&
        r.lift!==null&&r.lift<=a.runway+1e-8&&last[0]<=b.duration+1e-8:
        (a.exacta?p[2]===a.load:p[2]>=a.load)&&(!a.bridge||b.m<=a.bridge)&&(!a.max||Math.round(last[2]*3.6)<=a.max)&&
        (!a.seguro||b.e.f<=b.m*9.81*a.grip[p[1]]+50));
      check(ok===physically,'veredicto incompatible con el último fotograma');
      check(eq(r.t,last[0])&&eq(r.x,last[1])&&eq(r.v,last[2])&&(!plane||eq(r.h,last[3])),'se integró un paso extra al terminar');
      check(eq(r.m,b.m)&&b.m>0,'masa incoherente');
      check(r.frames[0].every((v,i)=>v===(i===4?100:0)),'condición inicial');
      check(r.t<=a.t+1e-8,'fuera de tiempo');
      let fault='';
      if(plane){
        check(eq(1.225*b.S*1.12*b.v0*b.v0/2,b.m*9.81),'velocidad de sustentación');
        check(eq(b.duration,[.52,1.04,1.65][p[2]]*3600/[90,165,265][p[1]]),'duración de batería');
        check(r.lift===null||r.lift<=a.runway+1e-8,'despegue fuera de pista');
        if(reason==='bateria')check(last[4]<.000001,'fallo sin agotar energía');
        if(reason==='tiempo')check(eq(last[0],a.t),'fallo de tiempo prematuro');
      }else{
        check(eq(b.maxForce,Math.min(b.e.f,b.m*9.81*a.grip[p[1]])),'tracción máxima');
        check(eq(b.m,510+b.e.m+15*p[1]+125*p[2]),'masa y carga');
      }
      for(let i=0;i<r.frames.length;i++){
        const f=r.frames[i],prev=r.frames[i-1];
        checkedFrames++;
        if(!f.every(v=>Number.isFinite(v)&&v>=0))fault='número no finito o negativo';
        if(!prev)continue;
        const dt=f[0]-prev[0],dx=f[1]-prev[1];
        if(dt<=0||dt>.01000001||dx<0||dx>dt*f[2]+1e-6)fault='tiempo o distancia no coherentes';
        if(plane){
          if(f[4]>prev[4]+1e-7||f[4]>100||f[3]<prev[3]||f[3]>20.01)fault='energía o altura incoherentes';
          if((r.lift===null||f[1]<r.lift)&&f[3]>0)fault='ascenso antes del despegue';
          if(!eq(f[4],Math.max(0,100*(1-f[0]/b.duration))))fault='carga incoherente';
          if(!eq(Math.hypot(dx,f[3]-prev[3]),dt*f[2]))fault='componente de velocidad incoherente';
        }else{
          if(f[2]>b.e.limit||!eq(dx,dt*f[2]))fault='velocidad de carretera';
        }
      }
      check(!fault,fault);
      const row={piezas:code,resultado:reason,tiempo:round(last[0]),distancia:round(last[1]),velocidad:round(last[2]),masa:round(r.m),fotogramas:r.frames.length};
      if(plane)Object.assign(row,{altura:round(last[3]),bateria:round(last[4]),despegue:round(r.lift)});
      results.push(row);if(ok)solutions.push(code);
      runs.push({j,p,code,ok,t:r.t});
    }
    where=file+' / '+a.name;
    if(j<3)check(solutions.join(' ')===expected[k][j],'cambió el conjunto de diseños ganadores');
    check(solutions.length>0&&solutions.length<27,'debe admitir éxito y fracaso');
    for(let i=0;i<27;i++){
      const a=results[i];if(i%3!==2)check(a.masa<results[i+1].masa,'carga adicional no aumenta masa');
    }
    if(j>=40)check(solutions.length===1,'la liga final exige una única solución');
    item.niveles.push({prueba:j+1,nombre:a.name,consigna:a.goal,ganadoras:solutions,exitos:solutions.length,fallos:27-solutions.length,combinaciones:results});
  }
  const ligas=Array.from({length:5},(_,i)=>item.niveles.slice(i*10,i*10+10).reduce((n,x)=>n+x.exitos,0));
  check(ligas.every((v,i)=>!i||ligas[i-1]>v),'la dificultad debe crecer por liga');
  item.solucionesPorLiga=ligas;
  function edge(label,ok){where=file+' / borde';check(ok,label);item.bordes.push({prueba:label,superada:ok})}
  const a=m.stages[0],p=plane?[2,1,0]:[2,0,0],sample=m.simulate(a,p),t=sample.t;
  const test=(obj,pick=p)=>m.simulate({...a,...obj},pick);
  edge('Tiempo cero, sin movimiento',test({t:0}).x===0);
  const once=test({t:.01,d:999});
  edge('Paso único de 10 ms',eq(once.x,once.frames[1][1])&&once.frames.length===2);
  const partial=test({t:.005,d:999});
  edge('Último intervalo parcial de 5 ms',eq(partial.t,.005)&&eq(partial.x,partial.v*.005)&&partial.frames.length===2);
  if(plane){
    const exact=test({runway:sample.lift,t});
    edge('Despegue en el límite permitido',exact.result==='ok');
    edge('No sobrepasar la pista por un solo paso',test({runway:sample.lift-.0001}).result==='pista');
    edge('Altura exacta',test({h:sample.h}).result==='ok');
    edge('Altura 1 mm insuficiente',test({h:sample.h+.001}).result==='altura');
    edge('Tiempo 10 ms insuficiente',test({t:t-.01}).result!=='ok');
    const empty=m.simulate({...a,runway:300,t:30,d:2000},[0,2,0]);
    edge('Detenerse cuando se agota la batería',eq(empty.t,empty.duration)&&empty.result==='bateria');
  }else{
    edge('Alcanzar exactamente a tiempo',test({t,d:sample.x}).win);
    edge('Un milímetro fuera del plazo no cuenta',!test({t,d:sample.x+.001}).win);
    edge('Tiempo 10 ms insuficiente',!test({t:t-.01}).win);
    const truck=[1,1,2],bridge=m.stages[1],mass=m.spec(bridge,truck).m;
    edge('Puente en el límite de carga',m.simulate({...bridge,bridge:mass},truck).win);
    edge('Puente con un kilo de exceso',!m.simulate({...bridge,bridge:mass-1},truck).win);
    edge('Sin agarre no hay aceleración',test({grip:[0,0,0]}).x===0);
    edge('Más pendiente reduce el recorrido',test({slope:.25,t:4}).x<test({t:4}).x);
  }

  for(const reduced of [false,true]){
    const ui=launch(src,plane,reduced),go=ui.id('go'),again=ui.id('again');
    const locked=()=>ui.controls().every(el=>el.disabled),free=()=>ui.controls().every(el=>!el.disabled);
    const startSet=j=>plane&&j<3?['010','120','111'][j]:'000';
    const select=(g,j)=>{g.id('prueba').value=String(j);g.id('prueba').onchange()};
    check((ui.id('prueba').innerHTML.match(/<option /g)||[]).length===50,'faltan opciones');
    const codigo=j=>item.niveles[j].ganadoras[0];
    const click=code=>ui.choose([...code].map(Number));
    const finish=()=>{ui.ticks(5);ui.ticks(23);ui.ticks(89);ui.ticks(71000)};
    for(const run of runs){
      const {j,code,ok}=run;
      where=file+' / HUD '+(reduced?'reducido ':'normal ')+j+' '+code;
      select(ui,j);check(ui.state().stage===j,'selector de prueba');
      check(ui.id('goal').textContent===m.stages[j].goal,'consigna distinta en pantalla');
      check(!item.niveles[j].ganadoras.includes(ui.state().p.join('')),'la prueba comienza resuelta');
      click(code);
      check(ui.state().p.join('')===code,'selector de piezas');
      check(ui.groups.every((g,i)=>g.filter(el=>el.attr['aria-pressed']==='true').length===1&&g[+code[i]].attr['aria-pressed']==='true'),'resaltado de opciones');
      const old=ui.done.join(',');
      go.click();check(locked()&&ui.state().busy&&ui.queue.size===1,'bloqueo de opciones al salir');
      ui.nav[(j+1)%3].click();ui.groups[1][(+code[1]+1)%3].click();
      check(ui.state().stage===j&&ui.state().p.join('')===code,'cambio durante prueba');
      finish();plays++;
      check(free()&&!ui.state().busy&&!ui.queue.size,'fin de animación y desbloqueo');
      check(ui.id('hint').className===(ok?'ok':'no')&&ui.select('#hint p').textContent.length>10,'mensaje incorrecto o ausente');
      check(ok?ui.done[j]:ui.done.join(',')===old,'avance de logros');
      check(ui.state().next===(ok&&ui.done.includes(false)),'siguiente o repetir');
    }
    check(ui.done.every(Boolean),'se completan las 50 pruebas');
    for(let j=0;j<m.stages.length;j++){
      where=file+' / interrupciones '+j;
      for(let mode=0;mode<2;mode++){
        select(ui,j);const code=codigo(j);click(code);
        if(plane)ui.id('sound').click();
        go.click();ui.ticks(280);check(ui.state().busy,'la animación no debe haber acabado');
        if(plane){ui.id('sound').click();ui.id('sound').click()}
        (mode===0?go:again).click();ui.ticks(15000);
        check(!ui.state().busy&&!ui.queue.size&&free(),'cancelar libera todos los controles');
        check(ui.state().p.join('')===(mode===0?code:startSet(j)),'detener conserva las piezas y reiniciar vuelve a las predeterminadas');
        check(ui.done.every(Boolean)&&!ui.state().next,'reiniciar conserva logros y elimina siguiente');
        if(plane){check(ui.sound()[0]===ui.sound()[1],'el motor siguió sonando');ui.id('sound').click()}
      }
    }
    for(const inicio of [0,2]){
      const order=Array.from({length:m.stages.length},(_,i)=>(inicio+i)%m.stages.length);
      const g=launch(src,plane,reduced);
      if(plane)g.id('sound').click();
      g.nav[inicio].click();
      for(const q of order){
        const j=+q;where=file+' / orden '+order+' / nivel '+j;
        check(g.state().stage===j,'avance a prueba incorrecta');g.choose([...codigo(j)].map(Number));
        g.id('go').click();g.ticks(0);g.ticks(71000);
        check(g.done[j]&&!g.queue.size,'no se registró la victoria');
        if(g.state().next)g.id('go').click();
      }
      check(!g.state().next&&g.done.every(Boolean)&&g.id('go').textContent.includes('Repetir'),'último nivel no admite repetición');
      g.id('go').click();g.ticks(71000);
      check(g.done.every(Boolean)&&g.state().stage===order.at(-1)&&!g.state().busy&&!g.queue.size,'última prueba repetida');
      if(plane)check(g.sound()[0]===g.sound()[1],'cierre de sonido');
    }
  }
}
for(const plane of [false,true])try{testOne(plane)}catch(e){report.fallos.push(where+' '+e.stack)}
report.resumen={configuraciones:report.actividades.flatMap(a=>a.niveles).reduce((n,a)=>n+a.combinaciones.length,0),fotogramasFisicos:checkedFrames,partidasEnInterfazSimulada:plays,comprobaciones:tests,errores:report.fallos.length};
fs.writeFileSync(path.join(__dirname,'resultados-carreras.json'),JSON.stringify(report,null,2)+'\n');
console.log(report.resumen);
if(report.fallos.length){console.log(report.fallos.slice(-10));process.exitCode=1}
