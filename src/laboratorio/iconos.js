// Pictogramas del taller. Cada documento administra únicamente sus propios botones.
;(()=>{
 'use strict';
 if(document.getElementById('iconosSantiago'))return;
 const ns='http://www.w3.org/2000/svg';
 const dibujos={
  guardar:'M4 3h12l5 5v13H3V3h1M7 3v6h9V3M7 21v-8h10v8M14 5v2',
  inicio:'M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9',
  volver:'M10 5 3 12l7 7M4 12h17',
  seguir:'M14 5l7 7-7 7M3 12h17',
  recorrido:'M5 8a3 3 0 1 0 0-6 3 3 0 1 0 0 6Zm14 14a3 3 0 1 0 0-6 3 3 0 1 0 0 6ZM8 5h9a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h9',
  mapa:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2ZM9 3v15M15 6v15',
  mision:'M5 22V3m0 1q4-3 8 0t8 0v10q-4 3-8 0t-8 0',
  control:'M2 4h20v13H2ZM12 17v4M7 21h10M5 13l4-5 4 4 5-6',
  premio:'M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2v2q0 5 5 5M18 5h4v2q0 5-5 5M12 14v6M7 21h10',
  voz:'M10 4 5 9H2v6h3l5 5ZM14 8q5 4 0 8M18 4q8 8 0 16',
  silencio:'M10 4 5 9H2v6h3l5 5ZM15 9l6 6m0-6-6 6',
  pista:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4M12 17v-6l-2-2m2 2 2-2',
  ayuda:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9a3 3 0 0 1 6 0c0 2-3 2-3 5m0 3h.1',
  ejemplo:'M3 5h18v14H3ZM10 8l5 4-5 4Z',
  foto:'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0M18 10h.1',
  hoja:'M5 3h9l5 5v13H5ZM14 3v6h5M8 13h8M8 17h6',
  libro:'M2 4q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1ZM12 5v15',
  carta:'M2 5h20v14H2ZM3 6l9 8 9-8M3 18l6-6M21 18l-6-6',
  abrir:'M3 19V4h7l2 3h8v4M3 19l4-8h15l-4 8Z',
  probar:'M6 3v18l14-9Z',
  pausa:'M6 4h3v16H6ZM15 4h3v16h-3Z',
  paso:'M4 5v14l11-7ZM19 5v14',
  reiniciar:'M3 5v6h6M3 10a9 9 0 1 1 2 8',
  rehacer:'M15 5l6 6-6 6M21 11H10a7 7 0 0 0-7 7',
  deshacer:'M9 5l-6 6 6 6M3 11h11a7 7 0 0 1 7 7',
  quitar:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  copiar:'M9 9h12v12H9ZM5 15H3V3h12v2',
  cerrar:'M5 5l14 14M5 19 19 5',
  elegir:'M3 12l6 6L21 5',
  cambiar:'M3 7h18l-4-4M21 17H3l4 4',
  verificar:'M16 10a6 6 0 1 1-12 0 6 6 0 1 1 12 0ZM15 15l6 6',
  construir:'M13 5l-3-3a6 6 0 0 0-6 8l8 8 4-4-8-8M12 18l3 3 6-6-3-3-6 6',
  auto:'M3 16V9l3-5h12l3 5v7ZM3 9h18M6 12h2m8 0h2M5 16v3h3v-3m8 0v3h3v-3',
  avion:'M2 10h7l6-8h3l-2 8h4q4 2 0 4h-4l2 8h-3l-6-8H2l2-2Z',
  musica:'M9 17V6l11-3v12M9 10l11-3M9 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0m11-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  dibujo:'M4 15 16 3l5 5L9 20l-6 1ZM14 5l5 5M4 15l5 5',
  ver:'M2 12q10-16 20 0-10 16-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  tiempo:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l4 3'
 };
 const reglas=[
  ['guardar',/^(guardar|guardado|mis planos|reemplazar|sobrescribir|actualizar diseno)/],
  ['silencio',/^(voz|sonido|efectos|audio|oir).*(apagado|no\b|silencio|desactivad)/],
  ['voz',/^(voz|sonido|efectos|audio|howard|oir|escuchar|hablar|silenciar|leer en voz|repetir voz)/],
  ['recorrido',/^mi recorrido/],
  ['mapa',/^(mapa|plaza|ver las cinco salas|elegir zona|mis aventuras|ver casos|juegos|otras salas)/],
  ['control',/^(sala de control|tablero|resultado|estadisticas|mi avance)/],
  ['mision',/^(misiones|mi mision|primera mision|retomar|contratos|santiago|carreras|expedicion|otros? retos?|otra mision|retos|casos|desafios|ver capitulo|ver mis luces|ver las luces|todos\b)/],
  ['inicio',/^(inicio|taller|laboratorio|garaje|ir al taller|volver al laboratorio|volver al taller|menu|juego clasico|regresar al taller)/],
  ['volver',/^(volver|regresar|atras|antes|anterior|salir|paso anterior|capitulo anterior|reto anterior)/],
  ['seguir',/^(siguiente|entrar|paso siguiente|despues|continuar|omitir|seguir|avanzar|ir a|empezar|comenzar|saltar|acelerar|desde el inicio)/],
  ['premio',/^(logros|premios|sellos|insignias|sellar mi patente|estrenar|preparar estreno)/],
  ['foto',/^(fotos?|tomar foto|album|archivo de imagenes|capturar)/],
  ['ejemplo',/^(ejemplo|ver (un )?ejemplo|demostracion|mostrar ejemplo|ver demo)/],
  ['pista',/^(pistas?|dame una pista|otra pista|ver pista|que me falta|crear una idea|otra idea)/],
  ['ayuda',/^(ayuda|como|instrucciones|guia|reglas)/],
  ['carta',/^(cartas?|mis cartas|la primera carta|abrir la carta)/],
  ['libro',/^(diario|releer|leer|investigar en el diario|llevar al diario|biblioteca|recuerdos|historia)/],
  ['hoja',/^(plantillas|planos|nueva nota|crear|nuevo|disenos|patentes)/],
  ['auto',/^(mis autos|autos|conducir)/],
  ['avion',/^(mis aviones|volar|probar vuelo|despegar|pruebas? de vuelo)/],
  ['pausa',/^(pausa|detener|parar|frenar)/],
  ['paso',/^paso/],
  ['rehacer',/^rehacer/],
  ['deshacer',/^deshacer/],
  ['reiniciar',/^(reiniciar|reinicio|repetir|recuperar|restaurar|al inicio|si, recuperar|girar|reintentar|otra vez|combinar de nuevo)/],
  ['quitar',/^(borrar|quitar|vaciar|eliminar|desmontar|limpiar|si, borrar|separar piezas)/],
  ['copiar',/^(copiar|duplicar)/],
  ['cerrar',/^(cerrar|cancelar|descartar)/],
  ['elegir',/^(elegir|confirmar|aceptar|listo|usar|seleccionar|aplicar|colocar la tarjeta|entregar|si\b)/],
  ['cambiar',/^(cambiar|mover vista|intercambiar|mezclar)/],
  ['verificar',/^(revisar|comprobar|inspeccionar|buscar|explorar|comparar)/],
  ['abrir',/^(abrir|cargar|importar)/],
  ['construir',/^(armar|construir|montar|editar|disenar|mi invento|mi obra|probar otra idea)/],
  ['musica',/^(canciones|tocar el tambor|musica|preescucha|mi motivo|motivo de muestra)/],
  ['dibujo',/^(dibujar|dos paginas|un mural|mostrar mural|ver mural)/],
  ['probar',/^(probar|ensayar|ver recorrido|proyectar|animar|animaciones|reproducir|iniciar|solo esta marca|simular|encender)/],
  ['ver',/^(ver |mostrar |ocultar |ampliar |vista |detalle)/],
  ['tiempo',/^(tiempo|ritmo|aplazar|velocidad)/]
 ];

 const hoja=document.createElement('style');
 hoja.id='iconosSantiago';
 hoja.textContent='button>svg[data-icono]{display:inline-block!important;position:static!important;width:1em!important;height:1em!important;vertical-align:-.16em;margin:0 .29em 0 0;flex:none;pointer-events:none!important;color:inherit;transform:none}';
 document.head.append(hoja);
 const excluidos='[role="grid"],[role="gridcell"],[data-celda],[data-x],[data-col],[data-pos],[data-mando],[data-color],[data-viaje],.mapa,.pieza,.casilla,.celda,.puerta,#estaciones,[draggable="true"]';
 const pendientes=new Set();
 let turno;
 const visibles=typeof ResizeObserver==='undefined'?null:new ResizeObserver(cambios=>{
  for(const {target,contentRect} of cambios)if(contentRect.width){
   visibles.unobserve(target);agregar(target)
  }
 });
 function tipo(b){
  const t=b.textContent.trim();
  if(!t||t.length>70||/^[♫✦✎▦↻↺↶↷⏸▶▷◀Ⅱ]/.test(t)||b.closest(excluidos)||b.querySelector('img,canvas,picture,svg:not([data-icono]),[role="img"]'))return;
  const nombre=t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^[^a-z0-9]+/,'');
  return reglas.find(([,patron])=>patron.test(nombre))?.[0]
 }
 function crear(nombre){
  const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.setAttribute('data-icono',nombre);svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','1em');svg.setAttribute('height','1em');path.setAttribute('d',dibujos[nombre]);path.setAttribute('stroke','currentColor');
  path.setAttribute('stroke-width','2.2');path.setAttribute('fill','none');path.setAttribute('stroke-linecap','round');
  path.setAttribute('stroke-linejoin','round');svg.append(path);return svg
 }
 for(const cabecera of document.querySelectorAll('header')){
  const volver=cabecera.querySelector('#home,#volver,#inicio,#back,a[href="#"],button[onclick="volverTaller()"]');
  if(!volver)continue;
  cabecera.classList.add('barraTaller');volver.classList.add('regresoTaller');
  if(volver.tagName==='A'){
   volver.querySelector('svg')?.remove();
   volver.prepend(crear(volver.textContent.includes('laboratorio')?'inicio':'volver'))
  }
 }
 function desborda(n){return n.scrollWidth>n.clientWidth+2||n.scrollHeight>n.clientHeight+2}
 function pintar(){
  turno=0;const nuevos=[];
  for(const b of pendientes){
   if(!b.isConnected)continue;
   const previo=b.querySelector(':scope > svg[data-icono]'),nombre=tipo(b);
   if(previo&&previo.getAttribute('data-icono')===nombre)continue;
   previo?.remove();
   if(!nombre)continue;
   if(!b.clientWidth){visibles?.observe(b);continue}
   if(getComputedStyle(b).backgroundImage.includes('url('))continue;
   const grupo=b.parentElement;
   nuevos.push({b,grupo,alto:b.clientHeight,fila:grupo.clientHeight,ajustado:desborda(grupo),svg:crear(nombre)})
  }
  pendientes.clear();
  // Medir después de insertar todo el lote mantiene intactas las barras que ya están llenas.
  for(const item of nuevos)item.b.prepend(item.svg);
  const noCabe=({b,grupo,alto,fila,ajustado})=>desborda(b)||b.clientHeight>alto+4||grupo.clientHeight>fila+5||(!ajustado&&desborda(grupo));
  const sobran=nuevos.filter(noCabe);
  for(const {svg} of sobran)if(svg.getAttribute('data-icono')!=='guardar')svg.remove();
  for(const {svg} of sobran.filter(item=>item.svg.isConnected&&noCabe(item)))svg.remove()
 }
 function agregar(b){
  pendientes.add(b);
  if(!turno)turno=requestAnimationFrame(pintar)
 }
 function recorrer(n){
  if(n.nodeType!==1||n.namespaceURI===ns)return;
  if(n.tagName==='BUTTON')agregar(n);
  else n.querySelectorAll('button').forEach(agregar)
 }
 new MutationObserver(cambios=>{
  for(const cambio of cambios){
   const n=cambio.target;
   if(n.namespaceURI===ns)continue;
   if(cambio.type==='childList'&&cambio.addedNodes.length+cambio.removedNodes.length===1&&(cambio.addedNodes[0]||cambio.removedNodes[0])?.matches?.('svg[data-icono]'))continue;
   const b=(n.nodeType===1?n:n.parentElement)?.closest('button');
   if(b)agregar(b);
   else for(const hijo of cambio.addedNodes)recorrer(hijo)
  }
 }).observe(document.body,{childList:true,characterData:true,subtree:true});
 let ajuste;
 window.addEventListener('resize',()=>{
  clearTimeout(ajuste);ajuste=setTimeout(()=>{
   document.querySelectorAll('button > svg[data-icono]').forEach(n=>n.remove());
   recorrer(document.body)
  },140)
 });
 recorrer(document.body)
})();
