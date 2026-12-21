// Cada pestaña mantiene un único jugador. Cambiar de jugador recarga el
// documento completo para descartar también los borradores en los módulos.
window.perfiles=(()=>{
 'use strict';
 const ficha='TallerSantiago.perfil.v1.',partida='TallerSantiago.partida.v1.';
 const original={id:'original',nombre:'Santiago',avatar:0};
 const visita={id:'visita',nombre:'Invitado',avatar:5};
 const turno=ficha+(globalThis.location?.pathname||'');
 const valido=s=>typeof s==='string'&&/^[\p{L}\p{N}][\p{L}\p{M}\p{N} -]{0,15}$/u.test(s);
 function lista(){
  const jugadores=new Map([[original.id,original]]);
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i);
   if(!k?.startsWith(ficha))continue;
   const id=k.slice(ficha.length);
   if(id!==original.id&&!/^[a-f0-9-]{36}$/.test(id))continue;
   try{
    const {nombre,avatar}=JSON.parse(localStorage.getItem(k));
    if(valido(nombre)&&Number.isInteger(avatar)&&avatar>=0&&avatar<6)jugadores.set(id,{id,nombre,avatar})
   }catch{/* Una ficha dañada no altera las demás partidas. */}
  }
  return [...jugadores.values()]
 }
 let seleccion,jugadores=[original];
 try{seleccion=sessionStorage.getItem(turno)}catch{}
 try{jugadores=lista()}catch{}
 const invitado=seleccion===visita.id;
 const activo=invitado?visita:jugadores.find(p=>p.id===seleccion)||jugadores[0];
 const elegir=!invitado&&activo.id!==seleccion&&(jugadores.length>1||!!seleccion);
 const sufijo=activo.id===original.id?'':'.'+activo.id;
 const prefijo=sufijo?partida+activo.id+'.':'';
 const temporal=new Map();
 function claves(){
  if(invitado)return [...temporal.keys()];
  const nombres=[];
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i);
   if(prefijo?k.startsWith(prefijo):!k.startsWith(partida)&&!k.startsWith(ficha))nombres.push(k.slice(prefijo.length))
  }
  return nombres
 }
 // No sustituir window.localStorage. La edición original conserva sus claves
 // sin prefijo y el gestor de actualizaciones mantiene su caché compartida.
 const almacen=Object.freeze({
  get length(){return claves().length},
  key(i){return claves()[i]??null},
  getItem(k){return invitado?temporal.get(k)??null:localStorage.getItem(prefijo+k)},
  setItem(k,v){
   if(invitado){temporal.set(k,String(v));return}
   // Otra pestaña pudo haber eliminado este perfil mientras jugábamos.
   if(prefijo&&localStorage.getItem(ficha+activo.id)===null)throw Error('Este perfil ya no existe.');
   localStorage.setItem(prefijo+k,v)
  },
  removeItem(k){if(invitado)temporal.delete(k);else localStorage.removeItem(prefijo+k)}
 });
 function entrar(id){
  if(id!==visita.id&&!lista().some(p=>p.id===id))throw Error();
  sessionStorage.setItem(turno,id);
  if(sessionStorage.getItem(turno)!==id)throw Error();
  if(id!==activo.id)location.reload()
 }
 function olvidar(){
  if(!invitado){
   localStorage.removeItem(ficha+activo.id);
   if(localStorage.getItem(ficha+activo.id)!==null)throw Error('No se pudo eliminar el perfil.')
  }
  sessionStorage.removeItem(turno)
 }
 window.addEventListener('storage',e=>{
  if(!invitado&&e.key===ficha+activo.id&&e.newValue===null)location.reload()
 });
 function guardar(nombre,avatar,editar){
  nombre=nombre.trim().normalize('NFC').replace(/ +/g,' ');
  if(!valido(nombre))throw Error('Elige un apodo de hasta 16 letras o números. Puedes usar espacios y guiones.');
  const id=editar?activo.id:crypto.randomUUID();
  if(!Number.isInteger(avatar)||avatar<0||avatar>=6||editar&&(invitado||prefijo&&!localStorage.getItem(ficha+id)))throw Error('Revisa el perfil.');
  if([visita,...lista()].some(p=>p.id!==id&&p.nombre.toLowerCase()===nombre.toLowerCase()))throw Error('Ese apodo ya está en uso. Prueba otro.');
  const valor=JSON.stringify({nombre,avatar});
  localStorage.setItem(ficha+id,valor);
  if(localStorage.getItem(ficha+id)!==valor)throw Error();
  if(editar)Object.assign(activo,{nombre,avatar});
  return id
 }
 return Object.freeze({activo,invitado,visita,elegir,sufijo,prefijo,almacen,lista,entrar,guardar,olvidar})
})();
