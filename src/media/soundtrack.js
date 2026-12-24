// A short mono PCM track lets the same media element handle pause, replay,
// mute and seeking for the dialogue, the score and the picture. No server.
const sampleRate=22050;
function wave(track){
 const header=new DataView(new ArrayBuffer(44));
 const word=(i,n)=>header.setUint16(i,n,true),integer=(i,n)=>header.setUint32(i,n,true);
 header.setUint32(0,0x52494646);integer(4,36+track.length*2); // RIFF
 header.setUint32(8,0x57415645);header.setUint32(12,0x666d7420); // WAVE fmt
 integer(16,16);word(20,1);word(22,1);integer(24,sampleRate);integer(28,sampleRate*2);
 word(32,2);word(34,16);header.setUint32(36,0x64617461);integer(40,track.length*2); // data
 const samples=new Int16Array(track.length);
 for(let i=0;i<samples.length;i++){
  const fade=Math.min(1,(samples.length-i)/(sampleRate*.72));
  samples[i]=Math.round(Math.tanh(1.11*track[i])*31000*fade)
 }
 return new Blob([header,samples],{type:'audio/wav'})
}

async function soundtrack({duracion:duration,musica:score,voces:cues}){
 const decoder=new OfflineAudioContext(1,1,sampleRate);
 const clips=await Promise.all(cues.map(async ([,key])=>{
  const uri=window.workshopAudio(key);
  if(window.workshopPWA){
   const response=await fetch(uri);
   if(!response.ok)throw Error('Missing recording '+key);
   return (await decoder.decodeAudioData(await response.arrayBuffer())).getChannelData(0)
  }
  const data=uri.slice(uri.indexOf(',')+1);
  const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),c=>c.charCodeAt(0));
  return (await decoder.decodeAudioData(bytes.buffer)).getChannelData(0)
 }));
 const track=new Float32Array(duration*sampleRate);
 function add(start,span,sample){
  const offset=Math.round(start*sampleRate),count=Math.min(span*sampleRate,track.length-offset);
  for(let i=0;i<count;i++)track[offset+i]+=sample(i/sampleRate,i)
 }
 function note(start,n,span,volume,metal=false){
  const w=2*Math.PI*440*2**((n-69)/12);
  add(start,span,t=>{
   const a=Math.min(1,180*t,(span-t)*26)*Math.exp(-4.6*t/span);
   return volume*a*(Math.sin(w*t)+.29*Math.sin(2*w*t)+.17*Math.sin((metal?3.98:3)*w*t))
  })
 }
 score({agregar:add,nota:note,frecuencia:sampleRate,duracion:duration});
 cues.forEach(([start],i)=>{
  const clip=clips[i],offset=Math.round(start*sampleRate);
  for(let j=0;j<clip.length&&offset+j<track.length;j++)track[offset+j]+=clip[j]
 });
 return wave(track)
}
