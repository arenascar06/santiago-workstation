const {chromium}=require(process.env.PW_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs');
const destino=path.resolve(process.argv[2]||'dist/evidencia');
fs.mkdirSync(destino,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true});
 console.log('Edge',browser.version());
 try{
  const archivos={desfile:'../src/laboratorio/test-acertijos.cjs',aparatos:'../src/circuitos/pruebas.cjs'};
  for(const nombre of ['base','cielo','ampliacion','aventura','bienvenida','observatorio','modos','desfile','historias','recorrido','musica','aparatos','salida','perfiles']){
   if(process.argv[3]&&process.argv[3]!==nombre)continue;
   try{await require(archivos[nombre]||'./edge-'+nombre+'.cjs')(browser,destino)}
   catch(e){console.error(e.stack?.slice(0,1300)||e.message);process.exitCode=1}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
