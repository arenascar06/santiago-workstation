'use strict';
// A complete route through each of the fifteen rocky-world adventures.
const repeat=(key,values)=>values.map(v=>[key,v]);
module.exports={
 caloris:repeat('jump',[2,3,2,3]),
 ejecta:[['power',-1],['launch',0],['power',1],['power',1],['launch',0],['power',1],['power',1],['launch',0]],
 portrait:repeat('snap',[2,1,0]),
 dawn:repeat('day',[22,22,22,22,55,22,11]),
 balloon:[['air',1],['go',0],['air',1],['go',0],['air',-1],['air',-1],['go',0],['air',1],['go',0]],
 lava:[['gate',1],['flow',0],['cool',0],['gate',2],['gate',1],['flow',0],['cool',0]],
 magellan:repeat('ping',[2,4,0,5,1,3]),
 vent:repeat('spot',[0,1,2]),
 tide:Array.from({length:3},()=>[['wait',0],['wait',0],['sail',0]]).flat(),
 rain:[['heat',0],['cool',0],['wind',1],['wind',1],['rain',0]],
 sonar:[4,2,1,3].flatMap(v=>[['echo',0],['depth',v]]),
 beacon:[3,4,5].flatMap(length=>[['start',0],...repeat('light',[2,4,1,3,2].slice(0,length))]),
 dunes:repeat('gust',[1,1,1,12,12,12,12]),
 relay:repeat('send',[1,3,4]),
 dust:repeat('wipe',[1,4,6])
};
