'use strict';
// Solo se usa en el equipo de quien publica. El juego no tiene esta clave privada.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {createPublicKey,createPrivateKey,generateKeyPairSync,sign,webcrypto}=require('node:crypto');
const leerClave=require('./clave-publica.cjs');
const {leer}=require('../src/laboratorio/lector-extras.js');
const comprobar=require('./comprobar-garaje.cjs');
const raiz=path.resolve(__dirname,'..'),salida=path.join(raiz,'dist');
const directorio=path.join(os.homedir(),'.taller-santiago');
const archivo=path.join(directorio,'publicador.pem');
const ancla=path.join(raiz,'src/laboratorio/clave-misiones.json');
function validarUbicacion(){
 fs.mkdirSync(directorio,{recursive:true,mode:0o700});
 const relativa=path.relative(fs.realpathSync(raiz),fs.realpathSync(directorio));
 if(!path.isAbsolute(relativa)&&relativa!=='..'&&!relativa.startsWith('..'+path.sep))
  throw Error('La carpeta privada debe quedar fuera del repositorio.');
 if(fs.existsSync(archivo)&&!fs.lstatSync(archivo).isFile())throw Error('Revisa el archivo de la clave privada.')
}
function privada(){
 validarUbicacion();
 if(!fs.existsSync(archivo))throw Error('Falta la clave de casa. Si ya la generaste, restaura la original.');
 const clave=createPrivateKey(fs.readFileSync(archivo));
 if(clave.asymmetricKeyType!=='ec'||clave.asymmetricKeyDetails.namedCurve!=='prime256v1')throw Error('Se requiere P-256.');
 return clave
}
function inicializar(){
 const anterior=leerClave();
 validarUbicacion();
 if(!fs.existsSync(archivo)){
  if(anterior)throw Error('El taller ya tiene una firma. Recupera tu clave original.');
  const par=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
  fs.writeFileSync(archivo,par.privateKey.export({type:'pkcs8',format:'pem'}),{flag:'wx',mode:0o600})
 }
 const publica=createPublicKey(privada()).export({format:'jwk'});
 if(anterior&&(publica.x!==anterior.x||publica.y!==anterior.y))throw Error('La clave de esta computadora no coincide con la que usa Santiago.');
 if(!anterior)fs.writeFileSync(ancla,JSON.stringify(publica,null,2)+'\n');
 console.log('Clave pública lista. Incluye solo src/laboratorio/clave-misiones.json en el repositorio.');
 console.log('Guarda una copia privada y protegida de',archivo)
}
async function firmar(datos,clave,publica){
 const bytes=Buffer.from(JSON.stringify(datos),'utf8');
 const firma=sign('sha256',bytes,{key:clave,dsaEncoding:'ieee-p1363'});
 const body='TALLER1.'+bytes.toString('base64url')+'.'+firma.toString('base64url');
 const registro={tag_name:'misiones-v1',draft:false,prerelease:true,body};
 const verificador=await webcrypto.subtle.importKey('jwk',publica,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
 const validado=await leer(registro,verificador);
 comprobar(validado.misiones);
 return registro
}
async function ejecutar(){
 if(process.argv[2]==='iniciar')return inicializar();
 if(process.argv[2]!=='firmar')throw Error('Usa iniciar o firmar [misiones/catalogo.json].');
 const datos=JSON.parse(fs.readFileSync(process.argv[3]||path.join(raiz,'misiones/catalogo.json'),'utf8'));
 const publica=leerClave(true);
 const firmado=await firmar(datos,privada(),publica);
 fs.mkdirSync(salida,{recursive:true});
 fs.writeFileSync(path.join(salida,'misiones-v1.txt'),firmado.body);
 fs.writeFileSync(path.join(salida,'taller-misiones.json'),JSON.stringify(firmado));
 console.log('Revisión',datos.revision,'firmada y verificada.',datos.misiones.length,'misiones posibles. Archivos en dist.')
}
if(require.main===module)ejecutar().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={firmar};
