'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {mock}=require('node:test');
const {generateKeyPairSync,createHash,webcrypto}=require('node:crypto');
const {publica,empaquetar,verificar}=require('../scripts/publicar-portatil.cjs');
const temporal=()=>generateKeyPairSync('ec',{namedCurve:'prime256v1'});
const {privateKey,publicKey}=temporal(),jwk=publicKey.export({format:'jwk'});
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');

// La clave del autor y los archivos de la máquina quedan fuera de estas pruebas.
function probarAncla(){
 let simulada=null;
 const lectura=mock.method(fs,'readFileSync',(archivo,encoding)=>{
  assert.equal(path.basename(archivo),'clave-portatil.json');
  assert.equal(encoding,'utf8');
  return JSON.stringify(simulada)
 });
 try{
  assert.equal(publica(),null);
  assert.throws(()=>publica(true),/Inicializa/);
  simulada={y:jwk.y,x:jwk.x,kty:jwk.kty,crv:jwk.crv};
  assert.deepEqual(publica(),jwk);
  assert.deepEqual(Object.keys(publica(true)),['kty','crv','x','y']);
  for(simulada of [privateKey.export({format:'jwk'}),{...jwk,crv:'P-384'},{...jwk,alg:'ES256'},
   {...jwk,x:'A'.repeat(43),y:'A'.repeat(43)},{...jwk,x:jwk.x+'='},[],false])assert.throws(()=>publica())
 }finally{lectura.mock.restore()}
}
async function probarFirma(){
 const html=Buffer.from('<html>¡Taller portátil!</html>\r\n'),version='1.10.2';
 const {indice,partes}=empaquetar(html,version,privateKey);
 const datos={producto:'TallerSantiago',formato:1,version,bytes:html.length,sha256:sha256(html),partes:[sha256(html)]};
 assert.deepEqual(partes,[html]);
 assert.deepEqual(Object.keys(indice),['datos','firma']);
 assert.equal(JSON.stringify(indice.datos),JSON.stringify(datos));
 assert.match(indice.firma,/^[A-Za-z0-9_-]{86}$/);
 const firma=Buffer.from(indice.firma,'base64url');
 assert.equal(firma.length,64);
 const clave=await webcrypto.subtle.importKey('jwk',jwk,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
 const verificarEnNavegador=texto=>webcrypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},clave,firma,Buffer.from(texto));
 assert.equal(await verificarEnNavegador('TALLER-PORTATIL-1\n'+JSON.stringify(datos)),true);
 assert.equal(await verificarEnNavegador(JSON.stringify(datos)),false);
 verificar(indice,datos,jwk);
 assert.throws(()=>verificar(indice,datos,temporal().publicKey.export({format:'jwk'})));
 assert.throws(()=>verificar({...indice,adicional:true},datos,jwk));
 assert.throws(()=>verificar({...indice,firma:indice.firma+'='},datos,jwk));
 for(const cambio of [{version:'1.10.3'},{bytes:html.length+1},{formato:2},{producto:'Otro'},{sha256:'a'.repeat(64)},{partes:[]}]){
  const alterados={...datos,...cambio};
  assert.throws(()=>verificar(indice,alterados,jwk));
  assert.throws(()=>verificar({...indice,datos:alterados},alterados,jwk))
 }
 for(const v of [null,1,'v1.0.0','1.02.3','1.0','1.0.0-beta','1.0.0/otro','100000.0.1'])assert.throws(()=>empaquetar(html,v,privateKey));
 for(const texto of ['',Buffer.alloc(0),new Uint8Array(1)])assert.throws(()=>empaquetar(texto,version,privateKey));
 for(const llave of [undefined,publicKey,generateKeyPairSync('ec',{namedCurve:'secp384r1'}).privateKey])
  assert.throws(()=>empaquetar(html,version,llave))
}
function probarPartes(){
 const limite=40*1024*1024,html=Buffer.alloc(5*limite+1);
 for(let i=0;i<5;i++)html[i*limite]=i+1;
 assert.throws(()=>empaquetar(html,'1.0.0',privateKey),/200 MiB/);
 for(const tamano of [limite,limite+1,5*limite]){
  const bytes=html.subarray(0,tamano),{indice,partes}=empaquetar(bytes,'0.0.1',privateKey);
  assert.equal(partes.length,Math.ceil(tamano/limite));
  assert.equal(indice.datos.bytes,tamano);
  assert.equal(indice.datos.sha256,sha256(bytes));
  partes.forEach((p,i)=>{
   assert.ok(Buffer.isBuffer(p));
   assert.equal(p.length,Math.min(limite,tamano-i*limite));
   assert.ok(p.equals(bytes.subarray(i*limite,(i+1)*limite)));
   assert.equal(indice.datos.partes[i],sha256(p))
  });
  verificar(indice,indice.datos,jwk)
 }
}
(async()=>{
 probarAncla();
 await probarFirma();
 probarPartes();
 console.log('Firma portátil validada con WebCrypto. Se comprobaron el índice, las claves y los límites hasta 200 MiB.')
})().catch(e=>{console.error(e);process.exitCode=1});
