// Cada clip se sintetiza una vez, en memoria. Voz y música tienen sus propios controles.
// Capas [inicio en ms, duración en ms, Hz iniciales, Hz finales, timbre, nivel].
const recetasSonoras={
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
let efectosActivos=readSession('efectos.v1',true)!==false,audioJuego;
const clipsJuego=new Map(),sonando=new Set();
function crearClip(capas){
 const hz=audioJuego.sampleRate;
 const clip=audioJuego.createBuffer(1,Math.ceil(hz*Math.max(...capas.map(([t,d])=>t+d))/1000)+1,hz);
 const datos=clip.getChannelData(0);
 for(const [t,d,f,g,tipo,nivel=.105] of capas){
  const largo=Math.floor(hz*d/1000),desde=Math.floor(hz*t/1000);
  let fase=0,filtro=0;
  for(let i=0;i<largo;i++){
   const u=i/largo,tiempo=i/hz;
   let freq=f+(g-f)*u;
   if(tipo==='resorte')freq*=1+.57*Math.sin(58*tiempo)*Math.exp(-4*u);
   fase+=2*Math.PI*freq/hz;
   let v=Math.sin(fase);
   if(tipo==='aire')v=filtro+=(2*Math.random()-1-filtro)*Math.min(.94,6*freq/hz);
   if(tipo==='motor')v=(v+.45*Math.sin(2*fase)+.28*Math.sin(3*fase))*(.69+.22*Math.cos(tiempo*135));
   if(tipo==='madera')v=(v+.41*Math.sin(2.8*fase))*Math.exp(-2*u);
   if(tipo==='bocina')v=.48*(v+Math.sin(1.25*fase)+.52*Math.sin(3*fase));
   datos[desde+i]+=v*nivel*Math.min(1,tiempo*300)*(1-u**1.4)**2;
  }
 }
 return clip
}
function efecto(nombre){
 if(!efectosActivos||!Object.hasOwn(recetasSonoras,nombre)||!window.AudioContext)return;
 try{
  audioJuego??=new AudioContext();
  if(audioJuego.state==='suspended')audioJuego.resume().catch(()=>{});
  if(!clipsJuego.has(nombre))clipsJuego.set(nombre,crearClip(recetasSonoras[nombre]));
  if(sonando.size>=7)sonando.values().next().value.stop();
  const fuente=audioJuego.createBufferSource();
  fuente.buffer=clipsJuego.get(nombre);fuente.connect(audioJuego.destination);
  fuente.onended=()=>sonando.delete(fuente);sonando.add(fuente);fuente.start()
 }catch{/* La partida sigue disponible sin salida de audio. */}
}
function controlarEfectos(){
 $('efectos').textContent='Efectos · '+(efectosActivos?'Sí':'No');
 $('efectos').setAttribute('aria-pressed',efectosActivos)
}
$('efectos').onclick=()=>{
 efectosActivos=!efectosActivos;saveSession('efectos.v1',efectosActivos);
 if(!efectosActivos)for(const f of sonando)f.stop();
 controlarEfectos();efecto('pieza')
};
controlarEfectos();
function escucharControles(doc){
 doc.addEventListener('click',e=>{
  const b=e.target.closest?.('button,a,summary,[role="button"],[onclick],input:is([type=submit],[type=button],[type=checkbox],[type=radio])');
  if(!b||b.matches(':disabled,[aria-disabled=true],#efectos,[data-operar],[data-sonido=manual]')||b.closest('[inert]'))return;
  if(cur===6&&doc!==document&&b.matches('#parts [data-part]'))return;
  efecto(b.dataset.sonido||'clic')
 },true);
 doc.addEventListener('change',e=>{if(e.target.matches('select,input[type=range]'))efecto('pieza')},true);
}
escucharControles(document);
game.addEventListener('load',()=>{if(game.contentDocument)escucharControles(game.contentDocument)});
