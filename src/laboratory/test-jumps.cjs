(function(){
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f));
function settingData(i){
 const route=[[0,1366,662]];
 const startPoint=170+i%3*20;
 for(let k=0;k<5;k++){
  const h= k===4?310+(i%2)*80:550-[0,101,198,300][k]+(k===1&&i%2?22:0);
  const leftEdge=startPoint+202*k;
  route.push([leftEdge,leftEdge+154-(i%4)*9,h])
 }
 if(i%2)for(let j=1;j<route.length;j++){
  let [a,b,y]=route[j];route[j]=[1366-b,1366-a,y]
 }
 return route
}
const rust=new WebAssembly.Instance(new WebAssembly.Module(read('movement.wasm'))).exports;
const source=read('platforms.js').toString().split('const zone2=')[0];
const local=require('node:vm').runInNewContext(source+'\nengineJumps',{WebAssembly:undefined});
for(const m of [rust,local]){
for(let caseData=0;caseData<12;caseData++){
 const p=settingData(caseData),dir=caseData%2?-1:1;
 m.reiniciar(caseData%2?1285:80,662);p.forEach(r=>m.plataforma(...r));
 for(let j=1;j<p.length;j++){
  const goal=(p[j][0]+p[j][1])/2;
  for(let tick=0;tick<140;tick++)m.paso(Math.abs(m.pos_x()-goal)>1.41?dir:0,tick===0?1:0);
  assert.equal(m.suelo(),j,'Caso '+caseData+' plataforma '+j);
  assert(Math.abs(goal-m.pos_x())<2);
 }
 m.paso(0,1);for(let i=0;i<300;i++)m.paso(dir,0);
 assert.equal(m.pos_y(),662)
}
}
// Also compare frames between landings, including chained jumps and boundary cases.
for(const m of [rust,local]){m.reiniciar(80,662);settingData(0).forEach(r=>m.plataforma(...r))}
for(let n=0;n<3200;n++){
 for(const m of [rust,local])m.paso(n%1100<550?1:-1,n%91===0?1:0);
 for(const localField of ['pos_x','pos_y','suelo'])assert.equal(local[localField](),rust[localField]())
}
console.log('Rust y alternativa local · 60 aterrizajes por motor y 3.200 cuadros idénticos')
})()