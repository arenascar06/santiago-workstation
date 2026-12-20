// Este gestor vive en el HTML original. El juego y las copias verificadas
// comparten el mismo documento file:, perfil de Edge y espacio de guardado.
(()=>{
 'use strict';
 const clavePortatil=@@CLAVEPORTATIL@@;
 const sitio='https://api.github.com/repos/arenascar06/santiago-workstation/contents/';
 const limite=200*1024*1024,bloque=40*1024*1024,formato=/^(?:0|[1-9]\d{0,4})\.(?:0|[1-9]\d{0,4})\.(?:0|[1-9]\d{0,4})$/;
 const codificador=new TextEncoder(),hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
 const firmaIncorrecta='La firma o el contenido de la actualización no es válido. Se conserva tu versión.';
 const errorRed='No pudimos descargar la actualización firmada. Puedes seguir jugando sin conexión y volver a intentarlo.';
 const almacenamiento='Comprueba el espacio disponible y vuelve a abrir el taller. No se ha reemplazado el juego.';
 const base=document.querySelector('meta[name="taller-version"]').content;
 const ruta=location.pathname;
 let prueba=null,temporizador,versionEnUso=base,clave;
 function exigir(condicion,mensaje=firmaIncorrecta){if(!condicion)throw Error(mensaje)}
 function mayor(a,b){
  const x=a.split('.').map(Number),y=b.split('.').map(Number);
  return (x[0]-y[0]||x[1]-y[1]||x[2]-y[2])>0
 }
 const hash=async bytes=>hex(await crypto.subtle.digest('SHA-256',bytes));
 const decodificar=bytes=>new TextDecoder('utf-8',{fatal:true}).decode(bytes);
 async function validarIndice(indice,v,oferta){
  exigir(indice&&typeof indice==='object'&&Object.keys(indice).sort().join(',')==='datos,firma');
  const {datos:d,firma}=indice;
  exigir(d&&Object.keys(d).join(',')==='producto,formato,version,bytes,sha256,partes'&&
   d.producto==='TallerSantiago'&&d.formato===1&&d.version===v&&typeof v==='string'&&formato.test(v)&&
   mayor(v,base)&&Number.isSafeInteger(d.bytes)&&d.bytes>=1024&&d.bytes<=limite&&
   Array.isArray(d.partes)&&d.partes.length===Math.ceil(d.bytes/bloque)&&
   [d.sha256,...d.partes].every(x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x))&&
   typeof firma==='string'&&/^[a-zA-Z0-9_-]{86}$/.test(firma));
  if(oferta)exigir(oferta.sha256===d.sha256&&oferta.bytes===d.bytes);
  clave??=crypto.subtle.importKey('jwk',clavePortatil,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  const bin=atob(firma.replace(/-/g,'+').replace(/_/g,'/'));
  exigir(btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')===firma);
  exigir(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},await clave,
   Uint8Array.from(bin,c=>c.charCodeAt(0)),codificador.encode('TALLER-PORTATIL-1\n'+JSON.stringify(d))));
  return d
 }
 // El servidor no decide los destinos. Solo GET con nombres fijos, referencia
 // de versión numérica, sin credenciales, sin redirección y con tope de bytes.
 async function recibir(v,n,max,progreso){
  exigir(formato.test(v)&&Number.isInteger(n)&&n>=0&&n<=5);
  const nombre=n===0?'indice.json':'parte'+n+'.bin';
  const control=new AbortController(),reloj=setTimeout(()=>control.abort(),n?180000:20000);
  try{
   const r=await fetch(sitio+nombre+'?ref=taller-portatil-v'+v,{
    method:'GET',mode:'cors',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',
    headers:{Accept:'application/vnd.github.raw+json'},signal:control.signal
   });
   if(!r.ok||r.redirected||!r.body)throw Error();
   const lector=r.body.getReader(),bytes=new Uint8Array(max);
   let leidos=0;
   for(;;){
    const {value,done}=await lector.read();
    if(done)break;
    if(leidos+value.byteLength>max){control.abort();throw Error()}
    bytes.set(value,leidos);leidos+=value.byteLength;progreso?.(leidos)
   }
   if(n&&leidos!==max)throw Error();
   return bytes.subarray(0,leidos)
  }catch{throw Error(errorRed)}finally{clearTimeout(reloj)}
 }
 async function verificarHTML(bytes,d){
  exigir(bytes.length===d.bytes&&await hash(bytes)===d.sha256);
  const inicio=decodificar(bytes.subarray(0,256).slice(0,bytes.subarray(0,256).lastIndexOf(62)+1));
  exigir(inicio.includes('<meta name="taller-version" content="'+d.version+'">'))
 }
 async function obtener(oferta,progreso){
  const v=oferta.version;
  exigir(formato.test(v)&&mayor(v,versionEnUso));
  let indice;
  const contenido=await recibir(v,0,4096);
  try{indice=JSON.parse(decodificar(contenido))}catch{throw Error(firmaIncorrecta)}
  const d=await validarIndice(indice,v,oferta);
  const bytes=new Uint8Array(d.bytes);
  for(let i=0;i<d.partes.length;i++){
   const inicio=i*bloque;
   const b=await recibir(v,i+1,Math.min(bloque,d.bytes-inicio),leidos=>progreso?.({recibidos:inicio+leidos,total:d.bytes}));
   exigir(await hash(b)===d.partes[i]);
   bytes.set(b,inicio)
  }
  await verificarHTML(bytes,d);
  return {indice,archivo:new Blob([bytes],{type:'text/html'})}
 }
 // Solo un registro de control por ruta. Un cambio de estado nunca sustituye
 // la versión confirmada hasta que vuelve a responder la Sala con su partida.
 function transaccion(editar,fn){
  return new Promise((resolve,reject)=>{
   const fallo=()=>reject(Error(almacenamiento));
   let req,fallida=false;
   try{req=indexedDB.open('TallerSantiago.portatil.v1',1)}catch{return fallo()}
   req.onerror=req.onblocked=()=>{fallida=true;fallo()};
   req.onupgradeneeded=()=>req.result.createObjectStore('versiones');
   req.onsuccess=()=>{
    const bd=req.result;
    if(fallida){bd.close();return}
    try{
     const tx=bd.transaction('versiones',editar?'readwrite':'readonly',{durability:'strict'});
     const tabla=tx.objectStore('versiones'),peticion=tabla.get(ruta);
     let valor,error;
     tx.oncomplete=()=>resolve(valor);
     tx.onabort=()=>error?reject(error):fallo();
     peticion.onsuccess=()=>{
      try{
       const estado=peticion.result||{actual:null,anterior:null,pendiente:null};
       valor=fn(estado);
       if(editar)tabla.put(estado,ruta)
      }catch(e){error=e;tx.abort()}
     }
    }catch{fallo()}finally{bd.close()}
   }
  })
 }
 const versionDe=p=>p?.indice?.datos?.version;
 const claveBloqueo='TallerSantiago.actualizar:'+ruta;
 const exclusivo=fn=>navigator.locks.request(claveBloqueo,{ifAvailable:true},lock=>{
  exigir(lock,'Ya hay otra actualización en curso. Cierra las otras ventanas del taller.');
  return fn()
 });
 async function descargar(oferta,progreso,preparar){
  return exclusivo(async()=>{
   const paquete=await obtener(oferta,progreso);
   const marca=await preparar();
   try{
    await transaccion(true,e=>{
     exigir(!e.pendiente&&(!e.actual||versionDe(e.actual)===versionEnUso||!mayor(versionDe(e.actual),base)),almacenamiento);
     e.pendiente={paquete,marca,origen:versionEnUso,iniciando:false}
    })
   }catch(error){
    await window.respaldo.cerrar(marca);
    throw error
   }
  })
 }
 async function confirmar(v,marca){
  exigir(v===versionEnUso);
  if(!prueba)return false;
  exigir(marca&&marca===prueba);
  await transaccion(true,e=>{
   exigir(e.pendiente?.iniciando&&e.pendiente.marca===marca&&versionDe(e.pendiente.paquete)===v);
   e.anterior=e.actual;e.actual=e.pendiente.paquete;e.pendiente=null
  });
  clearTimeout(temporizador);prueba=null;
  return true
 }
 function fallar(){
  if(!prueba)return;
  clearTimeout(temporizador);
  // El indicador de arranque queda para que la siguiente carga revierta el intento.
  location.reload()
 }
 async function abrir(p){
  const v=versionDe(p);
  const d=await validarIndice(p.indice,v);
  exigir(p.archivo instanceof Blob&&p.archivo.size===d.bytes);
  const bytes=new Uint8Array(await p.archivo.arrayBuffer());
  await verificarHTML(bytes,d);
  const html=decodificar(bytes);
  exigir(html.includes('const clavePortatil='+JSON.stringify(clavePortatil)+';'));
  const doc=new DOMParser().parseFromString(html,'text/html');
  exigir(doc.querySelector('meta[name="taller-version"]')?.content===v&&
   doc.querySelectorAll('script[type="application/x-taller"]').length===3&&doc.getElementById('gestorPortatil'));
  doc.getElementById('gestorPortatil').remove();
  document.documentElement.replaceWith(document.adoptNode(doc.documentElement));
  versionEnUso=v
 }
 async function seleccionar(){
  const estado=await transaccion(false,e=>e);
  let pendiente=estado.pendiente;
  if(pendiente){
   if(!pendiente.iniciando&&mayor(versionDe(pendiente.paquete),base)){
    await transaccion(true,e=>{
     exigir(e.pendiente?.marca===pendiente.marca&&!e.pendiente.iniciando);
     e.pendiente.iniciando=true
    });
    try{
     await abrir(pendiente.paquete);
     prueba=pendiente.marca;
     temporizador=setTimeout(fallar,45000);
     return
    }catch{/* Firma o almacenamiento dañado. Volver a la copia anterior. */}
   }
   await transaccion(true,e=>{if(e.pendiente?.marca===pendiente.marca)e.pendiente=null})
  }
  for(const p of [estado.actual,estado.anterior]){
   if(!p||!mayor(versionDe(p),base))continue;
   try{
    await abrir(p);
    return
   }catch{
    await transaccion(true,e=>{
     if(versionDe(e.actual)===versionDe(p)){e.actual=e.anterior;e.anterior=null}
    })
   }
  }
 }
 function iniciar(){
  const guiones=Array.from(document.querySelectorAll('script[type="application/x-taller"]'));
  for(const guion of guiones){
   const script=document.createElement('script');
   script.text=guion.textContent;
   guion.replaceWith(script)
  }
 }
 if(!clavePortatil||location.protocol!=='file:'||location.hash.startsWith('#taller=')){iniciar();return}
 window.tallerPortatil=Object.freeze({descargar,confirmar,fallar});
 seleccionar().catch(()=>{/* Si el almacén falla, se puede jugar con la base local. */}).finally(iniciar)
})();
