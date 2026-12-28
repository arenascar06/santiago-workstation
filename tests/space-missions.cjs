'use strict';
// Standalone exercises or import solve() for the complete laboratory-to-planet journey.
const assert=require('node:assert/strict');
const path=require('node:path');
const plans={...require('./inner-adventures.cjs'),...require('./giants-adventures.cjs'),...require('./distant-adventures.cjs')};
assert.equal(Object.keys(plans).length,45);
const src=path.join(__dirname,'../src/space');
const ids=['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune','proxima','kepler'];
const locales=['es-419','en-US','pt-BR'];

// Infer the path from the shape of the pieces, without reading the mission definitions.
function wirePlan(ports){
 const dirs=[-3,1,3,-1];
 function search(cell,entry,trail){
  if(!ports[cell]||trail.some(([visit])=>visit===cell))return null;
  const [a,b]=ports[cell];
  for(let steps=0;steps<4;steps++){
   const open=[(a+steps)%4,(b+steps)%4];
   if(!open.includes(entry))continue;
   const exit=open.find(v=>v!==entry);
   const next=[...trail,[cell,steps]];
   if(cell===8&&exit===1&&next.length===Object.keys(ports).length)return next;
   if(exit===1&&cell%3===2||exit===3&&cell%3===0)continue;
   const solved=search(cell+dirs[exit],(exit+2)%4,next);
   if(solved)return solved;
  }
  return null;
 }
 const plan=search(0,3,[]);
 assert(plan,'No connected solution from the battery to the receiver');
 return plan;
}

async function solve(frame,index,method='dispatch'){
 const panel=frame.locator('.sm-panel');
 const info=async()=>panel.locator('.sm-content').evaluate(el=>({...el.dataset}));
 const activate=async b=>{
  if(method==='dispatch')return b.evaluate(btn=>{if(btn.disabled||!btn.clientHeight)throw Error('Button unavailable');btn.click()});
  if(method==='keyboard')return b.press('Enter');
  return b[method]();
 };
 const press=(name,id)=>activate(panel.locator('[data-sm="'+name+'"]'+(id==null?'':'[data-id="'+id+'"]')));
 // Embedded games replace the panel on success. Standalone missions keep it for the result.
 const playing=async()=>await frame.locator('.sm-panel:not(.sm-complete)').count()===1;
 const slug=await panel.getAttribute('data-adventure');
 if(slug){
  assert(plans[slug]?.length>=2,'Missing solution for '+slug);
  for(const [key,value=0] of plans[slug]){
   assert(await playing(),slug+' finished before '+key+' '+value);
   await activate(panel.locator('button[data-sm="'+key+'"][data-id="'+value+'"]'));
  }
  assert(!(await playing()),slug+' did not finish');
  return;
 }
 if(index<2){
  assert.equal(await frame.locator('#walker').count(),1,'Santiago must be the only explorer');
  assert(await panel.locator('#walker').isVisible(),'Explorer must be on the field');
  if(index===0){
   let scans=0;
   while(await playing()){
    assert(scans<4,'Survey did not end after four scans');
    const {dx,dy}=await info();
    for(const [change,positive,negative] of [[dx,'right','left'],[dy,'down','up']]){
     assert(Number.isInteger(Number(change)),'Invalid distance to the marker');
     for(let j=0;j<Math.abs(change);j++)await press(Number(change)>0?positive:negative);
    }
    await press('scan');
    scans++
   }
   assert(scans>=3,'Survey ended before reaching the third marker');
  }else{
   // Regression on Mars: one keystroke should move only the astronaut, by one cell.
   const initial=await info(),step=Number(initial.cell)%9===8?-1:1;
   await panel.press(step===1?'ArrowRight':'ArrowLeft');
   const moved=await info();
   assert.equal(Number(moved.cell),Number(initial.cell)+step,'One arrow should move Santiago one cell');
   assert.equal(moved.target,initial.target,'Walking should not collect a sample');
   for(let i=0;i<3;i++){
    const {target}=await info();
    const sample=panel.locator('button[data-sm=sample][data-kind="'+target+'"]:not(:disabled)').first();
    assert(await sample.isVisible(),'Missing specimen '+target);
    const destination=await sample.getAttribute('data-cell');
    const covered=await sample.getAttribute('data-cover');
    await activate(sample);
    if(covered){
     assert.equal((await info()).target,target,'Uncovering a specimen must not collect it');
     assert.equal(await sample.getAttribute('data-cover'),null,'The cover should disappear');
     assert(await sample.locator('svg').isVisible(),'The uncovered shape should be visible');
     await press('pick');
    }
    if(i<2)assert.equal((await info()).cell,destination,'Santiago should walk up to the selected sample');
   }
   assert(!(await playing()),'All three samples should complete the mission');
  }
 }
 if(index===2){
  const shots=Number((await info()).shots);
  assert([2,3].includes(shots),'Each expedition needs a wide view and a detail');
  for(let shot=0;shot<shots;shot++){
   const {x,y,zoom,shot:current}=await info();
   assert.equal(Number(current),shot,'Unexpected frame in the photo sequence');
   for(const [change,positive,negative] of [[x,'left','right'],[y,'up','down'],[zoom,'out','in']]){
    for(let i=0;i<Math.abs(change);i++)await press(Number(change)>0?positive:negative);
   }
   await press('shutter');
  }
 }
 if(index===3){
  const {reference,wave}=await info(),dial=wave.split(',');
  for(const [i,goal] of reference.split(',').entries()){
   const diff=goal-dial[i];
   for(let j=0;j<Math.abs(diff);j++)await press(diff>0?'more':'less',i);
  }
 }
 if(index===4){
  const wires=await panel.locator('[data-sm=pipe]').evaluateAll(items=>Object.fromEntries(items.map(el=>[el.dataset.id,el.dataset.ports.split('').map(Number)])));
  for(const [cell,steps] of wirePlan(wires))for(let j=0;j<steps;j++)await press('pipe',cell);
 }
}
module.exports={solve};

