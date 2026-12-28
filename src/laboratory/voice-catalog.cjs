'use strict';
// Voice production and the game builder must read exactly the same text.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createHash}=require('node:crypto');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const cases=vm.runInNewContext(read('mysteries.js')+'\nmysteries');
const cues=Object.create(null);
function add(fieldKey,text){
 if(!/^[a-z0-9-]+$/.test(fieldKey)||cues[fieldKey]||!text?.trim())throw Error('Invalid voice cue '+fieldKey);
 const marker=createHash('sha256').update(text).digest('hex').slice(0,10);
 cues[fieldKey]={text,file:path.join(__dirname,'../../assets/audio/es-419/cues',fieldKey+'-'+marker+'.mp3')};
}
cases.forEach(({ayuda:localHelp,final},i)=>{
 add('pista-'+i,localHelp);
 add('final-'+i,final);
});
for(const file of ['devices','adventures','welcome','hangar','guests','mouse-circuit','space'].map(name=>'cues-'+name+'.json')){
 for(const [fieldKey,text] of Object.entries(JSON.parse(read('../../locales/es-419/laboratory/'+file))))add(fieldKey,text);
}
// A section greeting is the first instruction, including in the offline build.
const sections={window:{}};
for(const part of ['lab','games','stories','control'])vm.runInNewContext(read('guide-'+part+'.js'),sections);
for(const key of [
 '0','1','2','3','4','5','6','7','8','9','10','12','games','wardrobe','station','cases','tren','tinta',
 'gift','fair','stories','investigate','control-ideas','control-journal','control-first-photo','control-photos',
 'control-terms','control-inventions','control-cards','control-gears','control-pulley','control-belt',
 'control-missions','control-update','skySquare','skyProjector','bookSongs','bookRadio','bookMural',
 'bookMap','storyTimeline','buildFirst','clues','drive','pilot','vehicleMissions','carSlots','planeSlots',
 'contracts','flightData','zones','track'
])add('guide-'+key.toLowerCase(),sections.window.howardTours[key][0][1]);
vm.runInNewContext(read('../space/discoveries.js'),sections);
for(const [id,items] of Object.entries(sections.window.SpaceDiscoveries)){
 items.forEach(([text],i)=>add('discovery-'+id+'-'+i,text));
}
const activities={add:(_id,_index,slug,_title,help)=>add('adventure-'+slug,help[0])};
for(const region of ['inner','giants','distant']){
 vm.runInNewContext(read('../space/'+region+'.js'),{SpaceAdventures:activities});
}
// Record only lines the player can hear. Players supply their own unscripted radio lines.
const book=JSON.parse(read('../../locales/es-419/stories/catalog.json')),sky=JSON.parse(read('../../locales/es-419/pocket-sky/script.json'));
const shared={
 'scene.TR01.1':'vanessa','scene.TR01.2':'german','scene.TR01.3':'carlos',
 'scene.CI01.1':'gabriela','scene.CI01.2':'ali','scene.CI01.3':'veronica',
 'letter.3.7':'carmen-final','opening.envelope':'amanda-sobre','opening.promise':'amanda-carta'
};
const boundCues=new Set();
function bind(cue,speaker,text,recording){
 const actor=speaker.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const key=shared[cue]||actor+'-voz-'+recording.toLowerCase();
 if(!shared[cue])add(key,text);
 const clip=cues[key];
 if(boundCues.has(cue)||clip?.cue||clip?.text!==text||key.split('-')[0]!==actor)throw Error('Invalid dialogue cue '+cue);
 boundCues.add(cue);
 Object.assign(clip,{cue,speaker})
}
for(const chapter of Object.values(book.capitulos).flat()){
 chapter.planos.slice(0,-2).forEach(([speaker,text],i)=>{
  if(Object.hasOwn(book.reparto,speaker))bind('scene.'+chapter.id+'.'+i,speaker,text,chapter.id+'-'+i)
 });
 if(chapter.regreso)bind('return.'+chapter.id,...chapter.regreso,chapter.id+'-regreso');
 for(const option of book.elecciones[chapter.id].opciones)bind('choice.'+option.id,option.voz,option.replica,option.id)
}
for(const [i,j] of [[0,2],[0,8],[1,1],[1,5],[1,10],[3,2],[3,6],[3,7],[3,13],[4,9],[4,12]]){
 const {canal:channel,texto:text}=sky.cartas_y_desenlace[i].tomas[j];
 bind('letter.'+i+'.'+j,({Abuela:'Carmen','Bitácora':'Howard'})[channel]||channel,text,'carta-'+i+'-'+j)
}
const opening=sky.apertura[0].tomas.filter(t=>t.canal==='Amanda');
bind('opening.envelope','Amanda',opening[0].texto);
bind('opening.promise','Amanda',opening.slice(1,4).map(t=>t.texto).join(' '));
bind('opening.card','Amanda',sky.apertura[1].tomas[7].texto,'tarjeta');
bind('opening.light','Howard',sky.apertura[1].tomas[2].texto,'bitacora');
bind('radio.board','Germán','Suban al tren.','radio');
bind('radio.leave','Vanessa','No esperen.','radio-0');
bind('radio.wait','Vanessa','No, esperen.','radio-1');
bind('radio.arrival','Vanessa','Ya viene el tren.','radio-2');
bind('radio.beforePause','Vanessa','Ahí. Escuché cómo se abría el','radio-3');
bind('radio.afterPause','Vanessa','papel.','radio-4');
for(const series of book.series)bind('series.'+series.id,series.voz,series.parlamento,'postal-'+series.id);
for(const game of Object.values(sky.juegos))for(const mission of game.misiones){
 const {voz:voice,texto:text}=mission.escena_de_cierre;bind('memory.'+mission.id,voice,text,'recuerdo-'+mission.id)
}
for(const chapter of Object.values(book.capitulos).flat())bind('intro.'+chapter.id,'Howard',chapter.apertura,'inicio-'+chapter.id);
for(const [id,room] of Object.entries(sky.salas))bind('portal.'+id,'Howard',room.entrada,'portal-'+id);
module.exports=cues;
