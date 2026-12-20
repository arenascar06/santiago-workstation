'use strict';
// PW_PATH, EDGE_PATH y FFMPEG pueden señalar las herramientas locales de producción.
// Ejecutar node scripts/intro/render-historia.cjs cielo|tren|tinta [salida.mp4]
const {chromium}=require(process.env.PW_PATH||'playwright');
const {execFileSync,spawn}=require('node:child_process'),{once}=require('node:events');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const root=path.resolve(__dirname,'../..'),archivo=n=>path.resolve(root,n);
const leer=(n,modo='utf8')=>fs.readFileSync(archivo(n),modo);
const titulos={cielo:'El cielo de bolsillo',tren:'El tren de papel',tinta:'La ciudad de tinta'};
const id=process.argv[2];
if(!Object.hasOwn(titulos,id))throw Error('Indica cielo, tren o tinta');
const salida=process.argv[3]?path.resolve(process.argv[3]):archivo('assets/video/'+id+'.mp4');
const {musica,personajes,voces,duracion}=require('./sonido-'+id+'.cjs');
const ffmpeg=process.env.FFMPEG||'ffmpeg',fps=24,frecuencia=44100;
function bandaSonora(){
 const pista=new Float32Array(duracion*frecuencia),tau=2*Math.PI;
 const hz=n=>440*2**((n-69)/12);
 function agregar(inicio,duracion,muestra){
  const corte=Math.min(duracion*frecuencia,pista.length-Math.round(inicio*frecuencia));
  for(let i=0,pos=Math.round(inicio*frecuencia);i<corte;i++)pista[pos+i]+=muestra(i/frecuencia,i)
 }
 function nota(inicio,n,largo,vol,metal=false){
  const w=tau*hz(n);
  agregar(inicio,largo,t=>{
   const a=Math.min(1,180*t,(largo-t)*26)*Math.exp(-4.6*t/largo);
   return vol*a*(Math.sin(w*t)+.29*Math.sin(2*w*t)+.17*Math.sin((metal?3.98:3)*w*t))
  })
 }
 musica({agregar,nota,frecuencia,duracion});
 const carpeta=archivo('assets/audio/voces/pistas');
 for(const [inicio,id] of voces){
  const nombres=fs.readdirSync(carpeta).filter(f=>f.replace(/-[a-f0-9]{10}\.mp3$/,'')===id);
  if(nombres.length!==1)throw Error('Revisar la grabación de '+id);
  const sonido=execFileSync(ffmpeg,['-v','error','-i',path.join(carpeta,nombres[0]),'-ac','1','-ar',String(frecuencia),'-f','s16le','pipe:1'],{windowsHide:true,maxBuffer:2**22});
  agregar(inicio,sonido.length/(2*frecuencia),(_,i)=>sonido.readInt16LE(2*i)/32768)
 }
 const mezcla=Buffer.alloc(pista.length*2);
 pista.forEach((s,i)=>mezcla.writeInt16LE(Math.round(Math.tanh(1.11*s)*31000*Math.min(1,(pista.length-i)/(frecuencia*.72))),i*2));
 return mezcla
}

async function producir(){
 const lab=leer('src/laboratorio/lab.js');
 const personaje=lab.slice(lab.indexOf('function dibujarSantiago'),lab.indexOf('const estaciones='))
  .replace('setTransform(1,0,0,1','setTransform(3,0,0,3');
 const navegador=await chromium.launch(process.env.EDGE_PATH?{executablePath:process.env.EDGE_PATH}:{channel:'msedge'});
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'intro-'+id+'-')),pcm=path.join(tmp,'cielo.raw');
 let encoder;
 try{
  const pagina=await navegador.newPage({offline:true});
  await pagina.setContent('<canvas id="santiago" width="492" height="612"></canvas><canvas id="pelicula" width="960" height="540"></canvas>');
  await pagina.addScriptTag({content:['const $=id=>document.getElementById(id);',personaje,leer('src/laboratorio/personajes.js'),leer('scripts/intro/'+id+'.js'),'const dibujarCuadro=cuadro'+id[0].toUpperCase()+id.slice(1)+';'].join('\n')});
  await pagina.evaluate(async ({fondo,personajes})=>{
   const recursos={},cine=$('pelicula'),ctx=cine.getContext('2d',{alpha:false,willReadFrequently:true});
   async function imagen(id,src){const img=new Image();img.src=src;await img.decode();recursos[id]=img}
   await imagen('lab','data:image/png;base64,'+fondo);
   for(const id of personajes)for(const ojos of [0,1])for(const boca of [0,1]){
    if(!Object.hasOwn(repartoTaller,id))throw Error('Revisa el nombre de '+id);
    let svg=retratoInvitado(id).replace('width="100%"','width="540" height="600"');
    if(ojos)svg=svg.replaceAll('class="ojoInv"','class="ojoInv" transform="translate(0 82) scale(1 .07)"');
    if(boca)svg=svg.replace('class="bocaCerrada"','class="bocaCerrada" visibility="hidden"').replace('display:none','display:inline');
    await imagen(id+ojos+boca,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg))
   }
   window.dibujar=t=>{dibujarCuadro(ctx,recursos,t);return cine.toDataURL('image/jpeg',.97).split(',')[1]}
  },{personajes,fondo:leer('assets/imagenes/laboratorio/fondo.png','base64')});
  fs.writeFileSync(pcm,bandaSonora());
  encoder=spawn(ffmpeg,['-nostdin','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0',
   '-f','s16le','-ar',String(frecuencia),'-ac','1','-i',pcm,'-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
   '-c:v','libx264','-crf','23','-preset','medium','-threads','4','-g','48','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
   '-c:a','aac','-b:a','112k','-movflags','+faststart','-metadata','title='+titulos[id],salida],
  {windowsHide:true,stdio:['pipe','ignore','inherit']});
  const fin=once(encoder,'close');
  let fallo;encoder.stdin.on('error',err=>fallo=err);
  for(let i=0;i<fps*duracion;i++){
   const cuadro=await pagina.evaluate(t=>window.dibujar(t),i/fps);
   if(fallo)throw fallo;
   if(!encoder.stdin.write(Buffer.from(cuadro,'base64')))await once(encoder.stdin,'drain')
  }
  encoder.stdin.end();
  const [codigo]=await fin;
  if(codigo)throw Error('Error de FFmpeg '+codigo);
  console.log(salida,fs.statSync(salida).size,'bytes')
 }finally{
  if(encoder&&encoder.exitCode===null)encoder.kill();
  await navegador.close();
  if(fs.existsSync(pcm))fs.unlinkSync(pcm);
  fs.rmdirSync(tmp)
 }
}
producir().catch(err=>{console.error(err);process.exitCode=1});
