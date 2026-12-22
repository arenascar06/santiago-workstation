// The parent shares the original movies and the translated scene player.
function seeIntroStory(id,title,onClose){
 const sky=id==='cielo',premiere=typeof onClose==='function';
 const locale=parent.workshopLocale||'es-419';
 if(!sky){
  const titles={'en-US':{tren:'The Paper Train',tinta:'The Ink City'},'pt-BR':{tren:'O Trem de Papel',tinta:'A Cidade de Tinta'}};
  title=titles[locale]?.[id]||title
 }
 const labels={
  'en-US':['Introduction','Skip intro','Close','Play with sound','Video with captions'],
  'pt-BR':['Introdução','Pular introdução','Fechar','Reproduzir com som','Vídeo com legendas']
 }[locale];
 const [intro,skip,close,play,captions]=labels||['Introducción','Saltar presentación','Cerrar','Reproducir con sonido','Video con subtítulos'];
 const d=document.createElement('dialog');
 d.lang=locale;
 d.translate=false;
 d.id=sky?'introCielo':'prologo';
 d.className='introHistoria';
 d.setAttribute('aria-label',title+' · '+intro);
 d.innerHTML=`<div><b></b><button id="${sky?'saltarIntroCielo':'saltarPresentacion'}">${premiere?skip:close}</button></div>
  <video controls playsinline></video>
  <button class="iniciarVideo" hidden>${play}</button>`;
 d.querySelector('b').textContent=title;
 const video=d.querySelector('video'),activate=d.querySelector('.iniciarVideo');
 video.setAttribute('aria-label',title+' · '+captions);
 let controller,url;
 function clear(){
  window.removeEventListener('pagehide',clear);
  document.removeEventListener('visibilitychange',pauseNow);
  if(controller)controller.destroy();
  else{
   video.onended=video.onerror=null;
   video.pause();video.removeAttribute('src');video.load();URL.revokeObjectURL(url)
  }
  d.close();d.remove()
 }
 function leave(complete=false){
  if(!d.open)return;
  clear();
  if(premiere)onClose(complete)
 }
 function pauseNow(){if(document.hidden)video.pause()}
 window.addEventListener('pagehide',clear);
 d.oncancel=e=>{e.preventDefault();leave()};
 d.querySelector('button').onclick=()=>leave();
 document.body.append(d);d.showModal();
 const muted=parent.bookVoiceState?.()===false;
 if(labels&&typeof parent.playLocalizedIntro==='function'){
  controller=parent.playLocalizedIntro({locale,id,video,muted,onEnd:leave});
  return
 }
 document.addEventListener('visibilitychange',pauseNow);
 url=parent.urlVideo('video'+id[0].toUpperCase()+id.slice(1));
 video.volume=.8;
 video.muted=muted;
 video.onended=()=>leave(true);
 video.onerror=()=>leave();
 video.src=url;
 video.onplay=()=>{activate.hidden=true};
 activate.onclick=()=>{video.muted=false;video.play().catch(()=>leave())};
 video.play().catch(()=>{if(d.open)activate.hidden=false})
}
