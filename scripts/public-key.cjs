'use strict';
const {createPublicKey}=require('node:crypto');
module.exports=function publicKey(required=false){
 const fieldKey=require('../src/laboratory/mission-key.json');
 if(fieldKey===null&&!required)return null;
 if(!fieldKey)throw Error('Inicializa la clave del publicador en casa antes de publicar el juego.');
 if(Object.keys(fieldKey).sort().join(',')!=='crv,kty,x,y'||fieldKey.kty!=='EC'||fieldKey.crv!=='P-256'||
    ![fieldKey.x,fieldKey.y].every(v=>typeof v==='string'&&/^[A-Za-z0-9_-]{43}$/.test(v)))throw Error('Se admite únicamente una clave pública P-256.');
 const verified=createPublicKey({key:fieldKey,format:'jwk'}).export({format:'jwk'});
 if(fieldKey.x!==verified.x||fieldKey.y!==verified.y)throw Error('Clave pública incorrecta.');
 return fieldKey
};
