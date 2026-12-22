'use strict';
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const {version}=require('../package.json');
const dir=path.resolve(__dirname,'../dist'),name='Taller-Santiago-v'+version+'.html';
const html=fs.readFileSync(path.join(dir,'El taller de los inventos de Santiago.html'));
const publicKey=require('./public-key.cjs')(true);
const portable=require('./publish-portable.cjs').publicKey(true);
if(portable.x===publicKey.x&&portable.y===publicKey.y)throw Error('Use separate signing keys for the game and its missions.');
if(!html.includes('const clavePortatil='+JSON.stringify(portable)+';'))throw Error('Rebuild with the public key for the game.');
if(!html.includes('const publica='+JSON.stringify(publicKey)+';'))throw Error('Rebuild the game with the public mission key.');
if(!/^\d+\.\d+\.\d+$/.test(version)||!html.subarray(0,1024).includes('<meta name="taller-version" content="'+version+'">'))throw Error('Check the game version before publishing.');
const htmlOnly=process.argv.some(arg=>arg==='--html-only'||arg==='--solo-html');
if(!htmlOnly)require('../installer/build.cjs').verifyInstaller(path.join(dir,'Instalar-Taller-Santiago.exe'),html);
fs.writeFileSync(path.join(dir,name),html);
for(const f of htmlOnly?[name]:[name,'Instalar-Taller-Santiago.exe']){
 const sourceFile=fs.readFileSync(path.join(dir,f));
 console.log(f,sourceFile.length,'bytes','sha256:'+createHash('sha256').update(sourceFile).digest('hex'))
}
