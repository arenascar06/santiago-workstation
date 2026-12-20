'use strict';
// Uso local: node scripts/componer.cjs. No usa muestras externas ni necesita red.
const {spawnSync}=require('node:child_process'),path=require('node:path'),fs=require('node:fs');
const hz=44100,tau=2*Math.PI,dir=path.join(__dirname,'../assets/audio/musica');
// Cada compás contiene parejas MIDI:duración en corcheas. MIDI 0 indica un silencio.
// Cada acorde comienza por las dos opciones del bajo y sigue con las voces de arriba.
const temas=[
  {
    id:'boleto',titulo:'Boleto al viento',bpm:108,compas:4,
    melodia:'67:2 71:1 74:1 79:2 74:2|69:1 71:1 69:2 66:2 62:2|64:2 67:1 71:1 76:2 71:2|72:2 71:1 69:1 67:2 64:2|67:2 71:1 74:1 79:1 81:1 79:2|76:2 72:2 67:1 69:1 72:2|74:1 72:1 69:2 66:2 69:2|67:2 71:1 74:1 67:3 0:1',
    armonia:[
      [43,50,55,59,62],[38,45,54,57,62],[40,47,55,59,64],[36,43,55,60,64],
      [43,50,55,59,62],[36,43,55,60,64],[38,45,54,57,60,62],[43,50,55,59,62]
    ]
  },{
    id:'semilla',titulo:'Una semilla despierta',bpm:96,compas:3,
    melodia:'69:3 65:1 62:2|67:2 70:1 69:1 67:2|64:3 67:1 70:2|69:4 65:2|65:3 70:1 74:2|70:2 69:1 67:1 62:2|64:2 67:1 65:1 61:2|62:6',
    armonia:[
      [38,45,53,57,62],[43,50,55,58,62],[36,43,52,55,58,60],[41,48,53,57,60],
      [46,41,53,58,62],[43,50,55,58,62],[45,40,55,57,61,64],[38,45,53,57,62]
    ]
  },{
    id:'anden',titulo:'El andén florece',bpm:112,compas:4,
    melodia:'0:1 64:2 67:2 71:1 72:2|69:1 0:1 64:1 67:3 64:2|0:1 65:2 69:2 72:1 74:2|71:1 69:1 67:1 65:3 62:2|0:1 67:2 71:2 74:1 76:2|72:1 69:2 65:1 67:1 69:3|71:1 74:2 72:1 71:1 69:2 67:1|64:1 67:2 72:4 0:1',
    armonia:[
      [36,43,52,55,59,64],[45,40,52,55,60,64],[38,45,53,57,60,65],[43,38,53,55,59,62],
      [40,47,52,55,59,62],[41,48,53,57,60,62],[43,38,53,55,59,62],[36,43,52,55,57,60]
    ]
  }
];
function grabar({id,bpm,compas,melodia,armonia}){
  let semilla=91+bpm;
  function azar(){semilla=(Math.imul(semilla,1664525)+1013904223)>>>0;return semilla/4294967296}
  const ruido=()=>azar()*2-1;
  const pulso=60/bpm,fin=pulso*compas*16;
  const N=Math.ceil((fin+1)*hz),izq=new Float32Array(N),der=new Float32Array(N);
  const {sin,exp,sqrt,min,max}=Math;
  function mezclar(inicio,duracion,nivel,pan,tocar){
    const base=Math.round((0.06+inicio*pulso+ruido()*0.004)*hz),n=min(N-base,Math.ceil(hz*duracion));
    nivel*=1+ruido()*0.037;
    const l=nivel*sqrt(0.5-pan*0.5),r=nivel*sqrt(0.5+pan*0.5);
    for(let i=0;i<n;i++){
      const v=tocar(i/hz)*min(1,(n-i)/120);
      izq[base+i]+=v*l;der[base+i]+=v*r;
    }
  }
  function nota(tipo,inicio,midi,beats,nivel,pan=0){
    const f=440*2**((midi-69)/12),w=tau*f,d=beats*pulso;
    if(tipo==='flauta'){
      const fase=azar()*tau;
      let aire=0;
      mezclar(inicio,d+0.14,nivel,pan,t=>{
        aire=0.86*aire+0.14*ruido();
        const vibrato=0.16*min(1,t*4)*sin(5.35*tau*t+fase);
        const p=w*t+vibrato+0.34*exp(-t*50);
        const e=(1-exp(-t*77))*(0.88+0.12*exp(-t*4))*exp(-max(0,t-d)*40);
        return e*(sin(p)+0.21*sin(2*p)+0.075*sin(3*p+0.1)+aire*(0.13+0.4*exp(-t*31)));
      });
    }else if(tipo==='cuerda'){
      mezclar(inicio,d+0.32,nivel,pan,t=>{
        const p=w*t+0.11*sin(tau*4.9*t);
        const e=(1-exp(-t*12))*exp(-max(0,t-d)*14);
        return e*(sin(p)+0.51*sin(p*0.9965)+0.29*sin(2.004*p)+0.13*sin(3*p)+0.08*sin(4*p));
      });
    }else if(tipo==='bajo'){
      mezclar(inicio,d+0.16,nivel,pan,t=>{
        const p=w*t+0.23*(1-exp(-t*34)),e=min(1,t*120)*exp(-1.36*t-max(0,t-d)*35);
        return e*(0.93*sin(p)+0.49*sin(2*p)*exp(-2*t)+0.19*sin(3*p)*exp(-7*t)+0.03*ruido()*exp(-t*60));
      });
    }else{
      const campana=tipo==='celesta',madera=tipo==='marimba';
      const modulos=campana?[[1,1,1.95],[2.01,0.32,3.4],[3.024,0.18,5.5],[5.41,0.15,12],[8.15,0.07,18]]:
        madera?[[1,1,4.5],[2,0.09,7],[3.99,0.37,19],[9.91,0.14,38]]:
        [[1,1,5],[2,0.44,8],[3.002,0.24,12],[4.001,0.12,18],[5,0.065,22]];
      const parciales=modulos.filter(([a])=>a*f<16500);
      mezclar(inicio,d+(campana?0.85:0.3),nivel,pan,t=>{
        const e=min(1,t*(campana?260:420))*exp(-max(0,t-d)*(campana?4:15));
        let y=ruido()*(madera?0.18:0.065)*exp(-t*95);
        for(let j=0;j<parciales.length;j++){
          const [q,vol,tasa]=parciales[j];
          y+=sin(w*t*q)*vol*exp(-t*tasa);
        }
        return y*e;
      });
    }
  }
  function ritmo(tipo,beat,vol,pan=0){
    let f=0,l=0;
    mezclar(beat,tipo==='bombo'?0.36:0.19,vol,pan,t=>{
      const r=ruido();
      f+=0.35*(r-f);l+=0.12*(f-l);
      const e=min(1,t*620);
      if(tipo==='bombo')return e*exp(-t*13)*(sin(tau*72*t+10*(1-exp(-t*32)))+0.12*f*exp(-60*t));
      if(tipo==='caja')return e*((f-l)*exp(-t*23)+0.36*sin(tau*187*t)*exp(-t*31));
      if(tipo==='palma'){
        const a=t<0.022?t%0.011:t-0.022;
        return e*(f-l)*exp(-a*(t<0.022?119:22));
      }
      if(tipo==='madera')return e*(sin(tau*710*t)+0.5*sin(tau*1110*t)+0.6*f)*exp(-t*58);
      return e*(r-f)*exp(-t*41);
    });
  }
  const partitura=melodia.split('|').map(x=>x.split(' ').map(s=>s.split(':').map(Number)));
  if(partitura.length!==8||partitura.some(c=>c.reduce((s,[,n])=>s+n,0)!==compas*2))throw Error('Compás incompleto');
  const marcha=id==='boleto',vals=id==='semilla';
  for(let vuelta=0;vuelta<2;vuelta++)for(let k=0;k<8;k++){
    const inicio=(8*vuelta+k)*compas,ultimo=k===7&&vuelta===1;
    const [raiz,quinta,...acorde]=armonia[k];
    const dinamica=[1,0.96,0.99,0.9,1.04,1.02,1.05,1][k]*(vuelta?1.04:1);
    function rasgueo(b,d,vol,tipo='pizz'){
      acorde.forEach((z,j)=>nota(tipo,inicio+b+j*0.012,z,d,vol,0.28-j*0.17));
    }
    let pos=0;
    for(const [midi,corcheas] of partitura[k]){
      const t=inicio+pos,d=corcheas*0.5;
      if(midi){
        const amp=dinamica*(pos%1?0.91:1)*(vals?0.33:marcha?0.236:0.36);
        nota(marcha?'flauta':vals?'celesta':'marimba',t,midi,d*(marcha?0.74:0.96),amp,-0.095);
        if(vuelta){
          if(marcha&&pos%1===0)nota('marimba',t,midi-12,d*0.75,0.129,0.38);
          if(vals&&(d>=1.5||!pos))nota('celesta',t+0.025,midi+12,d,0.052,0.47);
          if(!vals&&!marcha&&d>=1)nota('flauta',t+0.022,midi,d*0.85,0.079,0.33);
        }
      }
      pos+=d;
    }
    if(marcha){
      nota('bajo',inicio,raiz,0.77,0.271);
      nota('bajo',inicio+2,ultimo?raiz:quinta,0.69,0.238);
      rasgueo(1,0.37,0.116);rasgueo(ultimo?2:3,ultimo?1.4:0.41,0.104);
      for(let j=0;j<4;j++){
        if(ultimo&&j>2)continue;
        ritmo(j%2?'caja':'bombo',inicio+j,j%2?0.19:0.15,j%2?0.12:0);
        if(j%2)ritmo('madera',inicio+j,0.086,-0.4);
        if(vuelta&&!ultimo)ritmo('semillas',inicio+j+0.5,0.06,0.58);
      }
      if(vuelta&&!ultimo){
        nota('celesta',inicio+1.5,acorde[0]+12,0.32,0.054,-0.51);
        nota('celesta',inicio+3.5,acorde.at(-1)+12,0.28,0.064,-0.51);
      }
      if(k===6||k===7&&!vuelta){
        ritmo('caja',inicio+3.5,0.105,-0.24);ritmo('caja',inicio+3.75,0.14,0.22);
      }
    }else if(vals){
      nota('bajo',inicio,raiz,ultimo?2.45:1.45,0.22);
      if(ultimo)rasgueo(0,2.5,0.065,'cuerda');
      else{
        rasgueo(1.025,0.56,0.085);rasgueo(1.98,0.45,0.076);
        if(k===3||k===7)nota('bajo',inicio+2.5,quinta,0.42,0.135);
      }
      if(vuelta&&!ultimo){
        nota('cuerda',inicio+0.03,acorde[1],2.58,0.059,0.46);
        nota('cuerda',inicio+0.03,acorde[0],2.48,0.051,-0.49);
        nota('flauta',inicio+1.55,acorde.at(-1)+12,0.81,0.047,0.29);
      }
      if(k===3||ultimo)nota('celesta',inicio+2,acorde.at(-1)+12,0.8,0.076,-0.34);
    }else{
      nota('bajo',inicio,raiz,0.98,0.276);
      nota('bajo',inicio+1.5,quinta,0.65,0.209);
      nota('bajo',inicio+2.5,raiz,ultimo?1.39:0.85,0.265);
      if(!ultimo&&vuelta)nota('bajo',inicio+3.5,armonia[(k+1)%8][0],0.42,0.154);
      rasgueo(0.5,0.34,0.092);rasgueo(1.5,0.31,0.087);
      rasgueo(2.5,ultimo?1.33:0.46,0.088);
      if(!ultimo)rasgueo(3.5,0.29,0.075);
      ritmo('bombo',inicio,0.19);ritmo('bombo',inicio+2.5,0.153);
      for(let j=0;j<(ultimo?6:8);j++)ritmo('semillas',inicio+j*0.5,j%2?0.083:0.044,-0.4);
      for(const j of (k%2?[1,2]:[0,1.5,3]))if(!ultimo)ritmo('madera',inicio+j,0.062,0.42);
      if(vuelta){
        ritmo('palma',inicio+1,0.182,0.31);
        if(!ultimo)ritmo('palma',inicio+3,0.168,-0.28);
        nota('celesta',inicio+2.5,acorde[2]+12,0.72,0.076,-0.45);
      }
    }
  }
  // Reflexiones cortas con tiempos distintos a cada lado y caída progresiva de agudos.
  const salida=new Float32Array(2*N);
  for(let canal=0;canal<2;canal++){
    const frente=canal?der:izq,lado=canal?izq:der;
    const colas=(canal?[37,59,83,107]:[31,53,79,101]).map(ms=>new Float32Array(Math.round(hz*ms/1000)));
    const filtro=new Float32Array(colas.length);
    let dc=0;
    for(let i=0;i<N;i++){
      let eco=0;
      for(let j=0;j<colas.length;j++){
        const a=colas[j],p=i%a.length;
        filtro[j]+=0.42*(a[p]-filtro[j]);
        a[p]=0.62*frente[i]+0.38*lado[i]+filtro[j]*(0.4+0.038*j);
        eco+=filtro[j];
      }
      const s=frente[i]+eco*(vals?0.142:0.097);
      dc+=0.002*(s-dc);
      salida[2*i+canal]=(s-dc)*min(1,(N-i)/(0.59*hz));
    }
  }
  return salida;
}
function proceso(cmd,args,input){
  const r=spawnSync(cmd,args,{input,windowsHide:true,encoding:'utf8'});
  if(r.error||r.status!==0)throw r.error||Error(r.stderr);
  return r;
}
const fuente=['-f','f32le','-ar',String(hz),'-ac','2','-i','pipe:0'];
function medir(args,buf){
  const log=proceso('ffmpeg',['-hide_banner','-nostdin',...args,'-af','loudnorm=I=-18:TP=-2:LRA=10:print_format=json','-f','null','-'],buf).stderr;
  return JSON.parse(log.slice(log.lastIndexOf('{'),log.lastIndexOf('}')+1));
}
function codificar(tema){
  const pcm=grabar(tema),buf=Buffer.from(pcm.buffer),destino=path.join(dir,tema.id+'.mp3');
  const inicial=medir(fuente,buf),ganancia=10**((-18-Number(inicial.input_i))/20);
  // Limitación suave por pareja estéreo para no desplazar el centro de la imagen.
  for(let i=0;i<pcm.length;i+=2){
    const pico=ganancia*Math.max(Math.abs(pcm[i]),Math.abs(pcm[i+1]));
    const factor=pico>0.57?(0.57+0.16*Math.tanh((pico-0.57)/0.16))/pico:1;
    pcm[i]*=ganancia*factor;pcm[i+1]*=ganancia*factor;
  }
  proceso('ffmpeg',['-v','error','-nostdin',...fuente,'-map_metadata','-1','-metadata','title='+tema.titulo,
    '-c:a','libmp3lame','-b:a','96k','-ar',String(hz),'-ac','2','-y',destino],buf);
  const {input_i,input_tp}=medir(['-i',destino]);
  const info=JSON.parse(proceso('ffprobe',['-v','error','-show_entries','stream=duration,channels,sample_rate,bit_rate','-of','json',destino]).stdout).streams[0];
  if(!(input_tp<=-1&&input_i>=-20&&input_i<=-16&&info.duration>=30&&info.duration<=40&&info.channels===2&&+info.bit_rate===96000))throw Error('Verificar '+destino);
  console.log(tema.titulo,{bpm:tema.bpm,segundos:+info.duration,LUFS:+input_i,dBTP:+input_tp,canales:info.channels,bps:+info.bit_rate,bytes:fs.statSync(destino).size});
}
if(require.main===module){
  fs.mkdirSync(dir,{recursive:true});
  temas.forEach(codificar);
}
