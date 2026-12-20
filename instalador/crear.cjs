'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),zlib=require('node:zlib');
const {execFileSync}=require('node:child_process');
const raiz=path.resolve(__dirname,'..'),nombre='El taller de los inventos de Santiago.html';
function compilar(html,icono,salida,ensayo=false){
 const csc=path.join(process.env.SystemRoot,'Microsoft.NET','Framework','v4.0.30319','csc.exe');
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'taller-csc-'));
 const gz=path.join(temp,'juego.gz');
 try{
  fs.writeFileSync(gz,zlib.gzipSync(fs.readFileSync(html),{level:6}));
  fs.mkdirSync(path.dirname(salida),{recursive:true});
  execFileSync(csc,['/nologo','/optimize+','/codepage:65001','/platform:anycpu',ensayo?'/target:exe':'/target:winexe',
    ...(ensayo?['/define:ENSAYO']:[]),'/win32icon:'+icono,'/resource:'+icono+',icono',
    '/resource:'+gz+',juego','/out:'+salida,path.join(__dirname,'Taller.cs')],{windowsHide:true,stdio:'inherit'});
  console.log('Instalador de Windows',path.basename(salida),fs.statSync(salida).size,'bytes');
 }finally{
  fs.rmSync(gz,{force:true});fs.rmdirSync(temp)
 }
}
const html=path.join(raiz,'dist',nombre),icono=path.join(raiz,'assets/imagenes/Taller.ico');
if(require.main===module)compilar(html,icono,path.resolve(raiz,'dist/Instalar-Taller-Santiago.exe'));
module.exports={compilar,html,icono};
