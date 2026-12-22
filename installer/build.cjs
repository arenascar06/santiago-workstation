'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),name='El taller de los inventos de Santiago.html';
function sign(file){
 const powershell=path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe');
 execFileSync(powershell,['-NoProfile','-NonInteractive','-File',path.join(__dirname,'sign.ps1'),file],
  {windowsHide:true,stdio:'inherit'})
}
function build(html,icon,output,testKey=null){
 const csc=path.join(process.env.SystemRoot,'Microsoft.NET','Framework','v4.0.30319','csc.exe');
 const {version}=require('../package.json');
 const testing=testKey!==null,game=fs.readFileSync(html);
 const key=JSON.stringify(testing?testKey:require('../scripts/publish-portable.cjs').publicKey(true));
 if(!/^\d+\.\d+\.\d+$/.test(version)||!game.subarray(0,1024).includes('<meta name="taller-version" content="'+version+'">'))throw Error('Build the HTML for version '+version+' before building the installer.');
 if(!testing&&!game.includes('const clavePortatil='+key+';'))throw Error('Rebuild the HTML with the public signing key.');
 const signExecutables=!testing&&(process.env.TALLER_CERTIFICADO!==undefined||process.env.TALLER_SELLO_TIEMPO!==undefined);
 if(signExecutables&&!/^[a-f0-9]{40}$/i.test(process.env.TALLER_CERTIFICADO))throw Error('Set TALLER_CERTIFICADO to the thumbprint of the Windows code signing certificate.');
 fs.mkdirSync(path.dirname(output),{recursive:true});
 const temp=fs.mkdtempSync(path.join(path.dirname(output),'taller-csc-'));
 const gz=path.join(temp,'juego.gz'),launcher=path.join(temp,'TallerSantiago.exe'),marker=path.join(temp,'Version.cs');
 const publisher=path.join(temp,'editor.json'),installer=path.join(temp,'Instalar.exe');
 const compile=(name,sources,resources)=>execFileSync(csc,['/nologo','/optimize+','/codepage:65001','/platform:anycpu',testing?'/target:exe':'/target:winexe',
  ...(testing?['/define:TEST_BUILD']:[]),'/win32icon:'+icon,'/out:'+name,...resources,marker,...sources.map(f=>path.join(__dirname,f+'.cs'))],{windowsHide:true,stdio:'inherit'});
 try{
  fs.writeFileSync(marker,'[assembly: System.Reflection.AssemblyVersion("'+version+'.0")]');
  fs.writeFileSync(publisher,key);
  compile(launcher,['Launcher','WindowsEnvironment','UpdatePackage'],['/r:System.Web.Extensions.dll','/resource:'+publisher+',editor']);
  if(signExecutables)sign(launcher);
  fs.writeFileSync(gz,zlib.gzipSync(game,{level:6}));
  compile(installer,['Installer','WindowsEnvironment'],['/resource:'+icon+',icono','/resource:'+gz+',juego','/resource:'+launcher+',arranque']);
  if(signExecutables)sign(installer);
  fs.renameSync(installer,output);
  console.log('Windows installer',version,path.basename(output),fs.statSync(output).size,'bytes',signExecutables?'signed with Authenticode':'without Authenticode');
 }finally{
  for(const f of [gz,marker,publisher,launcher,installer])fs.rmSync(f,{force:true});
  fs.rmdirSync(temp)
 }
}
const html=path.join(root,'dist',name),icon=path.join(root,'assets/images/Workshop.ico');
if(require.main===module)build(html,icon,path.resolve(root,'dist/Instalar-Taller-Santiago.exe'));
module.exports={build,html,icon};
