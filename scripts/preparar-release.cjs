'use strict';
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const {version}=require('../package.json');
const dir=path.resolve(__dirname,'../dist'),nombre='Taller-Santiago-v'+version+'.html';
const html=fs.readFileSync(path.join(dir,'El taller de los inventos de Santiago.html'));
if(!/^\d+\.\d+\.\d+$/.test(version)||!html.subarray(0,1024).includes('<meta name="taller-version" content="'+version+'">'))throw Error('Comprueba la versión del juego antes de publicar.');
fs.writeFileSync(path.join(dir,nombre),html);
for(const f of [nombre,'Instalar-Taller-Santiago.exe']){
 const archivo=fs.readFileSync(path.join(dir,f));
 console.log(f,archivo.length,'bytes','sha256:'+createHash('sha256').update(archivo).digest('hex'))
}
