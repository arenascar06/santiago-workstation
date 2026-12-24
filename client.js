// Only loaded by the hosted edition. The desktop release keeps its own updater.
(()=>{
 'use strict';
 if(!navigator.serviceWorker?.controller)location.replace('./');
 const movies = {"mp4":"intro","videoCielo":"pocket-sky","videoTren":"paper-train","videoTinta":"ink-city"};
 window.workshopPWA = Object.freeze({
  clip:id=>new URL('./clips/'+window.workshopLocale+'/'+id+'.mp3',location.href).href,
  video:id=>new URL('./media/'+movies[id]+'.mp4',location.href).href
 });
 window.actualizaciones = Object.freeze({
  pwa:true,store:false,ocupado:false,
  version:document.querySelector('meta[name="taller-version"]').content,
  listo(){}
 });
})();
