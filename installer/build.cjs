'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),name='El taller de los inventos de Santiago.html';
const {createHash}=require('node:crypto');
const {version}=require('../package.json');
function requireSigningConfig(){
 const stamp=process.env.TALLER_SELLO_TIEMPO;
 if(!/^[a-f0-9]{40}$/i.test(process.env.TALLER_CERTIFICADO))
  throw Error('Public Windows builds require TALLER_CERTIFICADO (40-digit certificate thumbprint) and TALLER_SELLO_TIEMPO (timestamp URL). Do not publish a previous installer.');
 // Set-AuthenticodeSignature on Windows PowerShell 5.1 requires an HTTP timestamp URL.
 const service=URL.parse(stamp);
 if(!service||!/^http:\/\//i.test(stamp)||!service.hostname||service.username||service.password)
  throw Error('Set TALLER_SELLO_TIEMPO to the http:// timestamp URL supplied by your certificate provider.');
}
function authenticode(file,...args){
 const powershell=path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe');
 execFileSync(powershell,['-NoProfile','-NonInteractive','-File',path.join(__dirname,'sign.ps1'),'-FilePath',file,...args],
  {windowsHide:true,stdio:'inherit'})
}
function verifyInstaller(file,game){
 requireSigningConfig();
 authenticode(file,'-ExpectedVersion',version+'.0','-ExpectedGameHash',createHash('sha256').update(game).digest('hex'));
}
function build(html,icon,output,testKey=null){
 const csc=path.join(process.env.SystemRoot,'Microsoft.NET','Framework','v4.0.30319','csc.exe');
 const testing=testKey!==null;
 if(!testing)requireSigningConfig();
 const game=fs.readFileSync(html);
 const key=JSON.stringify(testing?testKey:require('../scripts/publish-portable.cjs').publicKey(true));
 if(!/^\d+\.\d+\.\d+$/.test(version)||!game.subarray(0,1024).includes('<meta name="taller-version" content="'+version+'">'))throw Error('Build the HTML for version '+version+' before building the installer.');
 if(!testing&&!game.includes('const clavePortatil='+key+';'))throw Error('Rebuild the HTML with the public signing key.');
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
  if(!testing)authenticode(launcher,'-Sign');
  fs.writeFileSync(gz,zlib.gzipSync(game,{level:6}));
  compile(installer,['Installer','WindowsEnvironment'],['/resource:'+icon+',icono','/resource:'+gz+',juego','/resource:'+launcher+',arranque']);
  if(!testing)authenticode(installer,'-Sign');
  fs.renameSync(installer,output);
  console.log('Windows installer',version,path.basename(output),fs.statSync(output).size,'bytes',testing?'internal test build':'signed and timestamped with Authenticode');
 }finally{
  for(const f of [gz,marker,publisher,launcher,installer])fs.rmSync(f,{force:true});
  fs.rmdirSync(temp)
 }
}
const html=path.join(root,'dist',name),icon=path.join(root,'assets/images/Workshop.ico');
if(require.main===module)build(html,icon,path.resolve(root,'dist/Instalar-Taller-Santiago.exe'));
module.exports={build,html,icon,verifyInstaller};
