'use strict';
// Run locally with node scripts/compose.cjs. No external samples or network access required.
const {spawnSync}=require('node:child_process'),path=require('node:path'),fs=require('node:fs');
const hz=44100,tau=2*Math.PI,dir=path.join(__dirname,'../assets/audio/music');
// Each bar contains MIDI:duration pairs in eighth notes. MIDI 0 indicates a rest.
// Each chord starts with two bass options followed by the upper voices.
const themes=[
  {
    id:'ticket',titulo:'Boleto al viento',bpm:108,compas:4,
    melodia:'67:2 71:1 74:1 79:2 74:2|69:1 71:1 69:2 66:2 62:2|64:2 67:1 71:1 76:2 71:2|72:2 71:1 69:1 67:2 64:2|67:2 71:1 74:1 79:1 81:1 79:2|76:2 72:2 67:1 69:1 72:2|74:1 72:1 69:2 66:2 69:2|67:2 71:1 74:1 67:3 0:1',
    armonia:[
      [43,50,55,59,62],[38,45,54,57,62],[40,47,55,59,64],[36,43,55,60,64],
      [43,50,55,59,62],[36,43,55,60,64],[38,45,54,57,60,62],[43,50,55,59,62]
    ]
  },{
    id:'seed',titulo:'Una semilla despierta',bpm:96,compas:3,
    melodia:'69:3 65:1 62:2|67:2 70:1 69:1 67:2|64:3 67:1 70:2|69:4 65:2|65:3 70:1 74:2|70:2 69:1 67:1 62:2|64:2 67:1 65:1 61:2|62:6',
    armonia:[
      [38,45,53,57,62],[43,50,55,58,62],[36,43,52,55,58,60],[41,48,53,57,60],
      [46,41,53,58,62],[43,50,55,58,62],[45,40,55,57,61,64],[38,45,53,57,62]
    ]
  },{
    id:'platform',titulo:'El andén florece',bpm:112,compas:4,
    melodia:'0:1 64:2 67:2 71:1 72:2|69:1 0:1 64:1 67:3 64:2|0:1 65:2 69:2 72:1 74:2|71:1 69:1 67:1 65:3 62:2|0:1 67:2 71:2 74:1 76:2|72:1 69:2 65:1 67:1 69:3|71:1 74:2 72:1 71:1 69:2 67:1|64:1 67:2 72:4 0:1',
    armonia:[
      [36,43,52,55,59,64],[45,40,52,55,60,64],[38,45,53,57,60,65],[43,38,53,55,59,62],
      [40,47,52,55,59,62],[41,48,53,57,60,62],[43,38,53,55,59,62],[36,43,52,55,57,60]
    ]
  }
];
function recordAudio({id,bpm,compas:barLength,melodia:melody,armonia:harmony}){
  let seed=91+bpm;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const noise=()=>random()*2-1;
  const pulse=60/bpm,end=pulse*barLength*16;
  const N=Math.ceil((end+1)*hz),leftEdge=new Float32Array(N),rightEdge=new Float32Array(N);
  const {sin,exp,sqrt,min,max}=Math;
  function mixTogether(startPoint,duration,level,pan,tap){
    const base=Math.round((0.06+startPoint*pulse+noise()*0.004)*hz),n=min(N-base,Math.ceil(hz*duration));
    level*=1+noise()*0.037;
    const l=level*sqrt(0.5-pan*0.5),r=level*sqrt(0.5+pan*0.5);
    for(let i=0;i<n;i++){
      const v=tap(i/hz)*min(1,(n-i)/120);
      leftEdge[base+i]+=v*l;rightEdge[base+i]+=v*r;
    }
  }
  function note(type,startPoint,midi,beats,level,pan=0){
    const f=440*2**((midi-69)/12),w=tau*f,d=beats*pulse;
    if(type==='flauta'){
      const phase=random()*tau;
      let air=0;
      mixTogether(startPoint,d+0.14,level,pan,t=>{
        air=0.86*air+0.14*noise();
        const vibrato=0.16*min(1,t*4)*sin(5.35*tau*t+phase);
        const p=w*t+vibrato+0.34*exp(-t*50);
        const e=(1-exp(-t*77))*(0.88+0.12*exp(-t*4))*exp(-max(0,t-d)*40);
        return e*(sin(p)+0.21*sin(2*p)+0.075*sin(3*p+0.1)+air*(0.13+0.4*exp(-t*31)));
      });
    }else if(type==='cuerda'){
      mixTogether(startPoint,d+0.32,level,pan,t=>{
        const p=w*t+0.11*sin(tau*4.9*t);
        const e=(1-exp(-t*12))*exp(-max(0,t-d)*14);
        return e*(sin(p)+0.51*sin(p*0.9965)+0.29*sin(2.004*p)+0.13*sin(3*p)+0.08*sin(4*p));
      });
    }else if(type==='bajo'){
      mixTogether(startPoint,d+0.16,level,pan,t=>{
        const p=w*t+0.23*(1-exp(-t*34)),e=min(1,t*120)*exp(-1.36*t-max(0,t-d)*35);
        return e*(0.93*sin(p)+0.49*sin(2*p)*exp(-2*t)+0.19*sin(3*p)*exp(-7*t)+0.03*noise()*exp(-t*60));
      });
    }else{
      const bell=type==='celesta',wood=type==='marimba';
      const modules=bell?[[1,1,1.95],[2.01,0.32,3.4],[3.024,0.18,5.5],[5.41,0.15,12],[8.15,0.07,18]]:
        wood?[[1,1,4.5],[2,0.09,7],[3.99,0.37,19],[9.91,0.14,38]]:
        [[1,1,5],[2,0.44,8],[3.002,0.24,12],[4.001,0.12,18],[5,0.065,22]];
      const partialItems=modules.filter(([a])=>a*f<16500);
      mixTogether(startPoint,d+(bell?0.85:0.3),level,pan,t=>{
        const e=min(1,t*(bell?260:420))*exp(-max(0,t-d)*(bell?4:15));
        let y=noise()*(wood?0.18:0.065)*exp(-t*95);
        for(let j=0;j<partialItems.length;j++){
          const [q,vol,rate]=partialItems[j];
          y+=sin(w*t*q)*vol*exp(-t*rate);
        }
        return y*e;
      });
    }
  }
  function rhythm(type,beat,vol,pan=0){
    let f=0,l=0;
    mixTogether(beat,type==='bombo'?0.36:0.19,vol,pan,t=>{
      const r=noise();
      f+=0.35*(r-f);l+=0.12*(f-l);
      const e=min(1,t*620);
      if(type==='bombo')return e*exp(-t*13)*(sin(tau*72*t+10*(1-exp(-t*32)))+0.12*f*exp(-60*t));
      if(type==='caja')return e*((f-l)*exp(-t*23)+0.36*sin(tau*187*t)*exp(-t*31));
      if(type==='palma'){
        const a=t<0.022?t%0.011:t-0.022;
        return e*(f-l)*exp(-a*(t<0.022?119:22));
      }
      if(type==='madera')return e*(sin(tau*710*t)+0.5*sin(tau*1110*t)+0.6*f)*exp(-t*58);
      return e*(r-f)*exp(-t*41);
    });
  }
  const musicScore=melody.split('|').map(x=>x.split(' ').map(s=>s.split(':').map(Number)));
  if(musicScore.length!==8||musicScore.some(c=>c.reduce((s,[,n])=>s+n,0)!==barLength*2))throw Error('Incomplete bar.');
  const inMotion=id==='ticket',vals=id==='seed';
  for(let lap=0;lap<2;lap++)for(let k=0;k<8;k++){
    const startPoint=(8*lap+k)*barLength,last=k===7&&lap===1;
    const [root,fifth,...chord]=harmony[k];
    const dynamic=[1,0.96,0.99,0.9,1.04,1.02,1.05,1][k]*(lap?1.04:1);
    function strum(b,d,vol,type='pizz'){
      chord.forEach((z,j)=>note(type,startPoint+b+j*0.012,z,d,vol,0.28-j*0.17));
    }
    let pos=0;
    for(const [midi,eighths] of musicScore[k]){
      const t=startPoint+pos,d=eighths*0.5;
      if(midi){
        const amp=dynamic*(pos%1?0.91:1)*(vals?0.33:inMotion?0.236:0.36);
        note(inMotion?'flauta':vals?'celesta':'marimba',t,midi,d*(inMotion?0.74:0.96),amp,-0.095);
        if(lap){
          if(inMotion&&pos%1===0)note('marimba',t,midi-12,d*0.75,0.129,0.38);
          if(vals&&(d>=1.5||!pos))note('celesta',t+0.025,midi+12,d,0.052,0.47);
          if(!vals&&!inMotion&&d>=1)note('flauta',t+0.022,midi,d*0.85,0.079,0.33);
        }
      }
      pos+=d;
    }
    if(inMotion){
      note('bajo',startPoint,root,0.77,0.271);
      note('bajo',startPoint+2,last?root:fifth,0.69,0.238);
      strum(1,0.37,0.116);strum(last?2:3,last?1.4:0.41,0.104);
      for(let j=0;j<4;j++){
        if(last&&j>2)continue;
        rhythm(j%2?'caja':'bombo',startPoint+j,j%2?0.19:0.15,j%2?0.12:0);
        if(j%2)rhythm('madera',startPoint+j,0.086,-0.4);
        if(lap&&!last)rhythm('semillas',startPoint+j+0.5,0.06,0.58);
      }
      if(lap&&!last){
        note('celesta',startPoint+1.5,chord[0]+12,0.32,0.054,-0.51);
        note('celesta',startPoint+3.5,chord.at(-1)+12,0.28,0.064,-0.51);
      }
      if(k===6||k===7&&!lap){
        rhythm('caja',startPoint+3.5,0.105,-0.24);rhythm('caja',startPoint+3.75,0.14,0.22);
      }
    }else if(vals){
      note('bajo',startPoint,root,last?2.45:1.45,0.22);
      if(last)strum(0,2.5,0.065,'cuerda');
      else{
        strum(1.025,0.56,0.085);strum(1.98,0.45,0.076);
        if(k===3||k===7)note('bajo',startPoint+2.5,fifth,0.42,0.135);
      }
      if(lap&&!last){
        note('cuerda',startPoint+0.03,chord[1],2.58,0.059,0.46);
        note('cuerda',startPoint+0.03,chord[0],2.48,0.051,-0.49);
        note('flauta',startPoint+1.55,chord.at(-1)+12,0.81,0.047,0.29);
      }
      if(k===3||last)note('celesta',startPoint+2,chord.at(-1)+12,0.8,0.076,-0.34);
    }else{
      note('bajo',startPoint,root,0.98,0.276);
      note('bajo',startPoint+1.5,fifth,0.65,0.209);
      note('bajo',startPoint+2.5,root,last?1.39:0.85,0.265);
      if(!last&&lap)note('bajo',startPoint+3.5,harmony[(k+1)%8][0],0.42,0.154);
      strum(0.5,0.34,0.092);strum(1.5,0.31,0.087);
      strum(2.5,last?1.33:0.46,0.088);
      if(!last)strum(3.5,0.29,0.075);
      rhythm('bombo',startPoint,0.19);rhythm('bombo',startPoint+2.5,0.153);
      for(let j=0;j<(last?6:8);j++)rhythm('semillas',startPoint+j*0.5,j%2?0.083:0.044,-0.4);
      for(const j of (k%2?[1,2]:[0,1.5,3]))if(!last)rhythm('madera',startPoint+j,0.062,0.42);
      if(lap){
        rhythm('palma',startPoint+1,0.182,0.31);
        if(!last)rhythm('palma',startPoint+3,0.168,-0.28);
        note('celesta',startPoint+2.5,chord[2]+12,0.72,0.076,-0.45);
      }
    }
  }
  // Short reflections have different delays on each side and gradually lose high frequencies.
  const output=new Float32Array(2*N);
  for(let channel=0;channel<2;channel++){
    const front=channel?rightEdge:leftEdge,side=channel?leftEdge:rightEdge;
    const queues=(channel?[37,59,83,107]:[31,53,79,101]).map(ms=>new Float32Array(Math.round(hz*ms/1000)));
    const filter=new Float32Array(queues.length);
    let dc=0;
    for(let i=0;i<N;i++){
      let echo=0;
      for(let j=0;j<queues.length;j++){
        const a=queues[j],p=i%a.length;
        filter[j]+=0.42*(a[p]-filter[j]);
        a[p]=0.62*front[i]+0.38*side[i]+filter[j]*(0.4+0.038*j);
        echo+=filter[j];
      }
      const s=front[i]+echo*(vals?0.142:0.097);
      dc+=0.002*(s-dc);
      output[2*i+channel]=(s-dc)*min(1,(N-i)/(0.59*hz));
    }
  }
  return output;
}
function processData(cmd,args,input){
  const r=spawnSync(cmd,args,{input,windowsHide:true,encoding:'utf8'});
  if(r.error||r.status!==0)throw r.error||Error(r.stderr);
  return r;
}
const source=['-f','f32le','-ar',String(hz),'-ac','2','-i','pipe:0'];
function measure(args,buf){
  const log=processData('ffmpeg',['-hide_banner','-nostdin',...args,'-af','loudnorm=I=-18:TP=-2:LRA=10:print_format=json','-f','null','-'],buf).stderr;
  return JSON.parse(log.slice(log.lastIndexOf('{'),log.lastIndexOf('}')+1));
}
function encode(theme){
  const pcm=recordAudio(theme),buf=Buffer.from(pcm.buffer),destination=path.join(dir,theme.id+'.mp3');
  const initial=measure(source,buf),gain=10**((-18-Number(initial.input_i))/20);
  // Apply soft limiting to each stereo pair to preserve the center of the stereo image.
  for(let i=0;i<pcm.length;i+=2){
    const peak=gain*Math.max(Math.abs(pcm[i]),Math.abs(pcm[i+1]));
    const factor=peak>0.57?(0.57+0.16*Math.tanh((peak-0.57)/0.16))/peak:1;
    pcm[i]*=gain*factor;pcm[i+1]*=gain*factor;
  }
  processData('ffmpeg',['-v','error','-nostdin',...source,'-map_metadata','-1','-metadata','title='+theme.titulo,
    '-c:a','libmp3lame','-b:a','96k','-ar',String(hz),'-ac','2','-y',destination],buf);
  const {input_i,input_tp}=measure(['-i',destination]);
  const info=JSON.parse(processData('ffprobe',['-v','error','-show_entries','stream=duration,channels,sample_rate,bit_rate','-of','json',destination]).stdout).streams[0];
  if(!(input_tp<=-1&&input_i>=-20&&input_i<=-16&&info.duration>=30&&info.duration<=40&&info.channels===2&&+info.bit_rate===96000))throw Error('Audio verification failed for '+destination);
  console.log(theme.titulo,{bpm:theme.bpm,seconds:+info.duration,LUFS:+input_i,dBTP:+input_tp,channels:info.channels,bps:+info.bit_rate,bytes:fs.statSync(destination).size});
}
if(require.main===module){
  fs.mkdirSync(dir,{recursive:true});
  themes.forEach(encode);
}
