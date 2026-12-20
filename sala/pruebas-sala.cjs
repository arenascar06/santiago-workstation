const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const videos=require('./videos.json');
assert.equal(videos.length,67);
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8').replace('@@VIDEOS@@',()=>JSON.stringify(videos));
const code=html.split('<script>')[1].split('</script>')[0];
assert(!code.includes('@@VIDEOS@@'));
const memory={'album.v1':[{title:'A < B',img:'data:image/png;base64,AA=='}],'cielo.v1':{resueltos:['F01-01','F01-01','F02-03']}};
let timer,allow=true;
function create(){
 const nodes={};
 function dom(id){return nodes[id]??={innerHTML:'',value:'',focus(){},showModal(){this.open=true},close(){this.open=false}}}
 const ctx={document:{getElementById:dom},addEventListener(){},clearInterval(){timer=null},setInterval(fn){timer=fn;return 1},
 parent:{progress:j=>Array([5,3,3,3,3,5,10,10][j]).fill(true),readSession:(k,v)=>memory[k]??v,
 saveSession:(k,v)=>{memory[k]=v;return allow},album:()=>memory['album.v1'].slice()}};
 vm.createContext(ctx);vm.runInContext(code,ctx);
 return {ctx,dom,run:cmd=>vm.runInContext(cmd,ctx)};
}
const {ctx,dom,run}=create();
const page=()=>dom('page').innerHTML;
assert(page().includes('42 de 42')&&page().includes('2 escenarios'));
assert.equal((page().match(/data-room=/g)||[]).length,8);
for(let i=0;i<9;i++){
 ctx.show(i);assert(page().includes('<h2>'));assert(!page().includes('undefined'));
 for(const [,action] of page().matchAll(/on(?:click|input|submit)="([^"]+)"/g))vm.compileFunction(action,[]);
}
ctx.show(1);const start=ctx.challenge();ctx.changeIdea(0);assert.notEqual(start,ctx.challenge());
run('draft=challenge();show(2)');assert(page().includes(ctx.challenge()));
dom('question').value='<img onerror=foo>';dom('guess').value='Avanza';ctx.saveNote(-1);assert(page().includes('&lt;img onerror=foo&gt;'));
dom('result').value='Llegó';ctx.saveNote(0);ctx.editNote(0);assert(dom('editor').innerHTML.includes('Llegó'));
const fresh=create();fresh.ctx.show(2);assert(fresh.dom('page').innerHTML.includes('Prueba anotada'));
ctx.show(3);ctx.viewPhoto(0);assert(dom('content').innerHTML.includes('A &lt; B'));ctx.confirmDelete('album',0);
assert.equal(memory['album.v1'].length,1);ctx.removeItem('album',0);assert.equal(memory['album.v1'].length,0);
assert(ctx.terms('helice').includes('Hélice'));assert.equal(run('stories.length'),6);
ctx.show(7);ctx.register();assert.equal(memory['sala.patentes.v1'],undefined);
for(const id of ['name','problem','how','novel'])dom(id).value='Mi idea';
ctx.register();assert.equal(memory['sala.patentes.v1'].length,1);assert(dom('content').innerHTML.includes('Mi idea'));
for(let i=0;i<3;i++){
 run('medium=0;lab='+i+';tick=0;show(4)');const first=ctx.diagram();ctx.play();
 for(let j=0;j<120;j++)timer();
 assert.notEqual(first,ctx.diagram());ctx.play();assert(!timer);ctx.play();run('move(240)');assert(!timer);
 run('move(0)');assert.equal(first,ctx.diagram());
}
const seen=new Set();
for(let i=1;i<=3;i++){
 run('medium='+i+';show(4)');
 for(const n of run('sampleGroups[medium-1][1]')){
  assert(!seen.has(n));seen.add(n);assert(page().includes(videos[n][0]));
  ctx.still(n);assert(!dom('content').innerHTML.includes('undefined'));dom('dialog').close();
 }
}
assert(![7,13,42,43,44,45,53,64].some(i=>seen.has(i)));
allow=false;ctx.saveNote(0);assert(dom('state').textContent.includes('Temporal'));
console.log('Sala OK · 9 secciones, 3 animaciones,',seen.size,'fotogramas de 67, guardado, edición, borrado y modo temporal.');
