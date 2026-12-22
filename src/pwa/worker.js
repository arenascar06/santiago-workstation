'use strict';
const {list,clips,revision} = __BUNDLE__;
const scope = self.registration.scope;
const prefix = 'santiago:'+encodeURIComponent(scope)+':';
const cacheName = prefix+revision;
const files = new Set(list.map(file=>file.url));
const total = list.reduce((sum,file)=>sum+file.size,0);
const absolute = url=>new URL(url,scope).href;

async function progress(done){
 const tabs = await self.clients.matchAll({type:'window',includeUncontrolled:true});
 for(const tab of tabs){
  if(tab.url.startsWith(scope))tab.postMessage({type:'workshop-progress',done,total});
 }
}

async function download(){
 const cache = await caches.open(cacheName);
 const previous = (await caches.keys()).filter(key=>key.startsWith(prefix)&&key!==cacheName);
 let done = 0;
 // Sequential writes keep peak memory bounded even with large movies.
 for(const {url,size,hash} of list){
  const address = absolute(url);
  // Resume interrupted installs. Keep validated media when only the code changed.
  let existing = await cache.match(address);
  if(!existing){
   for(const key of previous){
    const copy = await caches.match(address,{cacheName:key});
    if(copy?.headers.get('X-Workshop-Hash')!==hash)continue;
    await cache.put(address,copy);
    existing = true;
    break;
   }
  }
  if(!existing){
   const response = await fetch(address,{cache:'no-store',credentials:'omit',redirect:'error'});
   if(response.status!==200)throw Error('Download failed: '+url);
   const bytes = await response.arrayBuffer();
   const digest = new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
   const hex = Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('');
   if(bytes.byteLength!==size||hex!==hash)throw Error('Inconsistent build: '+url);
   // The browser has already decompressed the body.
   const headers = new Headers(response.headers);
   headers.delete('Content-Encoding');
   headers.delete('Vary');
   headers.set('Content-Length',size);
   headers.set('X-Workshop-Hash',hash);
   await cache.put(address,new Response(bytes,{headers}));
  }
  done+=size;
  await progress(done);
 }
}

self.addEventListener('install',event=>{
 // A failed install cannot replace a working version. Never interrupt a running game.
 event.waitUntil(download());
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const obsolete = (await caches.keys()).filter(key=>key.startsWith(prefix)&&key!==cacheName);
 await Promise.all(obsolete.map(key=>caches.delete(key)));
 await self.clients.claim();
})()));

let repair;
self.addEventListener('message',event=>{
 if(event.data!=='check-workshop'||!event.ports[0])return;
 const reply = event.ports[0];
 event.waitUntil((async()=>{
  try{
   const cache = await caches.open(cacheName);
   const keys = new Set((await cache.keys()).map(request=>request.url));
   if(!list.every(file=>keys.has(absolute(file.url)))){
    repair??=download().finally(()=>{repair=null});
    await repair;
   }
   reply.postMessage({ok:true,revision});
  }catch{reply.postMessage({ok:false})}
 })());
});

// WebKit probes movies with bytes=0-1 and later seeks inside the same file.
function media(blob,range,type){
 const size = blob.size;
 const headers = new Headers({'Content-Type':type,'Accept-Ranges':'bytes'});
 let start = 0, end = size-1;
 if(range){
  const match = /^bytes=(\d*)-(\d*)$/i.exec(range);
  if(match){
   if(match[1]){
    start = Number(match[1]);
    if(match[2])end = Math.min(end,Number(match[2]));
   }else start = Math.max(0,size-Number(match[2]));
  }
  if(!match||start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  headers.set('Content-Range','bytes '+start+'-'+end+'/'+size);
 }
 headers.set('Content-Length',end-start+1);
 return new Response(blob.slice(start,end+1,type),{status:range?206:200,headers});
}

self.addEventListener('fetch',event=>{
 const request = event.request;
 if(request.method!=='GET'||!request.url.startsWith(scope))return;
 const name = request.url.slice(scope.length).split('?')[0]||'index.html';
 const clip = Object.hasOwn(clips,name)?clips[name]:null;
 if(!clip&&!files.has(name))return;
 event.respondWith((async()=>{
  const cache = await caches.open(cacheName);
  const response = await cache.match(absolute(clip?clip[0]:name));
  if(!response){
   // Allow the small launcher to repair a cache evicted by the device.
   if(name==='game.html')return Response.redirect(scope);
   return fetch(request);
  }
  const range = request.headers.get('Range');
  if(clip){
   const [,offset,length] = clip;
   return media((await response.blob()).slice(offset,offset+length),range,'audio/mpeg');
  }
  if(name.endsWith('.mp4'))return media(await response.blob(),range,'video/mp4');
  return response;
 })());
});
