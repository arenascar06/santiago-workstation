'use strict';
// Alignment gives the approximate position of each pause. Find the nearest
// silence and leave room on both sides of the words.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {groups,sourceFile}=require('./cast.cjs'),{validate}=require('./narrate-elevenlabs.cjs');
const mix=path.join(process.env.LOCALAPPDATA,'TallerSantiago','Howard','mezcla-dialogos');
const hz=32000;
function run(args,input){
 return execFileSync('ffmpeg',['-nostdin','-loglevel','error','-y',...args],{windowsHide:true,input,maxBuffer:32*1024*1024})
}
function cutOff(g){
 const localHint=sourceFile(g,'mp3'),a=JSON.parse(fs.readFileSync(sourceFile(g,'json'),'utf8')).alignment;
 if(!a||a.characters.join('')!==g.options.text)throw Error('Invalid alignment in '+g.lines[0].id);
 const pcm=run(['-i',localHint,'-ac','1','-ar',String(hz),'-f','s16le','pipe:1']);
 const level=[];
 for(let pos=0;pos<pcm.length;pos+=640){
  let power=0;
  for(let i=pos;i<Math.min(pos+640,pcm.length);i+=2)power+=pcm.readInt16LE(i)**2;
  level.push(Math.sqrt(power/320))
 }
 const times=[0],letters=a.characters.join('');
 let cursor=0;
 for(const f of g.lines){
  const i=letters.indexOf(f.text,cursor);
  if(i<0)throw Error('Missing text for '+f.id);
  if(cursor){
   const end=a.characterStartTimesSeconds[cursor-1];
   const startPoint=a.characterStartTimesSeconds[i];
   const middle=Math.round(100*Math.min((end+startPoint)/2,startPoint-.27));
   let cut=middle,minimum=Infinity;
   for(let j=Math.round(100*end)-42;j<=Math.round(100*startPoint)+9;j++){
    const price=Math.max(...level.slice(j-9,j+9))+.35*Math.abs(j-middle);
    if(price<minimum){cut=j;minimum=price}
   }
   if(minimum>120)console.warn('Check pause',f.id,cut/100,Math.round(minimum));
   times.push(cut);
  }
  cursor=i+f.text.length;
 }
 times.push(level.length);
 const filters=`rubberband=pitch=${2**(g.semitones/12)}:formant=shifted,highpass=f=75,loudnorm=I=-17:TP=-2:LRA=9`;
 g.lines.forEach((f,i)=>{
  let from=times[i],until=times[i+1];
  while(from<until-10&&level[from]<100)from++;
  while(until>from+10&&level[until-1]<100)until--;
  from=Math.max(times[i],from-12);
  until=Math.min(times[i+1],until+16);
  const destination=path.join(mix,path.basename(f.file));
  run(['-f','s16le','-ar',String(hz),'-ac','1','-i','pipe:0','-af',filters,'-map_metadata','-1','-ar',String(hz),'-b:a','80k',destination],pcm.subarray(from*640,until*640));
  validate(destination)
 });
 fs.writeFileSync(sourceFile(g,'mezclado'),JSON.stringify(g.lines.map(t=>t.id)));
}
const missingCount=g=>!fs.existsSync(sourceFile(g,'mezclado'))||g.lines.some(t=>!fs.existsSync(path.join(mix,path.basename(t.file))));
function mixTogether(){
 fs.mkdirSync(mix,{recursive:true});
 for(const g of groups)if(missingCount(g)&&fs.existsSync(sourceFile(g,'json')))cutOff(g);
 const pendingItems=groups.filter(missingCount);
 console.log(groups.length-pendingItems.length,'of',groups.length,'sessions mixed');
 if(process.argv.includes('--aplicar')){
  if(pendingItems.length)throw Error('Some cast recordings are missing.');
  for(const {lines} of groups)for(const f of lines)fs.copyFileSync(path.join(mix,path.basename(f.file)),f.file)
 }
}
mixTogether()
