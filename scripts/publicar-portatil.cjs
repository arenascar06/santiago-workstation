'use strict';
// Solo para el adulto que distribuye el juego. La compilación solo lee publica().
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {createHash,createPublicKey,createPrivateKey,generateKeyPairSync,sign,verify}=require('node:crypto');
const {execFileSync}=require('node:child_process');
const raiz=path.resolve(__dirname,'..'),dist=path.join(raiz,'dist'),canal=path.join(dist,'canal-portatil');
const ancla=path.join(raiz,'src/laboratorio/clave-portatil.json');
const carpeta=path.join(os.homedir(),'.taller-santiago'),secreto=path.join(carpeta,'portatil.pem');
const bloque=40*1024*1024,maximo=5*bloque;
const sha256=datos=>createHash('sha256').update(datos).digest('hex');
const mensaje=datos=>Buffer.from('TALLER-PORTATIL-1\n'+JSON.stringify(datos),'utf8');
const parte=i=>path.join(canal,'parte'+(i+1)+'.bin');
const archivoIndice=path.join(canal,'indice.json');

function jwk(clave){
 const {kty,crv,x,y}=clave.export({format:'jwk'});
 if(kty!=='EC'||crv!=='P-256')throw Error('Se necesita una clave P-256.');
 return {kty,crv,x,y}
}
function publica(obligatoria=false){
 const valor=JSON.parse(fs.readFileSync(ancla,'utf8'));
 if(valor===null&&!obligatoria)return null;
 if(valor===null)throw Error('Inicializa la clave portátil en casa antes de preparar el juego.');
 if(Object.keys(valor).sort().join(',')!=='crv,kty,x,y'||valor.kty!=='EC'||valor.crv!=='P-256'||
    ![valor.x,valor.y].every(v=>typeof v==='string'&&/^[A-Za-z0-9_-]{43}$/.test(v)))
  throw Error('Solo se admite la clave pública P-256 sin datos privados.');
 const clave=jwk(createPublicKey({key:valor,format:'jwk'}));
 if(clave.x!==valor.x||clave.y!==valor.y)throw Error('La clave pública portátil es incorrecta.');
 return clave
}
function privada(clave,iniciar=false){
 if(iniciar)fs.mkdirSync(carpeta,{recursive:true,mode:0o700});
 if(!fs.lstatSync(carpeta,{throwIfNoEntry:false})?.isDirectory())throw Error('Revisa la carpeta de claves de casa.');
 const relativa=path.relative(fs.realpathSync(raiz),fs.realpathSync(carpeta));
 if(!path.isAbsolute(relativa)&&relativa!=='..'&&!relativa.startsWith('..'+path.sep))
  throw Error('La clave privada debe permanecer fuera del repositorio.');
 if(!fs.existsSync(secreto)){
  if(clave||!iniciar)throw Error('Recupera la clave portátil original de casa.');
  const par=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
  fs.writeFileSync(secreto,par.privateKey.export({type:'pkcs8',format:'pem'}),{flag:'wx',mode:0o600})
 }
 const info=fs.lstatSync(secreto);
 if(!info.isFile()||info.nlink!==1)throw Error('La clave portátil debe ser un archivo privado sin enlaces.');
 const llave=createPrivateKey(fs.readFileSync(secreto)),actual=jwk(createPublicKey(llave));
 if(clave&&(clave.x!==actual.x||clave.y!==actual.y))throw Error('La clave de casa no coincide con la del juego.');
 const misiones=require('./clave-publica.cjs')();
 if(misiones&&misiones.x===actual.x&&misiones.y===actual.y)throw Error('Usa una clave diferente de la de misiones.');
 return llave
}
function inicializar(){
 const anterior=publica(),clave=jwk(createPublicKey(privada(anterior,true)));
 if(!anterior)fs.writeFileSync(ancla,JSON.stringify(clave,null,2)+'\n');
 console.log('Guarda una copia protegida de',secreto);
 console.log('Incluye en el proyecto solo src/laboratorio/clave-portatil.json y vuelve a compilar el juego.')
}

