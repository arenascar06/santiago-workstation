/* Ejecutar con node circuitos/pruebas.cjs desde desarrollo. */
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'sensores.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const memory={},awards=[],photos=[],elements={},tickers=new Map();
const el=id=>elements[id]??={style:{},setAttribute(k,v){this[k]=v},querySelector:q=>q==='[data-spin]'?null:{focus(){}}};
let time=0,blocked=false,exits=0,keydown;
const context={
 window:{addEventListener:(k,f)=>{if(k==='keydown')keydown=f;}},
 innerWidth:1366,innerHeight:768,
 localStorage:{
  getItem:k=>{if(blocked)throw Error('lectura');return memory[k];},
  setItem:(k,v)=>{if(blocked)throw Error('cuota');memory[k]=v;}
 },
 document:{getElementById:el},
 parent:{progress:id=>{assert.equal(id,7);return Array(50).fill(false);},award:(n,i)=>awards.push([n,i]),
  photo:(name,svg)=>{photos.push(svg);return true;},home:()=>exits++},
 setTimeout:(fn,ms)=>{if(ms===850)tickers.set(++time,fn);return time;},clearTimeout:k=>tickers.delete(k)
};
vm.createContext(context);
vm.runInContext(src,context);
const run=str=>vm.runInContext(str,context);
assert.match(el('tip').textContent,/Santiago/);
const frases=require('../laboratorio/pistas-aparatos.json');
assert(Object.keys(frases).length<=18&&Object.keys(frases).every(k=>k.startsWith('ap-')));
assert(Object.values(frases).join('').length<1050);
let voice='';context.parent.pistaHoward=k=>{voice=k;return frases[k];};
function oir(expected){
 click('voice');assert.equal(voice,expected);assert.equal(el('tip').textContent,frases[voice]);
}
assert.equal(el('run').disabled,true);
assert.match(el('result').textContent,/Paso 1 de 3/);
assert.match(el('wire').innerHTML,/viewBox="0 0 480 80"/);
assert.match(el('parts').innerHTML,/Elige aquí/);
assert.equal((el('parts').innerHTML.match(/<svg /g)||[]).length,3);
assert.match(el('sequence').innerHTML,/40 °C<small>Encendida/);
oir('ap-elegir');click('example');oir('ap-pila');
assert.match(el('parts').innerHTML,/class="sugerida" aria-label="Pila llena"/);
click('parts',{slot:0,choice:1});oir('ap-frio');
assert.doesNotMatch(el('wire').innerHTML,/class="corriente"/);
assert.match(el('parts').innerHTML,/class="sugerida" aria-label="Solo en frío"/);
click('parts',{slot:1,choice:0});oir('ap-luz');
assert.match(el('parts').innerHTML,/class="sugerida" aria-label="Bombilla"/);
click('parts',{slot:2,choice:0});oir('ap-probar');click('run');oir('ap-mirar');finish();oir('ap-bien');
assert.equal(run('mode'),'win');assert.equal(awards.length,0);
click('reset');assert.equal(run('current()[0]'),-1);click('example');
assert.equal(run('practice'),null);assert.equal(run('designs[0][0]'),-1);
const solutions=[[1,2,0],[1,2,1],[0,1,2],[2,0,1],[1,0,2],[1,0,2],[1,0,1],[0,0,2],[2,0,0],[0,1,1,1]];
// La pila vacía no puede encender la luz aunque esté cerrado el interruptor.
for(const [slot,choice] of [0,1,0].entries())click('parts',{slot,choice});
assert.match(el('result').textContent,/Sin energía/);
for(let step=0;step<4;step++){
 click('sequence',{step});
 assert.doesNotMatch(el('wire').innerHTML+el('scene').innerHTML,/class="corriente"/)
}
click('run');finish();
assert.equal(run('mode'),'fail');assert.equal(run('stage'),0);assert.equal(awards.length,0);
click('parts',{slot:0,choice:1});
click('run');finish();
assert.equal(run('mode'),'fail');assert.equal(run('stage'),1);assert.equal(awards.length,0);
click('parts',{slot:1,choice:2});
click('sequence',{step:2});assert.match(el('wire').innerHTML,/class="corriente"/);
click('sequence',{step:1});assert.doesNotMatch(el('wire').innerHTML,/class="corriente"/);
// Una solución independiente por encargo comprueba las salidas en todos sus pasos.
solutions.push(...'021 210 121 220 101 120 010 112 100 011 012 122 201 002 212 001 022 110 200 020 0020 1022 1002 1221 0120 2211 0202 1010 2122 1101 1200 2221 1102 2112 1012 2002 2101 0010 2021 2210'.split(' ').map(s=>[...s].map(Number)));
assert.equal(run('missions.length'),50);
function click(id,dataset){
 el(id).onclick({target:{closest:()=>({dataset})}});
}
function advance(){
 const [t,fn]=tickers.entries().next().value;
 tickers.delete(t);fn();
}
function finish(){for(let n=0;tickers.size&&n<9;n++)advance();assert.equal(tickers.size,0);}
let complete=0,incomplete=0,winning=0;
for(const [i,answer] of solutions.entries()){
 const options=run('missions['+i+'].slots.length');
 for(let j=0;j<options;j++)for(let k=0;k<3;k++){
  const ficha=context.ficha(i,j,k);
  assert.doesNotMatch(ficha.icono,/undefined|NaN/);assert(ficha.uso.length>=6)
 }
 for(let k=0;k<4**answer.length;k++){
  const p=[...k.toString(4).padStart(answer.length,'0')].map(n=>Number(n)-1);
  const frames=context.report(i,p);
  const ok=frames.every(s=>s.pass);
  if(p.includes(-1)){incomplete++;assert(!ok);}else complete++;
  if(ok)winning++;
  assert.equal(ok,p.every((v,j)=>v===answer[j]),'Misión '+i+' piezas '+p);
  for(const s of frames){
   assert.doesNotMatch(context.picture(s),/undefined|NaN|<script|<image|<foreignObject/);
   assert.equal(s.labels.length,answer.length);
   assert.doesNotMatch(context.picture(s,false,true),/undefined|NaN|<script|<image/);
   assert.doesNotMatch(context.camino(p,s),/undefined|NaN/)
  }
 }
 click('levels',{level:i});click('reset');click('run');assert.equal(tickers.size,0);
 for(let j=0;j<3;j++)click('hint');
 assert.equal(run('hint'),3);
 answer.forEach((choice,slot)=>click('parts',{slot,choice}));
 assert.equal(run('JSON.stringify(load()[level])'),JSON.stringify(answer));
 assert.equal(el('run').disabled,false);assert.match(el('result').textContent,/Pulsa Probar/);
 assert.doesNotMatch(el('parts').innerHTML+el('sequence').innerHTML,/undefined|NaN/);
 assert.equal((el('parts').innerHTML.match(/data-choice=/g)||[]).length,3);
 click('photo');assert.match(photos.at(-1),/^<svg xmlns=/);
 click('parts',{slot:0,choice:(answer[0]+1)%3});click('run');finish();
 assert.equal(run('mode'),'fail');assert.equal(awards.length,i);oir('ap-fallo');
 const fallo=run('step');assert.match(el('parts').innerHTML,/Revisa aquí/);
 click('sequence',{step:0});assert.match(el('sequence').innerHTML,/class="bad"/);
 click('sequence',{step:fallo});assert.equal(run('mode'),'fail');
 click('parts',{slot:0,choice:answer[0]});click('run');advance();click('run');
 assert.equal(el('machine').className,'quieto');assert.equal(run('mode'),'pause');assert.equal(tickers.size,0);oir('ap-seguir');
 click('run');click('parts',{slot:0,choice:answer[0]});
 assert.equal(tickers.size,0);assert.equal(run('mode'),'edit');
 click('parts',{slot:0,choice:answer[0]});click('run');click('sequence',{step:1});
 assert.equal(tickers.size,0);assert.equal(run('step'),1);
 click('run');advance();click('run');click('run');finish();
 assert.equal(run('mode'),'win');assert.deepEqual(awards[i],[7,i]);
 click('run');finish();assert.equal(awards.length,i+1);
 click('next');assert.equal(run('level'),(i+1)%50);
}
assert.deepEqual([complete,incomplete,winning],[2484,4748,50]);
click('levels',{level:4});click('example');click('parts',{slot:0,choice:0});click('example');
assert.equal(run('level'),4);assert.equal(run('JSON.stringify(designs)'),JSON.stringify(solutions));
assert.equal(run('JSON.stringify(load())'),JSON.stringify(solutions));
click('run');click('levels',{level:2});assert.equal(tickers.size,0);
click('run');click('reset');assert.equal(tickers.size,0);
memory[run('key')]='[[false,0,9]]';assert.equal(run('JSON.stringify(load()[0])'),'[-1,0,-1]');
memory[run('key')]='{';assert.equal(run('load()[0][1]'),-1);
blocked=true;assert.equal(run('load()[0][0]'),-1);click('reset');assert.equal(el('toast').hidden,false);
click('home');keydown({key:'Escape'});assert.equal(exits,2);
console.log('Aparatos · 2484 montajes completos, 4748 incompletos y 50 soluciones. Pausa, rutas, fotos, cambios y persistencia correctos en DOM simulado.');

