/* Comprobación exhaustiva de las entradas posibles de cada panel. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const casos=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'acertijos.js'),'utf8')+'\nmisterios');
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
assert.equal(casos.length,12);assert.equal(new Set(casos.map(x=>x.titulo)).size,12);
let intentos=0;
for(const [i,c] of casos.entries()){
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
  intentos++;
 }
 assert.deepEqual(winners,[[...c.respuesta]],c.titulo);
}
console.log('Central · '+casos.length+' misterios con una única respuesta entre '+intentos+' secuencias posibles.');

// Los instrumentos se prueban por sus botones reales. Cada búsqueda recorre también las respuestas
// incorrectas y comprueba, en sentido inverso, que siempre se pueda corregir y llegar a una solución.
{
 const {instrumento,nuevoInstrumento,pistaLampara}=vm.runInNewContext(
  fs.readFileSync(path.join(__dirname,'pruebas-feria.js'),'utf8')+'\n;({instrumento,nuevoInstrumento,pistaLampara})');
 for(let n=0;n<3;n++){
  const pregunta=pistaLampara(n,false),explicacion=pistaLampara(n,true),tono=casos[6].respuesta[n];
  const nombres=Array.from(pregunta.matchAll(/<i class="lenteCaso lente\d">(\w+)<\/i>/g),m=>m[1]);
  assert.equal(nombres.length,4);
  assert.deepEqual(nombres.slice(0,2).filter(c=>nombres.slice(2).includes(c)),[tono]);
  assert.match(pregunta,/Sale<\/small><span>\?<\/span>/);
  assert.ok(explicacion.includes('Solo pasa el '+tono.toLowerCase()+' porque'));
 }
 const botones=r=>Array.from((r.panel+r.controles).matchAll(/<button\b([^>]*data-operar="([^"]+)"[^>]*)>(.*?)<\/button>/gs),
  ([,atributos,accion,etiqueta])=>({accion,atributos,etiqueta:etiqueta.replace(/<[^>]+>/g,'').trim(),habilitado:!/\bdisabled\b/.test(atributos)}));
 const habilitados=r=>botones(r).filter(b=>b.habilitado).map(b=>b.accion);
 const pulsar=(i,n,obra,r,a)=>instrumento(i,n,obra,{valor:r.valor,lista:[...r.lista]},a);
 const num=t=>Number(t.match(/\d+/)[0]);
 const mismo=(a,b)=>a.length===b.length&&a.every((k,j)=>k===b[j]);
 const cod=r=>JSON.stringify([r.valor,r.lista]);
 const ruedas=texto=>texto.match(/[↺↻]/g);
 const punto=k=>'ABCD'[k%4]+(1+Math.floor(k/4));
 const distancia=(a,b,cols)=>Math.abs(a%cols-b%cols)+Math.abs(Math.floor(a/cols)-Math.floor(b/cols));
 // Se contrasta la victoria con lo que indica el tablero, sin consultar una secuencia ganadora.
 function comprobar(i,n,origen,antes,a,r,obra){
  const v=r.valor,l=r.lista,k=Number(a);
  switch(i){
  case 0:case 2:{
   const cambio=botones(antes).find(b=>b.accion===a);
   assert.equal(v,antes.valor+Number(cambio.etiqueta));
   assert(v>=0&&v<=(i===0?11:60));
   return v===num(r.titulo)
  }
  case 1:
   assert(v>=0&&v<=7);
   return a==='2'&&v*(2+obra.ruedas)===num(r.titulo);
  case 3:
   assert.equal(distancia(v,antes.valor,4),1,'No se puede saltar a otra fila por un borde');
   assert(v>=0&&v<16&&![2,6,8].includes(v));
   return r.titulo.endsWith(punto(v));
  case 4:case 9:{
   const pesos=botones(r).map(b=>num(b.etiqueta));
   const [meta,actual]=[...r.panel.matchAll(/>(\d+) kg</g)].map(m=>Number(m[1]));
   assert.equal(new Set(l).size,l.length);
   assert.equal(actual,total(l.map(t=>pesos[t])));
   const kg=Math.abs(meta-actual);
   const lectura=actual===meta?'¡En equilibrio!':(actual>meta?'Sobra':'Falta')+(kg===1?'':'n')+' '+kg+' kg';
   assert.ok(r.panel.includes(lectura),lectura);
   return actual===meta
  }
  case 5:{
   assert(v>=0&&v<=8);
   const altura=v*100+Number(r.panel.match(/Viento ([+-]?\d+) m/)[1]);
   assert.ok(r.panel.includes('Altura con viento · '+altura+' m'));
   return a==='2'&&altura===num(r.titulo);
  }
  case 6:{
   const color=['Azul','Rojo','Verde'][n],filtros=botones(origen);
   assert.equal(filtros.length,4);
   assert.equal(r.titulo.endsWith(color.toLowerCase()),true);
   assert(l.length<=2&&new Set(l).size===l.length);
   const comunes=['Rojo','Verde','Azul'].filter(c=>l.every(j=>filtros[j].etiqueta.includes(c)));
   const coincide=l.length===2&&mismo(comunes,[color]);
   assert.equal(coincide,mismo([...l].sort(),[[0,1],[0,2],[1,3]][n]));
   return coincide
  }
  case 7:{
   const [meta,giros]=r.panel.split('<div class="ruedasCaso">').map(ruedas);
   assert.equal(giros.length,meta.length);
   assert.equal(giros[0],'↻');
   for(let j=1;j<giros.length;j++)assert.equal(giros[j]===giros[j-1],l.includes(j-1),'Giro incoherente en la rueda '+(j+1));
   return mismo(meta,giros)&&l.length===num(r.titulo)
  }
  case 8:{
   const clave=origen.panel.match(/[●▲]/g).map(t=>t==='●'?0:1);
   assert.deepEqual([...l],k===clave[antes.lista.length]?[...antes.lista,k]:[]);
   return mismo(l,clave)
  }
  case 10:{
   assert.equal(new Set(l).size,l.length);
   const secuencia=[...antes.lista];
   if(a==='quitar')secuencia.pop();
   else if(/^soltar\d+$/.test(a)){
    const posicion=Number(a.slice(6));
    assert.ok(posicion<secuencia.length);
    secuencia.splice(posicion,1)
   }else secuencia.push(k);
   assert.deepEqual([...l],secuencia);
   const opciones=botones(r).filter(b=>/^\d+$/.test(b.accion));
   assert.equal(opciones.length,n===0?3:4);
   for(const b of opciones)assert.equal(b.habilitado,!l.includes(Number(b.accion)));
   return l.length===opciones.length&&l.every((t,j)=>t===j)
  }
  case 11:{
   const estrellas=botones(r);
   assert.equal(estrellas.length,9);
   for(let j=0;j<9;j++){
    const cambia=distancia(k,j,3)<=1;
    assert.equal(!!(v&(1<<j)),!!(antes.valor&(1<<j))!==cambia);
    assert.equal(estrellas[j].etiqueta,v&(1<<j)?'★':'☆');
    const etiqueta='Fila '+(1+Math.floor(j/3))+', columna '+(1+j%3)+', '+(v&(1<<j)?'encendida':'apagada');
    assert.ok(estrellas[j].atributos.includes('aria-label="'+etiqueta+'"'));
   }
   return v===511
  }
  default:assert.fail('Instrumento sin comprobar '+i)
  }
 }
 // Regresión del desfile. El intento equivocado se veía igual que una respuesta válida.
 {
  const auto={ruedas:0};
  let r=nuevoInstrumento(10,1,auto);
  function carro(nombre){
   const b=botones(r).find(b=>b.accion===nombre||/^\d+$/.test(b.accion)&&b.etiqueta===nombre);
   assert.ok(b?.habilitado,'Control de desfile inaccesible: '+nombre);
   r=pulsar(10,1,auto,r,b.accion)
  }
  ['Faro','Cúpula','DJ','Luna'].forEach(carro);
  assert.equal(r.gana,false);
  assert.match(r.aviso,/Faro.*final.*lugar 1/i,'Debe indicar la regla del Faro y el primer lugar');
  const retirado=pulsar(10,1,auto,r,'soltar0');
  assert.deepEqual([...retirado.lista],[1,0,2],'Se puede soltar el carro señalado sin perder los otros');
  assert.match(r.panel,/\bincorrecta\b/,'La posición equivocada debe diferenciarse en el mismo tablero');
  carro('quitar');
  assert.deepEqual([...r.lista],[3,1,0]);
  carro('soltar1');
  assert.deepEqual([...r.lista],[3,0],'Debe retirar solo el carro del medio');
  for(let faltan=1;faltan>=0;faltan--){
   carro('quitar');
   assert.equal(r.lista.length,faltan);
  }
  assert.equal(r.aviso,'');
  assert.ok(!habilitados(r).includes('quitar'));
  ['DJ','Cúpula','Luna','Faro'].forEach(carro);
  assert.ok(r.gana&&!r.aviso);
  console.log('Caso 11 · orden incorrecto señalado, deshacer y orden corregido.');
 }
 let rondas=0,transiciones=0,escenarios=0;
 const faciles=[];
 function explorar(i,n,obra){
  const origen=nuevoInstrumento(i,n,obra),etiqueta='Caso '+(i+1)+' · ronda '+(n+1);
  assert.equal(origen.gana,false,etiqueta+' inicia ganado');
  assert.deepEqual([...origen.lista],[]);
  assert.equal(origen.aviso,'');
  if(i!==11)assert.equal(origen.valor,({2:20,3:[0,1,7][n],5:2})[i]||0);
  const cola=[[origen,[]]],previos=new Map([[cod(origen),new Set()]]),resueltos=new Set();
  let solucion=null,errores=0;
  for(const [estado,camino] of cola){
   const acciones=habilitados(estado),desde=cod(estado);
   assert(acciones.length>0,etiqueta+' sin salida en '+desde);
   assert.equal(new Set(acciones).size,acciones.length);
   assert(estado.titulo&&estado.ayuda&&estado.panel);
   assert.doesNotMatch(estado.titulo+estado.panel+estado.controles,/NaN|undefined|Infinity/);
   for(const a of acciones){
    const r=pulsar(i,n,obra,estado,a);
    assert.equal(r.gana,comprobar(i,n,origen,estado,a,r,obra),etiqueta+' · '+desde+' → '+a);
    assert(Number.isInteger(r.valor)&&r.sonido);
    transiciones++;
    if(r.gana){
     assert.equal(r.aviso,'',etiqueta+' conserva un error al ganar');
     solucion??=[...camino,a];resueltos.add(desde);
    }else{
     if(r.aviso)errores++;
     const hacia=cod(r);
     if(!previos.has(hacia)){
      assert(cola.length<2048,etiqueta+' crece sin límite');
      previos.set(hacia,new Set());cola.push([r,[...camino,a]]);
     }
     previos.get(hacia).add(desde)
    }
   }
  }
  assert(solucion,etiqueta+' sin solución');
  if([1,5,6,7,8,10].includes(i))assert(errores>0,etiqueta+' no avisa de errores');
  for(const id of resueltos)for(const p of previos.get(id))resueltos.add(p);
  assert.equal(resueltos.size,previos.size,etiqueta+' tiene estados bloqueados');
  if(solucion.length===1)faciles.push((i+1)+'-'+(n+1));
  return solucion
 }
 for(let i=0;i<12;i++)for(let n=0;n<3;n++){
  rondas++;
  const rutas=new Map();
  for(let m=1;m<=3;m++)for(let ruedas=0;ruedas<4;ruedas++)for(let tanque=0;tanque<3;tanque++){
   const obra=[0,4,7].includes(i)?{m,path:['cinta']}:
    [1,3,10].includes(i)?{ruedas}:
    [5,9,11].includes(i)?[0,0,0,0,0,tanque,0,0,0,0]:
    i===8?['Electroimán','Resorte','Martillo']:['Pila','Termostato','Bombilla'];
   const variante=[0,4].includes(i)?m:i===1?ruedas:i===9?tanque:0;
   if(!rutas.has(variante))rutas.set(variante,explorar(i,n,obra));
   let r=nuevoInstrumento(i,n,obra);
   for(const a of rutas.get(variante)){
    assert.equal(r.gana,false);
    assert(habilitados(r).includes(a),'La solución exige pulsar un control apagado');
    r=pulsar(i,n,obra,r,a);
   }
   assert.equal(r.gana,true);
   escenarios++;
  }
 }
 assert.equal(rondas,36);assert.equal(escenarios,36*3*4*3);
 console.log('Feria · '+rondas+' rondas, '+escenarios+' combinaciones de inventos y '+transiciones+' movimientos. Sin bloqueos. Un toque (caso-ronda): '+[...new Set(faciles)].join(', '));
}

// El mismo comprobador se puede invocar con el navegador de la suite de Edge.
// Los datos de ejemplo viven únicamente en un perfil desechable y sin conexión.
async function probarDesfile(browser,height){
 const {pathToFileURL}=require('node:url');
 const perfil=await browser.newContext({offline:true,viewport:{width:1366,height}});
 try{
  await perfil.addInitScript(()=>{
   sessionStorage.setItem('tallerInventosRemake.intro.v2','1');
   localStorage.setItem('tallerInventosRemake.invento.garaje.v1',JSON.stringify({
    chasis:0,cabina:0,motor:0,ruedas:0,carga:0,extra:0,color:'#ef5024'
   }));
    localStorage.setItem('tallerInventosRemake.invento.aparatos.v1',JSON.stringify({level:0}));
   localStorage.setItem('tallerInventosRemake.central.v1',JSON.stringify({casos:Array.from({length:10},(_,i)=>i),pistas:{3:[0,1,2]}}));
  });
  const p=await perfil.newPage(),errores=[];
  p.on('pageerror',e=>errores.push(e.message.slice(0,160)));
  p.setDefaultTimeout(4500);
  await p.goto(pathToFileURL(path.join(__dirname,'../../dist','El taller de los inventos de Santiago.html')).href,{timeout:90000});
  const visible=async selector=>{
   const destino=p.locator(selector).first();
   await destino.waitFor({state:'visible'});
   assert.ok(await destino.evaluate(el=>{
    const b=el.getBoundingClientRect();
    return b.left>=0&&b.right<=innerWidth+1&&b.top>=0&&b.bottom<=innerHeight+1;
   }),selector+' debe caber dentro de la ventana');
   return destino.innerText()
  };
  const elegir=async (selector,nombres)=>{
   for(const nombre of nombres)await p.locator(selector).filter({hasText:nombre}).click()
  };
  const carros=nombres=>elegir('#instrumento .mandoCaso [data-operar]',nombres);
  const respuestas=nombres=>elegir('#diario [data-tecla]',nombres);
  const siguiente=()=>p.getByRole('button',{name:/Siguiente prueba/}).click();
  await p.click('#casos');
  await p.locator('.listaCasos .paso').nth(3).click();
  assert.equal(await p.locator('#rutaMensajero [data-casilla]').count(),9);
  assert.equal(await p.locator('#rutaMensajero .caja').count(),3);
  assert.match(await visible('#rutaMensajero .actual'),/A1/);
  await respuestas(['↑']);
  assert.match(await visible('#rutaMensajero .choque'),/A2/);
  assert.match(await visible('#rutaMensajero strong'),/Deshacer/);
  assert.match(await visible('#codigo'),/Revisa/);
  await visible('#diario');
  const quitar=p.locator('#diario').getByRole('button',{name:'Deshacer'});
  await quitar.click();
  await respuestas(['←']);
  assert.match(await visible('#rutaMensajero strong'),/fuera del mapa/);
  await quitar.click();
  await respuestas(['→','↑','→']);
  assert.match(await visible('#rutaMensajero .actual'),/C2/);
  await respuestas(['↑']);
  await p.click('#siguienteCaso');
  await carros(['Luna','Tren','Banda']);await siguiente();
  await carros(['Faro','Cúpula','DJ','Luna']);
  assert.match(await visible('#relato.revisar'),/Faro.*final.*lugar 1/i);
  assert.match(await visible('.reglasDesfile .revisar'),/Faro.*final/i);
  assert.match(await visible('.carrosCaso .incorrecta'),/Faro/);
  assert.equal(await p.locator('#medallasCaso .lista').count(),1);
  const deshacer=p.locator('[data-operar="quitar"]');
  await deshacer.click();
  assert.equal(await p.locator('.carrosCaso').getByText('Luna',{exact:true}).count(),0);
  assert.ok(await p.locator('#instrumento .mandoCaso [data-operar]').filter({hasText:'Luna'}).isEnabled());
  await p.click('.carrosCaso [data-operar="soltar1"]');
  assert.equal(await p.locator('.carrosCaso [data-operar]').count(),2);
  assert.ok(await p.locator('.mandoCaso [data-operar]').filter({hasText:'Cúpula'}).isEnabled());
  await deshacer.click();await deshacer.click();
  assert.ok(await deshacer.isDisabled());
  await carros(['DJ','Cúpula','Luna','Faro']);
  assert.equal(await p.locator('#medallasCaso .lista').count(),2);
  await siguiente();await carros(['Luna','Tren','Banda','Faro']);
  await p.waitForSelector('#diario [data-tecla]');
  assert.equal(await p.locator('#diario [data-tecla] svg').count(),6);
  await respuestas(['DJ','Cúpula','Luna','Tren','Faro','Banda']);
  assert.match(await visible('#codigo'),/5/);
  assert.match(await visible('#secuencia .incorrecta'),/Faro/);
  assert.ok(!await p.locator('#siguienteCaso').count());
  await quitar.click();await quitar.click();
  assert.equal(await p.locator('#secuencia .lleno').count(),4);
  await respuestas(['Banda','Faro']);
  await p.click('#siguienteCaso');
  assert.match(await visible('#casoTitulo'),/^12/);
  assert.ok(await p.evaluate(()=>readSession('central.v1',{}).casos.includes(10)));
  await p.evaluate(()=>entrarCaso(6));
  for(const [n,pareja] of [[0,1],[0,2],[1,3]].entries()){
   assert.match(await visible('#descripcionCaso'),/bombilla|lámpara/);
   assert.equal(await p.locator('.juegoFiltros button').count(),4);
   for(const k of pareja)await p.click('.juegoFiltros [data-operar="'+k+'"]');
   assert.match(await visible('#instrumento .compararFiltros'),new RegExp(casos[6].respuesta[n]));
   assert.match(await visible('#instrumento p'),/Solo pasa el/);
   if(n<2)await siguiente();
  }
  await p.waitForSelector('#diario .filaLampara');
  assert.equal(await p.locator('.filaLampara').count(),3);
  assert.match(await visible('.filaLampara.actual'),/Lámpara 1/);
  await respuestas(['Azul']);
  assert.match(await visible('.filaLampara.actual'),/Lámpara 2/);
  assert.match(await visible('#secuencia .actual small'),/Lámpara 2/);
  await respuestas(['Verde','Verde']);
  assert.match(await visible('#codigo'),/casilla 2/);
  await quitar.click();await quitar.click();
  await respuestas(['Rojo','Verde']);
  assert.equal(await p.locator('#diario .resultadoLuces .lenteCaso').count(),3);
  assert.deepEqual(errores,[]);
  console.log('Edge · 1366×'+height+' · casos 4, 7, 11 y avance al 12. Mapa, filtros, desfile y correcciones.');
 }finally{await perfil.close()}
}
module.exports=async function desfile(browser){
 for(const alto of [768,600])await probarDesfile(browser,alto)
};
