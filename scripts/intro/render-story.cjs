'use strict';
// PW_PATH, EDGE_PATH and FFMPEG can point to the local production tools.
// Run node scripts/intro/render-story.cjs cielo|tren|tinta [output.mp4]
const {chromium}=require(process.env.PW_PATH||'playwright');
const {execFileSync,spawn}=require('node:child_process'),{once}=require('node:events');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const root=path.resolve(__dirname,'../..'),sourceFile=n=>path.resolve(root,n);
const read=(n,mode='utf8')=>fs.readFileSync(sourceFile(n),mode);
const titles={cielo:'El cielo de bolsillo',tren:'El tren de papel',tinta:'La ciudad de tinta'};
const id=process.argv[2];
if(!Object.hasOwn(titles,id))throw Error('Specify cielo, tren or tinta.');
const videoName={cielo:'pocket-sky',tren:'paper-train',tinta:'ink-city'}[id];
const output=process.argv[3]?path.resolve(process.argv[3]):sourceFile('assets/video/'+videoName+'.mp4');
const sceneName={tren:'train',cielo:'pocket-sky',tinta:'ink'}[id];
const {musica:music,personajes:characters,voces:voices,duracion:duration}=require('./audio-'+sceneName+'.cjs');
const ffmpeg=process.env.FFMPEG||'ffmpeg',fps=24,frequency=44100;
function mixSoundtrack(){
 const track=new Float32Array(duration*frequency),tau=2*Math.PI;
 const hz=n=>440*2**((n-69)/12);
 function add(startPoint,duration,sample){
  const cut=Math.min(duration*frequency,track.length-Math.round(startPoint*frequency));
  for(let i=0,pos=Math.round(startPoint*frequency);i<cut;i++)track[pos+i]+=sample(i/frequency,i)
 }
 function note(startPoint,n,spanLength,vol,metal=false){
  const w=tau*hz(n);
  add(startPoint,spanLength,t=>{
   const a=Math.min(1,180*t,(spanLength-t)*26)*Math.exp(-4.6*t/spanLength);
   return vol*a*(Math.sin(w*t)+.29*Math.sin(2*w*t)+.17*Math.sin((metal?3.98:3)*w*t))
  })
 }
 music({agregar:add,nota:note,frecuencia:frequency,duracion:duration});
 const folder=sourceFile('assets/audio/es-419/cues');
 for(const [startPoint,id] of voices){
  const names=fs.readdirSync(folder).filter(f=>f.replace(/-[a-f0-9]{10}\.mp3$/,'')===id);
  if(names.length!==1)throw Error('Check the recording for '+id);
  const sound=execFileSync(ffmpeg,['-v','error','-i',path.join(folder,names[0]),'-ac','1','-ar',String(frequency),'-f','s16le','pipe:1'],{windowsHide:true,maxBuffer:2**22});
  add(startPoint,sound.length/(2*frequency),(_,i)=>sound.readInt16LE(2*i)/32768)
 }
 const mix=Buffer.alloc(track.length*2);
 track.forEach((s,i)=>mix.writeInt16LE(Math.round(Math.tanh(1.11*s)*31000*Math.min(1,(track.length-i)/(frequency*.72))),i*2));
 return mix
}

async function produce(){
 const lab=read('src/laboratory/lab.js');
 const character=lab.slice(lab.indexOf('function drawSantiago'),lab.indexOf('const stations='))
  .replace('setTransform(1,0,0,1','setTransform(3,0,0,3');
 const browser=await chromium.launch(process.env.EDGE_PATH?{executablePath:process.env.EDGE_PATH}:{channel:'msedge'});
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'intro-'+id+'-')),pcm=path.join(tmp,'soundtrack.raw');
 let encoder;
 try{
  const pageData=await browser.newPage({offline:true});
  await pageData.setContent('<canvas id="santiago" width="492" height="612"></canvas><canvas id="pelicula" width="960" height="540"></canvas>');
  await pageData.addScriptTag({content:['const $=id=>document.getElementById(id);',read('src/laboratory/wardrobe-art.js'),character,read('src/laboratory/characters.js'),read('scripts/intro/'+sceneName+'.js')].join('\n')});
  await pageData.evaluate(async ({background,characters})=>{
   const resources={},cinema=$('pelicula'),ctx=cinema.getContext('2d',{alpha:false,willReadFrequently:true});
   async function image(id,src){const img=new Image();img.src=src;await img.decode();resources[id]=img}
   await image('lab','data:image/png;base64,'+background);
   for(const id of characters)for(const eyes of [0,1])for(const mouth of [0,1]){
    if(!Object.hasOwn(workshopCast,id))throw Error('Check the character name for '+id);
    let svg=portraitGuest(id).replace('width="100%"','width="540" height="600"');
    if(eyes)svg=svg.replaceAll('class="ojoInv"','class="ojoInv" transform="translate(0 82) scale(1 .07)"');
    if(mouth)svg=svg.replace('class="bocaCerrada"','class="bocaCerrada" visibility="hidden"').replace('display:none','display:inline');
    await image(id+eyes+mouth,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg))
   }
   window.renderFrame=t=>{drawStoryFrame(ctx,resources,t);return cinema.toDataURL('image/jpeg',.97).split(',')[1]}
  },{characters,background:read('assets/images/laboratory/background.png','base64')});
  fs.writeFileSync(pcm,mixSoundtrack());
  encoder=spawn(ffmpeg,['-nostdin','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0',
   '-f','s16le','-ar',String(frequency),'-ac','1','-i',pcm,'-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
   '-c:v','libx264','-crf','23','-preset','medium','-threads','4','-g','48','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
   '-c:a','aac','-b:a','112k','-movflags','+faststart','-metadata','title='+titles[id],output],
  {windowsHide:true,stdio:['pipe','ignore','inherit']});
  const end=once(encoder,'close');
  let failure;encoder.stdin.on('error',err=>failure=err);
  for(let i=0;i<fps*duration;i++){
   const sceneFrame=await pageData.evaluate(t=>window.renderFrame(t),i/fps);
   if(failure)throw failure;
   if(!encoder.stdin.write(Buffer.from(sceneFrame,'base64')))await once(encoder.stdin,'drain')
  }
  encoder.stdin.end();
  const [codeValue]=await end;
  if(codeValue)throw Error('FFmpeg exited with status '+codeValue);
  console.log(output,fs.statSync(output).size,'bytes')
 }finally{
  if(encoder&&encoder.exitCode===null)encoder.kill();
  await browser.close();
  if(fs.existsSync(pcm))fs.unlinkSync(pcm);
  fs.rmdirSync(tmp)
 }
}
produce().catch(err=>{console.error(err);process.exitCode=1});
