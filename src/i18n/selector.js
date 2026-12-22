// Keep one language preference across saves. Only parse the selected dictionary.
(()=>{
 const preference='tallerInventosRemake.language.v1';
 const choices=['es-419','en-US','pt-BR'];
 const defaultTimes=stepsGuide.map(step=>step[0]);
 const selectors=document.querySelectorAll('[data-language]');
 let saved;
 try{saved=localStorage.getItem(preference)}catch{}
 function apply(locale){
  const pack=locale==='es-419'?null:JSON.parse($('pack-'+locale).textContent);
  window.workshopLocale=locale;
  window.installTranslations({locale,dictionary:pack?.dictionary});
  stepsGuide.forEach((step,i)=>step[0]=(pack?.guideStarts||defaultTimes)[i]);
  for(const select of selectors)select.value=locale;
 }
 apply(choices.includes(saved)?saved:'es-419');
 for(const select of selectors){
  select.addEventListener('keydown',e=>e.stopPropagation());
  select.onchange=()=>{
   const locale=select.value;
   if(!choices.includes(locale)||locale===window.workshopLocale)return;
   const guide=stepGuide;
   muteVoice();
   try{localStorage.setItem(preference,locale)}catch{}
   apply(locale);
   if(!$('intro').hidden){
    stopIntro();
    playIntro(premiere);
   }else if(guide>=0){
    traverseWorkshop();
    if(guide>0)advanceGuide(guide);
   }
   else if(welcome==='bienvenida-regreso')howardHint(welcome);
  };
 }
})();
