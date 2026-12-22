'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const json=value=>JSON.stringify(value).replaceAll('<','\\u003c');
const variables=text=>(text.match(/\{\d+\}/g)||[]).sort();

module.exports=function languagePacks(recordings,chapters,embedAudio=true){
 const spoken=[...recordings.map(([id,clip])=>[id,clip.text]),
  ...chapters.map(([,text],index)=>['howard.'+index,text])];
 return ['en-US','pt-BR'].map(locale=>{
  const dictionary={...require('../locales/'+locale+'/messages.json')};
  const lines=require('../locales/'+locale+'/voices.json');
  const folder=path.join(root,'assets','audio',locale);
  const {guideStarts}=require(path.join(folder,'manifest.json'));
  assert.equal(guideStarts.length,11);
  for(const [source,target] of Object.entries(dictionary)){
   assert(target.trim(),source);
   assert.deepEqual(variables(source),variables(target),source);
  }
  const clips=spoken.map(([id,text])=>{
   assert(lines[id],id);
   dictionary[text]=lines[id];
   if(!embedAudio)return '';
   const audio=fs.readFileSync(path.join(folder,id+'.mp3')).toString('base64');
   return '<script type="application/octet-stream" id="clip-'+locale+'-'+id+'">'+audio+'</script>';
  });
  return '<script type="application/json" id="pack-'+locale+'">'+json({dictionary,guideStarts})+'</script>'+clips.join('');
 }).join('')
};
