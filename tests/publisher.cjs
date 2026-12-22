'use strict';
const assert=require('node:assert/strict'),{generateKeyPairSync}=require('node:crypto');
const {signData}=require('../scripts/missions.cjs');
const data=require('../missions/catalog.json');
(async()=>{
 const temporary=()=>generateKeyPairSync('ec',{namedCurve:'prime256v1'});
 const {privateKey,publicKey:signerPublicKey}=temporary(),publicKey=signerPublicKey.export({format:'jwk'});
 const record=await signData(data,privateKey,publicKey);
 assert.equal(record.tag_name,'misiones-v1');
 // Freeze this release contract independently of how the authoring catalog is stored.
 const legacy={revision:data.revision,misiones:data.missions.map(m=>({
  id:m.id,titulo:m.id==='faro-nevado'?'El faro del paso nevado':m.title,zona:m.zone,segundos:m.seconds,centilitros:m.centiliters,cabina:m.cabin,ruedas:m.wheels,extra:m.extra
 }))};
 const payload=Buffer.from(record.body.split('.')[1],'base64url');
 assert.equal(payload.toString(),JSON.stringify(legacy));
 const original=await signData(legacy,privateKey,publicKey);
 assert.equal(original.body.split('.')[1],record.body.split('.')[1]);
 await assert.rejects(signData({...data,misiones:[]},privateKey,publicKey),/missions array/);
 await assert.rejects(signData({revision:1,missions:[{...data.missions[0],titulo:'x'}]},privateKey,publicKey),/Unexpected mission fields/);
 await assert.rejects(signData(data,temporary().privateKey,publicKey),{code:'FIRMA'});
 await assert.rejects(signData({revision:1,missions:[{...data.missions[0],seconds:1}]},privateKey,publicKey),/no vehicle configuration/);
 console.log('Signed catalog passed. A mismatched key and an impossible mission were rejected.')
})().catch(e=>{console.error(e);process.exitCode=1});
