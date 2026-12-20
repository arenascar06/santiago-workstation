'use strict';
// El instalador de voz y el integrador deben leer exactamente los mismos textos.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createHash}=require('node:crypto');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const casos=vm.runInNewContext(read('acertijos.js')+'\nmisterios');
const pistas=Object.create(null);
function agregar(clave,texto){
 if(!/^[a-z0-9-]+$/.test(clave)||pistas[clave]||!texto?.trim())throw Error('Revisar pista '+clave);
 const marca=createHash('sha256').update(texto).digest('hex').slice(0,10);
 pistas[clave]={texto,archivo:path.join(__dirname,'../../assets/audio/voces/pistas',clave+'-'+marca+'.mp3')};
}
casos.forEach(({ayuda,final},i)=>{
 agregar('pista-'+i,ayuda);
 agregar('final-'+i,final);
});
for(const file of fs.readdirSync(__dirname).filter(f=>/^pistas-[a-z]+\.json$/.test(f)).sort()){
 for(const [clave,texto] of Object.entries(JSON.parse(read(file))))agregar(clave,texto);
}
// Solo grabamos textos que el jugador puede escuchar. Las frases libres de la radio son del jugador.
const libro=JSON.parse(read('../historias/catalogo.json')),cielo=JSON.parse(read('../cielo/Guion.json'));
const voz=nombre=>nombre.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const existentes=new Set(Object.entries(pistas).map(([k,p])=>k.split('-')[0]+'|'+p.texto));
function decir(nombre,texto,id){
 const prefijo=voz(nombre),frase=prefijo+'|'+texto;
 if(existentes.has(frase))return;
 agregar(prefijo+'-voz-'+id.toLowerCase(),texto);existentes.add(frase)
}
for(const c of Object.values(libro.capitulos).flat()){
 c.planos.slice(0,-2).forEach(([nombre,texto],i)=>{
  if(Object.hasOwn(libro.reparto,nombre))decir(nombre,texto,c.id+'-'+i)
 });
 for(const o of libro.elecciones[c.id].opciones)decir(o.voz,o.replica,o.id)
}
for(const [i,j] of [[0,2],[0,8],[1,1],[1,5],[1,10],[3,2],[3,6],[3,7],[3,13],[4,9],[4,12]]){
 const {canal,texto}=cielo.cartas_y_desenlace[i].tomas[j];
 decir(({Abuela:'Carmen','Bitácora':'Howard'})[canal]||canal,texto,'carta-'+i+'-'+j)
}
decir('Amanda','¡Ahí está! Una lámpara, un agujero y una caja. ¿Me ayudas a hacer un proyector que pueda llevar en bicicleta?','tarjeta');
decir('Howard','Acerca el agujerito a la luz. Yo sostengo la caja.','bitacora');
decir('Germán','Suban al tren.','radio');
['No esperen.','No, esperen.','Ya viene el tren.','Ahí. Escuché cómo se abría el','papel.'].forEach((t,i)=>decir('Vanessa',t,'radio-'+i));
for(const s of libro.series)decir(s.voz,s.parlamento,'postal-'+s.id);
for(const juego of Object.values(cielo.juegos))for(const m of juego.misiones){
 const {voz,texto}=m.escena_de_cierre;decir(voz,texto,'recuerdo-'+m.id)
}
for(const c of Object.values(libro.capitulos).flat())decir('Howard',c.apertura,'inicio-'+c.id);
for(const [id,sala] of Object.entries(cielo.salas))decir('Howard',sala.entrada,'portal-'+id);
module.exports=pistas;
