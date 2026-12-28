'use strict';
// Verify both packs without a browser, model, credentials, or audio tools.
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const catalog = require('../src/laboratory/voice-catalog.cjs');
const chapters = require('../locales/es-419/laboratory/chapters.json');
const expected = [...Object.keys(catalog), ...chapters.map((_,i)=>'howard.'+i)].sort();
const hash = data=>createHash('sha256').update(data).digest('hex');
const introLimits = {
  'amanda-sobre':7290, 'amanda-carta':9990, gabriela:7600, 'gabriela-voz-ci01-4':6000,
  ali:7550, vanessa:7250, german:5760, carlos:6940, 'vanessa-voz-tr01-4':7810
};
let total = 0;

const sections={window:{}};
for(const part of ['lab','games','stories','control']){
  const file=path.join(__dirname,'../src/laboratory/guide-'+part+'.js');
  require('node:vm').runInNewContext(fs.readFileSync(file,'utf8'),sections);
}
const greetings=new Map();
for(const [key,steps] of Object.entries(sections.window.howardTours)){
  for(const step of steps){
    assert.equal(step.length,4,key);
    assert.ok(step.every(s=>typeof s==='string'&&s.trim()),key);
  }
  greetings.set('guide-'+key.toLowerCase(),steps[0]);
}
assert.equal(expected.filter(k=>k.startsWith('guide-')).length,52);
const facts = new Map();
require('node:vm').runInNewContext(fs.readFileSync(path.join(__dirname,'../src/space/discoveries.js'),'utf8'),sections);
for(const [world,items] of Object.entries(sections.window.SpaceDiscoveries)){
  assert.equal(items.length,5);
  items.forEach((row,i)=>{
    const id='discovery-'+world+'-'+i;
    assert.equal(row.length,3);
    assert.equal(catalog[id].text,row[0]);
    assert.ok(fs.statSync(catalog[id].file).size>3200);
    facts.set(id,row);
  });
}
assert.equal(facts.size,50);
assert.equal(expected.length,830);
for (const locale of ['en-US','pt-BR']) {
  const folder = path.join(__dirname,'../assets/audio',locale);
  const lines = require('../locales/'+locale+'/voices.json');
  const manifest = require(path.join(folder,'manifest.json'));
  assert.equal(manifest.locale,locale);
  assert.equal(manifest.guideStarts.length,11);
  assert.equal(manifest.guideStarts[0],0);
  for (let i=1;i<manifest.guideStarts.length;i++) {
    assert.ok(manifest.guideStarts[i]>manifest.guideStarts[i-1],locale+' tour sequence');
  }
  assert.ok(manifest.guideStarts.at(-1)*1000<manifest.clips['bienvenida-inicio'].milliseconds);
  assert.deepEqual(Object.keys(lines).sort(),expected);
  assert.deepEqual(Object.keys(manifest.clips).sort(),expected);
  assert.deepEqual(fs.readdirSync(folder).filter(n=>n.endsWith('.mp3')).map(n=>n.slice(0,-4)).sort(),expected);
  assert.equal(manifest.cast.Howard.provider,'ElevenLabs');
  const howard = Object.values(manifest.clips).filter(clip=>clip.speaker==='Howard');
  assert.equal(howard.length,307);
  assert.ok(howard.every(clip=>clip.emotion));
  assert.ok(new Set(howard.map(clip=>clip.emotion)).size>=5);
  const cast = Object.values(manifest.cast);
  assert.equal(new Set(cast.map(profile=>JSON.stringify(profile))).size,cast.length);
  for (const key of expected) {
    const id = locale+'/'+key;
    const clip = manifest.clips[key];
    assert.equal(clip.speaker,catalog[key]?.speaker||'Howard',id);
    assert.ok(manifest.cast[clip.speaker],id);
    assert.ok(lines[key].trim(),id);
    if(facts.has(key))assert.equal(lines[key],facts.get(key)[locale==='en-US'?1:2],id);
    if(key.startsWith('guide-'))assert.equal(lines[key],greetings.get(key)[locale==='en-US'?2:3],id);
    assert.equal(clip.textHash,hash(lines[key]),'Voice needs updating: '+id);
    const data = fs.readFileSync(path.join(folder,key+'.mp3'));
    assert.equal(hash(data),clip.audioHash,id);
    // MPEG-2 Layer III mono, 40 kbit/s at 24 kHz, 576 samples per frame.
    assert.ok(data.length >= 8*120 && data.length%120===0,id);
    for (let offset=0;offset<data.length;offset+=120) {
      assert.equal(data.readUInt16BE(offset),0xfff3,id);
      assert.equal(data[offset+2]&0xfe,0x54,id);
      assert.equal(data[offset+3]>>6,3,id);
    }
    assert.equal(clip.milliseconds,data.length/120*24,id);
    if (introLimits[key]) assert.ok(clip.milliseconds<introLimits[key],'Intro overlap: '+id);
    total += data.length;
  }
  console.log(locale,expected.length,'recordings matched to subtitles, speakers and intro timings.');
}
assert.ok(total<=52_000_000,'Voice packs exceed 52 MB');
console.log(total,'bytes of localized audio.');
