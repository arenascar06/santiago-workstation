/* Build the standalone HTML without external packages.
   Run npm run build from the project root. */
const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm');
const path=require('node:path'),root=path.resolve(__dirname,'..');
fs.mkdirSync(path.join(root,'dist'),{recursive:true});
process.chdir(path.join(root,'dist'));
const read=f=>fs.readFileSync(path.join(root,'src',f),'utf8').replaceAll('\r\n','\n'),b64=f=>fs.readFileSync(path.resolve(root,'assets',f)).toString('base64');
const pwa=process.argv.includes('--pwa')?require('./build-pwa.cjs'):null;
const storeChannel=process.argv.includes('--store');
const badges=read('laboratory/badges.js');
// Reuse the original intro artwork in both workshops, excluding scenery and vehicles.
const intro='../scripts/intro/driving.js';
const pilot=`function drawDriver(c,t,localPlane=false){
${fragment(intro,' const {sin,cos,PI}=Math',' function screw(')}
${fragment(intro,' function pilot(){',' function badge(')}
 c.save();c.lineCap='round';c.lineJoin='round';pilot();c.restore()
}`;
const assemble=()=>{
 let css=read('garage/garage.css').replace('@@TALLER@@',b64('images/garage/workshop.svg'));
 let logic=['garage/engine.js','garage/vehicles.js','garage/scenery.js','garage/racetrack.js','garage/interface.js','garage/track.js','laboratory/expedition.js'].map(read).join('\n;\n');
 return read('garage/garage.html').replace('@@CSS@@',()=>css).replace('@@LOGICA@@',()=>logic+'\n;\n'+pilot)
};
const locale=file=>read('../locales/es-419/'+file);
const data=f=>JSON.stringify(JSON.parse(locale(f))).replaceAll('<','\\u003c');
function sky(){
 let js=['progress','start','math','physics','chemistry','programming','observatory','square','intro','guide','thumbnails','editor'].map(n=>read('pocket-sky/'+n+'.js')).join('\n;\n');
 js+='\n;\n'+read('stories/timeline.js')+'\n;\n'+read('stories/intro.js');
 const css=['pocket-sky/style.css','stories/intro.css','stories/timeline.css'].map(read).join('\n');
 return read('pocket-sky/index.html').replace('@@CSS@@',()=>css).replace('@@GUION@@',()=>data('pocket-sky/script.json')).replace('@@LOGROS@@',()=>data('pocket-sky/achievements.json')).replace('@@JS@@',()=>js)
}
function stories(){
 const route='stories/';
 const css=['book','train','ink','radio','mural','music','presentation','timeline','intro'].map(f=>read(route+f+'.css')).join('\n');
 const js=['scenes','book','challenges','train','ink','radio','mural','music','presentation','timeline','intro'].map(f=>read(route+f+'.js')).join('\n;\n');
 const audio=Object.fromEntries(Object.entries({boleto:'ticket',semilla:'seed',anden:'platform'}).map(([id,file])=>[id,b64('audio/music/'+file+'.mp3')]));
 return read(route+'index.html').replace('@@CANCIONES@@',()=>JSON.stringify(audio)).replace('@@CSS@@',()=>css).replace('@@DATOS@@',()=>data('stories/catalog.json')).replace('@@JS@@',()=>js)
}
function spaceport(){
 const css=['space','missions','instruments','field-art','field','adventures','inner','giants','distant'].map(f=>read('space/'+f+'.css')).join('\n');
 const logic=['routes','guide','vehicle','landscapes','field-art','field','discoveries','adventures','inner','giants','distant','missions','space'].map(f=>read('space/'+f+'.js')).join('\n;\n');
 return read('space/index.html').replace('@@CSS@@',()=>css).replace('@@JS@@',()=>logic)
}
const extras=['','hangar/index.html','delivery/index.html','devices/index.html','racetrack/index.html','flight/index.html','mouse-circuit/index.html','circuits/index.html','pocket-sky/index.html','control-room/index.html','blueprints/index.html','stories/index.html','space/index.html'];
const pictograms=read('laboratory/icons.js');
const navigation=read('laboratory/navigation.css');
const presentation=read('i18n/presentation.js');
const frameLanguage='<script>'+presentation+'\nif(parent.workshopLocale)window.installTranslations({locale:parent.workshopLocale,translate:parent.translateText});</script>';
const withIcons=(s,frame=false)=>s.replace('</head>',()=>'<style>'+navigation+'</style>'+(frame?frameLanguage:'')+'</head>').replace(/<\/body>\s*<\/html>\s*$/,()=>'<script>'+pictograms+'</script></body></html>');
const modules=extras.map((f,j)=>{
 let s=j===12?spaceport():j===11?stories():j===8?sky():j===9?read(f).replace('@@INVENTOS@@',()=>data('control-room/inventions.json')):j?read(f):assemble();
 if(j===10)s=s.replace('<script src="parts.js"></script>',()=>'<script>'+read('blueprints/parts.js')+'</script>');
 if(j===5)s=s.replace('@@TALLER@@',()=>b64('images/garage/workshop.svg')).replace('/*@@PILOTO@@*/',()=>pilot);
 assert(!s.includes('@@'),f+' has unresolved placeholders');
 if(j===2)s=s.replace('<script src="deliveries.js"></script>',()=>'<script>'+read('delivery/deliveries.js')+'</script>');
 if(j===7)s=s.replace('<script src="sensors.js"></script>',()=>'<script>'+read('circuits/sensors.js')+'</script>');
 if(j===1)s=s.replace('</style>','.options svg{width:60px;height:49px;overflow:hidden}.options button{overflow:hidden}</style>');
 if(j>0&&j<=4){
  const saved='parent.progress('+j+')';
  if(j===4||j===1)s=s.replace('done=Array(stages.length).fill(false)','done='+saved).replace('done[stage]=true;','done[stage]=true;parent.award('+j+',stage);');
  else{
   let v=j===2?'stars':'won';
   s=s.replace(v+'=new Set()',v+'=new Set('+saved+'.map((x,i)=>x?i:-1).filter(x=>x>=0))').replace(v+'.add(level);',v+'.add(level);parent.award('+j+',level);')
  }
  s=s.replace('href="../Inicio.html"','href="#" onclick="event.preventDefault();parent.home()"');
  s=s.replace('</body>','<script>window.addEventListener("keydown",e=>{if(e.key==="Escape"&&!e.repeat&&!e.defaultPrevented&&!document.querySelector("dialog[open]"))parent.home()})</script></body>');
  assert(s.includes('parent.award('+j+','));assert(s.includes(saved));assert(!s.includes('../Inicio.html'))
 }
 assert(!/speechSynthesis|SpeechSynthesisUtterance/.test(s),'System speech detected in '+f);
 // The spaceport supplies its own localized interface and vector controls.
 if(j!==12)s=withIcons(s,true);
 for(let m of s.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1],{filename:f||'Garaje'});
 assert(!/<(?:img|script|link|audio|video)[^>]+(?:src|href)=["'](?:http|\/\/)/i.test(s));
 if(j!==11&&j!==9&&j!==12)assert(!s.includes('20'+'26')); // The library includes inventions from 2026.
 return Buffer.from(s).toString('base64')
});
let src=withIcons(read('menu.html')).replace('__MODULES__',()=>JSON.stringify(modules)).replace('__INSIGNIAS__',()=>badges);

const chapterList=JSON.parse(locale('laboratory/chapters.json'));
const recordings=Object.entries(require('../src/laboratory/voice-catalog.cjs'));
const voiceCues=Object.fromEntries(recordings.filter(([,clip])=>clip.cue).map(([id,clip])=>[clip.cue,id]));
const cues=recordings.map(([id,{text,file:sourceFile}])=>{
 assert(fs.existsSync(sourceFile),'Record '+id+' with narrate-elevenlabs.cjs --pistas');
 return [id,[text,pwa?'':b64(sourceFile)]]
});
// The browser treats MP3 files as data. The startup script contains only the index.
const audios=pwa?'':cues.map(([, [,audio]],i)=>'<script type="application/octet-stream" id="pista-'+i+'">'+audio+'</script>').join('');
src=src.replace('<script id="mp4"',()=>audios+require('./localization.cjs')(recordings,chapterList,!pwa)+'<script id="mp4"');
// Reuse the workshop drawings to show the invention the player actually tested.
function fragment(f,from,until){
 const text=read(f),startPoint=text.indexOf(from),end=text.indexOf(until,startPoint+1);
 assert(startPoint>=0&&end>startPoint,'Missing '+from+' in '+f);
 return text.slice(startPoint,end)
}
const drawings=[read('garage/vehicles.js'),fragment('flight/index.html','const colors=',';')+';',
 fragment('flight/index.html','function plane(','function photoSVG('),
 fragment('mouse-circuit/index.html','const pieces=','const tasks='),
 fragment('mouse-circuit/index.html','const icon={','function miniature(')].join('\n;\n');
const resources={
 GUIDE_THEME:read('laboratory/guide.css'),
 LOCALE:presentation+'\n'+read('i18n/selector.js'),MEDIA:require('../src/media/build.cjs')(),
 FAVICON:b64('images/icons/icon-192.png'),APPLEICON:b64('images/icons/apple-touch-icon.png'),
 VERSION:require('../package.json').version,VIDEO_CIELO:pwa?'':b64('video/pocket-sky.mp4'),
 VIDEO_TREN:pwa?'':b64('video/paper-train.mp4'),VIDEO_TINTA:pwa?'':b64('video/ink-city.mp4'),

 ESCENA:read('laboratory/lab.html'),LANGUAGE:read('i18n/selector.html'),ESTILOS:read('laboratory/lab.css')+'\n'+read('laboratory/atmosphere.css')+'\n'+read('laboratory/fair.css')+'\n'+read('i18n/selector.css')+'\n'+read('laboratory/wardrobe.css'),LAB:read('stories/progress.js')+'\n;\n'+['lab','sounds','mysteries','lights','inventions','fair-challenges','platforms','characters','directions','observatory','tour','extra-reader','extra-missions','transfer','backup','wardrobe-art','wardrobe-progress','wardrobe','guide-lab','guide-games','guide-control','guide-stories','guide',...(pwa?[]:['updates'])].map(f=>read('laboratory/'+f+'.js')).join('\n;\n'),MOTOR:b64('../src/laboratory/movement.wasm'),ATLAS:b64('images/laboratory/mysteries.png'),DIBUJOS:drawings,
 VOICE_CUES:JSON.stringify(voiceCues),
 CLAVEMISIONES:JSON.stringify(require('./public-key.cjs')()),
 GESTOS:JSON.stringify([0,6,3,21,9,11,28,31].map(i=>b64(i?'images/laboratory/gesture-'+i+'.png':'images/laboratory/howard.png'))),
 PORTADAS:JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(locale('stories/catalog.json')).capitulos).map(([k,c])=>[k,c.map(t=>t.titulo)]))),
 PISTAS:JSON.stringify(Object.fromEntries(cues.map(([id,[text]],i)=>[id,[text,i]]))),HISTORIA:JSON.stringify(chapterList),VOZ:JSON.stringify(pwa?[]:chapterList.map((_,i)=>b64('audio/es-419/'+i+'.mp3'))),
 HOWARD:b64('images/laboratory/howard.png'),FONDO:b64('images/laboratory/background.png'),CUPULA:b64('images/laboratory/observatory.webp'),DESPACHO:b64('images/laboratory/dispatch.png')
};
for(const [k,v] of Object.entries(resources))src=src.replaceAll('@@'+k+'@@',()=>v);
assert(!src.includes('@@'));
assert(!/speechSynthesis|SpeechSynthesisUtterance/.test(src),'System speech detected in the laboratory');
for(const m of src.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
let body=src.split('<script>')[1].split('</script>')[0];new vm.Script(body);
const file='El taller de los inventos de Santiago.html';
if(pwa){
 pwa({root,src,resources,recordings,chapterList,store:storeChannel});
 return;
}
let test=process.argv.includes('prueba');
if(test){
 let simple=src.replace('__VIDEO__','');
 fs.writeFileSync('prueba.html',simple);
 for(let j=0;j<modules.length;j++)fs.writeFileSync('mod'+j+'.html',simple.replace('startLab();sessionIntro();','startLab();openGame('+j+');'));
 const scenes={misiones:'showMissions()',zonas:'zones()',libreta:'notebook()',grua:'id=2;car={...baseCar,chasis:2,cabina:3,motor:2,carga:2,extra:3,ruedas:2,traseras:2};sel="carga";view()',cantera:'id=4;car={...baseCar,chasis:3,cabina:0,motor:3,carga:4,extra:2,ruedas:3,traseras:3,tanque:2,cambio:0};sel="ruedas";view()'};
 for(let i=1;i<=6;i++)scenes['pista'+i]='car={...baseCar,chasis:2,cabina:3,motor:2,carga:2,extra:3,ruedas:2,traseras:2};output('+i+');cancelAnimationFrame(raf);run.x=run.meta*.37;run.t=9;run.vel=13;drawRoute(run)';
 for(const [name,cmd] of Object.entries(scenes))fs.writeFileSync(name+'.html',assemble().replace('</script>',()=>';'+cmd+';</script>'));
}else{
 const film=b64('video/intro.mp4');assert(film.length>3000000);
 let page=src.replace('__VIDEO__',()=>film);
 // The startup document can select a signed copy before
 // the game reads or writes the save. Launcher mode bypasses the cache.
 const manager=read('laboratory/portable.js').replace('@@CLAVEPORTATIL@@',()=>JSON.stringify(require('./publish-portable.cjs').publicKey()));
 new vm.Script(manager);
 const channel='https://api.github.com/repos/arenascar06/santiago-workstation/contents/';
 const routes=['indice.json',...Array.from({length:5},(_,i)=>'parte'+(i+1)+'.bin')].map(f=>channel+f);
 assert.equal(page.split('<script>').length,4);
 page=page.replace('santiago-workstation/releases;',()=>'santiago-workstation/releases '+routes.join(' ')+';')
  .replaceAll('<script>','<script type="application/x-taller">')
  .replace('</body></html>',()=>'<script id="gestorPortatil">'+manager+'</script></body></html>');
 assert(page.includes('id="gestorPortatil"')&&routes.every(url=>page.slice(0,2400).includes(url)));
 fs.writeFileSync(file,page);
 let m=fs.readFileSync(file,'utf8').match(/id="mp4"[^>]+>([^<]+)/)[1];
 assert(fs.readFileSync('../assets/video/intro.mp4').equals(Buffer.from(m,'base64')));
 console.log('Embedded movie matches the source',page.length)
}
let v={},store={'tallerInventosRemake.logros.v1':JSON.stringify(Array.from({length:17},(_,i)=>i===14))};
for(let k of ['taller','game','pelicula','cards','ver','skip','oirIntro','save','bar','total','intro','cielo','sala']){
 v[k]={style:{},focus(){},querySelectorAll(){return []},querySelector(){return null},removeAttribute(z){delete this[z]}};
}
const ctx={window:{addEventListener(){}},innerWidth:1366,innerHeight:768,localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},document:{getElementById:k=>v[k]},atob:s=>Buffer.from(s,'base64').toString('latin1')};
vm.runInNewContext(body,ctx);
assert.equal(v.total.textContent,'1 / 400');assert(ctx.progress(4)[0]);
assert.equal(ctx.dailyActivityLog().length,0);
ctx.openGame(5);
const original=JSON.stringify(store);
ctx.award(0,2);ctx.award(5,5);ctx.award(5,-1);ctx.award(5,2.5);
assert.equal(JSON.stringify(store),original);
ctx.award(5,3);ctx.home();assert.equal(v.total.textContent,'2 / 400');
assert.equal(store['tallerInventosRemake.logros.v1'],JSON.parse(original)['tallerInventosRemake.logros.v1']);
for(let j=0;j<modules.length;j++){
 ctx.openGame(j);assert(v.game.srcdoc.includes('<script>'));
 for(let k=0;k<([5,50,50,50,50,5,50,50][j]||0);k++){ctx.award(j,k);ctx.award(j,k)}
 ctx.home();if(j===4)ctx.home();assert(!v.taller.hidden)
}
assert.equal(v.total.textContent,'310 / 400');
assert.equal(ctx.dailyActivityLog().flatMap(d=>d.acciones).reduce((s,a)=>s+a.cantidad,0),310);
for(const type of ['garaje','hangar'])ctx.saveSession('misiones-'+type+'.v1',[6,6,0,51,...Array.from({length:45},(_,i)=>i+6)]);
ctx.draw();assert.equal(v.total.textContent,'400 / 400');
const reload={...ctx};vm.runInNewContext(body,reload);
assert.equal(v.total.textContent,'400 / 400');
const denied={...ctx,localStorage:{getItem(){throw Error('Read denied')},setItem(){throw Error('Write denied')}}};
vm.runInNewContext(body,denied);denied.openGame(6);denied.award(6,8);denied.home();assert.equal(v.total.textContent,'1 / 400');
console.log('Menu, navigation, persistence and blocked storage passed for all 400 goals')
