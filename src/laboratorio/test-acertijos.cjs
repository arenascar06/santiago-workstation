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
 const {instrumento,nuevoInstrumento}=vm.runInNewContext(
  fs.readFileSync(path.join(__dirname,'pruebas-feria.js'),'utf8')+'\n;({instrumento,nuevoInstrumento})');
 const botones=r=>Array.from((r.panel+r.controles).matchAll(/<button data-operar="([^"]+)"([^>]*)>(.*?)<\/button>/gs),
  ([,accion,atributos,etiqueta])=>({accion,etiqueta,habilitado:!/\bdisabled\b/.test(atributos)}));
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
   return actual===meta
  }
  case 5:
   assert(v>=0&&v<=8);
   return a==='2'&&v*100+Number(r.panel.match(/Viento ([+-]?\d+) m/)[1])===num(r.titulo);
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
   assert.deepEqual([...l],a==='quitar'?[...antes.lista].slice(0,-1):[...antes.lista,k]);
   return l.length===botones(r).length-1&&l.every((t,j)=>t===j)
  }
  case 11:{
   const estrellas=botones(r);
   assert.equal(estrellas.length,9);
   for(let j=0;j<9;j++){
    const cambia=distancia(k,j,3)<=1;
    assert.equal(!!(v&(1<<j)),!!(antes.valor&(1<<j))!==cambia);
    assert.equal(estrellas[j].etiqueta,v&(1<<j)?'★':'☆');
   }
   return v===511
  }
  default:assert.fail('Instrumento sin comprobar '+i)
  }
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
