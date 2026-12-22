'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {mock}=require('node:test');
const {generateKeyPairSync,createHash,webcrypto}=require('node:crypto');
const {publicKey:readPublicKey,pack,verify}=require('../scripts/publish-portable.cjs');
const temporary=()=>generateKeyPairSync('ec',{namedCurve:'prime256v1'});
const {privateKey,publicKey}=temporary(),jwk=publicKey.export({format:'jwk'});
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');

// These tests do not use the publisher's key or local files.
function testAnchor(){
 let simulated=null;
 const reading=mock.method(fs,'readFileSync',(sourceFile,encoding)=>{
  assert.equal(path.basename(sourceFile),'portable-key.json');
  assert.equal(encoding,'utf8');
  return JSON.stringify(simulated)
 });
 try{
  assert.equal(readPublicKey(),null);
  assert.throws(()=>readPublicKey(true),/Initialize/);
  simulated={y:jwk.y,x:jwk.x,kty:jwk.kty,crv:jwk.crv};
  assert.deepEqual(readPublicKey(),jwk);
  assert.deepEqual(Object.keys(readPublicKey(true)),['kty','crv','x','y']);
  for(simulated of [privateKey.export({format:'jwk'}),{...jwk,crv:'P-384'},{...jwk,alg:'ES256'},
   {...jwk,x:'A'.repeat(43),y:'A'.repeat(43)},{...jwk,x:jwk.x+'='},[],false])assert.throws(()=>readPublicKey())
 }finally{reading.mock.restore()}
}
async function testSignature(){
 const html=Buffer.from('<html>¡Taller portátil!</html>\r\n'),version='1.10.2';
 const {indice:index,partes:parts}=pack(html,version,privateKey);
 const data={producto:'TallerSantiago',formato:1,version,bytes:html.length,sha256:sha256(html),partes:[sha256(html)]};
 assert.deepEqual(parts,[html]);
 assert.deepEqual(Object.keys(index),['datos','firma']);
 assert.equal(JSON.stringify(index.datos),JSON.stringify(data));
 assert.match(index.firma,/^[A-Za-z0-9_-]{86}$/);
 const signature=Buffer.from(index.firma,'base64url');
 assert.equal(signature.length,64);
 const fieldKey=await webcrypto.subtle.importKey('jwk',jwk,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
 const verifyInBrowser=text=>webcrypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},fieldKey,signature,Buffer.from(text));
 assert.equal(await verifyInBrowser('TALLER-PORTATIL-1\n'+JSON.stringify(data)),true);
 assert.equal(await verifyInBrowser(JSON.stringify(data)),false);
 verify(index,data,jwk);
 assert.throws(()=>verify(index,data,temporary().publicKey.export({format:'jwk'})));
 assert.throws(()=>verify({...index,adicional:true},data,jwk));
 assert.throws(()=>verify({...index,firma:index.firma+'='},data,jwk));
 for(const localChange of [{version:'1.10.3'},{bytes:html.length+1},{formato:2},{producto:'Otro'},{sha256:'a'.repeat(64)},{partes:[]}]){
  const tampered={...data,...localChange};
  assert.throws(()=>verify(index,tampered,jwk));
  assert.throws(()=>verify({...index,datos:tampered},tampered,jwk))
 }
 for(const v of [null,1,'v1.0.0','1.02.3','1.0','1.0.0-beta','1.0.0/otro','100000.0.1'])assert.throws(()=>pack(html,v,privateKey));
 for(const text of ['',Buffer.alloc(0),new Uint8Array(1)])assert.throws(()=>pack(text,version,privateKey));
 for(const lookupKey of [undefined,publicKey,generateKeyPairSync('ec',{namedCurve:'secp384r1'}).privateKey])
  assert.throws(()=>pack(html,version,lookupKey))
}
function testParts(){
 const limit=40*1024*1024,html=Buffer.alloc(5*limit+1);
 for(let i=0;i<5;i++)html[i*limit]=i+1;
 assert.throws(()=>pack(html,'1.0.0',privateKey),/200 MiB/);
 for(const size of [limit,limit+1,5*limit]){
  const bytes=html.subarray(0,size),{indice:index,partes:parts}=pack(bytes,'0.0.1',privateKey);
  assert.equal(parts.length,Math.ceil(size/limit));
  assert.equal(index.datos.bytes,size);
  assert.equal(index.datos.sha256,sha256(bytes));
  parts.forEach((p,i)=>{
   assert.ok(Buffer.isBuffer(p));
   assert.equal(p.length,Math.min(limit,size-i*limit));
   assert.ok(p.equals(bytes.subarray(i*limit,(i+1)*limit)));
   assert.equal(index.datos.partes[i],sha256(p))
  });
  verify(index,index.datos,jwk)
 }
}
(async()=>{
 testAnchor();
 await testSignature();
 testParts();
 console.log('Firma portátil validada con WebCrypto. Se comprobaron el índice, las claves y los límites hasta 200 MiB.')
})().catch(e=>{console.error(e);process.exitCode=1});
