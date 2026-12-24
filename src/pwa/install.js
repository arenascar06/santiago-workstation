'use strict';
const labels = {
 'es-419':{
  title:'El taller de los inventos de Santiago',language:'Idioma',play:'Jugar',install:'Instalar',retry:'Reintentar',
  loading:'Preparando el taller…',downloading:'Guardando el juego en este dispositivo',
  ready:'¡Listo! Ya puedes jugar sin internet.',
  connect:'Mantén esta pantalla abierta hasta que termine la descarga. Solo necesitas internet para instalar o actualizar.',
  unavailable:'Abre el juego por HTTPS en Safari, Chrome o Edge para instalarlo.',
  waiting:'Cierra todas las ventanas del juego y vuelve a abrirlo para terminar la actualización.',
  error:'No se pudo guardar todo el juego. Revisa tu conexión y el espacio disponible. Luego vuelve a intentarlo.',
  ios:'En Safari toca Compartir y luego Agregar a inicio. Abre el ícono con internet la primera vez. Si ya jugaste en Safari, traslada tu partida desde el Panel familiar.',
  browser:'Para instalar, busca “Instalar aplicación” o “Agregar a pantalla de inicio” en el menú del navegador.',
  saved:'Guarda una copia de tu partida en el Panel familiar antes de borrar datos o cambiar de dispositivo.'
 },
 'en-US':{
  title:'Santiago’s Invention Workshop',language:'Language',play:'Play',install:'Install',retry:'Try again',
  loading:'Preparing the workshop…',downloading:'Saving the game on this device',
  ready:'Ready! You can now play offline.',
  connect:'Keep this screen open until the download finishes. You only need internet to install or update.',
  unavailable:'Open the game over HTTPS in Safari, Chrome or Edge to install it.',
  waiting:'Close all game windows and open the game again to finish updating.',
  error:'The game could not be saved in full. Check your connection and available space, then try again.',
  ios:'In Safari, tap Share, then Add to Home Screen. Open the icon online the first time. If you already played in Safari, transfer your save from the family panel.',
  browser:'To install, look for “Install app” or “Add to Home screen” in the browser menu.',
  saved:'Export a save from the family panel before clearing data or switching devices.'
 },
 'pt-BR':{
  title:'A oficina de invenções de Santiago',language:'Idioma',play:'Jogar',install:'Instalar',retry:'Tentar de novo',
  loading:'Preparando a oficina…',downloading:'Salvando o jogo neste dispositivo',
  ready:'Tudo pronto! Já dá para jogar sem internet.',
  connect:'Mantenha esta tela aberta até o download terminar. Você só precisa de internet para instalar ou atualizar.',
  unavailable:'Abra o jogo por HTTPS no Safari, Chrome ou Edge para instalar.',
  waiting:'Feche todas as janelas do jogo e abra o jogo de novo para concluir a atualização.',
  error:'Não foi possível salvar o jogo completo. Verifique a conexão e o espaço disponível e tente de novo.',
  ios:'No Safari, toque em Compartilhar e depois em Adicionar à Tela de Início. Abra o ícone com internet pela primeira vez. Se já jogou no Safari, transfira sua partida pelo painel da família.',
  browser:'Para instalar, procure “Instalar aplicativo” ou “Adicionar à tela inicial” no menu do navegador.',
  saved:'Exporte uma cópia da partida no painel da família antes de apagar dados ou mudar de dispositivo.'
 }
};
const get = id=>document.getElementById(id);
const preference = 'tallerInventosRemake.language.v1';
const installed = ()=>__STORE__||matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const apple = /iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
let state = 'loading', promptEvent, locale = 'es-419';
try{
 const saved = localStorage.getItem(preference);
 if(Object.hasOwn(labels,saved))locale = saved;
}catch{}
function render(){
 const t = labels[locale];
 document.documentElement.lang = locale;
 get('language').value = locale;
 get('language').setAttribute('aria-label',t.language);
 for(const id of ['title','play','install','retry'])get(id).textContent = t[id];
 document.title = t.title;
 get('play').hidden = state!=='ready';
 get('install').hidden = !promptEvent||state!=='ready'||installed();
 get('retry').hidden = state!=='error';
 get('meter').hidden = ['error','unavailable','waiting'].includes(state);
 get('status').textContent = t[state]+(state==='downloading'?' · '+get('meter').value+'%':'');
 get('help').textContent = state==='ready'?(installed()?t.saved:apple?t.ios:t.browser):get('meter').hidden?'':t.connect;
}
get('language').onchange = event=>{
 locale = event.target.value;
 try{localStorage.setItem(preference,locale)}catch{}
 render();
};
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();promptEvent=event;render();
});
window.addEventListener('appinstalled',()=>{promptEvent=null;render()});
get('install').onclick = async()=>{
 const event = promptEvent;
 promptEvent = null;render();
 await event.prompt();
};
get('play').onclick = ()=>{
 if(state!=='ready')return;
 navigator.storage?.persist?.().catch(()=>{});
 location.replace('./game.html');
};
get('retry').onclick = ()=>location.reload();

async function start(){
 if(!isSecureContext||!navigator.serviceWorker||!window.caches){
  state = 'unavailable';render();return;
 }
 const sw = navigator.serviceWorker;
 const scope = new URL('./',location.href).href;
 let onProgress;
 sw.addEventListener('message',event=>{
  if(!['loading','downloading'].includes(state)||event.data?.type!=='workshop-progress')return;
  onProgress?.();
  get('meter').value = Math.floor(100*event.data.done/event.data.total);
  state = 'downloading';render();
 });
 // Reuse an active installation immediately. Do not depend on reaching the host again.
 let registration = await sw.getRegistration(scope);
 if(!registration||registration.scope!==scope||!registration.active){
  registration = await sw.register('./sw.js',{scope:'./',updateViaCache:'none'});
  const worker = registration.installing||registration.waiting||registration.active;
  await new Promise((resolve,reject)=>{
   const check = ()=>{
    if(worker.state==='activated')resolve();
    if(worker.state==='redundant')reject(Error('Installation interrupted'));
   };
   worker.addEventListener('statechange',check);
   check();
  });
 }else registration.update().catch(()=>{});
 if(!sw.controller||sw.controller.scriptURL!==new URL('sw.js',scope).href){
  await new Promise((resolve,reject)=>{
   const timer = setTimeout(()=>reject(Error('Missing service worker')),10000);
   sw.addEventListener('controllerchange',()=>{clearTimeout(timer);resolve()},{once:true});
  });
 }
 const channel = new MessageChannel();
 let timer;
 try{
  const ready = new Promise(resolve=>{
   onProgress = ()=>{
    clearTimeout(timer);
    timer = setTimeout(()=>resolve(false),90000);
   };
   onProgress();
   channel.port1.onmessage = event=>resolve(event.data.ok);
   channel.port1.onmessageerror = ()=>resolve(false);
  });
  sw.controller.postMessage('check-workshop',[channel.port2]);
  if(!await ready){
   state = registration.waiting?'waiting':'error';
   render();return;
  }
 }finally{
  onProgress = null;
  clearTimeout(timer);
  channel.port1.close();
 }
 get('meter').value = 100;
 state = 'ready';render();
}
render();
start().catch(()=>{state='error';render()});
