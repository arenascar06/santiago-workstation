'use strict';
const assert = require('node:assert/strict');
const {leer:read,fusionar:merge} = require('./extra-reader.js');
const {subtle} = globalThis.crypto;
const algorithm = {name:'ECDSA',hash:'SHA-256'};
const pairTemporary = () => subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);
const lighthouse = {id:'faro-nevado',titulo:'El faro del paso nevado',zona:4,segundos:25,centilitros:40,cabina:1,ruedas:2,extra:3};
const bridge = {...lighthouse,id:'puente-sur',titulo:'El puente del sur',zona:6};
const bundle = (revision, ...missions) => ({revision,misiones:missions});
const initial = bundle(1,lighthouse);
const b64 = x => Buffer.from(x).toString('base64url');

(async () => {
  const {publicKey,privateKey} = await pairTemporary();
  assert.equal(privateKey.extractable,false);
  assert.equal(read,globalThis.ExtrasTaller.leer);
  async function signData(data) {
    const bin = Buffer.isBuffer(data) ? data : Buffer.from(JSON.stringify(data));
    const signature = await subtle.sign(algorithm,privateKey,bin);
    return {tag_name:'misiones-v1',draft:false,prerelease:true,body:'TALLER1.'+b64(bin)+'.'+b64(signature)};
  }
  let negative=0;
  async function errorState(publication,code,fieldKey=publicKey) {
    await assert.rejects(read(publication,fieldKey),{code});
    negative++;
  }
  const pub = await signData(initial);
  const one = await read(pub,publicKey);
  assert.deepEqual(one,initial);
  assert.deepEqual(await read({...pub,body:pub.body+'\r\n'},publicKey),initial);
  assert.ok(Object.isFrozen(one) && Object.isFrozen(one.misiones) && Object.isFrozen(one.misiones[0]));
  const pretty = await signData(Buffer.from(JSON.stringify(initial,null,2)));
  assert.deepEqual(await read(pretty,publicKey),initial);
  for (const tampering of [{draft:true},{draft:0},{prerelease:false},{tag_name:'v1.5.0'}])
    await errorState({...pub,...tampering},'PUBLICACION');
  await errorState([pub],'PUBLICACION');
  await errorState({...pub,body:'X'.repeat(45000)},'TAMANO');
  await errorState({...pub,body:pub.body+'.otro'},'SOBRE');
  await errorState({...pub,body:pub.body.replace('TALLER1.','TALLER1.!')},'BASE64');
  await errorState(pub,'CLAVE',privateKey);
  await errorState(pub,'FIRMA',(await pairTemporary()).publicKey);
  const parts=pub.body.split('.');
  const signature = Buffer.from(parts[2],'base64url');
  signature[0] ^= 4;
  await errorState({...pub,body:parts[0]+'.'+parts[1]+'.'+b64(signature)},'FIRMA');
  await errorState({...pub,body:'TALLER1.'+b64(JSON.stringify(bundle(1,bridge)))+'.'+parts[2]},'FIRMA');
  await errorState(await signData(Buffer.from([0xff,0xfe])),'JSON');
  await errorState(await signData(Buffer.from('{"revision":1,"revision":1,"misiones":['+JSON.stringify(lighthouse)+']}')),'DUPLICADO');
  for (const [data,code] of [
    [{...initial,progreso:[]},'ESQUEMA'], [bundle(0,lighthouse),'RANGO'],
    [bundle(1),'CANTIDAD'], [bundle(1,...Array(101).fill(lighthouse)),'CANTIDAD'],
    [bundle(1,lighthouse,lighthouse),'DUPLICADO'],[bundle(1,{...lighthouse,script:'x'}),'ESQUEMA'],
    [bundle(1,{...lighthouse,id:'../abc'}),'ID'],[bundle(1,{...lighthouse,titulo:'<b>Hola</b>'}),'TITULO'],
    [bundle(1,{...lighthouse,titulo:'a'.repeat(81)}),'TITULO']
  ]) await errorState(await signData(data),code);
  for (const changes of [{zona:7},{zona:0},{segundos:0},{centilitros:0.5},{cabina:4},{ruedas:3},{extra:4},{extra:'3'}])
    await errorState(await signData(bundle(1,{...lighthouse,...changes})),'RANGO');
  const a = merge(null,one);
  const b = await read(await signData(bundle(2,bridge)),publicKey);
  const catalog = merge(a,b);
  assert.deepEqual(a,initial);
  assert.deepEqual(catalog,bundle(2,lighthouse,bridge));
  assert.deepEqual(merge(catalog,b),catalog);
  assert.deepEqual(merge(catalog,bundle(3,bridge,lighthouse)),bundle(3,lighthouse,bridge));
  const copy=structuredClone(catalog);
  for (const [entry,code] of [
    [one,'RETROCESO'], [bundle(2,{...bridge,id:'lago'}),'REVISION'],
    [bundle(3,{...bridge,id:'lago'},{...lighthouse,segundos:24}),'COLISION']
  ]) {
    assert.throws(()=>merge(catalog,entry),{code});
    assert.deepEqual(catalog,copy);
    negative++;
  }
  console.log('CORRECTO. Firma temporal, esquema, fusión acumulativa e idempotencia. Rechazos esperados:',negative);
})().catch(e => {console.error(e); process.exitCode=1;});
