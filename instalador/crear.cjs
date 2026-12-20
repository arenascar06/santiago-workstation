'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),zlib=require('node:zlib');
const {execFileSync}=require('node:child_process');
const raiz=path.resolve(__dirname,'..'),nombre='El taller de los inventos de Santiago.html';
function compilar(html,icono,salida,ensayo=false){
 const csc=path.join(process.env.SystemRoot,'Microsoft.NET','Framework','v4.0.30319','csc.exe');
 const {version}=require('../package.json');
 if(!/^\d+\.\d+\.\d+$/.test(version)||!fs.readFileSync(html).subarray(0,1024).includes('<meta name="taller-version" content="'+version+'">'))throw Error('Compila el HTML de la versión '+version+' antes del instalador.');
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'taller-csc-'));
 const gz=path.join(temp,'juego.gz'),lanzador=path.join(temp,'TallerSantiago.exe'),marca=path.join(temp,'Version.cs');
 const armar=(nombre,fuentes,recursos)=>execFileSync(csc,['/nologo','/optimize+','/codepage:65001','/platform:anycpu',ensayo?'/target:exe':'/target:winexe',
  ...(ensayo?['/define:ENSAYO']:[]),'/win32icon:'+icono,'/out:'+nombre,...recursos,marca,...fuentes.map(f=>path.join(__dirname,f+'.cs'))],{windowsHide:true,stdio:'inherit'});
 try{
  fs.writeFileSync(marca,'[assembly: System.Reflection.AssemblyVersion("'+version+'.0")]');
  fs.writeFileSync(gz,zlib.gzipSync(fs.readFileSync(html),{level:6}));
  fs.mkdirSync(path.dirname(salida),{recursive:true});
  armar(lanzador,['Arranque','Equipo','Paquete'],['/r:System.Web.Extensions.dll']);
  armar(salida,['Taller','Equipo'],['/resource:'+icono+',icono','/resource:'+gz+',juego','/resource:'+lanzador+',arranque']);
  console.log('Instalador de Windows',version,path.basename(salida),fs.statSync(salida).size,'bytes');
 }finally{
  for(const f of [gz,marca,lanzador])fs.rmSync(f,{force:true});
  fs.rmdirSync(temp)
 }
}
const html=path.join(raiz,'dist',nombre),icono=path.join(raiz,'assets/imagenes/Taller.ico');
if(require.main===module)compilar(html,icono,path.resolve(raiz,'dist/Instalar-Taller-Santiago.exe'));
module.exports={compilar,html,icono};
