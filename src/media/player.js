const playerCopy={
 'en-US':{loading:'Getting the movie ready…',play:'Play',pause:'Pause',sound:'Turn sound on',mute:'Mute',replay:'Replay',position:'Movie position',movie:'Movie with subtitles'},
 'pt-BR':{loading:'Preparando o vídeo…',play:'Reproduzir',pause:'Pausar',sound:'Ativar som',mute:'Silenciar',replay:'Rever',position:'Posição no vídeo',movie:'Vídeo com legendas'}
};

async function artwork(actors){
 const resources={};
 async function load(id,url){
  const image=new Image();
  await new Promise((resolve,reject)=>{
   image.onload=resolve;
   image.onerror=()=>reject(Error('Image unavailable: '+id));
   image.src=url
  });
  resources[id]=image
 }
 const background=getComputedStyle(document.getElementById('lab')).backgroundImage;
 const images=[load('lab',background.slice(5,-2))];
 for(const id of actors)for(const eyes of [0,1])for(const mouth of [0,1]){
  let svg=portraitGuest(id).replace('width="100%"','width="360" height="400"');
  if(eyes)svg=svg.replaceAll('class="ojoInv"','class="ojoInv" transform="translate(0 82) scale(1 .07)"');
  if(mouth)svg=svg.replace('class="bocaCerrada"','class="bocaCerrada" visibility="hidden"').replace('display:none','display:inline');
  images.push(load(id+eyes+mouth,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)))
 }
 await Promise.all(images);
 return resources
}

window.playLocalizedIntro=function({id,locale,video,muted=false,onEnd}){
 const doc=video.ownerDocument,labels=playerCopy[locale],opening=id==='intro';
 const sprite=doc.createElement('canvas');
 sprite.width=492;sprite.height=612;
 const {draw,score}=makeScenes(subtitles[locale],sprite)[id];
 const section=doc.createElement('section');
 section.lang=locale;
 section.translate=false;
 section.dataset.movie=id;
 section.style.cssText='position:relative;display:grid;place-items:center;background:#081932;width:100%;'+
  (opening?'height:100%':'aspect-ratio:16/9');
 section.innerHTML=`<canvas width="${opening?1366:960}" height="${opening?768:540}"
   role="img" aria-label="${labels.movie}" style="position:absolute;width:100%;height:100%;object-fit:contain"></canvas>
  <strong role="status" style="position:absolute;color:#ffdc84">${labels.loading}</strong>
  <div hidden style="position:absolute;bottom:0;width:100%;box-sizing:border-box;background:#051d2dea;padding:4px 12px;gap:10px;align-items:center">
   <button type="button"></button>
   <button type="button">↻ ${labels.replay}</button>
   <input type="range" aria-label="${labels.position}" min="0" step="0.05" value="0" style="flex:1;min-width:0;accent-color:#ffcc62;cursor:pointer">
   <button type="button"></button>
  </div>`;
 const canvas=section.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
 const bar=section.querySelector('div'),slider=section.querySelector('input');
 const [toggle,replay,sound]=section.querySelectorAll('button');
 for(const b of [toggle,replay,sound])b.style.cssText='font:bold 15px "Segoe UI",sans-serif;padding:4px 10px;color:#fff6d9;background:#124758;border:1px solid #8ad4ca;border-radius:9px;cursor:pointer';
 const previous={display:video.style.display,muted:video.muted,volume:video.volume,
  onended:video.onended,onerror:video.onerror,onvolumechange:video.onvolumechange};
 video.onended=video.onerror=video.onvolumechange=null;
 video.style.display='none';
 video.before(section);
 let disposed=false,url,assets,frame,previousFrame=-1;
 const events=new AbortController(),options={signal:events.signal};
 function refresh(){
  toggle.textContent=video.paused?'▶ '+labels.play:'Ⅱ '+labels.pause;
  sound.textContent=video.muted?'♪ '+labels.sound:'♪ '+labels.mute;
  sound.setAttribute('aria-pressed',String(!video.muted))
 }
 function paint(){
  const t=video.currentTime;
  if(disposed||!assets||video.readyState<2)return;
  if(Math.floor(24*t)!==previousFrame){
   previousFrame=Math.floor(24*t);
   if(opening&&t<16)ctx.drawImage(video,0,0,canvas.width,canvas.height);
   else draw(ctx,assets,t);
   slider.value=t
  }
 }
 function tick(){
  paint();
  if(!disposed&&!video.paused)frame=requestAnimationFrame(tick)
 }
 function pause(){video.pause()}
 async function play(){
  try{await video.play()}catch(error){
   if(disposed||error.name==='AbortError')return;
   if(error.name==='NotAllowedError'&&!video.muted){
    video.muted=true;
    return play()
   }
   if(video.error)onEnd(false);
   else refresh()
  }
 }
 function destroy(){
  if(disposed)return;
  disposed=true;
  events.abort();
  cancelAnimationFrame(frame);
  video.pause();
  if(url){
   video.removeAttribute('src');video.load();
   URL.revokeObjectURL(url)
  }
  section.remove();
  video.style.display=previous.display;
  video.muted=previous.muted;video.volume=previous.volume;
  video.onended=previous.onended;video.onerror=previous.onerror;
  video.onvolumechange=previous.onvolumechange
 }
 toggle.onclick=()=>video.paused?play():pause();
 replay.onclick=()=>{video.currentTime=0;play()};
 sound.onclick=()=>{video.muted=!video.muted;if(!video.muted&&video.paused)play()};
 slider.oninput=()=>{video.currentTime=Number(slider.value)};
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)pause()},options);
 doc.defaultView.addEventListener('pagehide',destroy,options);
 video.addEventListener('pause',()=>{cancelAnimationFrame(frame);refresh()},options);
 video.addEventListener('playing',()=>{cancelAnimationFrame(frame);tick();refresh()},options);
 video.addEventListener('volumechange',refresh,options);
 video.addEventListener('seeked',paint,options);
 video.addEventListener('ended',()=>onEnd(true),options);
 video.addEventListener('error',()=>onEnd(false),options);
 video.addEventListener('loadeddata',()=>{
  slider.max=video.duration;
  paint();refresh();
  section.querySelector('strong').remove();
  bar.hidden=false;bar.style.display='flex'
 },options);
 async function prepare(){
  const [images,track]=await Promise.all([artwork(score?.personajes||[]),score&&soundtrack(score)]);
  if(disposed)return;
  assets=images;
  url=opening?urlVideo('mp4'):URL.createObjectURL(track);
  video.volume=opening ? .7 : .8;
  video.muted=muted;
  video.src=url;
  if(doc.hidden)video.load();
  else await play()
 }
 prepare().catch(error=>{
  if(!disposed){console.error('Intro '+id,error);onEnd(false)}
 });
 return {destroy,pause}
};
