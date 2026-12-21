'use strict';
// For the adult distributing the game. The build only calls publica().
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {createHash,createPublicKey,createPrivateKey,generateKeyPairSync,sign,verify:verifySignature}=require('node:crypto');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist'),channel=path.join(dist,'canal-portatil');
const trustAnchor=path.join(root,'src/laboratory/portable-key.json');
const folder=path.join(os.homedir(),'.taller-santiago'),secret=path.join(folder,'portatil.pem');
const block=40*1024*1024,maximum=5*block;
const sha256=data=>createHash('sha256').update(data).digest('hex');
const message=data=>Buffer.from('TALLER-PORTATIL-1\n'+JSON.stringify(data),'utf8');
const part=i=>path.join(channel,'parte'+(i+1)+'.bin');
const indexFile=path.join(channel,'indice.json');

function jwk(fieldKey){
 const {kty,crv,x,y}=fieldKey.export({format:'jwk'});
 if(kty!=='EC'||crv!=='P-256')throw Error('Se necesita una clave P-256.');
 return {kty,crv,x,y}
}
function publicKey(required=false){
 const value=JSON.parse(fs.readFileSync(trustAnchor,'utf8'));
 if(value===null&&!required)return null;
 if(value===null)throw Error('Inicializa la clave portátil en casa antes de preparar el juego.');
 if(Object.keys(value).sort().join(',')!=='crv,kty,x,y'||value.kty!=='EC'||value.crv!=='P-256'||
    ![value.x,value.y].every(v=>typeof v==='string'&&/^[A-Za-z0-9_-]{43}$/.test(v)))
  throw Error('Solo se admite la clave pública P-256 sin datos privados.');
 const fieldKey=jwk(createPublicKey({key:value,format:'jwk'}));
 if(fieldKey.x!==value.x||fieldKey.y!==value.y)throw Error('La clave pública portátil es incorrecta.');
 return fieldKey
}
function privateKey(fieldKey,startUp=false){
 if(startUp)fs.mkdirSync(folder,{recursive:true,mode:0o700});
 if(!fs.lstatSync(folder,{throwIfNoEntry:false})?.isDirectory())throw Error('Revisa la carpeta de claves de casa.');
 const relative=path.relative(fs.realpathSync(root),fs.realpathSync(folder));
 if(!path.isAbsolute(relative)&&relative!=='..'&&!relative.startsWith('..'+path.sep))
  throw Error('La clave privada debe permanecer fuera del repositorio.');
 if(!fs.existsSync(secret)){
  if(fieldKey||!startUp)throw Error('Recupera la clave portátil original de casa.');
  const pair=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
  fs.writeFileSync(secret,pair.privateKey.export({type:'pkcs8',format:'pem'}),{flag:'wx',mode:0o600})
 }
 const info=fs.lstatSync(secret);
 if(!info.isFile()||info.nlink!==1)throw Error('La clave portátil debe ser un archivo privado sin enlaces.');
 const lookupKey=createPrivateKey(fs.readFileSync(secret)),current=jwk(createPublicKey(lookupKey));
 if(fieldKey&&(fieldKey.x!==current.x||fieldKey.y!==current.y))throw Error('La clave de casa no coincide con la del juego.');
 const missions=require('./public-key.cjs')();
 if(missions&&missions.x===current.x&&missions.y===current.y)throw Error('Usa una clave diferente de la de misiones.');
 return lookupKey
}
function initialize(){
 const previous=publicKey(),fieldKey=jwk(createPublicKey(privateKey(previous,true)));
 if(!previous)fs.writeFileSync(trustAnchor,JSON.stringify(fieldKey,null,2)+'\n');
 console.log('Guarda una copia protegida de',secret);
 console.log('Incluye en el proyecto solo src/laboratory/portable-key.json y vuelve a compilar el juego.')
}

