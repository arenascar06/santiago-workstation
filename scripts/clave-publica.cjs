'use strict';
const {createPublicKey}=require('node:crypto');
module.exports=function publica(obligatoria=false){
 const clave=require('../src/laboratorio/clave-misiones.json');
 if(clave===null&&!obligatoria)return null;
 if(!clave)throw Error('Inicializa la clave del publicador en casa antes de publicar el juego.');
 if(Object.keys(clave).sort().join(',')!=='crv,kty,x,y'||clave.kty!=='EC'||clave.crv!=='P-256'||
    ![clave.x,clave.y].every(v=>typeof v==='string'&&/^[A-Za-z0-9_-]{43}$/.test(v)))throw Error('Se admite únicamente una clave pública P-256.');
 const verificada=createPublicKey({key:clave,format:'jwk'}).export({format:'jwk'});
 if(clave.x!==verificada.x||clave.y!==verificada.y)throw Error('Clave pública incorrecta.');
 return clave
};
