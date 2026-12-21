'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const {execFileSync}=require('node:child_process');
const raiz=path.resolve(__dirname,'..'),nombre='El taller de los inventos de Santiago.html';
function firmar(archivo){
 const powershell=path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe');
 execFileSync(powershell,['-NoProfile','-NonInteractive','-File',path.join(__dirname,'firmar.ps1'),archivo],
  {windowsHide:true,stdio:'inherit'})
}
function compilar(html,icono,salida,claveEnsayo=null){
 const csc=path.join(process.env.SystemRoot,'Microsoft.NET','Framework','v4.0.30319','csc.exe');
 const {version}=require('../package.json');
 const ensayo=claveEnsayo!==null,juego=fs.readFileSync(html);
 const clave=JSON.stringify(ensayo?claveEnsayo:require('../scripts/publicar-portatil.cjs').publica(true));
 if(!/^\d+\.\d+\.\d+$/.test(version)||!juego.subarray(0,1024).includes('<meta name="taller-version" content="'+version+'">'))throw Error('Compila el HTML de la versión '+version+' antes del instalador.');
 if(!ensayo&&!juego.includes('const clavePortatil='+clave+';'))throw Error('Vuelve a compilar el HTML con la clave pública del editor.');
 const autenticar=!ensayo&&(process.env.TALLER_CERTIFICADO!==undefined||process.env.TALLER_SELLO_TIEMPO!==undefined);
 if(autenticar&&!/^[a-f0-9]{40}$/i.test(process.env.TALLER_CERTIFICADO))throw Error('Configura TALLER_CERTIFICADO con la huella de firma de código de Windows.');
 fs.mkdirSync(path.dirname(salida),{recursive:true});
 const temp=fs.mkdtempSync(path.join(path.dirname(salida),'taller-csc-'));
 const gz=path.join(temp,'juego.gz'),lanzador=path.join(temp,'TallerSantiago.exe'),marca=path.join(temp,'Version.cs');
 const editor=path.join(temp,'editor.json'),instalador=path.join(temp,'Instalar.exe');
 const armar=(nombre,fuentes,recursos)=>execFileSync(csc,['/nologo','/optimize+','/codepage:65001','/platform:anycpu',ensayo?'/target:exe':'/target:winexe',
  ...(ensayo?['/define:ENSAYO']:[]),'/win32icon:'+icono,'/out:'+nombre,...recursos,marca,...fuentes.map(f=>path.join(__dirname,f+'.cs'))],{windowsHide:true,stdio:'inherit'});
 try{
  fs.writeFileSync(marca,'[assembly: System.Reflection.AssemblyVersion("'+version+'.0")]');
  fs.writeFileSync(editor,clave);
  armar(lanzador,['Arranque','Equipo','Paquete'],['/r:System.Web.Extensions.dll','/resource:'+editor+',editor']);
  if(autenticar)firmar(lanzador);
  fs.writeFileSync(gz,zlib.gzipSync(juego,{level:6}));
  armar(instalador,['Taller','Equipo'],['/resource:'+icono+',icono','/resource:'+gz+',juego','/resource:'+lanzador+',arranque']);
  if(autenticar)firmar(instalador);
  fs.renameSync(instalador,salida);
  console.log('Instalador de Windows',version,path.basename(salida),fs.statSync(salida).size,'bytes',autenticar?'con Authenticode':'sin Authenticode');
 }finally{
  for(const f of [gz,marca,editor,lanzador,instalador])fs.rmSync(f,{force:true});
  fs.rmdirSync(temp)
 }
}
const html=path.join(raiz,'dist',nombre),icono=path.join(raiz,'assets/imagenes/Taller.ico');
if(require.main===module)compilar(html,icono,path.resolve(raiz,'dist/Instalar-Taller-Santiago.exe'));
module.exports={compilar,html,icono};
