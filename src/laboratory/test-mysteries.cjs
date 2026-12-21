/* Exhaustively check possible inputs for every panel. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const cases=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'mysteries.js'),'utf8')+'\nmysteries');
const order=(a,...items)=>items.every((x,i)=>a.includes(x)&&(!i||a.indexOf(items[i-1])<a.indexOf(x)));
const total=a=>a.reduce((n,x)=>n+x,0);
const rules=[
 [3,a=>order(a,'Abrir','Mover','Sacar')],
 [3,(_,n)=>n[0]===2*2&&n[1]===1*2&&n[2]===n[0]+n[1]],
 [4,a=>[20,45,40,35].every((t,i)=>a[i]===(t>=40?'Luz':'Nada'))],
 [4,a=>{
  let x=1,y=1;
  for(const k of a){
   const [u,v]={'↑':[0,1],'↓':[0,-1],'←':[-1,0],'→':[1,0]}[k];x+=u;y+=v;
   if(x<1||y<1||x>3||y>3||['A2','C1','B3'].includes('ABC'[x-1]+y))return false;
  }
  return x===3&&y===3;
 }],
 [3,(_,n)=>2*n[0]===6&&n[1]===2*n[0]&&n[2]===n[0]+n[1]],
 [3,(_,n)=>n[0]===9-2&&n[1]===n[0]-2*2&&n[2]===n[1]-(2-1)],
 [3,a=>[['Rojo Azul','Verde Azul'],['Rojo Verde','Azul Rojo'],['Azul Verde','Rojo Verde']].every((pair,i)=>pair.every(colors=>colors.split(' ').includes(a[i])))],
 [5,a=>a[0]==='Reloj'&&!a.includes('Parada')&&a.slice(1).every((k,i)=>(k===a[i])===(i===2))],
 [6,a=>a.every((k,i)=>{const s=i+1;return k===(s%6===0?'Ambas':s%3===0?'Azul':s%2===0?'Roja':'Ninguna');})],
 [4,(_,n)=>new Set(n).size===4&&n[0]+n[1]===7&&n[2]+n[3]===7&&n[0]>n[1]&&n[2]>n[3]&&n.slice(0,2).includes(3)],
 [6,a=>new Set(a).size===6&&a[5]==='Faro'&&a.indexOf('Tren')+1===a.indexOf('Banda')&&order(a,'DJ','Cúpula','Luna','Tren')],
 [4,a=>new Set(a).size===3&&a.every((k,i)=>k!==a[i-1])&&a[3]==='DJ'&&a.some((k,i)=>k==='Luna'&&a[i+1]==='Faro')&&total(a.map(k=>({Faro:1,DJ:2,Tren:3,Luna:4})[k]))===9]
];
assert.equal(cases.length,12);assert.equal(new Set(cases.map(x=>x.titulo)).size,12);
let attempts=0;
for(const [i,c] of cases.entries()){
 const [n,accept]=rules[i],keys=c.teclas;
 for(const k of ['titulo','relato','ayuda','final'])assert.equal(typeof c[k],'string');
 assert(c.titulo&&c.relato&&c.ayuda&&c.final);
 assert.equal(c.pistas.length,3);assert(c.pistas.every(t=>t.length&&t.length<=75));
 assert.equal(c.pruebas.length,3);assert(c.pruebas.every(t=>t.trim().length>15));
 assert.equal(c.casillas.length,n);assert.equal(new Set(c.casillas).size,n);
 assert(keys.length>=3&&keys.length<=10&&keys.every(t=>t.length&&t.length<=7));
 assert.equal(new Set(keys).size,keys.length);
 assert.equal(c.respuesta.length,n);
 const winners=[];
 for(let x=0;x<keys.length**n;x++){
  const a=Array.from({length:n},(_,i)=>keys[Math.floor(x/keys.length**i)%keys.length]);
  if(accept(a,a.map(Number)))winners.push(a);
  attempts++;
 }
 assert.deepEqual(winners,[[...c.respuesta]],c.titulo);
}
console.log('Central · '+cases.length+' misterios con una única respuesta entre '+attempts+' secuencias posibles.');

// Test the instruments through their actual buttons. Each search also explores wrong
// answers and checks in reverse that every state can still reach a solution.
{
 const {instrument,newInstrument,hintLamp}=vm.runInNewContext(
  fs.readFileSync(path.join(__dirname,'fair-challenges.js'),'utf8')+'\n;({instrument,newInstrument,hintLamp})');
 for(let n=0;n<3;n++){
  const question=hintLamp(n,false),explanation=hintLamp(n,true),tone=cases[6].respuesta[n];
  const names=Array.from(question.matchAll(/<i class="lenteCaso lente\d">(\w+)<\/i>/g),m=>m[1]);
  assert.equal(names.length,4);
  assert.deepEqual(names.slice(0,2).filter(c=>names.slice(2).includes(c)),[tone]);
  assert.match(question,/Sale<\/small><span>\?<\/span>/);
  assert.ok(explanation.includes('Solo pasa el '+tone.toLowerCase()+' porque'));
 }
 const buttons=r=>Array.from((r.panel+r.controles).matchAll(/<button\b([^>]*data-operar="([^"]+)"[^>]*)>(.*?)<\/button>/gs),
  ([,attributes,action,label])=>({accion:action,atributos:attributes,etiqueta:label.replace(/<[^>]+>/g,'').trim(),habilitado:!/\bdisabled\b/.test(attributes)}));
 const enabled=r=>buttons(r).filter(b=>b.habilitado).map(b=>b.accion);
 const press=(i,n,artwork,r,a)=>instrument(i,n,artwork,{valor:r.valor,lista:[...r.lista]},a);
 const num=t=>Number(t.match(/\d+/)[0]);
 const same=(a,b)=>a.length===b.length&&a.every((k,j)=>k===b[j]);
 const cod=r=>JSON.stringify([r.valor,r.lista]);
 const wheels=text=>text.match(/[↺↻]/g);
 const point=k=>'ABCD'[k%4]+(1+Math.floor(k/4));
 const distance=(a,b,cols)=>Math.abs(a%cols-b%cols)+Math.abs(Math.floor(a/cols)-Math.floor(b/cols));
 // Compare success with the board's instructions without looking up a winning sequence.
 function check(i,n,sourceOrigin,before,a,r,artwork){
  const v=r.valor,l=r.lista,k=Number(a);
  switch(i){
  case 0:case 2:{
   const localChange=buttons(before).find(b=>b.accion===a);
   assert.equal(v,before.valor+Number(localChange.etiqueta));
   assert(v>=0&&v<=(i===0?11:60));
   return v===num(r.titulo)
  }
  case 1:
   assert(v>=0&&v<=7);
   return a==='2'&&v*(2+artwork.ruedas)===num(r.titulo);
  case 3:
   assert.equal(distance(v,before.valor,4),1,'No se puede saltar a otra fila por un borde');
   assert(v>=0&&v<16&&![2,6,8].includes(v));
   return r.titulo.endsWith(point(v));
  case 4:case 9:{
   const weights=buttons(r).map(b=>num(b.etiqueta));
   const [goal,current]=[...r.panel.matchAll(/>(\d+) kg</g)].map(m=>Number(m[1]));
   assert.equal(new Set(l).size,l.length);
   assert.equal(current,total(l.map(t=>weights[t])));
   const kg=Math.abs(goal-current);
   const reading=current===goal?'¡En equilibrio!':(current>goal?'Sobra':'Falta')+(kg===1?'':'n')+' '+kg+' kg';
   assert.ok(r.panel.includes(reading),reading);
   return current===goal
  }
  case 5:{
   assert(v>=0&&v<=8);
   const altitude=v*100+Number(r.panel.match(/Viento ([+-]?\d+) m/)[1]);
   assert.ok(r.panel.includes('Altura con viento · '+altitude+' m'));
   return a==='2'&&altitude===num(r.titulo);
  }
  case 6:{
   const color=['Azul','Rojo','Verde'][n],filters=buttons(sourceOrigin);
   assert.equal(filters.length,4);
   assert.equal(r.titulo.endsWith(color.toLowerCase()),true);
   assert(l.length<=2&&new Set(l).size===l.length);
   const commonItems=['Rojo','Verde','Azul'].filter(c=>l.every(j=>filters[j].etiqueta.includes(c)));
   const matches=l.length===2&&same(commonItems,[color]);
   assert.equal(matches,same([...l].sort(),[[0,1],[0,2],[1,3]][n]));
   return matches
  }
  case 7:{
   const [goal,rotations]=r.panel.split('<div class="ruedasCaso">').map(wheels);
   assert.equal(rotations.length,goal.length);
   assert.equal(rotations[0],'↻');
   for(let j=1;j<rotations.length;j++)assert.equal(rotations[j]===rotations[j-1],l.includes(j-1),'Giro incoherente en la rueda '+(j+1));
   return same(goal,rotations)&&l.length===num(r.titulo)
  }
  case 8:{
   const fieldKey=sourceOrigin.panel.match(/[●▲]/g).map(t=>t==='●'?0:1);
   assert.deepEqual([...l],k===fieldKey[before.lista.length]?[...before.lista,k]:[]);
   return same(l,fieldKey)
  }
  case 10:{
   assert.equal(new Set(l).size,l.length);
   const sequence=[...before.lista];
   if(a==='quitar')sequence.pop();
   else if(/^soltar\d+$/.test(a)){
    const position=Number(a.slice(6));
    assert.ok(position<sequence.length);
    sequence.splice(position,1)
   }else sequence.push(k);
   assert.deepEqual([...l],sequence);
   const options=buttons(r).filter(b=>/^\d+$/.test(b.accion));
   assert.equal(options.length,n===0?3:4);
   for(const b of options)assert.equal(b.habilitado,!l.includes(Number(b.accion)));
   return l.length===options.length&&l.every((t,j)=>t===j)
  }
  case 11:{
   const stars=buttons(r);
   assert.equal(stars.length,9);
   for(let j=0;j<9;j++){
    const switchTo=distance(k,j,3)<=1;
    assert.equal(!!(v&(1<<j)),!!(before.valor&(1<<j))!==switchTo);
    assert.equal(stars[j].etiqueta,v&(1<<j)?'★':'☆');
    const label='Fila '+(1+Math.floor(j/3))+', columna '+(1+j%3)+', '+(v&(1<<j)?'encendida':'apagada');
    assert.ok(stars[j].atributos.includes('aria-label="'+label+'"'));
   }
   return v===511
  }
  default:assert.fail('Instrumento sin comprobar '+i)
  }
 }
 // Parade regression. An incorrect attempt used to look just like a valid answer.
 {
  const car={ruedas:0};
  let r=newInstrument(10,1,car);
  function cart(name){
   const b=buttons(r).find(b=>b.accion===name||/^\d+$/.test(b.accion)&&b.etiqueta===name);
   assert.ok(b?.habilitado,'Control de desfile inaccesible: '+name);
   r=press(10,1,car,r,b.accion)
  }
  ['Faro','Cúpula','DJ','Luna'].forEach(cart);
  assert.equal(r.gana,false);
  assert.match(r.aviso,/Faro.*final.*lugar 1/i,'Debe indicar la regla del Faro y el primer lugar');
  const removed=press(10,1,car,r,'soltar0');
  assert.deepEqual([...removed.lista],[1,0,2],'Se puede soltar el carro señalado sin perder los otros');
  assert.match(r.panel,/\bincorrecta\b/,'La posición equivocada debe diferenciarse en el mismo tablero');
  cart('quitar');
  assert.deepEqual([...r.lista],[3,1,0]);
  cart('soltar1');
  assert.deepEqual([...r.lista],[3,0],'Debe retirar solo el carro del medio');
  for(let missingCount=1;missingCount>=0;missingCount--){
   cart('quitar');
   assert.equal(r.lista.length,missingCount);
  }
  assert.equal(r.aviso,'');
  assert.ok(!enabled(r).includes('quitar'));
  ['DJ','Cúpula','Luna','Faro'].forEach(cart);
  assert.ok(r.gana&&!r.aviso);
  console.log('Caso 11 · orden incorrecto señalado, deshacer y orden corregido.');
 }
 let rounds=0,transitions=0,scenarios=0;
 const easy=[];
 function explore(i,n,artwork){
  const sourceOrigin=newInstrument(i,n,artwork),label='Caso '+(i+1)+' · ronda '+(n+1);
  assert.equal(sourceOrigin.gana,false,label+' inicia ganado');
  assert.deepEqual([...sourceOrigin.lista],[]);
  assert.equal(sourceOrigin.aviso,'');
  if(i!==11)assert.equal(sourceOrigin.valor,({2:20,3:[0,1,7][n],5:2})[i]||0);
  const queue=[[sourceOrigin,[]]],previousItems=new Map([[cod(sourceOrigin),new Set()]]),solved=new Set();
  let solution=null,errors=0;
  for(const [state,pathway] of queue){
   const actions=enabled(state),from=cod(state);
   assert(actions.length>0,label+' sin salida en '+from);
   assert.equal(new Set(actions).size,actions.length);
   assert(state.titulo&&state.ayuda&&state.panel);
   assert.doesNotMatch(state.titulo+state.panel+state.controles,/NaN|undefined|Infinity/);
   for(const a of actions){
    const r=press(i,n,artwork,state,a);
    assert.equal(r.gana,check(i,n,sourceOrigin,state,a,r,artwork),label+' · '+from+' → '+a);
    assert(Number.isInteger(r.valor)&&r.sonido);
    transitions++;
    if(r.gana){
     assert.equal(r.aviso,'',label+' conserva un error al ganar');
     solution??=[...pathway,a];solved.add(from);
    }else{
     if(r.aviso)errors++;
     const toward=cod(r);
     if(!previousItems.has(toward)){
      assert(queue.length<2048,label+' crece sin límite');
      previousItems.set(toward,new Set());queue.push([r,[...pathway,a]]);
     }
     previousItems.get(toward).add(from)
    }
   }
  }
  assert(solution,label+' sin solución');
  if([1,5,6,7,8,10].includes(i))assert(errors>0,label+' no avisa de errores');
  for(const id of solved)for(const p of previousItems.get(id))solved.add(p);
  assert.equal(solved.size,previousItems.size,label+' tiene estados bloqueados');
  if(solution.length===1)easy.push((i+1)+'-'+(n+1));
  return solution
 }
 for(let i=0;i<12;i++)for(let n=0;n<3;n++){
  rounds++;
  const routes=new Map();
  for(let m=1;m<=3;m++)for(let wheels=0;wheels<4;wheels++)for(let tank=0;tank<3;tank++){
   const artwork=[0,4,7].includes(i)?{m,path:['cinta']}:
    [1,3,10].includes(i)?{ruedas:wheels}:
    [5,9,11].includes(i)?[0,0,0,0,0,tank,0,0,0,0]:
    i===8?['Electroimán','Resorte','Martillo']:['Pila','Termostato','Bombilla'];
   const variant=[0,4].includes(i)?m:i===1?wheels:i===9?tank:0;
   if(!routes.has(variant))routes.set(variant,explore(i,n,artwork));
   let r=newInstrument(i,n,artwork);
   for(const a of routes.get(variant)){
    assert.equal(r.gana,false);
    assert(enabled(r).includes(a),'La solución exige pulsar un control apagado');
    r=press(i,n,artwork,r,a);
   }
   assert.equal(r.gana,true);
   scenarios++;
  }
 }
 assert.equal(rounds,36);assert.equal(scenarios,36*3*4*3);
 console.log('Feria · '+rounds+' rondas, '+scenarios+' combinaciones de inventos y '+transitions+' movimientos. Sin bloqueos. Un toque (caso-ronda): '+[...new Set(easy)].join(', '));
}

// The same check can run in the Edge suite's browser.
// Keep sample data in a disposable offline profile only.
async function testParade(browser,height){
 const {pathToFileURL}=require('node:url');
 const profile=await browser.newContext({offline:true,viewport:{width:1366,height}});
 try{
  await profile.addInitScript(()=>{
   sessionStorage.setItem('tallerInventosRemake.intro.v2','1');
   localStorage.setItem('tallerInventosRemake.invento.garaje.v1',JSON.stringify({
    chasis:0,cabina:0,motor:0,ruedas:0,carga:0,extra:0,color:'#ef5024'
   }));
    localStorage.setItem('tallerInventosRemake.invento.aparatos.v1',JSON.stringify({level:0}));
   localStorage.setItem('tallerInventosRemake.central.v1',JSON.stringify({casos:Array.from({length:10},(_,i)=>i),pistas:{3:[0,1,2]}}));
  });
  const p=await profile.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message.slice(0,160)));
  p.setDefaultTimeout(4500);
  await p.goto(pathToFileURL(path.join(__dirname,'../../dist','El taller de los inventos de Santiago.html')).href,{timeout:90000});
  const visible=async selector=>{
   const destination=p.locator(selector).first();
   await destination.waitFor({state:'visible'});
   assert.ok(await destination.evaluate(el=>{
    const b=el.getBoundingClientRect();
    return b.left>=0&&b.right<=innerWidth+1&&b.top>=0&&b.bottom<=innerHeight+1;
   }),selector+' debe caber dentro de la ventana');
   return destination.innerText()
  };
  const choose=async (selector,names)=>{
   for(const name of names)await p.locator(selector).filter({hasText:name}).click()
  };
  const cars=names=>choose('#instrumento .mandoCaso [data-operar]',names);
  const answers=names=>choose('#diario [data-tecla]',names);
  const localNext=()=>p.getByRole('button',{name:/Siguiente prueba/}).click();
  await p.click('#casos');
  await p.locator('.listaCasos .paso').nth(3).click();
  assert.equal(await p.locator('#rutaMensajero [data-casilla]').count(),9);
  assert.equal(await p.locator('#rutaMensajero .caja').count(),3);
  assert.match(await visible('#rutaMensajero .actual'),/A1/);
  await answers(['↑']);
  assert.match(await visible('#rutaMensajero .choque'),/A2/);
  assert.match(await visible('#rutaMensajero strong'),/Deshacer/);
  assert.match(await visible('#codigo'),/Revisa/);
  await visible('#diario');
  const remove=p.locator('#diario').getByRole('button',{name:'Deshacer'});
  await remove.click();
  await answers(['←']);
  assert.match(await visible('#rutaMensajero strong'),/fuera del mapa/);
  await remove.click();
  await answers(['→','↑','→']);
  assert.match(await visible('#rutaMensajero .actual'),/C2/);
  await answers(['↑']);
  await p.click('#siguienteCaso');
  await cars(['Luna','Tren','Banda']);await localNext();
  await cars(['Faro','Cúpula','DJ','Luna']);
  assert.match(await visible('#relato.revisar'),/Faro.*final.*lugar 1/i);
  assert.match(await visible('.reglasDesfile .revisar'),/Faro.*final/i);
  assert.match(await visible('.carrosCaso .incorrecta'),/Faro/);
  assert.equal(await p.locator('#medallasCaso .lista').count(),1);
  const undo=p.locator('[data-operar="quitar"]');
  await undo.click();
  assert.equal(await p.locator('.carrosCaso').getByText('Luna',{exact:true}).count(),0);
  assert.ok(await p.locator('#instrumento .mandoCaso [data-operar]').filter({hasText:'Luna'}).isEnabled());
  await p.click('.carrosCaso [data-operar="soltar1"]');
  assert.equal(await p.locator('.carrosCaso [data-operar]').count(),2);
  assert.ok(await p.locator('.mandoCaso [data-operar]').filter({hasText:'Cúpula'}).isEnabled());
  await undo.click();await undo.click();
  assert.ok(await undo.isDisabled());
  await cars(['DJ','Cúpula','Luna','Faro']);
  assert.equal(await p.locator('#medallasCaso .lista').count(),2);
  await localNext();await cars(['Luna','Tren','Banda','Faro']);
  await p.waitForSelector('#diario [data-tecla]');
  assert.equal(await p.locator('#diario [data-tecla] svg').count(),6);
  await answers(['DJ','Cúpula','Luna','Tren','Faro','Banda']);
  assert.match(await visible('#codigo'),/5/);
  assert.match(await visible('#secuencia .incorrecta'),/Faro/);
  assert.ok(!await p.locator('#siguienteCaso').count());
  await remove.click();await remove.click();
  assert.equal(await p.locator('#secuencia .lleno').count(),4);
  await answers(['Banda','Faro']);
  await p.click('#siguienteCaso');
  assert.match(await visible('#casoTitulo'),/^12/);
  assert.ok(await p.evaluate(()=>readSession('central.v1',{}).casos.includes(10)));
  await p.evaluate(()=>enterCaseData(6));
  for(const [n,matchPair] of [[0,1],[0,2],[1,3]].entries()){
   assert.match(await visible('#descripcionCaso'),/bombilla|lámpara/);
   assert.equal(await p.locator('.juegoFiltros button').count(),4);
   for(const k of matchPair)await p.click('.juegoFiltros [data-operar="'+k+'"]');
   assert.match(await visible('#instrumento .compararFiltros'),new RegExp(cases[6].respuesta[n]));
   assert.match(await visible('#instrumento p'),/Solo pasa el/);
   if(n<2)await localNext();
  }
  await p.waitForSelector('#diario .filaLampara');
  assert.equal(await p.locator('.filaLampara').count(),3);
  assert.match(await visible('.filaLampara.actual'),/Lámpara 1/);
  await answers(['Azul']);
  assert.match(await visible('.filaLampara.actual'),/Lámpara 2/);
  assert.match(await visible('#secuencia .actual small'),/Lámpara 2/);
  await answers(['Verde','Verde']);
  assert.match(await visible('#codigo'),/casilla 2/);
  await remove.click();await remove.click();
  await answers(['Rojo','Verde']);
  assert.equal(await p.locator('#diario .resultadoLuces .lenteCaso').count(),3);
  assert.deepEqual(errors,[]);
  console.log('Edge · 1366×'+height+' · casos 4, 7, 11 y avance al 12. Mapa, filtros, desfile y correcciones.');
 }finally{await profile.close()}
}
module.exports=async function parade(browser){
 for(const height of [768,600])await testParade(browser,height)
};
