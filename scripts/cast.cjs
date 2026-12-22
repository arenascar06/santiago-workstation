'use strict';
// Record each actor's dialogue by scene in a single voice session.
// Only the MP3 files ship with the game. Keep the key and full takes outside the project.
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const dir=path.join(process.env.LOCALAPPDATA,'TallerSantiago','Howard');
const cache=path.join(dir,'tomas-guion');
const cues=require('../src/laboratory/voice-catalog.cjs'),{cast}=require('./narrate-elevenlabs.cjs');
const separator='\n[pause]\n';
const groups=[];
for(const [actor,[voice,semitones,guideActor]] of Object.entries(cast)){
 const phrases=Object.entries(cues).filter(([k])=>k.split('-')[0]===actor).map(([id,{text,file}])=>({id,text,file}));
 const marker='[neutral Latin American accent] ['+guideActor+'] ';
 for(let i=0;i<phrases.length;){
  const lines=[];let length=marker.length;
  while(i<phrases.length&&length+phrases[i].text.length<=765&&lines.length<10){
   const f=phrases[i++];lines.push(f);length+=f.text.length+separator.length;
  }
  if(!lines.length)throw Error('The dialogue exceeds the text limit.');
  const options={modelId:'eleven_v4',languageCode:'es',outputFormat:'mp3_44100_128',text:marker+lines.map(f=>f.text).join(separator),voiceSettings:{stability:.5,similarityBoost:.75}};
  groups.push({actor,voice,semitones,lines,options})
 }
}

const identify=({voice,options})=>crypto.createHash('sha256').update(JSON.stringify([voice,options])).digest('hex');
function sourceFile(g,ext){return path.join(cache,identify(g)+'.'+ext)}
async function recordAudio(){
 fs.mkdirSync(cache,{recursive:true});
 const queue=groups.filter(g=>!fs.existsSync(sourceFile(g,'json'))||!fs.existsSync(sourceFile(g,'mp3')));
 if(!queue.length)return;
 if(!process.env.ELEVENLABS_API_KEY)process.loadEnvFile(path.join(dir,'.env'));
 const {ElevenLabsClient}=require(require.resolve('@elevenlabs/elevenlabs-js',{paths:[dir,__dirname]}));
 const client=new ElevenLabsClient({maxRetries:0});
 const balance=await client.user.subscription.get();
 let available=balance.characterLimit-balance.characterCount;
 const costEstimated=l=>Math.ceil(l.options.text.length*.4);
 if(available<queue.reduce((t,g)=>t+costEstimated(g),0))throw Error('Not enough credits to record the cast.');
 async function session(){
  while(queue.length){
   const g=queue.shift(),{voice,options}=g;
   if(available<options.text.length)throw Error('Check the ElevenLabs credit balance.');
   available-=costEstimated(g);
   let answer;
   for(let i=0;i<5;i++){
    try{
     answer=await client.textToSpeech.convertWithTimestamps(voice,options,{maxRetries:0,timeoutInSeconds:150}).withRawResponse();
     break
    }catch(e){
     if(e.statusCode!==429||i===4)throw e;
     await new Promise(r=>setTimeout(r,9000*(i+1)))
    }
   }
   const {data:{audioBase64,alignment},rawResponse}=answer;
   const cost=Number(rawResponse.headers.get('character-cost'))||costEstimated(g);
   available+=costEstimated(g)-cost;
   fs.writeFileSync(sourceFile(g,'mp3'),Buffer.from(audioBase64,'base64'));
   // Keep the existing recording metadata schema for previously cached sessions.
   fs.writeFileSync(sourceFile(g,'json'),JSON.stringify({id:identify(g),alignment,coste:cost}));
   console.log(g.actor,g.lines.length,cost);
  }
 }
 const results=await Promise.allSettled(Array.from({length:3},session));
 for(const x of results)if(x.status==='rejected')throw x.reason;
}
module.exports={groups,sourceFile,recordAudio};
if(require.main===module&&process.argv[2]==='--grabar')recordAudio().catch(e=>{
 console.error(e.statusCode||e.name,e.body?.detail?.status||'Check the incomplete recording sessions.');process.exitCode=1
});
