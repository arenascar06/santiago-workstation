'use strict';
// Used only on the publisher's computer. The game does not contain this private key.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {createPublicKey,createPrivateKey,generateKeyPairSync,sign,webcrypto}=require('node:crypto');
const readKey=require('./public-key.cjs');
const {leer:read}=require('../src/laboratory/extra-reader.js');
const check=require('./check-garage.cjs');
const spanishTitles=require('../locales/es-419/missions.json');
const root=path.resolve(__dirname,'..'),output=path.join(root,'dist');
const directory=path.join(os.homedir(),'.taller-santiago');
const sourceFile=path.join(directory,'publicador.pem');
const trustAnchor=path.join(root,'src/laboratory/mission-key.json');
function validateLocationData(){
 fs.mkdirSync(directory,{recursive:true,mode:0o700});
 const relative=path.relative(fs.realpathSync(root),fs.realpathSync(directory));
 if(!path.isAbsolute(relative)&&relative!=='..'&&!relative.startsWith('..'+path.sep))
  throw Error('Keep the private key directory outside the repository.');
 if(fs.existsSync(sourceFile)&&!fs.lstatSync(sourceFile).isFile())throw Error('Check the private key file.')
}
function privateKey(){
 validateLocationData();
 if(!fs.existsSync(sourceFile))throw Error('The signing key is missing. If you generated one before, restore the original.');
 const fieldKey=createPrivateKey(fs.readFileSync(sourceFile));
 if(fieldKey.asymmetricKeyType!=='ec'||fieldKey.asymmetricKeyDetails.namedCurve!=='prime256v1')throw Error('P-256 is required.');
 return fieldKey
}
function initialize(){
 const previous=readKey();
 validateLocationData();
 if(!fs.existsSync(sourceFile)){
  if(previous)throw Error('The workshop already has a signing key. Restore the original key.');
  const pair=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
  fs.writeFileSync(sourceFile,pair.privateKey.export({type:'pkcs8',format:'pem'}),{flag:'wx',mode:0o600})
 }
 const publicKey=createPublicKey(privateKey()).export({format:'jwk'});
 if(previous&&(publicKey.x!==previous.x||publicKey.y!==previous.y))throw Error('The local signing key does not match the public key used by the game.');
 if(!previous)fs.writeFileSync(trustAnchor,JSON.stringify(publicKey,null,2)+'\n');
 console.log('The public key is ready. Commit only src/laboratory/mission-key.json.');
 console.log('Keep a secure backup of',sourceFile)
}
// Authoring uses English names. The signed release must keep the original TALLER1 schema.
// Explicit paths can still point to a legacy catalog. The game validates both after signing.
function releaseCatalog(data){
 if(!Object.hasOwn(data,'missions'))return data;
 const {revision,missions,...other}=data;
 if(Object.keys(other).length||!Array.isArray(missions))throw Error('Expected revision and a missions array.');
 return {revision,misiones:missions.map(({id,title,zone,seconds,centiliters,cabin,wheels,extra,...unknown})=>{
  if(Object.keys(unknown).length)throw Error('Unexpected mission fields: '+Object.keys(unknown).join(', '));
  const displayTitle=typeof title==='string'&&Object.hasOwn(spanishTitles,title)?spanishTitles[title]:title;
  return {id,titulo:displayTitle,zona:zone,segundos:seconds,centilitros:centiliters,cabina:cabin,ruedas:wheels,extra}
 })};
}
async function signData(data,fieldKey,publicKey){
 const bytes=Buffer.from(JSON.stringify(releaseCatalog(data)),'utf8');
 const signature=sign('sha256',bytes,{key:fieldKey,dsaEncoding:'ieee-p1363'});
 const body='TALLER1.'+bytes.toString('base64url')+'.'+signature.toString('base64url');
 const record={tag_name:'misiones-v1',draft:false,prerelease:true,body};
 const verifier=await webcrypto.subtle.importKey('jwk',publicKey,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
 const validated=await read(record,verifier);
 check(validated.misiones);
 return record
}
async function run(){
 if(['init','iniciar'].includes(process.argv[2]))return initialize();
 if(!['sign','firmar'].includes(process.argv[2]))throw Error('Use init or sign [missions/catalog.json].');
 const data=JSON.parse(fs.readFileSync(process.argv[3]||path.join(root,'missions/catalog.json'),'utf8'));
 const publicKey=readKey(true);
 const signed=await signData(data,privateKey(),publicKey);
 fs.mkdirSync(output,{recursive:true});
 fs.writeFileSync(path.join(output,'misiones-v1.txt'),signed.body);
 fs.writeFileSync(path.join(output,'taller-misiones.json'),JSON.stringify(signed));
 console.log('Revision',data.revision,'signed and verified.',(data.missions||data.misiones).length,'playable missions. Files in dist.')
}
if(require.main===module)run().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={signData};