function validateVersion(version){
 if(typeof version!=='string'||!/^(?:0|[1-9]\d{0,4})(?:\.(?:0|[1-9]\d{0,4})){2}$/.test(version))
  throw Error('La versión debe tener el formato X.Y.Z.')
}
function split(buffer,version){
 validateVersion(version);
 if(!Buffer.isBuffer(buffer)||!buffer.length||buffer.length>maximum)throw Error('Tamaño de paquete inválido. El máximo es 200 MiB.');
 const parts=[];
 for(let i=0;i<buffer.length;i+=block)parts.push(buffer.subarray(i,i+block));
 const data={producto:'TallerSantiago',formato:1,version,bytes:buffer.length,sha256:sha256(buffer),partes:parts.map(sha256)};
 return {datos:data,partes:parts}
}
function pack(buffer,version,privateKey){
 if(privateKey?.type!=='private'||privateKey.asymmetricKeyType!=='ec'||privateKey.asymmetricKeyDetails.namedCurve!=='prime256v1')
  throw Error('Se necesita una clave privada P-256.');
 const {datos:data,partes:parts}=split(buffer,version);
 const signature=sign('sha256',message(data),{key:privateKey,dsaEncoding:'ieee-p1363'}).toString('base64url');
 return {indice:{datos:data,firma:signature},partes:parts}
}
function verify(index,data,fieldKey){
 const signature=index?.firma;
 if(typeof signature!=='string'||!/^[\w-]{86}$/.test(signature)||Buffer.from(signature,'base64url').toString('base64url')!==signature||
    JSON.stringify(index)!==JSON.stringify({datos:data,firma:signature})||
    !verifySignature('sha256',message(data),{key:createPublicKey({key:fieldKey,format:'jwk'}),dsaEncoding:'ieee-p1363'},Buffer.from(signature,'base64url')))
  throw Error('El índice firmado no corresponde al juego. Vuelve a preparar el paquete.')
}
function safeFile(route,limit){
 const info=fs.lstatSync(route,{throwIfNoEntry:false});
 if(!info)return false;
 if(!info.isFile()||info.nlink!==1||info.size>limit)throw Error('Revisa el archivo '+path.basename(route)+'.');
 return true
}
function prepare(html,version,fieldKey){
 const {indice:index,partes:parts}=pack(html,version,privateKey(fieldKey));
 verify(index,index.datos,fieldKey);
 for(let i=0;i<5;i++){
  const exists=safeFile(part(i),block);
  if(i<parts.length)fs.writeFileSync(part(i),parts[i]);
  else if(exists)fs.unlinkSync(part(i))
 }
 safeFile(indexFile,4096);
 fs.writeFileSync(indexFile,JSON.stringify(index)+'\n');
 console.log('Paquete firmado en dist/canal-portatil.',parts.length,'partes. Aún no se ha publicado.')
}

function git(args,input){
 return execFileSync('git',args,{cwd:root,windowsHide:true,input,encoding:'utf8',
  env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'never'}}).trim()
}
function publish(html,version,fieldKey){
 const {datos:data,partes:parts}=split(html,version);
 safeFile(indexFile,4096);
 const index=JSON.parse(fs.readFileSync(indexFile,'utf8'));
 verify(index,data,fieldKey);
 parts.forEach((content,i)=>{
  if(!safeFile(part(i),block)||!fs.readFileSync(part(i)).equals(content))
   throw Error('La parte '+(i+1)+' cambió. Vuelve a preparar el paquete.')
 });
 const destination=git(['remote','get-url','--push','--all','origin']);
 if(!/^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)arenascar06\/santiago-workstation(?:\.git)?$/.test(destination))
  throw Error('Revisa el destino de publicación de origin.');
 // Build the tree without using the adult's Git index or switching branches.
 function entry(name,bytes){
  const id=git(['hash-object','-w','--stdin','--no-filters'],bytes);
  return '100644 blob '+id+'\t'+name+'\n'
 }
 const entries=[entry('indice.json',Buffer.from(JSON.stringify(index)+'\n')),
  ...parts.map((content,i)=>entry(path.basename(part(i)),content))];
 const tree=git(['mktree'],entries.join(''));
 const commit=git(['commit-tree',tree,'-m','Taller portátil v'+version]);
 const ref='refs/heads/taller-portatil-v'+version;
 // An empty expected value requires the branch to be absent on the server.
 const state=git(['push','--porcelain','--no-follow-tags','--recurse-submodules=no','--force-with-lease='+ref+':','origin',commit+':'+ref]);
 // Git also reports success when the exact same commit is already published.
 const created=state.split(/\r?\n/).some(line=>line.startsWith('*\t')&&line.split('\t')[1].endsWith(':'+ref));
 if(!created)throw Error('No se creó la rama '+ref+'. Comprueba si esta versión ya está publicada.');
 console.log('Paquete publicado en',ref)
}
function run(command){
 // Accept the command names used by the 1.x release workflow.
 const action=new Map([['iniciar','init'],['preparar','prepare'],['publicar','publish']]).get(command)??command;
 if(action==='init')return initialize();
 if(!['prepare','publish'].includes(action))throw Error('Use init, prepare or publish.');
 const {version}=require('../package.json'),fieldKey=publicKey(true);
 validateVersion(version);
 const sourceFile=path.join(dist,'Taller-Santiago-v'+version+'.html');
 if(!fs.lstatSync(dist,{throwIfNoEntry:false})?.isDirectory()||!safeFile(sourceFile,maximum))
  throw Error('Primero prepara la versión de distribución.');
 const html=fs.readFileSync(sourceFile);
 if(html.length<1024||!html.subarray(0,256).includes('<meta name="taller-version" content="'+version+'">')||
    !html.includes('const clavePortatil='+JSON.stringify(fieldKey)+';'))throw Error('Vuelve a compilar el juego con la versión y la clave portátil actuales.');
 if(action==='prepare'&&!fs.existsSync(channel))fs.mkdirSync(channel);
 if(!fs.lstatSync(channel,{throwIfNoEntry:false})?.isDirectory())throw Error('Revisa la carpeta dist/canal-portatil.');
 if(action==='prepare')return prepare(html,version,fieldKey);
 publish(html,version,fieldKey)
}
if(require.main===module){
 try{run(process.argv.length===3?process.argv[2]:null)}
 catch(e){console.error(e.message);process.exitCode=1}
}
module.exports={publicKey,pack,verify};
