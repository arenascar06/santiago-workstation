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

