const {chromium}=require(process.env.PW_PATH||'playwright');
const path=require('node:path'),fs=require('node:fs');
const destination=path.resolve(process.argv[2]||'dist/evidencia');
fs.mkdirSync(destination,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true,
  args:['--disable-gpu','--disable-software-rasterizer','--disable-gpu-compositing','--mute-audio']});
 console.log('Edge',browser.version());
 try{
  const files={parade:'../src/laboratory/test-mysteries.cjs',devices:'../src/circuits/test.cjs'};
  for(const name of ['base','pocket-sky','expansion','adventure','welcome','observatory','modes','parade','stories','tour','music','devices','exit']){
   if(process.argv[3]&&process.argv[3]!==name)continue;
   try{await require(files[name]||'./edge-'+name+'.cjs')(browser,destination)}
   catch(e){console.error(e.stack?.slice(0,1300)||e.message);process.exitCode=1}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
