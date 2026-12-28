'use strict';
const seq=(key,...values)=>values.map(i=>[key,i]);
const repeat=(key,n,v=0)=>Array.from({length:n},()=>[key,v]);
module.exports={
 watch:seq('predict',1,3,2,3),
 drift:[['wind',0],['net',0],['wind',0],['wind',0],['net',2],['wind',0],['net',1]],
 vanished:[['year',0],['spot',1],...repeat('width',5,10),['read',0]],
 windmeter:[...repeat('power',2,-1),['hold',0],...repeat('power',3,1),['hold',0],...repeat('power',4,-1),['hold',0]],
 reserve:[['set',0],['hour',0],['set',1],['hour',0],['set',0],['set',1],['hour',0],['hour',0]],
 parallax:[['side',0],...seq('measure',0,1,2),['near',1]],
 doppler:seq('shift',-1,1,1,-1),
 dwarf:[...repeat('size',3,-1),...repeat('heat',3,-1),['test',0]],
 hello:[[1,3],[0,1,2,3,4],[1,2,3],[2]].flatMap(row=>[...seq('bulb',...row),['send',0]]),
 flare:['read','shield','charge','read','shield','shield','charge','read'].map(k=>[k,0]),
 neighbors:seq('swap',0,3,1,2,2,3,3,4),
 panels:seq('plug',0,1,2,3,3,4,4,5,5),
 ruler:[['slide',1],['slide',1],['lay',0],['slide',1],['slide',1],['lay',0]],
 transit:[['seek',1],['mark',0],['seek',5],['seek',5],...repeat('seek',3,1),['mark',0],...repeat('period',3,10),['test',0]],
 water:[['temp',1],['test',0],['air',1],['air',1],['temp',-1],['test',0]]
};
