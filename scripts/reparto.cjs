'use strict';
// Se produce el diálogo de cada actor por escenas, en una sola sesión de voz.
// El juego recibe solo los MP3. La clave y las tomas completas quedan fuera del proyecto.
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const dir=path.join(process.env.LOCALAPPDATA,'TallerSantiago','Howard');
const cache=path.join(dir,'tomas-guion');
const pistas=require('../src/laboratorio/catalogo-pistas.cjs'),{reparto}=require('./narrar-elevenlabs.cjs');
const separador='\n[pause]\n';
const grupos=[];
for(const [actor,[voz,altura,guiar]] of Object.entries(reparto)){
 const frases=Object.entries(pistas).filter(([k])=>k.split('-')[0]===actor).map(([clave,{texto,archivo}])=>({clave,texto,archivo}));
 const marca='[neutral Latin American accent] ['+guiar+'] ';
 for(let i=0;i<frases.length;){
  const lista=[];let longitud=marca.length;
  while(i<frases.length&&longitud+frases[i].texto.length<=765&&lista.length<10){
   const f=frases[i++];lista.push(f);longitud+=f.texto.length+separador.length;
  }
  if(!lista.length)throw Error('Demasiado texto');
  const opciones={modelId:'eleven_v4',languageCode:'es',outputFormat:'mp3_44100_128',text:marca+lista.map(f=>f.texto).join(separador),voiceSettings:{stability:.5,similarityBoost:.75}};
  grupos.push({actor,voz,altura,lista,opciones})
 }
}

const identificar=({voz,opciones})=>crypto.createHash('sha256').update(JSON.stringify([voz,opciones])).digest('hex');
function archivo(g,ext){return path.join(cache,identificar(g)+'.'+ext)}
async function grabar(){
 fs.mkdirSync(cache,{recursive:true});
 const cola=grupos.filter(g=>!fs.existsSync(archivo(g,'json'))||!fs.existsSync(archivo(g,'mp3')));
 if(!cola.length)return;
 if(!process.env.ELEVENLABS_API_KEY)process.loadEnvFile(path.join(dir,'.env'));
 const {ElevenLabsClient}=require(require.resolve('@elevenlabs/elevenlabs-js',{paths:[dir,__dirname]}));
 const client=new ElevenLabsClient({maxRetries:0});
 const saldo=await client.user.subscription.get();
 let disponible=saldo.characterLimit-saldo.characterCount;
 const costeEstimado=l=>Math.ceil(l.opciones.text.length*.4);
 if(disponible<cola.reduce((t,g)=>t+costeEstimado(g),0))throw Error('Saldo insuficiente para el reparto');
 async function sesion(){
  while(cola.length){
   const g=cola.shift(),{voz,opciones}=g;
   if(disponible<opciones.text.length)throw Error('Revisar saldo de ElevenLabs.');
   disponible-=costeEstimado(g);
   let respuesta;
   for(let i=0;i<5;i++){
    try{
     respuesta=await client.textToSpeech.convertWithTimestamps(voz,opciones,{maxRetries:0,timeoutInSeconds:150}).withRawResponse();
     break
    }catch(e){
     if(e.statusCode!==429||i===4)throw e;
     await new Promise(r=>setTimeout(r,9000*(i+1)))
    }
   }
   const {data:{audioBase64,alignment},rawResponse}=respuesta;
   const coste=Number(rawResponse.headers.get('character-cost'))||costeEstimado(g);
   disponible+=costeEstimado(g)-coste;
   fs.writeFileSync(archivo(g,'mp3'),Buffer.from(audioBase64,'base64'));
   fs.writeFileSync(archivo(g,'json'),JSON.stringify({id:identificar(g),alignment,coste}));
   console.log(g.actor,g.lista.length,coste);
  }
 }
 const resultados=await Promise.allSettled(Array.from({length:3},sesion));
 for(const x of resultados)if(x.status==='rejected')throw x.reason;
}
module.exports={grupos,archivo,grabar};
if(require.main===module&&process.argv[2]==='--grabar')grabar().catch(e=>{
 console.error(e.statusCode||e.name,e.body?.detail?.status||'Revisar las sesiones incompletas');process.exitCode=1
});
