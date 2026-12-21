/* Compila el archivo único de Remake sin paquetes externos.
   Desde la raíz del proyecto ejecuta npm run build. */
const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm');
const path=require('node:path'),raiz=path.resolve(__dirname,'..');
fs.mkdirSync(path.join(raiz,'dist'),{recursive:true});
process.chdir(path.join(raiz,'dist'));
const read=f=>fs.readFileSync(path.join(raiz,'src',f),'utf8').replaceAll('\r\n','\n'),b64=f=>fs.readFileSync(path.resolve(raiz,'assets',f)).toString('base64');
const insignias=read('laboratorio/insignias.js');
// Usa el dibujo original de la intro en los dos talleres, sin incluir sus paisajes ni vehículos.
const intro='../scripts/intro/conduccion.js';
const piloto=`function pilotoSantiago(c,t,avion=false){
${fragmento(intro,' const {sin,cos,PI}=Math',' function tornillo(')}
${fragmento(intro,' function piloto(){',' function insignia(')}
 c.save();c.lineCap='round';c.lineJoin='round';piloto();c.restore()
}`;
const ensamblar=()=>{
 let css=read('garaje/garaje.css').replace('@@TALLER@@',b64('imagenes/garaje/taller.svg'));
 let logica=['garaje/motor.js','garaje/vehiculos.js','garaje/paisajes.js','garaje/banco.js','garaje/interfaz.js','garaje/pista.js','laboratorio/expedicion.js'].map(read).join('\n;\n');
 return read('garaje/garaje.html').replace('@@CSS@@',()=>css).replace('@@LOGICA@@',()=>logica+'\n;\n'+piloto)
};
const datos=f=>JSON.stringify(JSON.parse(read(f))).replaceAll('<','\\u003c');
function cielo(){
 let js=['progreso','inicio','matematica','fisica','quimica','programacion','observatorio','plaza','intro','guia','miniaturas','editor'].map(n=>read('cielo/'+n+'.js')).join('\n;\n');
 js+='\n;\n'+read('historias/linea.js')+'\n;\n'+read('historias/intro.js');
 const css=['cielo/estilo.css','historias/intro.css','historias/linea.css'].map(read).join('\n');
 return read('cielo/index.html').replace('@@CSS@@',()=>css).replace('@@GUION@@',()=>datos('cielo/Guion.json')).replace('@@LOGROS@@',()=>datos('cielo/logros.json')).replace('@@JS@@',()=>js)
}
function historias(){
 const ruta='historias/';
 const css=['libro','tren','tinta','radio','mural','musica','presentacion','linea','intro'].map(f=>read(ruta+f+'.css')).join('\n');
 const js=['escenas','libro','retos','tren','tinta','radio','mural','musica','presentacion','linea','intro'].map(f=>read(ruta+f+'.js')).join('\n;\n');
 const audio=Object.fromEntries(['boleto','semilla','anden'].map(n=>[n,b64('audio/musica/'+n+'.mp3')]));
 return read(ruta+'index.html').replace('@@CANCIONES@@',()=>JSON.stringify(audio)).replace('@@CSS@@',()=>css).replace('@@DATOS@@',()=>datos(ruta+'catalogo.json')).replace('@@JS@@',()=>js)
}
const extras=['','hangar/Hangar.html','rutas/Rutas.html','aparatos/Aparatos.html','banco/Banco de motores.html','aviacion/index.html','maquinas/index.html','circuitos/index.html','cielo/index.html','sala/index.html','planos/index.html','historias/index.html'];
const pictogramas=read('laboratorio/iconos.js');
const navegacion=read('laboratorio/navegacion.css');
const conIconos=s=>s.replace('</head>',()=>'<style>'+navegacion+'</style></head>').replace(/<\/body>\s*<\/html>\s*$/,()=>'<script>'+pictogramas+'</script></body></html>');
const modules=extras.map((f,j)=>{
 let s=j===11?historias():j===8?cielo():j===9?read(f).replace('@@INVENTOS@@',()=>datos('sala/inventos.json')):j?read(f):ensamblar();
 if(j===9)s=s.replace('</body>',()=>'<script>'+read('sala/privado.js')+'</script></body>');
 if(j===5)s=s.replace('@@TALLER@@',()=>b64('imagenes/garaje/taller.svg')).replace('/*@@PILOTO@@*/',()=>piloto);
 assert(!s.includes('@@'),f+' tiene marcadores pendientes');
 if(j===2)s=s.replace('<script src="entregas.js"></script>',()=>'<script>'+read('rutas/entregas.js')+'</script>');
 if(j===7)s=s.replace('<script src="sensores.js"></script>',()=>'<script>'+read('circuitos/sensores.js')+'</script>');
 if(j===1)s=s.replace('</style>','.options svg{width:60px;height:49px;overflow:hidden}.options button{overflow:hidden}</style>');
 if(j>0&&j<=4){
  const saved='parent.progress('+j+')';
  if(j===4||j===1)s=s.replace('done=Array(stages.length).fill(false)','done='+saved).replace('done[stage]=true;','done[stage]=true;parent.award('+j+',stage);');
  else{
   let v=j===2?'stars':'won';
   s=s.replace(v+'=new Set()',v+'=new Set('+saved+'.map((x,i)=>x?i:-1).filter(x=>x>=0))').replace(v+'.add(level);',v+'.add(level);parent.award('+j+',level);')
  }
  s=s.replace('href="../Inicio.html"','href="#" onclick="event.preventDefault();parent.home()"');
  s=s.replace('</body>','<script>window.addEventListener("keydown",e=>{if(e.key==="Escape")parent.home()})</script></body>');
  assert(s.includes('parent.award('+j+','));assert(s.includes(saved));assert(!s.includes('../Inicio.html'))
 }
 assert(!/speechSynthesis|SpeechSynthesisUtterance/.test(s),'Hay una voz del sistema en '+f);
 s=conIconos(s);
 for(let m of s.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1],{filename:f||'Garaje'});
 assert(!/<(?:img|script|link|audio|video)[^>]+(?:src|href)=["'](?:http|\/\/)/i.test(s));
 if(j!==11&&j!==9)assert(!s.includes('20'+'26')); // Biblioteca incluye inventos de 2026.
 return Buffer.from(s).toString('base64')
});
let src=conIconos(read('menu.html')).replace('__MODULES__',()=>JSON.stringify(modules)).replace('__INSIGNIAS__',()=>insignias);
src=src.replace('__PERFILES__',()=>read('laboratorio/perfiles.js'))
 .replace('__JUGADORES__',()=>read('laboratorio/jugadores.js'))
 .replace('__ESTILOS_PERFILES__',()=>read('laboratorio/perfiles.css'));

const capitulos=JSON.parse(read('laboratorio/capitulos.json'));
const pistas=Object.entries(require('../src/laboratorio/catalogo-pistas.cjs')).map(([id,{texto,archivo}])=>{
 assert(fs.existsSync(archivo),'Falta grabar '+id+' con narrar-elevenlabs.cjs --pistas');
 return [id,[texto,b64(archivo)]]
});
// El navegador trata los MP3 como datos. El guion de inicio solo contiene el índice.
const audios=pistas.map(([, [,audio]],i)=>'<script type="application/octet-stream" id="pista-'+i+'">'+audio+'</script>').join('');
src=src.replace('<script id="mp4"',()=>audios+'<script id="mp4"');
// Reutiliza los trazos de cada taller para mostrar el invento que sí se probó.
function fragmento(f,desde,hasta){
 const texto=read(f),inicio=texto.indexOf(desde),fin=texto.indexOf(hasta,inicio+1);
 assert(inicio>=0&&fin>inicio,'No se encontró '+desde+' en '+f);
 return texto.slice(inicio,fin)
}
const dibujos=[read('garaje/vehiculos.js'),fragmento('aviacion/index.html','const colors=',';')+';',
 fragmento('aviacion/index.html','function plane(','function photoSVG('),
 fragmento('maquinas/index.html','const pieces=','const tasks='),
 fragmento('maquinas/index.html','const icon={','function miniature(')].join('\n;\n');
const recursos={
 VERSION:require('../package.json').version,VIDEO_CIELO:b64('video/cielo.mp4'),
 VIDEO_TREN:b64('video/tren.mp4'),VIDEO_TINTA:b64('video/tinta.mp4'),

 ESCENA:read('laboratorio/lab.html'),ESTILOS:read('laboratorio/lab.css')+'\n'+read('laboratorio/ambiente.css')+'\n'+read('laboratorio/feria.css'),LAB:read('historias/avance.js')+'\n;\n'+['lab','sonidos','acertijos','luces','inventos','pruebas-feria','plataformas','personajes','direccion','observatorio','recorrido','lector-extras','misiones-extra','respaldo','actualizaciones'].map(f=>read('laboratorio/'+f+'.js')).join('\n;\n'),MOTOR:b64('../src/laboratorio/movimiento.wasm'),ATLAS:b64('imagenes/laboratorio/misterios.png'),DIBUJOS:dibujos,
 CLAVEMISIONES:JSON.stringify(require('./clave-publica.cjs')()),
 GESTOS:JSON.stringify([0,6,3,21,9,11,28,31].map(i=>b64(i?'imagenes/laboratorio/gesto-'+i+'.png':'imagenes/laboratorio/howard.png'))),
 PORTADAS:JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(read('historias/catalogo.json')).capitulos).map(([k,c])=>[k,c.map(t=>t.titulo)]))),
 PISTAS:JSON.stringify(Object.fromEntries(pistas.map(([id,[texto]],i)=>[id,[texto,i]]))),HISTORIA:JSON.stringify(capitulos),VOZ:JSON.stringify(capitulos.map((_,i)=>b64('audio/voces/'+i+'.mp3'))),
 HOWARD:b64('imagenes/laboratorio/howard.png'),FONDO:b64('imagenes/laboratorio/fondo.png'),CUPULA:b64('imagenes/laboratorio/observatorio.webp'),DESPACHO:b64('imagenes/laboratorio/despacho.png')
};
for(const [k,v] of Object.entries(recursos))src=src.replaceAll('@@'+k+'@@',()=>v);
assert(!src.includes('@@'));
assert(!/speechSynthesis|SpeechSynthesisUtterance/.test(src),'El laboratorio contiene síntesis de voz del sistema');
for(const m of src.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
let body=src.split('<script>')[1].split('</script>')[0];new vm.Script(body);
const file='El taller de los inventos de Santiago.html';
let test=process.argv.includes('prueba');
if(test){
 let simple=src.replace('__VIDEO__','');
 fs.writeFileSync('prueba.html',simple);
 for(let j=0;j<modules.length;j++)fs.writeFileSync('mod'+j+'.html',simple.replace('draw()\n</script>','draw();openGame('+j+');\n</script>'));
 const scenes={misiones:'mostrarMisiones()',zonas:'zonas()',libreta:'libreta()',grua:'id=2;auto={...baseAuto,chasis:2,cabina:3,motor:2,carga:2,extra:3,ruedas:2,traseras:2};sel="carga";vista()',cantera:'id=4;auto={...baseAuto,chasis:3,cabina:0,motor:3,carga:4,extra:2,ruedas:3,traseras:3,tanque:2,cambio:0};sel="ruedas";vista()'};
 for(let i=1;i<=6;i++)scenes['pista'+i]='auto={...baseAuto,chasis:2,cabina:3,motor:2,carga:2,extra:3,ruedas:2,traseras:2};salida('+i+');cancelAnimationFrame(raf);run.x=run.meta*.37;run.t=9;run.vel=13;dibujarRuta(run)';
 for(const [name,cmd] of Object.entries(scenes))fs.writeFileSync(name+'.html',ensamblar().replace('</script>',()=>';'+cmd+';</script>'));
}else{
 const film=b64('video/intro.mp4');assert(film.length>3000000);
 let page=src.replace('__VIDEO__',()=>film);
 // El documento de arranque puede seleccionar una copia firmada antes de que
 // el juego lea o escriba la partida. El modo del lanzador no usa la caché.
 const gestor=read('laboratorio/portatil.js').replace('@@CLAVEPORTATIL@@',()=>JSON.stringify(require('./publicar-portatil.cjs').publica()));
 new vm.Script(gestor);
 const canal='https://api.github.com/repos/arenascar06/santiago-workstation/contents/';
 const rutas=['indice.json',...Array.from({length:5},(_,i)=>'parte'+(i+1)+'.bin')].map(f=>canal+f);
 assert.equal(page.split('<script>').length,4);
 page=page.replace('santiago-workstation/releases;',()=>'santiago-workstation/releases '+rutas.join(' ')+';')
  .replaceAll('<script>','<script type="application/x-taller">')
  .replace('</body></html>',()=>'<script id="gestorPortatil">'+gestor+'</script></body></html>');
 assert(page.includes('id="gestorPortatil"')&&rutas.every(url=>page.slice(0,2400).includes(url)));
 fs.writeFileSync(file,page);
 let m=fs.readFileSync(file,'utf8').match(/id="mp4"[^>]+>([^<]+)/)[1];
 assert(fs.readFileSync('../assets/video/intro.mp4').equals(Buffer.from(m,'base64')));
 console.log('Vídeo incrustado idéntico',page.length)
}
let v={},store={'tallerInventosRemake.logros.v1':JSON.stringify(Array.from({length:17},(_,i)=>i===14))};
for(let k of ['taller','game','pelicula','cards','ver','skip','oirIntro','save','bar','total','intro','cielo','sala']){
 v[k]={style:{},focus(){},querySelectorAll(){return []},querySelector(){return null},removeAttribute(z){delete this[z]}};
}
const ctx={window:{addEventListener(){}},innerWidth:1366,innerHeight:768,localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},document:{getElementById:k=>v[k]},atob:s=>Buffer.from(s,'base64').toString('latin1')};
vm.runInNewContext(body,ctx);
assert.equal(v.total.textContent,'1 / 400');assert(ctx.progress(4)[0]);
assert.equal(ctx.bitacoraDiaria().length,0);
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
assert.equal(ctx.bitacoraDiaria().flatMap(d=>d.acciones).reduce((s,a)=>s+a.cantidad,0),310);
for(const tipo of ['garaje','hangar'])ctx.saveSession('misiones-'+tipo+'.v1',[6,6,0,51,...Array.from({length:45},(_,i)=>i+6)]);
ctx.draw();assert.equal(v.total.textContent,'400 / 400');
const reload={...ctx};vm.runInNewContext(body,reload);
assert.equal(v.total.textContent,'400 / 400');
const denied={...ctx,localStorage:{getItem(){throw Error('sin lectura')},setItem(){throw Error('sin escritura')}}};
vm.runInNewContext(body,denied);denied.openGame(6);denied.award(6,8);denied.home();assert.equal(v.total.textContent,'1 / 400');
console.log('Menú, navegación, persistencia y almacenamiento bloqueado comprobados para 400 objetivos')
