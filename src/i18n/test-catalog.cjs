'use strict';

// Verify the authoring content, independently of any particular saved game.
const assert=require('node:assert/strict');
const sky=require('../../locales/es-419/pocket-sky/script.json');
const stories=require('../../locales/es-419/stories/catalog.json');
const en=require('../../locales/en-US/messages.json');
const pt=require('../../locales/pt-BR/messages.json');
const exercises=[
 ...Object.values(sky.juegos).flatMap(group=>group.misiones.flatMap(m=>m.retos)),
 ...stories.juegos.flatMap(game=>game.escenarios)
];
const chapters=Object.values(stories.capitulos).flat();
assert.equal(exercises.length,1800);
assert.deepEqual(Object.keys(en).sort(),Object.keys(pt).sort());
const symbols=text=>(text.match(/[★▲◆●○□■△⬟▣✦☀▰◀►◇≠∞½¼√π≤≥→←]/g)||[]).sort();

for(const [locale,dict] of [['en-US',en],['pt-BR',pt]]){
 let count=0;
 function check(id,source){
  const key=source.trim().replace(/\s+/g,' ');
  const message=locale+' '+id+' '+key;
  assert.ok(Object.hasOwn(dict,key)&&dict[key].trim(),message);
  assert.deepEqual(symbols(dict[key]),symbols(key),message);
  count++
 }
 for(const item of exercises){
  for(const field of ['nombre','consigna','pista1','pista2','fallo','explica']){
   check(item.id,item[field])
  }
 }
 for(const chapter of chapters){
  for(const field of ['titulo','apertura','objetivo','cierre'])check(chapter.id,chapter[field]);
  for(const choice of stories.elecciones[chapter.id].opciones){
   for(const field of ['boton','efecto','replica'])check(choice.id,choice[field])
  }
 }
 assert.equal(dict.BORRAR,locale==='en-US'?'DELETE':'APAGAR');
 assert.ok(dict['Esta acción no se puede deshacer. Escribe BORRAR para confirmar.'].includes(dict.BORRAR));
 console.log(locale,count,'catalog checks, including every prompt and hint in',exercises.length,'story challenges.')
}