function validarVersion(version){
 if(typeof version!=='string'||!/^(?:0|[1-9]\d{0,4})(?:\.(?:0|[1-9]\d{0,4})){2}$/.test(version))
  throw Error('La versión debe tener el formato X.Y.Z.')
}
function dividir(buffer,version){
 validarVersion(version);
 if(!Buffer.isBuffer(buffer)||!buffer.length||buffer.length>maximo)throw Error('Tamaño de paquete inválido. El máximo es 200 MiB.');
 const partes=[];
 for(let i=0;i<buffer.length;i+=bloque)partes.push(buffer.subarray(i,i+bloque));
 const datos={producto:'TallerSantiago',formato:1,version,bytes:buffer.length,sha256:sha256(buffer),partes:partes.map(sha256)};
 return {datos,partes}
}
function empaquetar(buffer,version,privateKey){
 if(privateKey?.type!=='private'||privateKey.asymmetricKeyType!=='ec'||privateKey.asymmetricKeyDetails.namedCurve!=='prime256v1')
  throw Error('Se necesita una clave privada P-256.');
 const {datos,partes}=dividir(buffer,version);
 const firma=sign('sha256',mensaje(datos),{key:privateKey,dsaEncoding:'ieee-p1363'}).toString('base64url');
 return {indice:{datos,firma},partes}
}
function verificar(indice,datos,clave){
 const firma=indice?.firma;
 if(typeof firma!=='string'||!/^[\w-]{86}$/.test(firma)||Buffer.from(firma,'base64url').toString('base64url')!==firma||
    JSON.stringify(indice)!==JSON.stringify({datos,firma})||
    !verify('sha256',mensaje(datos),{key:createPublicKey({key:clave,format:'jwk'}),dsaEncoding:'ieee-p1363'},Buffer.from(firma,'base64url')))
  throw Error('El índice firmado no corresponde al juego. Vuelve a preparar el paquete.')
}
function archivoSeguro(ruta,limite){
 const info=fs.lstatSync(ruta,{throwIfNoEntry:false});
 if(!info)return false;
 if(!info.isFile()||info.nlink!==1||info.size>limite)throw Error('Revisa el archivo '+path.basename(ruta)+'.');
 return true
}
function preparar(html,version,clave){
 const {indice,partes}=empaquetar(html,version,privada(clave));
 verificar(indice,indice.datos,clave);
 for(let i=0;i<5;i++){
  const existe=archivoSeguro(parte(i),bloque);
  if(i<partes.length)fs.writeFileSync(parte(i),partes[i]);
  else if(existe)fs.unlinkSync(parte(i))
 }
 archivoSeguro(archivoIndice,4096);
 fs.writeFileSync(archivoIndice,JSON.stringify(indice)+'\n');
 console.log('Paquete firmado en dist/canal-portatil.',partes.length,'partes. Aún no se ha publicado.')
}

function git(args,input){
 return execFileSync('git',args,{cwd:raiz,windowsHide:true,input,encoding:'utf8',
  env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'never'}}).trim()
}
function publicar(html,version,clave){
 const {datos,partes}=dividir(html,version);
 archivoSeguro(archivoIndice,4096);
 const indice=JSON.parse(fs.readFileSync(archivoIndice,'utf8'));
 verificar(indice,datos,clave);
 partes.forEach((contenido,i)=>{
  if(!archivoSeguro(parte(i),bloque)||!fs.readFileSync(parte(i)).equals(contenido))
   throw Error('La parte '+(i+1)+' cambió. Vuelve a preparar el paquete.')
 });
 const destino=git(['remote','get-url','--push','--all','origin']);
 if(!/^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)arenascar06\/santiago-workstation(?:\.git)?$/.test(destino))
  throw Error('Revisa el destino de publicación de origin.');
 // Construir el árbol sin usar el índice del adulto ni cambiar su rama de trabajo.
 function entrada(nombre,bytes){
  const id=git(['hash-object','-w','--stdin','--no-filters'],bytes);
  return '100644 blob '+id+'\t'+nombre+'\n'
 }
 const entradas=[entrada('indice.json',Buffer.from(JSON.stringify(indice)+'\n')),
  ...partes.map((contenido,i)=>entrada(path.basename(parte(i)),contenido))];
 const arbol=git(['mktree'],entradas.join(''));
 const commit=git(['commit-tree',arbol,'-m','Taller portátil v'+version]);
 const ref='refs/heads/taller-portatil-v'+version;
 // El valor esperado vacío exige que la rama aún no exista en el servidor.
 const estado=git(['push','--porcelain','--no-follow-tags','--recurse-submodules=no','--force-with-lease='+ref+':','origin',commit+':'+ref]);
 // Git también devuelve éxito si ya estaba publicado exactamente el mismo commit.
 const creada=estado.split(/\r?\n/).some(linea=>linea.startsWith('*\t')&&linea.split('\t')[1].endsWith(':'+ref));
 if(!creada)throw Error('No se creó la rama '+ref+'. Comprueba si esta versión ya está publicada.');
 console.log('Paquete publicado en',ref)
}
function ejecutar(accion){
 if(accion==='iniciar')return inicializar();
 if(!['preparar','publicar'].includes(accion))throw Error('Usa iniciar, preparar o publicar.');
 const {version}=require('../package.json'),clave=publica(true);
 validarVersion(version);
 const archivo=path.join(dist,'Taller-Santiago-v'+version+'.html');
 if(!fs.lstatSync(dist,{throwIfNoEntry:false})?.isDirectory()||!archivoSeguro(archivo,maximo))
  throw Error('Primero prepara la versión de distribución.');
 const html=fs.readFileSync(archivo);
 if(html.length<1024||!html.subarray(0,256).includes('<meta name="taller-version" content="'+version+'">')||
    !html.includes('const clavePortatil='+JSON.stringify(clave)+';'))throw Error('Vuelve a compilar el juego con la versión y la clave portátil actuales.');
 if(accion==='preparar'&&!fs.existsSync(canal))fs.mkdirSync(canal);
 if(!fs.lstatSync(canal,{throwIfNoEntry:false})?.isDirectory())throw Error('Revisa la carpeta dist/canal-portatil.');
 if(accion==='preparar')return preparar(html,version,clave);
 publicar(html,version,clave)
}
if(require.main===module){
 try{ejecutar(process.argv.length===3?process.argv[2]:null)}
 catch(e){console.error(e.message);process.exitCode=1}
}
module.exports={publica,empaquetar,verificar};
