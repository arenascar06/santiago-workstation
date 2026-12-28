'use strict';
// Generate with Node, Edge and FFmpeg. The player's laptop needs none of these tools.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawn,execFileSync}=require('node:child_process'),{once}=require('node:events');
const {chromium}=require(process.env.PW_PATH||'playwright');
const route=path.resolve(process.argv[2]||'Trailer-Santiago.mp4');
const read=(name,mode='utf8')=>fs.readFileSync(path.resolve(__dirname,name),mode);
const fps=24;
async function render(){
 const game=read('../../src/laboratory/lab.js');
 const drawing=game.slice(game.indexOf('function drawSantiago'),game.indexOf('const stations='));
 const browser=await chromium.launch(process.env.EDGE_PATH?{executablePath:process.env.EDGE_PATH}:{channel:'msedge'});
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'intro-santiago-'));
 let encoder;
 try{
  const pageData=await browser.newPage({offline:true});
  await pageData.setContent('<canvas width="164" height="204" id="santiago"></canvas><canvas id="cine" width="1920" height="1080"></canvas>');
  await pageData.addScriptTag({content:['const $=id=>document.getElementById(id);',read('../../src/laboratory/wardrobe-art.js'),drawing,read('driving.js'),read('trailer.js')].join('\n')});
  await pageData.evaluate(async src=>{
   const lab=new Image();lab.src=src;await lab.decode();
   const cinema=$('cine'),ctx=cinema.getContext('2d',{alpha:false,willReadFrequently:true});
   window.renderFrame=t=>{
    ctx.setTransform(1920/1366,0,0,1080/768,0,0);
    sceneIntro(ctx,{lab},t);
    return cinema.toDataURL('image/jpeg',.97).split(',')[1]
   }
  },'data:image/png;base64,'+read('../../assets/images/laboratory/background.png','base64'));
  const musicScore='flight-of-the-spark.cjs';
  fs.copyFileSync(path.resolve(__dirname,musicScore),path.join(tmp,musicScore));
  execFileSync(process.execPath,[musicScore],{cwd:tmp,windowsHide:true});
  encoder=spawn(process.env.FFMPEG||'ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-i',path.join(tmp,'flight-of-the-spark.wav'),'-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-crf','16','-preset','veryfast','-threads','4','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-g','48','-c:a','aac','-ar','48000','-b:a','192k','-movflags','+faststart','-metadata','title=El taller de los inventos de Santiago',route],{windowsHide:true,stdio:['pipe','ignore','inherit']});
  const end=once(encoder,'close');
  let error;
  encoder.stdin.on('error',e=>error=e);
  for(let i=0;i<20*fps;i++){
   const photo=await pageData.evaluate(t=>window.renderFrame(t),i/fps);
   if(error)throw error;
   if(!encoder.stdin.write(Buffer.from(photo,'base64')))await once(encoder.stdin,'drain');
  }
  encoder.stdin.end();
  const [state]=await end;
  if(state)throw Error('Video encoder exited with status '+state);
  console.log(route,fs.statSync(route).size,'bytes')
 }finally{
  if(encoder&&encoder.exitCode===null)encoder.kill();
  await browser.close();
  fs.rmSync(tmp,{recursive:true,force:true})
 }
}
render().catch(e=>{console.error(e);process.exitCode=1})
