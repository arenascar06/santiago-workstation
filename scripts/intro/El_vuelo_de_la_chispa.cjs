'use strict';
// EL VUELO DE LA CHISPA · Música y efectos originales para la apertura.
// 120 negras/minuto, 10 compases de 4/4, Re mayor. Sin muestras ni módulos externos.
// Ejecutar con Node.js. El WAV se guarda junto al archivo fuente.
function compose() {
 const sr=48000,N=20*sr,pi=Math.PI,tau=pi*2;
 const L=new Float64Array(N),R=new Float64Array(N);
 let seed=291732;
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const jitter=()=>2*rnd()-1;
 const table=new Float64Array(65537);
 for(let i=0;i<table.length;i++)table[i]=Math.sin(tau*i/65536);
 function sin(p){const x=p*65536,i=Math.floor(x),j=i&65535;return table[j]+(table[j+1]-table[j])*(x-i)}
 const hz=n=>typeof n==='number'?n:440*2**(({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[n[0]]+(n[1]==='#'?1:n[1]==='b'?-1:0)+12*(+n.slice(-1)+1)-69)/12);
 const index=t=>Math.round(t*sr);
 const clamp=x=>x<0?0:x>1?1:x;
 const ease=x=>clamp(x)**2*(3-2*clamp(x));
 const pan=p=>[Math.sqrt(.5-.5*p),Math.sqrt(.5+.5*p)];
 const notes=s=>s.split(' ');
 // Cuerpos resonantes. Frecuencia relativa, intensidad, tiempo de caída (s).
 const parts={
 wood:[[1,1,.215],[1.002,.17,.18],[2,.12,.085],[3.99,.34,.081],[9.97,.088,.034],[15.8,.035,.016]],
 cel:[[1,.8,.48],[1.0012,.32,.41],[2.007,.24,.25],[3.01,.095,.17],[5.39,.27,.146],[8.91,.067,.11],[12.65,.055,.07]],
 glass:[[1,.67,.64],[1.0019,.29,.57],[2,.17,.46],[2.986,.17,.2],[4.23,.078,.21],[5.43,.065,.16],[7.93,.032,.15]],
 pizz:[[1,.76,.224],[2,.56,.139],[3,.235,.095],[4,.102,.084],[5,.083,.049],[7,.078,.055],[8,.052,.04],[11,.045,.024]],
 bass:[[1,.84,.296],[2,.5,.217],[3,.274,.157],[4,.13,.095],[5,.091,.053],[7,.043,.042]],
 ping:[[1,.45,.11],[1.37,.25,.097],[2.92,.19,.059],[4.01,.14,.034]],
 click:[[1,.85,.019],[1.69,.43,.013],[2.34,.35,.009],[3.57,.21,.007]],
 drum:[[1,.9,.154],[1.51,.29,.114],[1.93,.19,.079],[2.62,.12,.048],[3.78,.11,.033]]
 };
 function hit(kind,at,n,v,x=0,dec=1){
   const hz0=hz(n)*(1+.0006*jitter()),s=index(at),[l,r]=pan(x);
   const attack=kind==='drum'?.005:kind==='click'?.0006:kind==='bass'?.006:.0024;
   for(const [q,a,tail] of parts[kind]){
     const f=q*hz0;if(f>16500) continue;
     const life=dec*tail,fall=Math.exp(-1/(life*sr)),up=Math.exp(-1/(attack*sr));
     const end=Math.min(N,s+index(life*8.5)),rate=f/sr;
     let e=a*v*(.98+.032*jitter()),fader=1,p=rnd()*.12;
     let bend=kind==='drum'?.48:kind==='bass'||kind==='pizz'?.022:.001;
     for(let i=s;i<end;i++){
       const y=sin(p)*e*(1-fader);
       if(i>=0){L[i]+=l*y;R[i]+=r*y}
       fader*=up;e*=fall;p+=rate*(1+bend);bend*=.99815;
     }
   }
 }
 // Una banda de ruido filtrada para el golpe de las mazas, los soplidos y el aire.
 function noise(at,d,v,x,f0,f1,q,attack=.1,pow=2,pulse=0){
   const start=index(at),len=index(d),[l,r]=pan(x);let lo=0,b=0;
   for(let j=0;j<len && j+start<N;j++){
     const z=j/len,w=2*sin(.5*(f0+(f1-f0)*z)/sr);
     lo+=w*b;b+=w*(jitter()-lo-q*b);
     const env=ease(z/attack)*(1-z)**pow;
     const y=v*b*env*(pulse?.64+.36*sin(j/sr*pulse):1);
     if(j+start>=0){L[j+start]+=y*l;R[j+start]+=y*r}
   }
 }
 function tap(t,p,v){
   hit('click',t,690+jitter()*75,.22*v,p);
   hit('click',t+.016,1370+jitter()*60,.052*v,p,.65);
   noise(t,.058,.093*v,p,4500,1300,.72,.025,4);
 }
 function bassDrum(t,v){hit('drum',t,68,.33*v,.045);noise(t,.15,.13*v,0,640,190,.7,.018,3)}
 // Ondas armónicas limitadas por registro. Cada atril tiene afinación, arco y vibrato propios.
 const timbres={
   va:[1,.46,.365,.239,.18,.197,.084,.052,.068,.045,.03,.025,.025,.02,.01],
   horn:[1,.54,.32,.195,.126,.084,.052,.026,.01],
   reed:[1,.063,.43,.046,.165,.04,.066,.028,.027,.012],
   flute:[1,.216,.081,.036,.011],
   cello:[1,.685,.52,.2,.34,.22,.099,.104,.071,.05,.074,.024,.036,.02,.02,.012]
 };
 const waves={};
 function wave(k,m,h){
   const key=k+'-'+m+'-'+h;if(waves[key])return waves[key];
   const a=new Float32Array(8193);
   for(let j=0;j<Math.min(h,timbres[k].length);j++){
     const phase=(.17+j*.138)*m,amp=timbres[k][j]*(1+.07*sin(j*.744+m*.29));
     for(let i=0;i<8192;i++)a[i]+=amp*sin(i*(j+1)/8192+phase);
   }
   a[8192]=a[0];waves[key]=a;return a;
 }
 function sustain(k,t,n,d,v,p=0,a=.11,rel=.2,rise=0){
   const bows=k==='va'||k==='cello',num=bows?5:(k==='horn'?3:1);
   for(let m=0;m<num;m++){
     const dx=num===1?0:m/(num-1)-.5;
     const [l,r]=pan(Math.min(.92,Math.max(-.92,p+(bows?.72:.35)*dx)));
     const f=hz(n)*(1+dx*(bows?.012:.008)+jitter()*.0017);
     const wt=wave(k,m,Math.floor(13000/f)),start=index(t+rnd()*(bows?.026:.012)),len=index(d+rel);
     const vel=v/Math.sqrt(num)*(.94+.09*jitter()),attack=a*(1+.22*jitter());
     const vr=(bows?5.3:4.92)+jitter()*.48,phase=rnd(),dpt=(bows?.0033:k==='horn'?.0012:.0021)*(1+.2*jitter());
     let pos=rnd()*8192,detune=jitter()*.003-.006;
     const step=8192*f/sr;
     for(let i=0;i<len && start+i<N;i++){
       const time=i/sr;
       const vib=sin(time*vr+phase+.082*sin(time*1.37+phase*3.6));
       const env=ease(time/attack)*ease((d+rel-time)/rel)*(1-rise*(1-clamp(time/d)))*(.962+.038*vib+.043*sin(time*2.87+phase*2));
       const j=pos|0,y=(wt[j]+(wt[j+1]-wt[j])*(pos-j))*env*vel;
       if(start+i>=0){L[start+i]+=l*y;R[start+i]+=r*y}
       pos+=step*(1+detune+dpt*vib*ease(time/.22)+.00085*sin(.74*time+m));if(pos>=8192)pos-=8192;detune*=.9995;
     }
   }
   if(k==='flute'||k==='reed')noise(t,Math.min(.33,d+.08),v*.083,p,hz(n)*2.6,1980,.64,.09,2);
 }
 function ensemble(t,ch,d,v,rise=.32,att=.15,release=.27){
   notes(ch).forEach((n,i)=>sustain(i===0?'cello':'va',t+i*.008,n,d,v*(i===0?1.16:i===1?.86:i===2?.76:.88),[-.29,.23,-.34,.32,.05][i],att,release,rise));
 }
 function brass(t,ch,d,v,rise=.15){
   notes(ch).forEach((n,i)=>sustain('horn',t+.014*i,n,d,v*(i===0?1:.78),[-.33,.28,.08][i],.104,.24,rise));
 }
 function roll(t,ns,dt,v,k='cel',p=-.5,delta=1,tail=1){
   const nn=notes(ns);
   nn.forEach((n,i)=>hit(k,t+i*dt+jitter()*.003,n,v*(1-.31*i/nn.length),p+delta*i/Math.max(1,nn.length-1),tail));
 }
 // I · Contacto eléctrico y rueda dentada. Dos compases.
 tap(.024,-.37,1.5);hit('click',.063,211,.32,-.26,2);hit('ping',.072,1175,.174,-.37,1.6);
 hit('drum',.082,'D2',.39,.01,1.9);noise(.048,.67,.146,-.18,140,725,.43,.09,1.9);
 noise(.085,1.21,.076,.34,155,1140,.28,.09,1.6,23);
 for(let i=0;i<22;i++){
   const z=i/21,t=.139+1.94*Math.pow(z,.81);
   tap(t,-.45+z*.79,(.17+.34*(1-z))*(i%3===0?1.4:.8));
 }
 ensemble(.08,'D2 A3 D4 F#4',1.82,.053,.48,.38,.29);
 ensemble(2,'D2 B3 D4 G4',.94,.059,.17,.17,.2);
 ensemble(3,'A2 A3 C#4 E4',.93,.072,.54,.16,.15);
 hit('bass',.12,'D2',.31,-.13);
 hit('pizz',.363,'A3',.173,.21);hit('bass',1,'D3',.24,-.24);
 hit('bass',1.73,'C#3',.15,-.22);hit('bass',2,'B2',.26,-.24);
 hit('bass',2.75,'D3',.15,-.19);hit('bass',3,'A2',.29,-.25);
 roll(.498,'D4 F#4 A4',.168,.258,'wood',-.34,.33,.94);
 hit('cel',1.012,'D5',.162,.15);
 hit('wood',1.259,'A4',.18,-.03);hit('wood',1.5,'F#4',.222,-.19);hit('cel',1.759,'E5',.126,.4);
 roll(2,'G4 B4 D5',.167,.238,'wood',-.2,.43);
 hit('cel',2.52,'F#5',.13,.35);hit('wood',2.77,'D5',.16,-.24);
 roll(3.018,'A4 C#5 E5 A5',.234,.18,'cel',-.45,.78,.73);
 noise(3.21,.81,.063,.33,350,6110,.58,.95,.13);
 // II · Nace la luz. Cristal sobre un cambio al relativo menor.
 tap(3.952,.37,1.13);hit('ping',3.986,2307,.084,.43,.87);bassDrum(4,.82);
 hit('glass',4.003,'F#6',.142,.34,1.38);hit('glass',4.016,'B5',.176,-.19,1.28);
 hit('glass',4.05,'D6',.10,.52,1.12);noise(4,.68,.061,.39,6100,2000,.8,.03,2.3);
 roll(4.084,'B4 D5 F#5 A5 B5 D6 F#6 A6',.068,.142,'cel',-.63,1.34,.68);
 ensemble(4,'B2 F#3 D4 A4',1.81,.083,-.04,.11,.32);
 ensemble(6,'G2 B3 D4 G4',.93,.079,.23,.15,.2);
 ensemble(7,'A2 A3 D4 E4',.44,.071,.12,.08,.11);
 ensemble(7.5,'A2 A3 C#4 E4',.43,.08,.4,.06,.097);
 for(const [t,n,d] of [[4,'F#5',.6],[4.76,'E5',.16],[5,'D5',.4],[5.49,'B4',.41],[6,'G4',.24],[6.28,'B4',.18],[6.5,'D5',.33],[7,'E5',.28],[7.48,'C#5',.33]]){
    sustain('flute',t,n,d,.119,.18,.056,.11);hit('wood',t,n,.108,-.33,.72);
 }
 for(const [i,n] of notes('B2 F#3 B2 F#3 G2 D3 A2 E3').entries()){
   hit('bass',4+i*.5,n,i%2?.164:.282,-.23,i%2?.72:1);
   if(i<7)hit('pizz',4.26+i*.5,notes('D4 F#4 A4 F#4 D4 B3 E4')[i],.139,.35,.72);
 }
 for(let i=0;i<8;i++)tap(4.26+i*.5,.53-.12*i,.36);
 // III · El coche de juguete, aceleración, pequeño cambio de marcha, paso de izquierda a derecha.
 function engine(at,d,plane){
   let phase=0,whine=0,b=0,lo=0,b2=0,lo2=0;
   for(let j=0;j<index(d);j++){
     const z=j/(sr*d),t=j/sr,i=index(at)+j;
     const pos=plane?.92-1.79*ease((z-.15)/.68):- .91+1.82*ease((z-.18)/.69);
     let f,am;
     if(plane){
       f=(34+15*ease(z*3.4)-11*ease((z-.46)*6))*(1+.009*sin(6.81*t));
       am=.235*ease(z/.26)*ease((1-z)/.36)*(.51+.49*Math.exp(-(((z-.55)/.17)**2)));
     }else{
       f=(78+69*ease(z/.37)-31*ease((z-.36)/.06)+90*ease((z-.43)/.31)-115*ease((z-.71)/.29))*(1+.013*sin(8.31*t));
       am=.186*ease(z/.12)*ease((1-z)/.4)*(.42+.58*Math.exp(-(((z-.55)/.19)**2)));
     }
     phase+=f/sr;whine+=f*(plane?5.007:3.84)/sr;
     lo+=.045*b;b+=.045*(jitter()-lo-.68*b);
     lo2+=.27*b2;b2+=.27*(jitter()-lo2-.61*b2);
     const pulse=(.44+.56*(.5+.5*sin(phase))**3);
     const signal=plane?.62*sin(phase)+.52*sin(phase*2)+.25*sin(phase*3)+.17*sin(whine)+pulse*(b*1.59+b2*.27):.57*sin(phase)+.29*sin(phase*2)+.23*sin(phase*3)+.12*sin(whine)+.84*b+.185*b2;
     const y=am*signal;L[i]+=y*Math.sqrt(.5-.5*pos);R[i]+=y*Math.sqrt(.5+.5*pos);
   }
 }
 engine(7.86,3.96,false);tap(7.857,-.65,.98);tap(7.927,-.65,.77);
 for(let i=0;i<5;i++)hit('click',7.906+i*.057,253+i*37,.104,-.72);
 noise(9.42,.31,.085,-.4,1680,640,.54,.08,2);noise(9.57,.89,.087,.43,890,431,.61,.36,1.21);
 for(const [i,ch] of ['F#2 A3 D4','G#2 B3 E4','A2 C#4 E4','B2 D4 F#4'].entries()){
   const [lo,mid,high]=notes(ch),t=8+i;
   hit('bass',t,lo,.35,-.18);hit('bass',t+.507,hz(lo)*1.5,.226,-.25,.73);
   for(const j of [0,1]){
     const x=t+.266+j*.5;
     hit('pizz',x,mid,.175,.27,.8);hit('pizz',x+.009,high,.144,.47,.7);
     tap(x,-.57,.48);noise(x,.077,.057,.48,5000,2700,.62,.018,2);
   }
   bassDrum(t,.84);
   sustain('cello',t,lo,.79,.075,-.17,.082,.185);
   if(i!==3)brass(t+.486,mid+' '+high,.226,.08);
 }
 const drive=[[8,'D5',.36],[8.5,'A4',.15],[8.76,'F#4',.15],[9,'B4',.175],[9.257,'E5',.33],[9.75,'D5',.13],[10,'C#5',.36],[10.5,'A4',.13],[10.76,'C#5',.14],[11,'D5',.17],[11.25,'E5',.18],[11.50,'F#5',.23],[11.75,'A5',.19]];
 for(const [t,n,d] of drive){
   hit('wood',t,n,.244,-.27,.85);sustain('reed',t+.01,hz(n)/2,d,.147,.14,.033,.078);
   if(t%1===0)hit('cel',t,hz(n)*2,.094,.29,.85);
 }
 ensemble(10,'A2 E4 A4 C#5',.87,.053,.42,.23,.19);ensemble(11,'B2 F#4 B4 D5',.97,.079,.72,.24,.14);
 // IV · Salto y despegue. Cuerdas abiertas y hélice de paso variable.
 engine(11.54,4.61,true);
 noise(11.53,.48,.097,-.1,250,5700,.71,.95,.12);
 noise(12.005,1.14,.072,.22,5500,1900,.87,.034,2.18);
 noise(12.45,3.73,.116,-.14,790,174,.6,.69,.73,18);
 bassDrum(12,1.17);bassDrum(14,.87);hit('drum',15,'A2',.16,.13,1.32);
 ensemble(12,'G2 B3 D4 G4 B4',1.91,.089,.12,.14,.2);
 roll(12.82,'G4 B4 D5 G5 B5 D6',.115,.122,'cel',.42,-.96,.73);
 ensemble(14,'E2 B3 E4 G4 B4',.92,.108,.29,.13,.21);
 ensemble(15,'A2 E3 G4 D5',.47,.102,.12,.08,.16);
 ensemble(15.5,'A2 E3 G4 C#5',.405,.11,.4,.087,.087);
 brass(12,'G3 D4 B3',1.49,.079,.38);brass(14,'E3 G3 B3',.78,.091,.25);
 brass(15,'A3 E4',.82,.126,.46);
 for(const [t,n,d] of [[12,'B5',.84],[13,'A5',.37],[13.5,'G5',.4],[14,'E5',.29],[14.5,'G5',.23],[14.75,'B5',.23],[15,'D6',.32],[15.5,'C#6',.36]]){
    sustain('va',t,n,d,.061,-.06,.082,.098);
    sustain('flute',t,hz(n)/2,d,.136,.16,.055,.113);
    hit('cel',t,n,.096,.57,.83);
 }
 for(let i=0;i<4;i++){
   const n=['G2','D3','E2','A2'][i];
   hit('bass',12+i,n,.257,-.27);
   roll(12.014+i,['B3 D4 G4 B4','D4 G4 B4 D5','E4 G4 B4 E5','E4 A4 C#5 E5'][i],.25,.17,'wood',-.4,.42,.76);
 }
 roll(15.362,'A3 C#4 E4 G4 A4 C#5 E5 A5 C#6',.071,.133,'cel',-.72,1.35,.68);
 for(let i=0;i<5;i++)hit('drum',15.42+i*.108,94+jitter()*5,.064+i*.023,.23,.61);
 noise(15.15,.841,.082,.04,480,5400,.61,.97,.08);
 // V · Emblema de cuatro notas. Espacio para que resuene la última campana.
 hit('drum',16,67,.433,.08,1.98);hit('bass',16.01,'D2',.32,-.09,1.5);
 hit('bass',16.018,'D3',.22,-.22,1.23);noise(16,1.32,.099,.15,6500,2420,.82,.01,2.84);
 ensemble(16,'D2 A3 D4 F#4 D5',1.68,.109,-.04,.105,.512);
 brass(16,'D3 F#3 A3',1.34,.119,-.05);brass(17.48,'D3 A3 F#4',.5,.089,.12);
 roll(16,'D4 A4 D5 F#5 A5 D6',.049,.148,'glass',-.66,1.24,1.17);
 hit('glass',16,'D6',.107,-.31,1.41);
 for(const [t,n,d] of [[16,'D5',.48],[16.75,'F#5',.18],[17,'A5',.34],[17.5,'D6',.44]]){
    sustain('flute',t,n,d,.097,.09,.052,.192);hit('cel',t,n,.203,.25,1.09);
    hit('wood',t,hz(n)/2,.239,-.24,1.18);
 }
 tap(16.496,-.42,.54);tap(17.243,.46,.54);
 hit('bass',17.5,'D2',.226,-.06,1.12);hit('glass',17.515,'A5',.114,-.26,1.13);hit('glass',17.525,'D6',.144,.17,1.35);
 hit('glass',17.535,'F#6',.053,.61,.88);hit('ping',17.553,'D7',.07,.55,1.58);
 // Sala estéreo. Primeras reflexiones y ocho líneas de retardo con realimentación ortogonal.
 const times=[.0297,.0348,.0397,.0441,.0481,.0529,.0604,.0672];
 const len=times.map(s=>Math.round(s*sr)|1),delay=len.map(n=>new Float64Array(n));
 const ptr=new Int32Array(8),buf=new Float64Array(8),gain=times.map(t=>10**(-3*t/1.56));
 const inputL=L.slice(),inputR=R.slice();
 for(let i=0;i<N;i++){
   let sum=0;
   for(let j=0;j<8;j++){
     buf[j]+=.48*(delay[j][ptr[j]]-buf[j]);sum+=buf[j];
   }
   for(let j=0;j<8;j++){
     const s=j%2?inputR[i]:inputL[i];
     delay[j][ptr[j]]=(.25*sum-buf[j])*gain[j]+(j===1||j===4||j===5||j===7?-s:s);
     if(++ptr[j]===len[j])ptr[j]=0;
   }
   L[i]+=.063*(buf[0]-buf[2]+buf[5]+buf[6])+(i>=857?.086*inputR[i-857]:0)+(i>=1923?.055*inputL[i-1923]:0);
   R[i]+=.063*(buf[1]+buf[3]-buf[4]-buf[7])+(i>=1042?.086*inputL[i-1042]:0)+(i>=1568?.055*inputR[i-1568]:0);
 }
 // Master. Filtro subsónico, compresión enlazada con rodilla suave, caída final.
 let dcL=0,dcR=0,level=0,pk=0;
 const frames=new Int16Array(N*2);
 for(let i=0;i<N;i++){
   dcL+=.00285*(L[i]-dcL);dcR+=.00285*(R[i]-dcR);
   L[i]-=dcL;R[i]-=dcR;
   const avg=(L[i]*L[i]+R[i]*R[i])*.5;
   level+=(avg-level)*(avg>level?.0018:.000134);
   const g=ease(i/300)*ease((N-1-i)/(sr*.49))*Math.pow(1+level/.035,-.3);
   L[i]=Math.tanh(L[i]*g*1.52);R[i]=Math.tanh(R[i]*g*1.52);
   pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));
 }
 let power=0,peak=0,LR=0,Sp=0;const byScene=[];
 const db=x=>+((20*Math.log10(x)).toFixed(2));
 for(let i=0;i<N;i++){
   for(let j=0;j<2;j++){
     const dither=(rnd()-rnd())*.495;
     const v=Math.round((j?R[i]:L[i])/pk*.839*32767+dither);
     frames[i*2+j]=v;
     const y=v/32768;
     peak=Math.max(peak,Math.abs(y));power+=y*y;Sp+=y*y;
   }
   LR+=(frames[2*i]/32768)*(frames[2*i+1]/32768);
   if((i+1)%(sr*4)===0){byScene.push(db(Math.sqrt(Sp/(sr*8))));Sp=0}
 }
 return {frames,info:{sampleRate:sr,stereoFrames:N,seconds:N/sr,peakDBFS:db(peak),rmsDBFS:db(Math.sqrt(power/(N*2))),rmsByScene:byScene,stereoCorrelation:+(2*LR/power).toFixed(3)}};
}
function wav(samples,sr,ch){
 const bytes=new Uint8Array(44+samples.length*2);
 const data=new DataView(bytes.buffer);
 function str(i,s){for(let j=0;j<s.length;j++) bytes[i+j]=s.charCodeAt(j)}
 const w=(i,n)=>data.setUint16(i,n,true),d=(i,n)=>data.setUint32(i,n,true);
 str(0,'RIFF');d(4,bytes.length-8);str(8,'WAVEfmt ');d(16,16);w(20,1);w(22,ch);
 d(24,sr);d(28,sr*2*ch);w(32,2*ch);w(34,16);str(36,'data');d(40,samples.length*2);
 for(let i=0;i<samples.length;i++)data.setInt16(44+i*2,samples[i],true);
 return bytes;
}

const fs=require('node:fs'),path=require('node:path');
const output=path.join(__dirname,'El_vuelo_de_la_chispa.wav');
const {frames,info}=compose();
const bytes=wav(frames,info.sampleRate,2);
fs.writeFileSync(output,bytes);
const reread=fs.readFileSync(output);
if (reread.toString('ascii',0,4)!=='RIFF'||reread.toString('ascii',8,12)!=='WAVE'||
    reread.length!==3840044||reread.readUInt32LE(40)!==3840000||
    reread.readUInt16LE(20)!==1||reread.readUInt16LE(22)!==2||
    reread.readUInt32LE(24)!==48000||reread.readUInt16LE(34)!==16)
  throw Error('Formato WAV incorrecto');
let peakInt=0,energy=0;
for(let pos=44;pos<reread.length;pos+=2){
  const v=reread.readInt16LE(pos);
  energy+=v*v;
  peakInt=Math.max(peakInt,Math.abs(v));
}
if (peakInt>=32767||peakInt<=1000||!Number.isFinite(info.rmsDBFS))throw Error('Nivel incorrecto');
console.log(JSON.stringify({...info,validated:true,bytes:reread.length,peakInt,rmsReadback:20*Math.log10(Math.sqrt(energy/1920000)/32768)}));