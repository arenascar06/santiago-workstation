'use strict';
// El instalador de voz y el integrador deben leer exactamente los mismos textos.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createHash}=require('node:crypto');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const casos=vm.runInNewContext(read('acertijos.js')+'\nmisterios');
const pistas=Object.create(null);
function agregar(clave,texto){
 if(!/^[a-z0-9-]+$/.test(clave)||pistas[clave]||!texto?.trim())throw Error('Revisar pista '+clave);
 const marca=createHash('sha256').update(texto).digest('hex').slice(0,10);
 pistas[clave]={texto,archivo:path.join(__dirname,'../../assets/audio/voces/pistas',clave+'-'+marca+'.mp3')};
}
casos.forEach(({ayuda,final},i)=>{
 agregar('pista-'+i,ayuda);
 agregar('final-'+i,final);
});
for(const file of fs.readdirSync(__dirname).filter(f=>/^pistas-[a-z]+\.json$/.test(f)).sort()){
 for(const [clave,texto] of Object.entries(JSON.parse(read(file))))agregar(clave,texto);
}
module.exports=pistas;
