// Los MP4 se guardan una sola vez en el documento principal. Solo se decodifica el elegido.
function verIntroHistoria(id,titulo,alCerrar){
 const cielo=id==='cielo',estreno=typeof alCerrar==='function';
 const d=document.createElement('dialog');
 d.id=cielo?'introCielo':'prologo';
 d.className='introHistoria';
 d.setAttribute('aria-label',titulo+' · Introducción');
 d.innerHTML=`<div><b></b><button id="${cielo?'saltarIntroCielo':'saltarPresentacion'}">${estreno?'Saltar presentación':'Cerrar'}</button></div>
  <video controls playsinline></video>
  <button class="iniciarVideo" hidden>Reproducir con sonido</button>`;
 d.querySelector('b').textContent=titulo;
 const video=d.querySelector('video'),activar=d.querySelector('.iniciarVideo');
 video.setAttribute('aria-label',titulo+' · Video con subtítulos');
 const archivo=parent.document.getElementById('video'+id[0].toUpperCase()+id.slice(1)).textContent.trim();
 const datos=atob(archivo),bytes=new Uint8Array(datos.length);
 for(let i=0;i<datos.length;i++)bytes[i]=datos.charCodeAt(i);
 const url=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));
 function limpiar(){
  window.removeEventListener('pagehide',limpiar);
  document.removeEventListener('visibilitychange',pausar);
  video.onended=video.onerror=null;
  video.pause();video.removeAttribute('src');video.load();URL.revokeObjectURL(url);
  d.close();d.remove()
 }
 function salir(completo=false){
  if(!d.open)return;
  limpiar();
  if(estreno)alCerrar(completo)
 }
 function pausar(){if(document.hidden)video.pause()}
 window.addEventListener('pagehide',limpiar);
 document.addEventListener('visibilitychange',pausar);
 d.oncancel=e=>{e.preventDefault();salir()};
 d.querySelector('button').onclick=()=>salir();
 document.body.append(d);d.showModal();
 video.volume=.8;
 video.muted=parent.estadoVozLibro?.()===false;
 video.onended=()=>salir(true);
 video.onerror=()=>salir();
 video.src=url;
 video.onplay=()=>{activar.hidden=true};
 activar.onclick=()=>{video.muted=false;video.play().catch(()=>salir())};
 video.play().catch(()=>{if(d.open)activar.hidden=false})
}
