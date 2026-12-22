'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const {version} = require('../package.json');

const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const read = name => fs.readFileSync(path.join(__dirname,'../src/pwa',name),'utf8');
const movies = {mp4:'intro',videoCielo:'pocket-sky',videoTren:'paper-train',videoTinta:'ink-city'};

module.exports = function buildSite({root,src,resources,recordings,chapterList,store}){
 const folder = path.join(root,'dist',store?'store':'pwa');
 const asset = file => fs.readFileSync(path.resolve(root,'assets',file));
 fs.mkdirSync(folder,{recursive:true});
 require('./pwa-identity.cjs')(folder,{store});
 const list = [];
 function write(url,bytes){
  const file = path.join(folder,url);
  if(bytes===undefined)bytes = fs.readFileSync(file);
  else{
   fs.mkdirSync(path.dirname(file),{recursive:true});
   fs.writeFileSync(file,bytes);
  }
  assert(Buffer.byteLength(bytes)>0,url);
  list.push({url,size:Buffer.byteLength(bytes),hash:sha(bytes)});
 }
 for(const name of ['manifest.webmanifest','favicon.ico','icons/apple-touch-icon.png',
  'icons/icon-192.png','icons/icon-512.png','icons/maskable-192.png','icons/maskable-512.png'])write(name);

 // Fetch a few dozen packs instead of making one network request per spoken line.
 // The worker serves standard, seekable MP3 responses without decoding the pack.
 const clips = {};
 for(const locale of ['es-419','en-US','pt-BR']){
  let parts = [], position = 0, index = 0;
  const name = ()=>'media/'+locale+'-'+index+'.bin';
  function flush(){
   write(name(),Buffer.concat(parts));
   index++;
   position = 0;
   parts = [];
  }
  const lines = [...recordings.map(([id,info])=>[id,info.file]),
   ...chapterList.map((_,i)=>['howard.'+i,'audio/es-419/'+i+'.mp3'])];
  for(const [id,source] of lines){
   const key = 'clips/'+locale+'/'+id+'.mp3';
   assert(/^[\w.-]+$/.test(id)&&!clips[key],key);
   const bytes = asset(locale==='es-419'?source:'audio/'+locale+'/'+id+'.mp3');
   assert(bytes.length>100,key);
   if(position&&position+bytes.length>1024*1024)flush();
   clips[key] = [name(),position,bytes.length];
   parts.push(bytes);
   position+=bytes.length;
  }
  if(parts.length)flush();
 }
 for(const film of Object.values(movies))write('media/'+film+'.mp4',asset('video/'+film+'.mp4'));

 // Do not parse the observatory and mystery scenes when opening the workshop.
 for(const [key,file] of Object.entries({FONDO:'background.png',CUPULA:'observatory.webp',
  ATLAS:'mysteries.png',DESPACHO:'dispatch.png'})){
  const encoded = 'data:image/'+file.split('.')[1]+';base64,'+resources[key];
  assert(src.includes(encoded),file);
  write('media/'+file,Buffer.from(resources[key],'base64'));
  src = src.replaceAll(encoded,'./media/'+file);
 }

 const policy = "default-src 'none'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; "+
  "style-src 'unsafe-inline'; frame-src 'self' data: blob:; media-src 'self' data: blob:; "+
  "img-src 'self' data: blob:; connect-src 'self'; font-src data:; worker-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'";
 const head = '<meta name="theme-color" content="#103447"><link rel="manifest" href="./manifest.webmanifest">'+
  '<link rel="icon" href="./favicon.ico"><link rel="apple-touch-icon" href="./icons/apple-touch-icon.png">';
 const game = src.replace(/(<meta http-equiv="Content-Security-Policy" content=")[^"]+"/,(_,tag)=>tag+policy+'"')
  .replace(/<link rel="(?:icon|apple-touch-icon)"[^>]+>/g,'')
  .replace('</head>',()=>head+'<script src="./client.js"></script></head>')
  .replace(/<script id="(?:videoCielo|videoTren|videoTinta|mp4)" type="application\/octet-stream">[^<]*<\/script>/g,'');
 assert(game.includes(policy)&&!game.includes('__VIDEO__'));
 write('game.html',game);
 write('client.js',read('client.js').replace('__MOVIES__',JSON.stringify(movies)).replace('__STORE__',String(store)));
 write('install.js',read('install.js').replace('__STORE__',String(store)));
 write('index.html',read('index.html').replace('<!-- identity -->',head).replace('__VERSION__',version));
 const worker = read('worker.js');
 const revision = sha(JSON.stringify({list,clips,worker}));
 fs.writeFileSync(path.join(folder,'sw.js'),worker.replace('__BUNDLE__',()=>JSON.stringify({list,clips,revision})));
 const size = list.reduce((n,item)=>n+item.size,0);
 console.log(path.basename(folder),version,Object.keys(clips).length,'voices,',list.length,'files,',
  (size/1048576).toFixed(1),'MiB, revision',revision.slice(0,12));
};
