// Synthesize each clip once in memory. Voice and music have separate controls.
// Layers [start in ms, duration in ms, start Hz, end Hz, timbre, level].
const recipesSounds={
 clic:[[0,48,740,380,'seno',.08],[0,18,2500,900,'aire',.055]],
 pieza:[[0,55,290,120,'madera'],[52,80,830,670]],
 salto:[[0,140,280,710,'seno',.075]],
 pista:[[0,150,660,660],[82,230,990,990]],
 error:[[0,130,350,280,'madera'],[90,160,260,195]],
 logro:[523,659,784,1047].map((f,i)=>[84*i,360,f,f,'seno',.085]),
 motor:[[0,380,65,175,'motor'],[30,380,120,290,'aire',.07]],
 cinta:[[0,300,90,117,'motor',.055],...[0,73,146,219].map(t=>[t,36,450,220,'madera',.07])],
 ascensor:[[0,220,97,195,'motor',.065],[187,220,1175,1175],[198,122,2349,2349,'seno',.04]],
 muelle:[[0,360,170,540,'resorte']],
 subida:[[0,320,146,440,'motor',.08]],
 bajada:[[0,300,400,95,'motor',.075],[40,180,1000,500,'aire',.04]],
 enlace:[[0,42,1520,520,'madera'],[69,90,630,340,'madera']],
 ducha:[[0,380,3600,1800,'aire',.08],[34,80,360,750],[135,75,610,1050],[221,88,430,830]],
 camara:[[0,42,3500,1300,'aire'],[0,50,315,112,'madera'],[96,47,2200,820,'aire'],[98,40,870,330,'madera']],
 espera:[[0,106,392,391,'bocina'],[141,150,392,390,'bocina']],
 canon:[[0,240,165,34,'madera',.17],[0,215,2300,80,'aire',.13],[90,230,1250,500,'seno',.05]],
 helio:[[0,375,520,1420,'seno',.058],[5,340,1500,3000,'aire',.05]],
 corte:[0,115,225].flatMap(t=>[[t,65,4600,1350,'aire',.11],[t+36,28,1220,970,'madera',.05]]),
 portal:[[0,260,900,155,'seno',.08],[135,260,150,1240,'seno',.085],[0,360,320,670,'resorte',.053]],
 curva:[[0,175,370,610],[168,194,610,280]],
 tubo:[[0,305,120,480,'aire'],[10,335,140,730,'seno',.08],[273,98,330,680]],
 tobogan:[[0,365,1340,240,'seno',.065],[280,100,270,75,'madera']],
 tunel:[0,106,212].map((t,i)=>[t,170,295,130,'madera',.12/(i+1)]),
 feria:[[0,118,523,523],[98,132,784,784],[197,185,1047,1047],[197,185,659,659,'seno',.055]]
};
let effectsActive=readSession('efectos.v1',true)!==false,audioGame;
const clipsGame=new Map(),playing=new Set();
function createClip(layers){
 const hz=audioGame.sampleRate;
 const clip=audioGame.createBuffer(1,Math.ceil(hz*Math.max(...layers.map(([t,d])=>t+d))/1000)+1,hz);
 const data=clip.getChannelData(0);
 for(const [t,d,f,g,type,level=.105] of layers){
  const spanLength=Math.floor(hz*d/1000),from=Math.floor(hz*t/1000);
  let phase=0,filter=0;
  for(let i=0;i<spanLength;i++){
   const u=i/spanLength,elapsedTime=i/hz;
   let freq=f+(g-f)*u;
   if(type==='resorte')freq*=1+.57*Math.sin(58*elapsedTime)*Math.exp(-4*u);
   phase+=2*Math.PI*freq/hz;
   let v=Math.sin(phase);
   if(type==='aire')v=filter+=(2*Math.random()-1-filter)*Math.min(.94,6*freq/hz);
   if(type==='motor')v=(v+.45*Math.sin(2*phase)+.28*Math.sin(3*phase))*(.69+.22*Math.cos(elapsedTime*135));
   if(type==='madera')v=(v+.41*Math.sin(2.8*phase))*Math.exp(-2*u);
   if(type==='bocina')v=.48*(v+Math.sin(1.25*phase)+.52*Math.sin(3*phase));
   data[from+i]+=v*level*Math.min(1,elapsedTime*300)*(1-u**1.4)**2;
  }
 }
 return clip
}
function effect(name){
 if(!effectsActive||!Object.hasOwn(recipesSounds,name)||!window.AudioContext)return;
 try{
  audioGame??=new AudioContext();
  if(audioGame.state==='suspended')audioGame.resume().catch(()=>{});
  if(!clipsGame.has(name))clipsGame.set(name,createClip(recipesSounds[name]));
  if(playing.size>=7)playing.values().next().value.stop();
  const source=audioGame.createBufferSource();
  source.buffer=clipsGame.get(name);source.connect(audioGame.destination);
  source.onended=()=>playing.delete(source);playing.add(source);source.start()
 }catch{/* The game remains playable without audio output. */}
}
function controlEffects(){
 $('efectos').textContent='Efectos · '+(effectsActive?'Sí':'No');
 $('efectos').setAttribute('aria-pressed',effectsActive)
}
$('efectos').onclick=()=>{
 effectsActive=!effectsActive;saveSession('efectos.v1',effectsActive);
 if(!effectsActive)for(const f of playing)f.stop();
 controlEffects();effect('pieza')
};
controlEffects();
function listenControls(doc){
 doc.addEventListener('click',e=>{
  const b=e.target.closest?.('button,a,summary,[role="button"],[onclick],input:is([type=submit],[type=button],[type=checkbox],[type=radio])');
  if(!b||b.matches(':disabled,[aria-disabled=true],#efectos,[data-operar],[data-sonido=manual]')||b.closest('[inert]'))return;
  if(cur===6&&doc!==document&&b.matches('#parts [data-part]'))return;
  effect(b.dataset.sonido||'clic')
 },true);
 doc.addEventListener('change',e=>{if(e.target.matches('select,input[type=range]'))effect('pieza')},true);
}
listenControls(document);
game.addEventListener('load',()=>{if(game.contentDocument)listenControls(game.contentDocument)});
