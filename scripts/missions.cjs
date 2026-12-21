'use strict';
// Used only on the publisher's computer. The game does not contain this private key.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {createPublicKey,createPrivateKey,generateKeyPairSync,sign,webcrypto}=require('node:crypto');
const readKey=require('./public-key.cjs');
const {leer:read}=require('../src/laboratory/extra-reader.js');
const check=require('./check-garage.cjs');
const root=path.resolve(__dirname,'..'),output=path.join(root,'dist');
const directory=path.join(os.homedir(),'.taller-santiago');
const sourceFile=path.join(directory,'publicador.pem');
const trustAnchor=path.join(root,'src/laboratory/mission-key.json');
function validateLocationData(){
 fs.mkdirSync(directory,{recursive:true,mode:0o700});
 const relative=path.relative(fs.realpathSync(root),fs.realpathSync(directory));
 if(!path.isAbsolute(relative)&&relative!=='..'&&!relative.startsWith('..'+path.sep))
  throw Error('La carpeta privada debe quedar fuera del repositorio.');
 if(fs.existsSync(sourceFile)&&!fs.lstatSync(sourceFile).isFile())throw Error('Revisa el archivo de la clave privada.')
}
function privateKey(){
 validateLocationData();
 if(!fs.existsSync(sourceFile))throw Error('Falta la clave de casa. Si ya la generaste, restaura la original.');
 const fieldKey=createPrivateKey(fs.readFileSync(sourceFile));
 if(fieldKey.asymmetricKeyType!=='ec'||fieldKey.asymmetricKeyDetails.namedCurve!=='prime256v1')throw Error('Se requiere P-256.');
 return fieldKey
}
function initialize(){
 const previous=readKey();
 validateLocationData();
 if(!fs.existsSync(sourceFile)){
  if(previous)throw Error('El taller ya tiene una firma. Recupera tu clave original.');
  const pair=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
  fs.writeFileSync(sourceFile,pair.privateKey.export({type:'pkcs8',format:'pem'}),{flag:'wx',mode:0o600})
 }
 const publicKey=createPublicKey(privateKey()).export({format:'jwk'});
 if(previous&&(publicKey.x!==previous.x||publicKey.y!==previous.y))throw Error('La clave de esta computadora no coincide con la que usa Santiago.');
 if(!previous)fs.writeFileSync(trustAnchor,JSON.stringify(publicKey,null,2)+'\n');
 console.log('Clave pública lista. Incluye solo src/laboratory/mission-key.json en el repositorio.');
 console.log('Guarda una copia privada y protegida de',sourceFile)
}
async function signData(data,fieldKey,publicKey){
 const bytes=Buffer.from(JSON.stringify(data),'utf8');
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
 if(!['sign','firmar'].includes(process.argv[2]))throw Error('Use init or sign [misiones/catalogo.json].');
 const data=JSON.parse(fs.readFileSync(process.argv[3]||path.join(root,'misiones/catalogo.json'),'utf8'));
 const publicKey=readKey(true);
 const signed=await signData(data,privateKey(),publicKey);
 fs.mkdirSync(output,{recursive:true});
 fs.writeFileSync(path.join(output,'misiones-v1.txt'),signed.body);
 fs.writeFileSync(path.join(output,'taller-misiones.json'),JSON.stringify(signed));
 console.log('Revisión',data.revision,'firmada y verificada.',data.misiones.length,'misiones posibles. Archivos en dist.')
}
if(require.main===module)run().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={signData};
