'use strict';
// node verificar-capitulos.cjs <integrado.html> <informe.json>
// Aquí interesa la narrativa. Las actividades se completan con el ejemplo de
// autoría, su jugabilidad se verifica aparte desde los mandos de cada tablero.
const {ejecutar}=require('./verificar-misiones-tren.cjs');
async function recorrerCapitulos(){
  const resultados=[];
  let actual;
  function validar(ok,texto){if(!ok)throw Error(texto)}
  function ver(selector){
    const el=document.querySelector(selector);
    validar(el?.checkVisibility({checkVisibilityCSS:true,checkOpacity:true}),'Falta '+selector);
    const r=el.getBoundingClientRect();
    const y=Math.ceil(r.bottom+scrollY);
    actual.maxY=Math.max(actual.maxY,y);
    validar(r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth+1&&y<=innerHeight,'Fuera de pantalla '+selector+' '+y);
    actual.controles++;
    return el
  }
  function tocar(selector){
    const elemento=ver(selector);
    validar(!elemento.disabled,'Inactivo '+selector);
    elemento.click();actual.acciones++
  }
  function ficha(id){
    actual={id,controles:0,acciones:0,maxY:0,escenas:[],ok:false};
    resultados.push(actual)
  }
  const dibujos=new Map();
  function ilustracion(cap,op){
    const svg=ver('.historiaVisual>.escenaCapitulo');
    const id=op?.id||cap.id;
    validar(svg.dataset.capitulo===cap.id&&svg.dataset.opcion===(op?.id||''),'Escena equivocada en '+id);
    const nombre=cap.titulo+(op?' · '+op.boton:'');
    validar(svg.getAttribute('aria-label')===nombre&&svg.querySelector('title')?.textContent===nombre,'Falta identificar la escena '+id);
    const tema=svg.querySelector('.temaCapitulo');
    validar(tema,'Falta la ilustración de '+id);
    // El fondo, las vías que salen del marco y los metadatos no cuentan como ilustración.
    const marco=svg.getBoundingClientRect();
    const figuras=[...tema.querySelectorAll('rect,path,circle,ellipse,polygon,text')].filter(n=>n.checkVisibility({checkVisibilityCSS:true,checkOpacity:true}))
      .map(n=>n.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0&&r.left>=marco.left-1&&r.top>=marco.top-1&&r.right<=marco.right+1&&r.bottom<=marco.bottom+1);
    validar(figuras.length>=3,'Faltan figuras visibles en '+id);
    const ancho=Math.round(Math.max(...figuras.map(r=>r.right))-Math.min(...figuras.map(r=>r.left)));
    const alto=Math.round(Math.max(...figuras.map(r=>r.bottom))-Math.min(...figuras.map(r=>r.top)));
    validar(ancho>=marco.height*.5&&alto>=marco.height*.25,'Ilustración demasiado pequeña en '+id);
    const previo=dibujos.get(tema.innerHTML);
    validar(!previo||previo===id,'Mismo dibujo para '+previo+' y '+id);
    dibujos.set(tema.innerHTML,id);
    actual.escenas.push({id,figuras:figuras.length,ancho,alto})
  }
  try{
    for(const [i,cap] of capitulosLibro.entries()){
      const q=libro.elecciones[cap.id];
      ficha(cap.id+'-A');
      if(i===0){
        if(parent.estadoVozLibro())tocar('#vozLibro');
        validar(!parent.estadoVozLibro(),'No se silenció la voz');

        tocar('#irObra');
        tocar(historia==='tren'?'.radioCabina .radioTitulo button':'[data-mural=continuar]');
        ver('.portadaLibro')
      }
      validar(ver('.portadaLibro h1').textContent===cap.titulo,'Capítulo equivocado');
      validar(ver('.textoEscena').textContent.includes('Santiago'),'Falta su idea');
      ver('#dialogoLibro p');
      ilustracion(cap);
      if(q.bancos.length){
        const [x,y]=q.bancos;
        ver(`[data-banco="${y}"]`);
        tocar(`[data-banco="${x}"].primario`);
        for(const id of [x,y]){
          validar(actualLibro.id===retoCapitulo(id),'Encargo equivocado para '+cap.id);
          ver('.encargoReto');
          poner(actualLibro.solucion);
          validar(victoria&&partida.ganados.includes(actualLibro.id),'No se registró el acierto');
          ver('.ganaste b');
          ver('.ganaste '+(id.startsWith('R')?'.muestraSonido button':id.startsWith('L')?'.muestraFrase':'.muestraDibujo svg'));
          tocar('#avanzarReto')
        }
      }
      if(q.bancos.length){
        validar(ver('.misDosPiezas').children.length===2,'Falta un trabajo del taller');
        validar(ver('#dialogoLibro p').textContent===cap.regreso[1]&&ver('#dialogoLibro [data-personaje]').dataset.personaje===cap.regreso[0],'Falta la voz de regreso');
        if(cap.id==='CI04')validar(!document.querySelector('.gotaTaza'),'La taza reparada sigue goteando');
        if(historia==='tren'){tocar('.muestraSonido button');validar(document.querySelector('.muestraSonido .sonando'),'El ritmo no arrancó')}
      }
      if(cap.id==='CI12'){
        tocar('#rumboLibro .primario');
        tocar('[data-mural="tipo"][data-v="flor"]');
        const hoja=ver('#muralHoja'),r=hoja.getBoundingClientRect();
        const op={clientX:r.left+80,clientY:r.top+80,button:0,pointerId:1,bubbles:true};
        hoja.dispatchEvent(new PointerEvent('pointerdown',op));
        hoja.dispatchEvent(new PointerEvent('pointerup',op));
        validar(muralListo(),'Falta la flor');
        tocar('[data-mural="cerrar"]')
      }
      for(const [k,op] of q.opciones.entries()){
        if(k)ficha(op.id);
        if(q.bancos.length){
          const antes=partida.decisiones[cap.id];
          ver(`[data-eleccion="${op.id}"]`).dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'}));
          ilustracion(cap,op);
          validar(partida.decisiones[cap.id]===antes,'La vista previa modificó la partida');
        }else ilustracion(cap);
        tocar(`[data-eleccion="${op.id}"]`);
        validar(partida.decisiones[cap.id]===op.id,'Elección sin guardar');
        ilustracion(cap,op);
        validar(ver('.textoEscena').textContent.includes('Cuaderno de Santiago'),'Falta la pista hacia el siguiente capítulo');
        const texto=ver('#respuestaLibro').textContent;
        validar(ver('#dialogoLibro p').textContent===op.replica&&texto.includes(op.efecto),'Falta respuesta o consecuencia');
        validar(ver('#dialogoLibro [data-personaje]').dataset.personaje===op.voz,'Retrato distinto de la voz');
        validar(document.getElementById('rumboLibro').hidden,'La instrucción anterior sigue visible');
        validar(texto.includes('Elegiste')&&texto.includes(op.boton),'No se identifica la elección '+op.id);
        const avanzar=ver('#avanzarHistoria');
        if(i!==11)validar(avanzar.textContent.includes('Continuar'),'Falta Continuar en '+op.id);
        if(!k)tocar('.resultadoDecision .linea button:last-child');
        else tocar('#avanzarHistoria');
        actual.ok=true
      }
    }
    actual.ok=false;
    validar(resumenLibro().capitulos===12&&resumenLibro().retos===20,'Avance incorrecto');
    if(historia==='tren'){
      ver('#radioCierre');ver('.radioBtns .primario');
      validar(!document.querySelector('.radioLibroAbierto'),'La despedida se adelantó');
      tocar('#radioDesenlace');
      const limite=performance.now()+12000;
      while(!document.querySelector('.radioLibroAbierto')&&performance.now()<limite){
        await new Promise(resolver=>setTimeout(resolver,50))
      }
      validar(ver('#radioEstado').textContent==='Fin de la función','No terminó la función');
      const pagina=ver('.radioLibroAbierto');
      ver('.radioAbrazo');ver('.radioBrote .radioArbol');
      validar(pagina.textContent.includes('hoja de papel')&&pagina.textContent.includes('patio de la escuela'),'No se reflejó la señal o el destino');
      validar(ver('.radioFirma').textContent.includes('Vanessa y Santiago'),'Faltan las firmas');
      actual.estreno='Radio · hoja de papel y patio de la escuela'
    }else{
      ver('.muralPie');ver('.muralGaleria');
      for(const modo of ['CI12-B','CI12-A']){
        if(modo==='CI12-A')tocar('[data-mural="modo"][data-v="CI12-A"]');
        const regreso=ver('.muralRegreso');
        validar(regreso.querySelectorAll('.muralCarrera .perroHistoria').length===2,'Faltan los dos perros del mural');
        ver('.muralCarrera');ver('.muralRegreso [aria-label="Gabriela"]');
        validar(regreso.textContent.includes('bandera de rombos')&&regreso.textContent.includes('Santiago'),'Falta el regreso por la señal elegida');
        validar(regreso.textContent.includes(modo==='CI12-A'?'Gabriela abre el álbum':'Gabriela sigue con el dedo'),'Falta el cierre de '+modo);
        ver('.muralPie')
      }
      actual.estreno='Mural · calle y álbum'
    }
    tocar('#irGuion');
    validar(ver('.portadaLibro h1').textContent===capitulosLibro[11].titulo,'No regresó al último capítulo');
    ver('#avanzarHistoria');
    tocar('.barraLibro>button:first-child');
    const lab=parent.document.getElementById('lab');
    validar(parent.document.getElementById('game').hidden&&!lab.inert&&lab.checkVisibility(),'No volvió al laboratorio');
    actual.regreso='Mi misión y laboratorio';
    actual.ok=true
  }catch(error){actual.error=error.message}
  return resultados
}
ejecutar(recorrerCapitulos,['tren','tinta'],96).catch(e=>{console.error(e);process.exitCode=1});