// Revisa la salida de audio real de Edge. Instala el medidor en una copia sin red ni progreso.
module.exports=async function verificarAudioAparatos(browser){
 const page=await browser.newPage({offline:true,viewport:{width:1366,height:600}});
 const errores=[];
 page.on('pageerror',e=>errores.push(e.message));
 try{
  const pagina=fs.readFileSync(path.join(__dirname,'index.html'),'utf8')
   .replace('<script src="sensores.js"></script>',()=>'<script>'+fs.readFileSync(path.join(__dirname,'sensores.js'),'utf8')+'</script>');
  await page.route('https://aparatos.test/**',route=>route.fulfill({contentType:'text/html',body:pagina}));
  await page.addInitScript(()=>{
   // Una rama de análisis toma muestras justo antes de la salida a los altavoces.
   const conectar=AudioNode.prototype.connect;
   AudioNode.prototype.connect=function(destino,...args){
    if(destino===this.context.destination){
     const analizador=this.context.createAnalyser();
     analizador.fftSize=4096;
     const datos=new Float32Array(analizador.fftSize);
     conectar.call(this,analizador);
     window.pico=()=>{
      analizador.getFloatTimeDomainData(datos);
      return datos.reduce((max,v)=>Math.max(max,Math.abs(v)),0)
     }
    }
    return conectar.call(this,destino,...args)
   }
  });
  await page.goto('https://aparatos.test/');
  const escuchar=async selector=>{
   await page.evaluate(()=>{window.pico=null});
   await page.locator(selector).click();
   await page.waitForFunction(()=>window.pico?.()>.002,null,{timeout:2200});
   return page.evaluate(()=>fuenteAparato?.buffer.duration||0)
  };
  await page.click('[data-level="5"]');
  assert.ok(await escuchar('#sound')>.4,'La muestra de campana debe sonar antes de armar el circuito.');
  await page.click('#sound');
  assert.ok(await page.evaluate(()=>!enabled&&!fuenteAparato));
  await page.waitForTimeout(150);
  assert.equal(await page.evaluate(()=>pico()),0,'El clip previo debe quedar en silencio al desactivar.');
  await escuchar('#sound');
  await page.reload();
  assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'true');
  for(let i=0;i<50;i++){
   if(i%10===0)await page.selectOption('#grupo',String(i/10));
   await escuchar('[data-level="'+i+'"]');
   const paso=await page.evaluate(opciones=>{
    for(const k of opciones)document.querySelector('[data-choice="'+k+'"]').click();
    return trials().findIndex(s=>s.pass&&s.out)
   },solutions[i]);
   assert.ok(paso>=0,'Falta un paso activo en la misión '+(i+1));
   await escuchar('[data-step="'+paso+'"]');
  }
  await page.selectOption('#grupo','0');
  await escuchar('[data-level="5"]');await escuchar('#reset');
  await escuchar('[data-stage="0"]');
  await escuchar('[data-choice="1"]');
  await escuchar('[data-choice="0"]');
  await escuchar('[data-choice="0"]'); // Almohada en vez de martillo.
  assert.ok(await escuchar('[data-step="1"]')<.2,'La almohada no debe sonar como la campana.');
  await escuchar('[data-choice="2"]');
  assert.ok(await escuchar('[data-step="1"]')>.4,'El martillo debe hacer sonar la campana.');
  await escuchar('#run');await escuchar('#run');await escuchar('#reset');
  await escuchar('#example');await escuchar('#example');
  await page.click('#sound');
  await page.evaluate(()=>{window.pico=null});
  await page.click('[data-step="1"]');
  assert.ok(await page.evaluate(()=>!window.pico&&!fuenteAparato));
  await page.reload();
  assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'false');
  await page.evaluate(()=>{window.readSession=()=>false});
  await page.click('#sound');
  assert.ok(await page.evaluate(()=>!enabled&&!fuenteAparato));
  assert.deepEqual(errores,[]);
  console.log('Edge · Señal de audio en 50 menús y 50 montajes activos, piezas, pasos, pruebas y ejemplo. Campana, silencio y preferencia verificados.');
 }finally{await page.close()}
};

