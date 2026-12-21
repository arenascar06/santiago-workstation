'use strict';
const assert=require('node:assert/strict'),{generateKeyPairSync}=require('node:crypto');
const {signData}=require('../scripts/missions.cjs');
const data=require('../misiones/catalogo.json');
(async()=>{
 const temporary=()=>generateKeyPairSync('ec',{namedCurve:'prime256v1'});
 const {privateKey,publicKey:signerPublicKey}=temporary(),publicKey=signerPublicKey.export({format:'jwk'});
 const record=await signData(data,privateKey,publicKey);
 assert.equal(record.tag_name,'misiones-v1');
 assert.deepEqual(JSON.parse(Buffer.from(record.body.split('.')[1],'base64url')),data);
 await assert.rejects(signData(data,temporary().privateKey,publicKey),{code:'FIRMA'});
 await assert.rejects(signData({revision:1,misiones:[{...data.misiones[0],segundos:1}]},privateKey,publicKey),/montaje/);
 console.log('Catálogo publicable. Se rechazaron otra clave y una misión imposible.')
})().catch(e=>{console.error(e);process.exitCode=1});
