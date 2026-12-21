'use strict';
// Optional generation outside the browser. The game uses only the final MP3 files.
const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const {execFileSync}=require('node:child_process');
const directory=path.join(process.env.LOCALAPPDATA,'TallerSantiago','Howard');
const originals=path.join(directory,'tomas');
const output=path.join(directory,'mezcla');
const chapterList=require('../locales/es-419/laboratory/chapters.json');
const voiceId='bIHbv24MWmeRgasZH58o', modelId='eleven_v4';
const tones=['playful','excited','surprised','curious','encouraging','warmly','excited','surprised','curious','encouraging','excited','warmly','excited'];
const cast={
 amanda:['cgSgspJ2msm6clMCkdW9',4.1,'sweet, bright, curious'],
 carmen:['pFZP5JQG7iQjIQuC4Bku',-0.4,'gentle, smiling'],
 vanessa:['EXAVITQu4vr4xnSDxMaL',0,'warm storyteller'],
 veronica:['Xb7hH8MSUJpSbSDYk0k2',0.2,'encouraging'],
 gabriela:['FGY2WhTYpPnrIDTdsKH5',0.6,'curious'],
 carlos:['nPczCjzI2devNBz1zQrb',-1.2,'deep, amused'],
 ali:['JBFqnCBsd6RMkjVDRZzb',-0.7,'warmly'],
 german:['iP95p4xoKVk53GoZ742B',0.6,'playful']
};

function run(program,args){
 return execFileSync(program,args,{windowsHide:true,encoding:'utf8',stdio:['ignore','pipe','pipe']});
}
function validate(sourceFile){
 const seconds=Number(run('ffprobe',['-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',sourceFile]));
 if(!(seconds>0.25&&seconds<35))throw Error(`Duración inesperada en ${path.basename(sourceFile)}`);
 return seconds.toFixed(2)
}
function mixTogether(sourceOrigin,destination,semitones){
 const filters=`rubberband=pitch=${Math.pow(2,semitones/12)}:formant=shifted,highpass=f=75,loudnorm=I=-17:TP=-2:LRA=9`;
 run('ffmpeg',['-nostdin','-v','error','-xerror','-y','-i',sourceOrigin,'-map_metadata','-1','-af',filters,'-ac','1','-ar','32000','-c:a','libmp3lame','-b:a','80k',destination]);
 return validate(destination)
}
async function main(){
 const mode=process.argv[2];
 if(!['--primera','--todas','--aplicar','--pistas'].includes(mode))throw Error('Usa --primera, --todas, --aplicar o --pistas.');
 const apply=mode==='--aplicar';
 for(const dir of [originals,output])fs.mkdirSync(dir,{recursive:true});
 const onlyHints=mode==='--pistas';
 const scripts=onlyHints?Object.entries(require('../src/laboratory/voice-catalog.cjs')).map(([fieldKey,{texto:text,archivo:sourceFile}])=>
  [fieldKey,text,fieldKey.startsWith('final-')?'excited':'encouraging',sourceFile]
 ):chapterList.map(([,text],i)=>[i,text,tones[i],path.join(output,i+'.mp3')]);
 const localJobs=scripts.map(([i,text,tone,destination])=>{
  const [voice,semitones,gesture]=cast[String(i).split('-')[0]]||[voiceId,2,tone];
  const marker='[neutral Latin American accent] ['+gesture+'] ';
  const options={modelId,languageCode:'es',outputFormat:'mp3_44100_128',
   text:marker+text,voiceSettings:{stability:0.5,similarityBoost:0.75}};
  const id=createHash('sha256').update(JSON.stringify([voice,options])).digest('hex');
  return {i,voz:voice,altura:semitones,opciones:options,origen:path.join(originals,id+'.mp3'),destino:destination};
 }).slice(0,mode==='--primera'?1:scripts.length).filter(t=>!onlyHints||!fs.existsSync(t.destino));
 const pendingItems=localJobs.filter(t=>!fs.existsSync(t.origen));
 if(apply&&pendingItems.length)throw Error('Hay diálogos sin generar. Ejecuta --todas primero.');
 let client;
 if(pendingItems.length){
  if(!process.env.ELEVENLABS_API_KEY)process.loadEnvFile(path.join(directory,'.env'));
  if(!process.env.ELEVENLABS_API_KEY)throw Error('Falta autorizar ElevenLabs.');
  const {ElevenLabsClient}=require(require.resolve('@elevenlabs/elevenlabs-js',{paths:[directory,__dirname]}));
  client=new ElevenLabsClient({maxRetries:0});
  const characterCount=pendingItems.reduce((n,v)=>n+v.opciones.text.length,0);
  const balance=await client.user.subscription.get();
  if(!(balance.characterLimit-balance.characterCount>=characterCount))throw Error('Créditos insuficientes para la grabación.');
  console.log(`${pendingItems.length} grabaciones nuevas, ${characterCount} créditos estimados.`);
 }
 let localNext=0;
 async function recordAudio(){
  while(localNext<localJobs.length){
   const {i,voz:voice,altura:semitones,opciones:options,origen:sourceOrigin,destino:destination}=localJobs[localNext++];
   if(!fs.existsSync(sourceOrigin)){
    const {data:audio,rawResponse}=await client.textToSpeech.convert(voice,options,{maxRetries:0}).withRawResponse();
    const spent=Number(rawResponse.headers.get('character-cost'));
    if(spent)console.log(i,spent,'créditos');
    const temporary=sourceOrigin+'.part';
    fs.writeFileSync(temporary,Buffer.from(await new Response(audio).arrayBuffer()));
    validate(temporary);fs.renameSync(temporary,sourceOrigin);
   }
   fs.mkdirSync(path.dirname(destination),{recursive:true});
   const temporary=destination+'.tmp.mp3';
   const seconds=mixTogether(sourceOrigin,temporary,semitones);
   fs.renameSync(temporary,destination);
   console.log(`Voz ${i} · ${seconds} s`);
  }
 }
 await Promise.all(Array.from({length:3},recordAudio));
 if(apply){
  const folder=path.join(__dirname,'../assets/audio/voces');
  for(const {i,destino:destination} of localJobs)fs.copyFileSync(destination,path.join(folder,i+'.mp3'));
 }
}
module.exports={reparto:cast,mezclar:mixTogether,validar:validate,ejecutar:run};
if(require.main===module)main().catch(error=>{
 console.error(error.statusCode?'ElevenLabs respondió '+error.statusCode+' · '+(error.body?.detail?.status||''):error.message.replace(/sk_[A-Za-z0-9_-]+/g,'[privado]'));
 process.exitCode=1
});
