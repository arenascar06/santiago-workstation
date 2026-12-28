'use strict';
// Run from the project root with PW_PATH pointing to Playwright. All game data
// comes from local files. A separate iframe exercises the real story dialog.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PW_PATH||'playwright');
const read=(file,format='utf8')=>fs.readFileSync(path.resolve(__dirname,'../..',file),format);
const rows=Object.entries(require('./captions.json'));
const titles={cielo:['A Pocketful of Sky','O Céu de Bolso'],tren:['The Paper Train','O Trem de Papel'],tinta:['The Ink City','A Cidade de Tinta']};
const times={
 intro:[.5,15,18],
 cielo:[1,4.2,7,10,13,16,20,23,26],
 tren:[1,3.4,5,8,11,12.5,14,16,18,21,23,26,29,33],
 tinta:[1,4,6,8,12,15,17,20,23,26,30]
};
const scores={cielo:require('../../scripts/intro/audio-pocket-sky.cjs'),tren:require('../../scripts/intro/audio-train.cjs'),tinta:require('../../scripts/intro/audio-ink.cjs')};

async function test(){
 const browser=await chromium.launch({executablePath:process.env.EDGE_PATH,headless:true,
  args:['--mute-audio','--disable-gpu','--disable-software-rasterizer','--disable-gpu-compositing','--disable-background-networking']});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:600},offline:true});
  const errors=[];
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))});
  p.on('pageerror',e=>errors.push(e.message));
  await p.setContent('<style>body{margin:0}#intro,iframe{width:100vw;height:100vh;border:0;display:block}</style><div id="lab" hidden></div><div id="intro"><video preload="none"></video></div><iframe></iframe>');
  await p.addScriptTag({content:read('src/laboratory/wardrobe-art.js')+'\n'+read('src/laboratory/characters.js')+'\n'+require('./build.cjs')()});
  await p.frames()[1].addScriptTag({content:read('src/stories/intro.js')+'\n'+read('src/pocket-sky/intro.js')});
  await p.evaluate(({mp4,background,css})=>{
   document.getElementById('lab').style.backgroundImage='url(data:image/png;base64,'+background+')';
   window.urlVideo=id=>{
    if(id!=='mp4')throw Error(id);
    return URL.createObjectURL(new Blob([Uint8Array.fromBase64(mp4)],{type:'video/mp4'}))
   };
   window.workshopAudio=k=>{window.requested.push(k);return window.voices[k]};
   const child=document.querySelector('iframe').contentDocument;
   child.body.innerHTML='<style>'+css+'</style>';
   window.saveSession=(key,value)=>{if(key!=='cielo.intro.v1'||value!==true)throw Error(key)};
   for(const win of [window,child.defaultView]){
    const prototype=win.CanvasRenderingContext2D.prototype,fill=prototype.fillText;
    prototype.fillText=function(text,...args){window.seen.add(text);return fill.call(this,text,...args)}
   }
   window.show=(id,locale)=>{
    const frame=document.querySelector('iframe'),opening=id==='intro';
    const d=opening?document:frame.contentDocument;
    document.getElementById('intro').style.display=opening?'block':'none';
    frame.style.display=opening?'none':'block';
    window.requested=[];window.result=null;
    window.workshopLocale=locale;
    window.bookVoiceState=()=>id!=='tren';
    const onEnd=ok=>{window.result=ok;if(opening)player.destroy()};
    if(opening)window.player=window.playLocalizedIntro({id,locale,video:d.querySelector('video'),onEnd});
    else if(id==='cielo')frame.contentWindow.seeIntroSky(onEnd);
    else frame.contentWindow.seeIntroStory(id,id,onEnd);
    window.video=d.querySelector('video');
    window.movie=d.querySelector('section');
    window.buttons=movie.querySelectorAll('button')
   }
  },{mp4:read('assets/video/intro.mp4','base64'),background:read('assets/images/laboratory/background.png','base64'),css:read('src/stories/intro.css')});
  for(const [index,locale] of ['en-US','pt-BR'].entries()){
   const clips=Object.values(scores).flatMap(s=>s.voces.map(([,key])=>key));
   const script=JSON.parse(read('locales/'+locale+'/voices.json'));
   for(const clip of clips)assert(rows.map(([,translations])=>translations[index]).join(' ').includes(script[clip]),'Subtitle mismatch for '+clip);
   const entries=clips.map(k=>[k,'data:audio/mpeg;base64,'+read('assets/audio/'+locale+'/'+k+'.mp3','base64')]);
   await p.evaluate(entries=>{window.voices=Object.fromEntries(entries);window.seen=new Set()},entries);
   for(const [id,samples] of Object.entries(times)){
    await p.evaluate(([id,locale])=>show(id,locale),[id,locale]);
    if(id!=='intro'){
     const heading=await p.evaluate(()=>video.ownerDocument.querySelector('dialog b').textContent);
     assert.equal(heading,titles[id][index])
    }
    await p.waitForFunction(()=>video.currentTime>.08||result!==null,null,{timeout:10000});
    assert.equal(await p.evaluate(()=>result),null,id+' '+errors.join(' '));
    const state=await p.evaluate(()=>{
     const muted=video.muted;
     buttons[2].click();
     if(muted===video.muted)throw Error('Mute failed');
     buttons[0].click();
     if(!video.paused)throw Error('Pause failed');
     return [video.duration,requested,movie.getBoundingClientRect().bottom,muted]
    });
    assert.equal(state[0],scores[id]?.duracion||20);
    assert.deepEqual(state[1],scores[id]?.voces.map(([,key])=>key)||[]);
    assert(state[2]<=600);assert.equal(state[3],id==='tren');
    for(const t of samples){
     await p.evaluate(t=>new Promise(resolve=>{
      video.addEventListener('seeked',()=>resolve(),{once:true});
      const slider=movie.querySelector('input');
      slider.value=t;slider.dispatchEvent(new Event('input'))
     }),t)
    }
    await p.evaluate(()=>buttons[1].click());
    await p.waitForFunction(()=>video.currentTime<1&&!video.paused);
    await p.evaluate(()=>{video.currentTime=video.duration-.08});
    await p.waitForFunction(()=>result===true);
    assert(await p.evaluate(()=>!movie.isConnected&&!video.hasAttribute('src')));
    await p.evaluate(([id,locale])=>{
     show(id,locale);
     if(id==='intro')player.destroy();
     else video.ownerDocument.querySelector('dialog button').click()
    },[id,locale]);
    assert.equal(await p.evaluate(()=>result),id==='intro'?null:false);
    assert(await p.evaluate(()=>!movie.isConnected&&!video.hasAttribute('src')))
   }
   const seen=await p.evaluate(()=>[...window.seen]);
   for(const [original,translations] of rows){
    assert(seen.includes(translations[index]),'Missing '+translations[index]);
    assert(!seen.includes(original),'Unexpected '+original)
   }
   console.log(locale,'· 4 movies, '+rows.length+' translated captions and labels, '+clips.length+' recordings, pause, mute, seek, replay, skip and end')
  }
  // Spanish and legacy sessions without a language preference keep the MP4 path.
  for(const [id,file] of Object.entries({cielo:'pocket-sky',tren:'paper-train',tinta:'ink-city'})){
   await p.evaluate(([id,data])=>{
    const frame=document.querySelector('iframe').contentWindow;
    window.result=null;
    window.workshopLocale=id==='cielo'?undefined:'es-419';
    window.urlVideo=key=>{
     if(key!=='video'+id[0].toUpperCase()+id.slice(1))throw Error(key);
     return URL.createObjectURL(new Blob([Uint8Array.fromBase64(data)],{type:'video/mp4'}))
    };
    const end=ok=>{window.result=ok};
    if(id==='cielo')frame.seeIntroSky(end);
    else frame.seeIntroStory(id,id,end);
    window.video=frame.document.querySelector('video')
   },[id,read('assets/video/'+file+'.mp4','base64')]);
   await p.waitForFunction(()=>video.currentTime>.05||result!==null);
   assert.equal(await p.evaluate(()=>result),null);
   assert(await p.evaluate(()=>!video.ownerDocument.querySelector('[data-movie]')&&video.controls));
   await p.evaluate(()=>video.ownerDocument.querySelector('dialog button').click());
   assert.equal(await p.evaluate(()=>result),false)
  }
  console.log('es-419 · 3 original movies in story dialogs');
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1});
