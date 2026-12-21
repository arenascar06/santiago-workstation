// Store MP4s once in the main document. Decode only the selected video.
function seeIntroStory(id,title,onClose){
 const sky=id==='cielo',premiere=typeof onClose==='function';
 const d=document.createElement('dialog');
 d.id=sky?'introCielo':'prologo';
 d.className='introHistoria';
 d.setAttribute('aria-label',title+' · Introducción');
 d.innerHTML=`<div><b></b><button id="${sky?'saltarIntroCielo':'saltarPresentacion'}">${premiere?'Saltar presentación':'Cerrar'}</button></div>
  <video controls playsinline></video>
  <button class="iniciarVideo" hidden>Reproducir con sonido</button>`;
 d.querySelector('b').textContent=title;
 const video=d.querySelector('video'),activate=d.querySelector('.iniciarVideo');
 video.setAttribute('aria-label',title+' · Video con subtítulos');
 const url=parent.urlVideo('video'+id[0].toUpperCase()+id.slice(1));
 function clear(){
  window.removeEventListener('pagehide',clear);
  document.removeEventListener('visibilitychange',pauseNow);
  video.onended=video.onerror=null;
  video.pause();video.removeAttribute('src');video.load();URL.revokeObjectURL(url);
  d.close();d.remove()
 }
 function leave(complete=false){
  if(!d.open)return;
  clear();
  if(premiere)onClose(complete)
 }
 function pauseNow(){if(document.hidden)video.pause()}
 window.addEventListener('pagehide',clear);
 document.addEventListener('visibilitychange',pauseNow);
 d.oncancel=e=>{e.preventDefault();leave()};
 d.querySelector('button').onclick=()=>leave();
 document.body.append(d);d.showModal();
 video.volume=.8;
 video.muted=parent.bookVoiceState?.()===false;
 video.onended=()=>leave(true);
 video.onerror=()=>leave();
 video.src=url;
 video.onplay=()=>{activate.hidden=true};
 activate.onclick=()=>{video.muted=false;video.play().catch(()=>leave())};
 video.play().catch(()=>{if(d.open)activate.hidden=false})
}
