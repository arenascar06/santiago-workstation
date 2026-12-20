'use strict';
// Generar con Node, Edge y FFmpeg. No se requieren en la laptop del jugador.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawn,execFileSync}=require('node:child_process'),{once}=require('node:events');
const {chromium}=require(process.env.PW_PATH||'playwright');
const ruta=path.resolve(process.argv[2]||'Trailer-Santiago.mp4');
const leer=(nombre,modo='utf8')=>fs.readFileSync(path.resolve(__dirname,nombre),modo);
const fps=24;
async function render(){
 const juego=leer('../../src/laboratorio/lab.js');
 const dibujo=juego.slice(juego.indexOf('function dibujarSantiago'),juego.indexOf('const estaciones='));
 const navegador=await chromium.launch(process.env.EDGE_PATH?{executablePath:process.env.EDGE_PATH}:{channel:'msedge'});
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'intro-santiago-'));
 let encoder;
 try{
  const pagina=await navegador.newPage({offline:true});
  await pagina.setContent('<canvas width="164" height="204" id="santiago"></canvas><canvas id="cine" width="1920" height="1080"></canvas>');
  await pagina.addScriptTag({content:['const $=id=>document.getElementById(id);',dibujo,leer('conduccion.js'),leer('trailer.js')].join('\n')});
  await pagina.evaluate(async src=>{
   const lab=new Image();lab.src=src;await lab.decode();
   const cine=$('cine'),ctx=cine.getContext('2d',{alpha:false,willReadFrequently:true});
   window.fotograma=t=>{
    ctx.setTransform(1920/1366,0,0,1080/768,0,0);
    escenaIntro(ctx,{lab},t);
    return cine.toDataURL('image/jpeg',.97).split(',')[1]
   }
  },'data:image/png;base64,'+leer('../../assets/imagenes/laboratorio/fondo.png','base64'));
  const partitura='El_vuelo_de_la_chispa.cjs';
  fs.copyFileSync(path.resolve(__dirname,partitura),path.join(tmp,partitura));
  execFileSync(process.execPath,[partitura],{cwd:tmp,windowsHide:true});
  encoder=spawn(process.env.FFMPEG||'ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-i',path.join(tmp,'El_vuelo_de_la_chispa.wav'),'-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-crf','16','-preset','veryfast','-threads','4','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-g','48','-c:a','aac','-ar','48000','-b:a','192k','-movflags','+faststart','-metadata','title=El taller de los inventos de Santiago',ruta],{windowsHide:true,stdio:['pipe','ignore','inherit']});
  const fin=once(encoder,'close');
  let error;
  encoder.stdin.on('error',e=>error=e);
  for(let i=0;i<20*fps;i++){
   const foto=await pagina.evaluate(t=>window.fotograma(t),i/fps);
   if(error)throw error;
   if(!encoder.stdin.write(Buffer.from(foto,'base64')))await once(encoder.stdin,'drain');
  }
  encoder.stdin.end();
  const [estado]=await fin;
  if(estado)throw Error('Error de video '+estado);
  console.log(ruta,fs.statSync(ruta).size,'bytes')
 }finally{
  if(encoder&&encoder.exitCode===null)encoder.kill();
  await navegador.close();
  fs.rmSync(tmp,{recursive:true,force:true})
 }
}
render().catch(e=>{console.error(e);process.exitCode=1})
