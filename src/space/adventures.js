'use strict';
// A stamp is still the original (destination, slot) pair. A new activity may
// change completely without moving the discovery attached to that stamp.
window.SpaceAdventures=(()=>{
 const catalog=new Map();
 function add(world,index,slug,title,help,create){
  const key=world+'-'+index;
  if(catalog.has(key))throw Error('Duplicate adventure '+key);
  catalog.set(key,{slug,title,help,create})
 }
 function get(world,index){return catalog.get(world+'-'+index)}
 function mount(root,task,{t,help,sound,done}){
  const panel=document.createElement('section');
  panel.className='sm-panel sa-panel sa-'+task.slug;
  panel.dataset.adventure=task.slug;
  panel.tabIndex=-1;
  panel.innerHTML=`<p class="sm-tip" hidden>${help}</p>
   <div class="sm-stage"><div class="sm-content">
    <svg class="sa-screen" viewBox="0 0 360 180" role="img" aria-label="${t('Simulación','Simulation','Simulação')}"></svg>
    <div class="sa-tools"></div>
   </div></div>
   <div class="sa-feedback"><div class="sm-result" role="status"></div>
    <button class="sa-reset" type="button" aria-label="${t('Reiniciar misión','Restart mission','Reiniciar missão')}">↺</button>
   </div>`;
  root.append(panel);
  const find=s=>panel.querySelector(s);
  const stage=find('.sm-stage'),drawing=find('.sa-screen'),tools=find('.sa-tools'),status=find('.sm-result');
  const btn=(key,label,value=0,disabled=false)=>
   `<button type="button" data-sm="${key}" data-id="${value}"${disabled?' disabled':''}>${label}</button>`;
  let handle,ended=false;
  function draw(body,buttons,message){
   const previous=tools.contains(document.activeElement)?document.activeElement.dataset:null;
   drawing.innerHTML=body;
   if(tools.innerHTML!==buttons){
    tools.innerHTML=buttons;
    const count=tools.children.length;
    tools.style.setProperty('--columns',count>4?Math.ceil(count/2):count);
    if(previous){
     const target=[...tools.children].find(b=>!b.disabled&&b.dataset.sm===previous.sm&&b.dataset.id===previous.id);
     (target||tools.querySelector('button:enabled')||panel).focus({preventScroll:true})
    }
   }
   status.innerHTML=message;
  }
  function restart(){
   handle?.dispose?.();
   handle=task.create({t,draw,btn,stage,sound});
   panel.classList.remove('sa-miss','sa-good');
   handle();
   panel.focus({preventScroll:true});
  }
  function click(event){
   if(ended)return;
   if(event.target.closest('.sa-reset')){sound('tap');restart();return}
   const target=event.target.closest('[data-sm]');
   if(!target||!stage.contains(target)||target.disabled)return;
   const {sm,id='0'}=target.dataset;
   const button=[...tools.children].find(b=>b.dataset.sm===sm&&b.dataset.id===id);
   if(!button||button.disabled)return;
   const result=handle(sm,Number(id))||'tap';
   panel.classList.toggle('sa-miss',result==='miss');
   panel.classList.toggle('sa-good',result==='good');
   if(result==='done'){
    ended=true;
    panel.classList.add('sm-complete');
    status.textContent=t('¡Misión cumplida!','Mission complete!','Missão cumprida!');
    sound('good');done()
   }else sound(result)
  }
  panel.addEventListener('click',click);
  restart();
  return ()=>{
   ended=true;handle.dispose?.();panel.removeEventListener('click',click);panel.remove()
  }
 }
 return {add,get,mount}
})();
