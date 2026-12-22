'use strict';
// Reuse the production animators and the original scores. The scene scripts run
// inside the parent window, including when the film opens in a story iframe.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const captions=Object.entries(require('./captions.json'));
const source='../../scripts/intro/';

function scene(id,file){
 const opening=id==='intro';
 let code=read(source+file+'.js');
 // The first 16 s have no titles or dialogue. Use the original movie until
 // the title card, then draw just the translated card over the same music.
 if(opening){
  code=code.replace(/ function sky\(t\)[\s\S]*?(?= function background\(t\))/,'')
   .replace(/ function santiago\([\s\S]*?(?= function stamp\(t\))/,'')
   .replace(/ if\(second<1\.6\)[\s\S]*?else stamp\(/,' stamp(');
  assert(!code.includes('takeVehicle('));
 }
 const audio=opening?'':read(source+'audio-'+file+'.cjs').split('module.exports=')[1].trim().replace(/;$/,'');
 const draw=opening?'sceneIntro':'drawStoryFrame';
 return id+':(()=>{\n'+code+'\nreturn {draw:'+draw+(opening?'':',score:'+audio)+'}})()'
}

module.exports=function buildMedia(){
 let scenes=[scene('intro','trailer'),scene('cielo','pocket-sky'),scene('tren','train'),scene('tinta','ink')].join(',\n');
 const limits={};
 captions.forEach(([original,[en,pt,width]],i)=>{
  const literal="'"+original+"'";
  assert(scenes.includes(literal),'Missing intro text: '+original);
  scenes=scenes.replaceAll(literal,'localizedText['+i+']');
  if(width)limits[en]=limits[pt]=width
 });
 // Preserve text at full size unless a translated sign would spill outside its frame.
 scenes=scenes.replace(/c\.(fillText|strokeText)\((text|s),x,y\)/g,'c.$1($2,x,y,limits[$2]||930)');
 const lab=read('../laboratory/lab.js');
 const artist=lab.slice(lab.indexOf('function drawSantiago'),lab.indexOf('const stations='))
  .replace('setTransform(1,0,0,1','setTransform(3,0,0,3');
 assert(artist.startsWith('function drawSantiago')&&artist.includes("const canvas=$('santiago')"));
 const copy=Object.fromEntries(['en-US','pt-BR'].map((locale,i)=>[locale,captions.map(([,row])=>row[i])]));
 return [
  ';(()=>{','"use strict";',
  'const subtitles='+JSON.stringify(copy)+',limits='+JSON.stringify(limits)+';',
  'function makeScenes(localizedText,sprite){const $=()=>sprite;',artist,'return {',scenes,'}}',
  read('soundtrack.js'),read('player.js'), '})();'
 ].join('\n')
};
