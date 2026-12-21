'use strict';
// Alignment gives the approximate position of each pause. Find the nearest
// silence and leave room on both sides of the words.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {grupos:groups,archivo:sourceFile}=require('./cast.cjs'),{validar:validate}=require('./narrate-elevenlabs.cjs');
const mix=path.join(process.env.LOCALAPPDATA,'TallerSantiago','Howard','mezcla-dialogos');
const hz=32000;
function run(args,input){
 return execFileSync('ffmpeg',['-nostdin','-loglevel','error','-y',...args],{windowsHide:true,input,maxBuffer:32*1024*1024})
}
function cutOff(g){
 const localHint=sourceFile(g,'mp3'),a=JSON.parse(fs.readFileSync(sourceFile(g,'json'),'utf8')).alignment;
 if(!a||a.characters.join('')!==g.opciones.text)throw Error('Alineación inválida en '+g.lista[0].clave);
 const pcm=run(['-i',localHint,'-ac','1','-ar',String(hz),'-f','s16le','pipe:1']);
 const level=[];
 for(let pos=0;pos<pcm.length;pos+=640){
  let power=0;
  for(let i=pos;i<Math.min(pos+640,pcm.length);i+=2)power+=pcm.readInt16LE(i)**2;
  level.push(Math.sqrt(power/320))
 }
 const times=[0],letters=a.characters.join('');
 let cursor=0;
 for(const f of g.lista){
  const i=letters.indexOf(f.texto,cursor);
  if(i<0)throw Error('Falta texto '+f.clave);
  if(cursor){
   const end=a.characterStartTimesSeconds[cursor-1];
   const startPoint=a.characterStartTimesSeconds[i];
   const middle=Math.round(100*Math.min((end+startPoint)/2,startPoint-.27));
   let cut=middle,minimum=Infinity;
   for(let j=Math.round(100*end)-42;j<=Math.round(100*startPoint)+9;j++){
    const price=Math.max(...level.slice(j-9,j+9))+.35*Math.abs(j-middle);
    if(price<minimum){cut=j;minimum=price}
   }
   if(minimum>120)console.warn('Comprobar pausa',f.clave,cut/100,Math.round(minimum));
   times.push(cut);
  }
  cursor=i+f.texto.length;
 }
 times.push(level.length);
 const filters=`rubberband=pitch=${2**(g.altura/12)}:formant=shifted,highpass=f=75,loudnorm=I=-17:TP=-2:LRA=9`;
 g.lista.forEach((f,i)=>{
  let from=times[i],until=times[i+1];
  while(from<until-10&&level[from]<100)from++;
  while(until>from+10&&level[until-1]<100)until--;
  from=Math.max(times[i],from-12);
  until=Math.min(times[i+1],until+16);
  const destination=path.join(mix,path.basename(f.archivo));
  run(['-f','s16le','-ar',String(hz),'-ac','1','-i','pipe:0','-af',filters,'-map_metadata','-1','-ar',String(hz),'-b:a','80k',destination],pcm.subarray(from*640,until*640));
  validate(destination)
 });
 fs.writeFileSync(sourceFile(g,'mezclado'),JSON.stringify(g.lista.map(t=>t.clave)));
}
const missingCount=g=>!fs.existsSync(sourceFile(g,'mezclado'))||g.lista.some(t=>!fs.existsSync(path.join(mix,path.basename(t.archivo))));
function mixTogether(){
 fs.mkdirSync(mix,{recursive:true});
 for(const g of groups)if(missingCount(g)&&fs.existsSync(sourceFile(g,'json')))cutOff(g);
 const pendingItems=groups.filter(missingCount);
 console.log(groups.length-pendingItems.length,'de',groups.length,'sesiones mezcladas');
 if(process.argv.includes('--aplicar')){
  if(pendingItems.length)throw Error('El reparto está incompleto.');
  for(const {lista:itemList} of groups)for(const f of itemList)fs.copyFileSync(path.join(mix,path.basename(f.archivo)),f.archivo)
 }
}
mixTogether()
