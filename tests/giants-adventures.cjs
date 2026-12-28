'use strict';
// Play through the controls with the same state and turn order available to a child.
const repeat=(key,n)=>Array.from({length:n},()=>[key,0]);
const actions=(key,steps)=>steps.map(v=>[key,v]);
module.exports={
 cyclones:[['snap',0],...repeat('right',3),['snap',0],...repeat('right',3),['snap',0]],
 frost:[...actions('atom',[0,1,1,1]),['freeze',0]],
 'red-depth':[...repeat('down',2),['test',0],...repeat('down',3),['test',0],...repeat('up',2),['test',0]],
 'io-radio':actions('beat',[0,1,0,0,1,0,1,1,0,1]),
 'light-path':actions('mirror',[0,1,2]),
 'ice-run':actions('pilot',[-1,1,1,0,-1,-1,1]),
 helium:actions('sort',[0,1,1,0,1,0,1]),
 'edge-on':[...repeat('more',3),['photo',0],...repeat('less',2),['photo',0],...repeat('less',2),['photo',0]],
 cassini:[2,1,3].flatMap(n=>[['send',0],['size',n]]),
 hexagon:actions('steer',[0,1,2,3,4,5]),
 'polar-night':actions('light',[0,3,6]),
 methane:actions('band',[0,0,1,1,2,2,2]),
 'outer-rings':[...actions('filter',[0,0,1,1,1,1]),['look',0]],
 voyager:actions('mark',[0,2,1,2,0,3,2,3,0,1]),
 'light-clock':actions('time',[8,60,60,8,8,8,8])
};