async function check(){
 const {chromium,webkit}=require(process.env.PW_PATH||'playwright');
 const safari=process.argv.includes('--webkit');
 const browser=await (safari?webkit:chromium).launch({headless:true,...(!safari&&process.env.EDGE_PATH?{executablePath:process.env.EDGE_PATH}:{})});
 try{
  const errors=[];
  const page=await browser.newPage({offline:true,hasTouch:true,reducedMotion:'reduce',viewport:{width:375,height:350}});
  page.on('pageerror',e=>errors.push(String(e)));
  page.setDefaultTimeout(4000);
  await page.setContent('<style>body{font:16px "Segoe UI",sans-serif;background:#17354a;margin:0}</style><main></main>');
  for(const name of ['missions','instruments','field-art','field','adventures','inner','giants','distant'])await page.addStyleTag({path:path.join(src,name+'.css')});
  for(const name of ['routes','vehicle','field-art','field','adventures','inner','giants','distant','missions'])await page.addScriptTag({path:path.join(src,name+'.js')});
  const mount=async(id,index,locale,width,height)=>page.evaluate(({id,index,locale,width,height})=>{
   window.cleanup?.();
   const root=document.querySelector('main');
   if(root.children.length)throw Error('Previous mission leaked');
   root.style.cssText='width:'+width+'px;height:'+height+'px';
   window.wins=0;window.tones=[];
   const info=SpaceMissions.describe(id,index,locale);
   if(!info.title||!info.help)throw Error('No description');
   window.cleanup=SpaceMissions.mount(root,{id,index,locale,
    avatar:(walking,facing)=>SpaceArt.astronaut({suit:0,walking,facing,uid:'demo'}),
    sound:t=>tones.push(t),done:()=>{window.wins++}});
   const current=document.querySelector('.sm-content').dataset;
   if(root.querySelector('.sa-panel')){
    const tools=root.querySelector('.sa-tools'),initial=tools.innerHTML;
    tools.querySelector('button:not(:disabled)').click();
    root.querySelector('.sa-reset').click();
    if(initial!==tools.innerHTML)throw Error('Restart failed on '+id+' '+index);
    const drawing=root.querySelector('.sa-screen').getBoundingClientRect();
    if(drawing.height<95||drawing.bottom>tools.getBoundingClientRect().top)throw Error('Screen size on '+id+' '+index+' '+locale);
   }else{
    if(index===0)root.querySelector('[data-sm=scan]').click();
    if(index===1){
     const target=current.target;
     const wrong=root.querySelector('[data-sm=sample]:not([data-kind="'+target+'"]):not(:disabled)');
     const covered=wrong.hasAttribute('data-cover');
     wrong.click();
     if(covered){
      if(current.target!==target||wrong.disabled||wrong.hasAttribute('data-cover')||getComputedStyle(wrong.querySelector('svg')).visibility!=='visible')throw Error('Expected the specimen to be uncovered without advancing');
      root.querySelector('[data-sm=pick]').click();
     }
     if(wrong.disabled||current.target!==target||current.cell!==wrong.dataset.cell)throw Error('Incorrect sample advanced the mission or failed to move Santiago');
    }
    if(index===2)root.querySelector('[data-sm=shutter]').click();
    if(index<3&&!tones.includes('miss'))throw Error('No feedback for a miss');
   }
   if(wins!==0)throw Error('Premature win on '+id+' '+index);
   for(const node of [root,...root.querySelectorAll('button,.sm-panel,.sm-result,.sm-stage,.sm-tip,.sm-content')]){
    if(node.scrollHeight-node.clientHeight>2||node.scrollWidth-node.clientWidth>2)throw Error('Overflow '+node.className+' in '+id+' '+index+' '+locale+' '+node.scrollWidth+'/'+node.clientWidth+' '+node.scrollHeight+'/'+node.clientHeight);
   }
  },{id,index,locale,width,height});
  let total=0;
  for(const locale of locales)for(const id of ids)for(let i=0;i<5;i++){
   await mount(id,i,locale,375,350);
   await solve(page,i);
   const result=await page.evaluate(()=>{
    // A stale click after completion must not award a second mission.
    document.querySelector('.sm-panel button').click();
    return [wins,tones.at(-1),tones.length>1];
   });
   assert.deepEqual(result,[1,'good',true],id+' '+i+' '+locale);
   total++;
  }
  for(const [method,id,width,height] of [['tap','kepler',580,452],['keyboard','mercury',385,358]]){
   await page.setViewportSize({width,height});
   for(let i=0;i<5;i++){
    await mount(id,i,'es-419',width,height);
    await solve(page,i,method);
    assert.equal(await page.evaluate(()=>wins),1);
   }
  }
  // A touch on empty Martian ground should animate Santiago, without collecting anything.
  await page.setViewportSize({width:820,height:1180});
  await mount('mars',1,'es-419',820,1180);
  await page.emulateMedia({reducedMotion:'no-preference'});
  const terrain=await page.locator('.sf-terrain').boundingBox();
  const target=await page.locator('.sm-content').getAttribute('data-target');
  await page.touchscreen.tap(terrain.x+terrain.width/2,terrain.y+terrain.height/2);
  await page.locator('#walker.sf-moving').waitFor();
  await page.locator('.sm-content[data-cell="13"] #walker:not(.sf-moving)').waitFor();
  assert.equal(await page.locator('.sm-content').getAttribute('data-target'),target);
  assert.equal(await page.locator('[data-sm=sample]:disabled').count(),0);
  await page.evaluate(()=>cleanup());
  assert.deepEqual(errors,[]);
  console.log(total+' exercises, 3 languages, 10 worlds, keyboard, touch and size checks passed.');
 }finally{await browser.close()}
}
if(require.main===module)check().catch(e=>{console.error(e);process.exitCode=1});
