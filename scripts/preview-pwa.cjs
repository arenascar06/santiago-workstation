'use strict';
// Loopback only. Use HTTPS on a real host to install on other devices.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const types = {
 '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
 '.webmanifest':'application/manifest+json','.ico':'image/x-icon',
 '.png':'image/png','.webp':'image/webp','.mp4':'video/mp4','.bin':'application/octet-stream'
};
function preview(directory){
 return http.createServer((request,response)=>{
  const name = request.url.split('?')[0].slice(1)||'index.html';
  const type = types[path.extname(name)];
  if(!type||!/^(?:(?:icons|media)\/)?[\w.-]+$/.test(name)||!['HEAD','GET'].includes(request.method)){
   response.writeHead(404).end();return;
  }
  const file = path.join(directory,name);
  fs.stat(file,(error,info)=>{
   if(error||!info.isFile()){response.writeHead(404).end();return}
   response.writeHead(200,{'Content-Type':type,'Cache-Control':'no-cache','Content-Length':info.size,
    'X-Content-Type-Options':'nosniff'});
   if(request.method==='HEAD')response.end();
   else fs.createReadStream(file).on('error',()=>response.destroy()).pipe(response);
  });
 });
}
module.exports = preview;
if(require.main===module){
 const store = process.argv.includes('--store');
 const directory = path.resolve(__dirname,'../dist',store?'store':'pwa');
 if(!fs.existsSync(path.join(directory,'sw.js')))throw Error('Build the site first');
 const port = store?4211:4210;
 preview(directory).listen(port,'127.0.0.1',()=>console.log('Open http://127.0.0.1:'+port+'/'));
}
