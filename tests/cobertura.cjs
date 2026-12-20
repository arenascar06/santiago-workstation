/* Ejecutar con node tests/cobertura.cjs desde la carpeta del proyecto. */
const fs=require('node:fs'),assert=require('node:assert/strict');
const motor=fs.readFileSync(require('node:path').join(__dirname,'../src/garaje/motor.js'),'utf8');
const {claves,nombres,catalogo,baseAuto,misiones,listaZonas,comprobar,paso,simular,iniciar,evaluar,firma}=new Function(motor+'\nreturn {claves,nombres,catalogo,baseAuto,misiones,listaZonas,comprobar,paso,simular,iniciar,evaluar,firma}')();
let R={diseños:0,aptos:0,noAptos:{},pruebasZona:0,simulacionesEnMarcha:0,verificacionesMisiones:0,
zonas:listaZonas.map(z=>({zona:z.nombre,llegadas:0,faltaMotor:0,impacto:0,combustible:0,tiempo:0})),victorias:[0,0,0,0,0],ejemplos:[null,null,null,null,null],pasos:0,incompletos:0,errores:0};
const valid=(r,id)=>{
 const a=r.a;
 if(r.fallo||r.x<r.meta)return false;
 if(id===1)return a.chasis===1&&[1,3].includes(a.cabina)&&a.carga===1&&a.ruedas===1&&a.traseras===1&&r.pico>=164.9999&&r.n===3;
 if(id===2)return a.cabina===3&&a.carga===2;
 if(id===3)return a.cabina===0&&a.carga===3&&[1,2].includes(a.ruedas)&&[1,2].includes(a.traseras)&&r.t<=120&&r.agitado>100&&r.n===5;
 if(id===4)return a.chasis===3&&a.carga===4&&a.extra===2&&r.n===6;
 return a.carga===5&&a.cabina===2
};
function comprobarDiseño(a){
 R.diseños++;
 const v=comprobar(a),h={},sum={};
 if(v.problema)R.noAptos[v.foco]=(R.noAptos[v.foco]||0)+1;else R.aptos++;
 let rescates=0;
 for(let z=1;z<=6;z++){
  const r=iniciar(a,z);R.pruebasZona++;
  if(v.problema){assert(r.fin&&r.fallo);assert(!evaluar(r,0,{}).ok);continue}
  R.simulacionesEnMarcha++;
  let pasos=0;
  while(!r.fin){
   const x=r.x,t=r.t,l=r.litros;
   paso(r);pasos++;
   if(!(r.t>t&&r.litros>=0&&r.litros<=l&&r.vel>=0&&r.vel*3.6<v.tope+.001&&r.x>=x&&r.x<=r.meta&&pasos<7300))throw Error(JSON.stringify({a,z,r}));
  }
  R.pasos+=pasos;
  const item=R.zonas[z-1];let err=r.fallo;
  if(!err){assert.equal(r.x,r.meta);item.llegadas++}
  else if(err.startsWith('Una roca'))item.impacto++;
  else if(err.startsWith('El auto'))item.faltaMotor++;
  else if(err.startsWith('Se acabó'))item.combustible++;
  else if(err.startsWith('La prueba'))item.tiempo++;
  else throw Error(err);
  for(let j=0;j<=5;j++){
    let ok=j?valid(r,j):!err;
    if(j===2){if(ok)rescates++;ok=ok&&rescates===6}
    const resp=evaluar(r,j,h);R.verificacionesMisiones++;
    if(resp.ok!==ok)throw Error(JSON.stringify({j,a,z,resp,ok}));
    if(ok&&j){sum[j]=1;if(!R.ejemplos[j-1])R.ejemplos[j-1]={diseño:{...a},zona:z}}
  }
  if(rescates)assert.equal(h[firma(a)].toString(2).replace(/0/g,'').length,rescates)
 }
 for(let j in sum)R.victorias[j-1]++;
}
function recorrer(i,a){
 if(i===claves.length)return comprobarDiseño(a);
 const k=claves[i];for(let v=0;v<catalogo[k].length;v++){a[k]=v;recorrer(i+1,a)}
 if(i===1)console.log('Diseños verificados',R.diseños)
}
for(let m=1;m<(1<<claves.length);m++){
 const a={...baseAuto};claves.forEach((k,i)=>{if(m&(1<<i))a[k]=-1});
 for(let n=1;n<=6;n++){let r=simular(a,n);assert(r.fallo&&r.fin&&r.x===0);R.incompletos++}
}
recorrer(0,{color:baseAuto.color});
assert(R.victorias.every(x=>x>0));assert.equal(R.diseños,221184);
assert.equal(R.pruebasZona,R.diseños*6);
assert.equal(R.aptos*6,R.simulacionesEnMarcha);
const samples=[baseAuto,...R.ejemplos.map(e=>e.diseño)];
let manuales=0;
for(const a of samples)for(let z=1;z<=6;z++){
 for(let f of [0,.1,.4,.7,1]){
  const r=iniciar(a,z);let i=0;
  while(!r.fin&&i<7400){paso(r,i<40?0:f,(i%136)<20);i++}
  assert(r.fin&&r.t<=360.06&&r.vel>=0&&r.litros>=0);let x=r.x;paso(r);assert.equal(r.x,x);manuales++
 }
}
R.perfilesManuales=manuales;
fs.writeFileSync(require('node:path').join(__dirname,'resultados-garaje.json'),JSON.stringify(R,null,2));console.log(JSON.stringify({...R,ejemplos:undefined}));
