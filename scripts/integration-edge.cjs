/* Integration tests for a temporary copy of the latest build.
   Open verificar.html in a fresh temporary profile separate from the player's profile. */
const fs=require('fs');
process.chdir(require('node:path').join(__dirname,'../dist'));
const base=fs.readFileSync('El taller de los inventos de Santiago.html','utf8');
function verify(){
 const results=[],doc=window.document;let total=0;
 const test=(s,v)=>{if(!v)throw Error(s);total++};
 function end(m){document.body.innerHTML='<pre id="resultado"></pre>';Object.assign(document.body.style,{overflow:'auto',color:'white',fontSize:'18px',padding:'24px'});document.getElementById('resultado').textContent=m+' · '+total+'\n'+results.join('\n')}
 function load(j){return new Promise(resolve=>{
  const el=doc.getElementById('game');
  el.onload=()=>{if(el.contentDocument.querySelector('header')){el.onload=null;resolve(el.contentWindow)}};
  openGame(j)
 })}
 async function tests(){
  document.getElementById('mapa').click();
  const wt=await load(0),d=wt.document,cu=s=>d.querySelector(s),push=s=>{test('botón '+s,cu(s));cu(s).click()};
  const act=a=>push('[data-act="'+a+'"]');
  test('almacenamiento local disponible',wt.localStorage.getItem('TallerRemake.garaje.v1')!=null);
  test('inicio del editor',cu('#items').children.length===4);
  const st=()=>JSON.parse(wt.localStorage.getItem('TallerRemake.garaje.v1'));
  for(let f of [0,1,2,3,4,5]){
   wt.changeMission(f);
   for(let k of ['chasis','cabina','motor','ruedas','carga','extra','tanque','cambio','color']){
    wt.select(k);test('panel '+f+' '+k,cu('#info').scrollHeight<=cu('#info').clientHeight+1);
    test('bandeja '+k,cu('#rack').scrollWidth<=cu('#rack').clientWidth+1);
    let b=cu('.item');test('opciones visibles '+k,!!b&&b.offsetWidth>0)
   }
  }
  results.push('54 vistas de montaje sin desbordar el panel');
  push('#clear');test('desmontar',st().auto.chasis<0);push('#undo');test('deshacer',st().auto.chasis>=0);
  push('#angle');test('explosión',cu('#angle').textContent.includes('Juntar'));push('#angle');
  for(let i=0;i<6;i++){
   wt.select('color');d.querySelectorAll('.item')[i].click();push('#save');act('escribir'+i);
   cu('#design').value='Auto '+i+' <&>';act('commit'+i);
   test('guardado '+i,st().fotos[i]?.nombre==='Auto '+i+' <&>');
  }
  push('#book');act('leer0');test('abrir diseño',st().fotos[0].auto.color===st().auto.color);
  results.push('6 plazas de guardado, montaje, deshacer y recuperación de diseños');
  push('#free');push('#test');act('manual');act('ir1');
  test('foco en pista',cu('#work').inert);push('#pause');push('#pause');
  const ev=(kind,key)=>wt.dispatchEvent(new wt.KeyboardEvent(kind,{key}));
  ev('keydown','ArrowUp');wt.cycle(100);wt.cycle(220);ev('keyup','ArrowUp');test('acelerar',cu('#time').innerText!=='0,0 s');
  push('#back');test('foco de vuelta',!cu('#work').inert);
  push('#test');act('auto');act('close');
  results.push('Arranque en manual, pausa, reanudación, aceleración y salida');
  const a=[
   [1,1,1,1,1,0,1,1],[2,3,2,2,2,3,1,1],[2,0,2,1,3,0,1,1],[3,0,3,3,4,2,2,0],[2,2,2,2,5,0,1,1]
  ];
  for(let i=0;i<5;i++){
   push('#missions');act('reto'+(i+1));
   ['chasis','cabina','motor','ruedas','carga','extra','tanque','cambio'].forEach((k,l)=>{wt.select(k);d.querySelectorAll('.item')[a[i][l]].click()});
   for(let z of [[3],[2,1,3,4,6,5],[5],[6],[1]][i]){
    push('#test');act('ir'+z);
    let r=wt.simulate(st().auto,z);
    test('llegar '+i+' / '+z,r.fin&&!r.fallo);
    wt.drawRoute(r);wt.stopPlayback();wt.results(r);
    test('resultado visible',!cu('#shade').hidden);
    act('volver')
   }
   test('victoria '+i,st().victorias[i]===true&&progress(0)[i])
  }
  results.push('10 recorridos, cinco misiones y seis zonas en Canvas de Edge');
  home();const again=await load(0);test('retomar',again.document.querySelector('#count').textContent==='5 / 50');
  test('nombre al reabrir',again.localStorage.getItem('TallerRemake.garaje.v1').includes('Auto 5'));
  for(let i of [1,2,3,4]){
   const pageData=await load(i);test('cabecera '+i,!!pageData.document.querySelector('header'));
   test('control de juego '+i,pageData.document.querySelectorAll('button').length>=4)
  }
  results.push('Recarga con logros y navegación al resto de actividades');
  const video=doc.getElementById('pelicula');
  video.muted=true;
  await new Promise((ok,fail)=>{video.onloadedmetadata=()=>{video.pause();video.currentTime=18};video.onseeked=ok;video.onerror=()=>fail(new Error('video'));doc.getElementById('ver').click()});
  test('cine 1080',video.videoWidth===1920&&video.videoHeight===1080&&video.duration===20);
  results.push('Vídeo local 1920 × 1080 de 20 s');
  end('CORRECTO')
 }
 window.addEventListener('error',e=>end('ERROR '+e.message));tests().catch(e=>end('FALLO '+e.message+' '+e.stack.slice(0,210)));
}
// The loader starts scripts in order after checking the portable copy in IndexedDB.
const manager='<script id="gestorPortatil">';
if(!base.includes(manager))throw Error('Falta el gestor de inicio del taller.');
fs.writeFileSync('verificar.html',base.replace(manager,()=>'<script type="application/x-taller">('+verify.toString()+')()</script>'+manager));
