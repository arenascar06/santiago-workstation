'use strict';
const assert=require('node:assert/strict'),{generateKeyPairSync}=require('node:crypto');
const {firmar}=require('../scripts/misiones.cjs');
const datos=require('../misiones/catalogo.json');
(async()=>{
 const temporal=()=>generateKeyPairSync('ec',{namedCurve:'prime256v1'});
 const {privateKey,publicKey}=temporal(),publica=publicKey.export({format:'jwk'});
 const registro=await firmar(datos,privateKey,publica);
 assert.equal(registro.tag_name,'misiones-v1');
 assert.deepEqual(JSON.parse(Buffer.from(registro.body.split('.')[1],'base64url')),datos);
 await assert.rejects(firmar(datos,temporal().privateKey,publica),{code:'FIRMA'});
 await assert.rejects(firmar({revision:1,misiones:[{...datos.misiones[0],segundos:1}]},privateKey,publica),/montaje/);
 console.log('Catálogo publicable. Se rechazaron otra clave y una misión imposible.')
})().catch(e=>{console.error(e);process.exitCode=1});
