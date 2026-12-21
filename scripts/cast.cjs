'use strict';
// Record each actor's dialogue by scene in a single voice session.
// Only the MP3 files ship with the game. Keep the key and full takes outside the project.
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const dir=path.join(process.env.LOCALAPPDATA,'TallerSantiago','Howard');
const cache=path.join(dir,'tomas-guion');
const cues=require('../src/laboratory/voice-catalog.cjs'),{reparto:cast}=require('./narrate-elevenlabs.cjs');
const separator='\n[pause]\n';
const groups=[];
for(const [actor,[voice,semitones,guideActor]] of Object.entries(cast)){
 const phrases=Object.entries(cues).filter(([k])=>k.split('-')[0]===actor).map(([fieldKey,{texto:text,archivo:sourceFile}])=>({clave:fieldKey,texto:text,archivo:sourceFile}));
 const marker='[neutral Latin American accent] ['+guideActor+'] ';
 for(let i=0;i<phrases.length;){
  const itemList=[];let length=marker.length;
  while(i<phrases.length&&length+phrases[i].texto.length<=765&&itemList.length<10){
   const f=phrases[i++];itemList.push(f);length+=f.texto.length+separator.length;
  }
  if(!itemList.length)throw Error('Demasiado texto');
  const options={modelId:'eleven_v4',languageCode:'es',outputFormat:'mp3_44100_128',text:marker+itemList.map(f=>f.texto).join(separator),voiceSettings:{stability:.5,similarityBoost:.75}};
  groups.push({actor,voz:voice,altura:semitones,lista:itemList,opciones:options})
 }
}

const identify=({voz:voice,opciones:options})=>crypto.createHash('sha256').update(JSON.stringify([voice,options])).digest('hex');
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
 const costEstimated=l=>Math.ceil(l.opciones.text.length*.4);
 if(available<queue.reduce((t,g)=>t+costEstimated(g),0))throw Error('Saldo insuficiente para el reparto');
 async function session(){
  while(queue.length){
   const g=queue.shift(),{voz:voice,opciones:options}=g;
   if(available<options.text.length)throw Error('Revisar saldo de ElevenLabs.');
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
   fs.writeFileSync(sourceFile(g,'json'),JSON.stringify({id:identify(g),alignment,coste:cost}));
   console.log(g.actor,g.lista.length,cost);
  }
 }
 const results=await Promise.allSettled(Array.from({length:3},session));
 for(const x of results)if(x.status==='rejected')throw x.reason;
}
module.exports={grupos:groups,archivo:sourceFile,grabar:recordAudio};
if(require.main===module&&process.argv[2]==='--grabar')recordAudio().catch(e=>{
 console.error(e.statusCode||e.name,e.body?.detail?.status||'Revisar las sesiones incompletas');process.exitCode=1
});
