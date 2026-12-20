'use strict';
// El alineamiento da la posición aproximada de cada pausa. Buscamos el silencio
// más cercano y conservamos espacio a ambos lados de las palabras.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {grupos,archivo}=require('./reparto.cjs'),{validar}=require('./narrar-elevenlabs.cjs');
const mezcla=path.join(process.env.LOCALAPPDATA,'TallerSantiago','Howard','mezcla-dialogos');
const hz=32000;
function ejecutar(args,input){
 return execFileSync('ffmpeg',['-nostdin','-loglevel','error','-y',...args],{windowsHide:true,input,maxBuffer:32*1024*1024})
}
function cortar(g){
 const pista=archivo(g,'mp3'),a=JSON.parse(fs.readFileSync(archivo(g,'json'),'utf8')).alignment;
 if(!a||a.characters.join('')!==g.opciones.text)throw Error('Alineación inválida en '+g.lista[0].clave);
 const pcm=ejecutar(['-i',pista,'-ac','1','-ar',String(hz),'-f','s16le','pipe:1']);
 const nivel=[];
 for(let pos=0;pos<pcm.length;pos+=640){
  let potencia=0;
  for(let i=pos;i<Math.min(pos+640,pcm.length);i+=2)potencia+=pcm.readInt16LE(i)**2;
  nivel.push(Math.sqrt(potencia/320))
 }
 const tiempos=[0],letras=a.characters.join('');
 let cursor=0;
 for(const f of g.lista){
  const i=letras.indexOf(f.texto,cursor);
  if(i<0)throw Error('Falta texto '+f.clave);
  if(cursor){
   const fin=a.characterStartTimesSeconds[cursor-1];
   const inicio=a.characterStartTimesSeconds[i];
   const medio=Math.round(100*Math.min((fin+inicio)/2,inicio-.27));
   let corte=medio,minimo=Infinity;
   for(let j=Math.round(100*fin)-42;j<=Math.round(100*inicio)+9;j++){
    const costo=Math.max(...nivel.slice(j-9,j+9))+.35*Math.abs(j-medio);
    if(costo<minimo){corte=j;minimo=costo}
   }
   if(minimo>120)console.warn('Comprobar pausa',f.clave,corte/100,Math.round(minimo));
   tiempos.push(corte);
  }
  cursor=i+f.texto.length;
 }
 tiempos.push(nivel.length);
 const filtros=`rubberband=pitch=${2**(g.altura/12)}:formant=shifted,highpass=f=75,loudnorm=I=-17:TP=-2:LRA=9`;
 g.lista.forEach((f,i)=>{
  let desde=tiempos[i],hasta=tiempos[i+1];
  while(desde<hasta-10&&nivel[desde]<100)desde++;
  while(hasta>desde+10&&nivel[hasta-1]<100)hasta--;
  desde=Math.max(tiempos[i],desde-12);
  hasta=Math.min(tiempos[i+1],hasta+16);
  const destino=path.join(mezcla,path.basename(f.archivo));
  ejecutar(['-f','s16le','-ar',String(hz),'-ac','1','-i','pipe:0','-af',filtros,'-map_metadata','-1','-ar',String(hz),'-b:a','80k',destino],pcm.subarray(desde*640,hasta*640));
  validar(destino)
 });
 fs.writeFileSync(archivo(g,'mezclado'),JSON.stringify(g.lista.map(t=>t.clave)));
}
const faltan=g=>!fs.existsSync(archivo(g,'mezclado'))||g.lista.some(t=>!fs.existsSync(path.join(mezcla,path.basename(t.archivo))));
function mezclar(){
 fs.mkdirSync(mezcla,{recursive:true});
 for(const g of grupos)if(faltan(g)&&fs.existsSync(archivo(g,'json')))cortar(g);
 const pendientes=grupos.filter(faltan);
 console.log(grupos.length-pendientes.length,'de',grupos.length,'sesiones mezcladas');
 if(process.argv.includes('--aplicar')){
  if(pendientes.length)throw Error('El reparto está incompleto.');
  for(const {lista} of grupos)for(const f of lista)fs.copyFileSync(path.join(mezcla,path.basename(f.archivo)),f.archivo)
 }
}
mezclar()
