'use strict';
// Planetary properties: https://nssdc.gsfc.nasa.gov/planetary/factsheet/
// Mean temperatures of giants are measured near one bar, not on a surface.
// Extras: https://science.nasa.gov/exoplanet-catalog/{proxima-centauri-b,kepler-186-f}/
// The orbital base, vehicles, suits and energy units are part of the story.
window.SpaceRoutes=(()=>{
 const worlds=[
  // id, localized names, mean °C, gravity, equatorial diameter (km), game distance, hull, suit
  ['mercury',['Mercurio','Mercury','Mercúrio'],167,3.7,4879,3,0,1],
  ['venus',['Venus','Venus','Vênus'],464,8.9,12104,4,1,1],
  ['earth',['Tierra','Earth','Terra'],15,9.8,12756,1,0,0],
  ['mars',['Marte','Mars','Marte'],-65,3.7,6792,2,0,0],
  ['jupiter',['Júpiter','Jupiter','Júpiter'],-110,23.1,142984,5,1,2],
  ['saturn',['Saturno','Saturn','Saturno'],-140,9,120536,6,1,0],
  ['uranus',['Urano','Uranus','Urano'],-195,8.7,51118,7,1,0],
  ['neptune',['Neptuno','Neptune','Netuno'],-200,11,49528,8,1,2],
  ['proxima',['Próxima Centauri b','Proxima Centauri b','Proxima Centauri b'],null,null,null,9,2,2,11.2,1.02],
  ['kepler',['Kepler-186f','Kepler-186f','Kepler-186f'],null,null,null,10,2,0,129.9,1.17]
 ].map(([id,names,temp,gravity,diameter,range,hull,suit,period,radius],index)=>({
  id,names,temp,gravity,diameter,range,hull,suit,period,radius,index,zone:index<4?0:index<8?1:2
 }));
 const kinds=['hull','engine','tank','suit'],reach=[3,8,10],capacity=[8,16,24];
 const empty=()=>({hull:-1,engine:-1,tank:-1,suit:-1});
 const has=v=>Number.isInteger(v)&&v>=0&&v<3;
 // Engines that can travel farther need additional energy to start.
 // Keep an extra unit on the way home for the loaded instruments.
 function check(world,parts){
  const out=world.range+Math.max(0,parts.engine),back=world.range+1;
  const energy=capacity[parts.tank]||0;
  const valid={
   hull:parts.hull===world.hull,
   engine:has(parts.engine)&&reach[parts.engine]>=world.range,
   tank:has(parts.tank)&&energy>=out+back,
   suit:parts.suit===world.suit
  };
  return {out,back,energy,valid,ready:kinds.every(k=>valid[k])}
 }
 function restore(raw){
  const selected=worlds.find(w=>w.id===raw?.id)||worlds[3];
  const parts=empty();
  for(const key of kinds)if(has(raw?.parts?.[key]))parts[key]=raw.parts[key];
  const stamps=worlds.map((_,i)=>{
   const n=raw?.stamps?.[i];
   return Number.isInteger(n)&&n>=0&&n<=31?n:0
  });
  const docked=raw?.id===selected.id&&raw.docked===true&&check(selected,parts).ready;
  const returned=worlds.map((_,i)=>raw?.returned?.[i]===true&&stamps[i]===31);
  return {id:selected.id,parts,stamps,docked,returned}
 }
 const count=mask=>[1,2,4,8,16].filter(n=>mask&n).length;
 return {worlds,kinds,reach,capacity,check,restore,count}
})();
