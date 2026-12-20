'use strict';
const assert = require('node:assert/strict');
const {leer,fusionar} = require('./lector-extras.js');
const {subtle} = globalThis.crypto;
const algoritmo = {name:'ECDSA',hash:'SHA-256'};
const parTemporal = () => subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);
const faro = {id:'faro-nevado',titulo:'El faro del paso nevado',zona:4,segundos:25,centilitros:40,cabina:1,ruedas:2,extra:3};
const puente = {...faro,id:'puente-sur',titulo:'El puente del sur',zona:6};
const paquete = (revision, ...misiones) => ({revision,misiones});
const inicial = paquete(1,faro);
const b64 = x => Buffer.from(x).toString('base64url');

(async () => {
  const {publicKey,privateKey} = await parTemporal();
  assert.equal(privateKey.extractable,false);
  assert.equal(leer,globalThis.ExtrasTaller.leer);
  async function firmar(datos) {
    const bin = Buffer.isBuffer(datos) ? datos : Buffer.from(JSON.stringify(datos));
    const firma = await subtle.sign(algoritmo,privateKey,bin);
    return {tag_name:'misiones-v1',draft:false,prerelease:true,body:'TALLER1.'+b64(bin)+'.'+b64(firma)};
  }
  let negativos=0;
  async function falla(publicacion,code,clave=publicKey) {
    await assert.rejects(leer(publicacion,clave),{code});
    negativos++;
  }
  const pub = await firmar(inicial);
  const uno = await leer(pub,publicKey);
  assert.deepEqual(uno,inicial);
  assert.deepEqual(await leer({...pub,body:pub.body+'\r\n'},publicKey),inicial);
  assert.ok(Object.isFrozen(uno) && Object.isFrozen(uno.misiones) && Object.isFrozen(uno.misiones[0]));
  const bonito = await firmar(Buffer.from(JSON.stringify(inicial,null,2)));
  assert.deepEqual(await leer(bonito,publicKey),inicial);
  for (const alteracion of [{draft:true},{draft:0},{prerelease:false},{tag_name:'v1.5.0'}])
    await falla({...pub,...alteracion},'PUBLICACION');
  await falla([pub],'PUBLICACION');
  await falla({...pub,body:'X'.repeat(45000)},'TAMANO');
  await falla({...pub,body:pub.body+'.otro'},'SOBRE');
  await falla({...pub,body:pub.body.replace('TALLER1.','TALLER1.!')},'BASE64');
  await falla(pub,'CLAVE',privateKey);
  await falla(pub,'FIRMA',(await parTemporal()).publicKey);
  const partes=pub.body.split('.');
  const firma = Buffer.from(partes[2],'base64url');
  firma[0] ^= 4;
  await falla({...pub,body:partes[0]+'.'+partes[1]+'.'+b64(firma)},'FIRMA');
  await falla({...pub,body:'TALLER1.'+b64(JSON.stringify(paquete(1,puente)))+'.'+partes[2]},'FIRMA');
  await falla(await firmar(Buffer.from([0xff,0xfe])),'JSON');
  await falla(await firmar(Buffer.from('{"revision":1,"revision":1,"misiones":['+JSON.stringify(faro)+']}')),'DUPLICADO');
  for (const [datos,code] of [
    [{...inicial,progreso:[]},'ESQUEMA'], [paquete(0,faro),'RANGO'],
    [paquete(1),'CANTIDAD'], [paquete(1,...Array(101).fill(faro)),'CANTIDAD'],
    [paquete(1,faro,faro),'DUPLICADO'],[paquete(1,{...faro,script:'x'}),'ESQUEMA'],
    [paquete(1,{...faro,id:'../abc'}),'ID'],[paquete(1,{...faro,titulo:'<b>Hola</b>'}),'TITULO'],
    [paquete(1,{...faro,titulo:'a'.repeat(81)}),'TITULO']
  ]) await falla(await firmar(datos),code);
  for (const cambios of [{zona:7},{zona:0},{segundos:0},{centilitros:0.5},{cabina:4},{ruedas:3},{extra:4},{extra:'3'}])
    await falla(await firmar(paquete(1,{...faro,...cambios})),'RANGO');
  const a = fusionar(null,uno);
  const b = await leer(await firmar(paquete(2,puente)),publicKey);
  const catalogo = fusionar(a,b);
  assert.deepEqual(a,inicial);
  assert.deepEqual(catalogo,paquete(2,faro,puente));
  assert.deepEqual(fusionar(catalogo,b),catalogo);
  assert.deepEqual(fusionar(catalogo,paquete(3,puente,faro)),paquete(3,faro,puente));
  const copia=structuredClone(catalogo);
  for (const [entrada,code] of [
    [uno,'RETROCESO'], [paquete(2,{...puente,id:'lago'}),'REVISION'],
    [paquete(3,{...puente,id:'lago'},{...faro,segundos:24}),'COLISION']
  ]) {
    assert.throws(()=>fusionar(catalogo,entrada),{code});
    assert.deepEqual(catalogo,copia);
    negativos++;
  }
  console.log('CORRECTO. Firma temporal, esquema, fusión acumulativa e idempotencia. Rechazos esperados:',negativos);
})().catch(e => {console.error(e); process.exitCode=1;});
