'use strict';
// Generación opcional fuera del navegador. El juego solo usa los MP3 finales.
const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const {execFileSync}=require('node:child_process');
const directorio=path.join(process.env.LOCALAPPDATA,'TallerSantiago','Howard');
const originales=path.join(directorio,'tomas');
const salida=path.join(directorio,'mezcla');
const capitulos=require('../src/laboratorio/capitulos.json');
const voiceId='bIHbv24MWmeRgasZH58o', modelId='eleven_v4';
const tonos=['playful','excited','surprised','curious','encouraging','warmly','excited','surprised','curious','encouraging','excited','warmly','excited'];
const reparto={
 amanda:['cgSgspJ2msm6clMCkdW9',4.1,'sweet, bright, curious'],
 carmen:['pFZP5JQG7iQjIQuC4Bku',-0.4,'gentle, smiling'],
 vanessa:['EXAVITQu4vr4xnSDxMaL',0,'warm storyteller'],
 veronica:['Xb7hH8MSUJpSbSDYk0k2',0.2,'encouraging'],
 gabriela:['FGY2WhTYpPnrIDTdsKH5',0.6,'curious'],
 carlos:['nPczCjzI2devNBz1zQrb',-1.2,'deep, amused'],
 ali:['JBFqnCBsd6RMkjVDRZzb',-0.7,'warmly'],
 german:['iP95p4xoKVk53GoZ742B',0.6,'playful']
};

function ejecutar(programa,args){
 return execFileSync(programa,args,{windowsHide:true,encoding:'utf8',stdio:['ignore','pipe','pipe']});
}
function validar(archivo){
 const segundos=Number(ejecutar('ffprobe',['-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',archivo]));
 if(!(segundos>0.25&&segundos<30))throw Error(`Duración inesperada en ${path.basename(archivo)}`);
 return segundos.toFixed(2)
}
function mezclar(origen,destino,semitonos){
 const filtros=`rubberband=pitch=${Math.pow(2,semitonos/12)}:formant=shifted,highpass=f=75,loudnorm=I=-17:TP=-2:LRA=9`;
 ejecutar('ffmpeg',['-nostdin','-v','error','-xerror','-y','-i',origen,'-map_metadata','-1','-af',filtros,'-ac','1','-ar','32000','-c:a','libmp3lame','-b:a','80k',destino]);
 return validar(destino)
}
async function main(){
 const modo=process.argv[2];
 if(!['--primera','--todas','--aplicar','--pistas'].includes(modo))throw Error('Usa --primera, --todas, --aplicar o --pistas.');
 const aplicar=modo==='--aplicar';
 for(const dir of [originales,salida])fs.mkdirSync(dir,{recursive:true});
 const soloPistas=modo==='--pistas';
 const guiones=soloPistas?Object.entries(require('../src/laboratorio/catalogo-pistas.cjs')).map(([clave,{texto,archivo}])=>
  [clave,texto,clave.startsWith('final-')?'excited':'encouraging',archivo]
 ):capitulos.map(([,texto],i)=>[i,texto,tonos[i],path.join(salida,i+'.mp3')]);
 const trabajos=guiones.map(([i,texto,tono,destino])=>{
  const [voz,altura,gesto]=reparto[String(i).split('-')[0]]||[voiceId,2,tono];
  const marca=/^(tren|tinta)-/.test(i)?'[Latin American accent] ':'[neutral Latin American accent] ['+gesto+'] ';
  const breve=String(i).includes('-voz-')&&!String(i).startsWith('howard-');
  const opciones=breve?{modelId:'eleven_flash_v2_5',languageCode:'es',outputFormat:'mp3_44100_128',
   text:texto,voiceSettings:{stability:0.53,similarityBoost:0.75}}:{modelId,languageCode:'es',outputFormat:'mp3_44100_128',
   text:marca+texto,voiceSettings:{stability:0.5,similarityBoost:0.75}};
  const id=createHash('sha256').update(JSON.stringify([voz,opciones])).digest('hex');
  return {i,voz,altura,opciones,origen:path.join(originales,id+'.mp3'),destino};
 }).slice(0,modo==='--primera'?1:guiones.length).filter(t=>!soloPistas||!fs.existsSync(t.destino));
 const pendientes=trabajos.filter(t=>!fs.existsSync(t.origen));
 if(aplicar&&pendientes.length)throw Error('Hay diálogos sin generar. Ejecuta --todas primero.');
 let client;
 if(pendientes.length){
  if(!process.env.ELEVENLABS_API_KEY)process.loadEnvFile(path.join(directorio,'.env'));
  if(!process.env.ELEVENLABS_API_KEY)throw Error('Falta autorizar ElevenLabs.');
  const {ElevenLabsClient}=require(require.resolve('@elevenlabs/elevenlabs-js',{paths:[directorio,__dirname]}));
  client=new ElevenLabsClient({maxRetries:0});
  const caracteres=pendientes.reduce((n,v)=>n+Math.ceil(v.opciones.text.length*(v.opciones.modelId==='eleven_flash_v2_5'?.5:1)),0);
  const saldo=await client.user.subscription.get();
  if(!(saldo.characterLimit-saldo.characterCount>=caracteres))throw Error('Créditos insuficientes para la grabación.');
  console.log(`${pendientes.length} grabaciones nuevas, ${caracteres} créditos estimados.`);
 }
 let siguiente=0;
 async function grabar(){
  while(siguiente<trabajos.length){
   const {i,voz,altura,opciones,origen,destino}=trabajos[siguiente++];
   if(!fs.existsSync(origen)){
    const {data:audio,rawResponse}=await client.textToSpeech.convert(voz,opciones,{maxRetries:0}).withRawResponse();
    const gasto=Number(rawResponse.headers.get('character-cost'));
    if(gasto)console.log(i,gasto,'créditos');
    const temporal=origen+'.part';
    fs.writeFileSync(temporal,Buffer.from(await new Response(audio).arrayBuffer()));
    validar(temporal);fs.renameSync(temporal,origen);
   }
   fs.mkdirSync(path.dirname(destino),{recursive:true});
   const temporal=destino+'.tmp.mp3';
   const segundos=mezclar(origen,temporal,altura);
   fs.renameSync(temporal,destino);
   console.log(`Voz ${i} · ${segundos} s`);
  }
 }
 await Promise.all(Array.from({length:3},grabar));
 if(aplicar){
  const carpeta=path.join(__dirname,'../assets/audio/voces');
  for(const {i,destino} of trabajos)fs.copyFileSync(destino,path.join(carpeta,i+'.mp3'));
 }
}
main().catch(error=>{
 console.error(error.statusCode?'ElevenLabs respondió '+error.statusCode+' · '+(error.body?.detail?.status||''):error.message.replace(/sk_[A-Za-z0-9_-]+/g,'[privado]'));
 process.exitCode=1
});
