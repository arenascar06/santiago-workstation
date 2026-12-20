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
    actual={id,controles:0,acciones:0,maxY:0,ok:false};
    resultados.push(actual)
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
      const escena=ver('.historiaVisual>.paisaje').getBoundingClientRect();
      const perros=[...document.querySelectorAll('.historiaVisual .perroHistoria')];
      validar(perros.length===(historia==='tinta'?2:1),'Faltan perros');
      // El cable superior se extiende por fuera del paisaje. Mide el vehículo, sus ventanas y las ruedas.
      const vehiculo=historia==='tinta'?[...document.querySelectorAll('.historiaVisual .tranvia>rect,.historiaVisual .tranvia .rueda')]:[ver('.historiaVisual .locomotora')];
      if(historia==='tinta')validar(vehiculo.length===8,'Falta una pieza del tranvía');
      for(const figura of [...perros,...vehiculo]){
        const rect=figura.getBoundingClientRect();
        validar(rect.width>0&&rect.height>0&&rect.top>=escena.top-1&&rect.bottom<=escena.bottom+1&&rect.left>=escena.left&&rect.right<=escena.right,'Figura recortada en '+cap.id)
      }
      if(q.bancos.length){
        const [x,y]=q.bancos;
        ver(`[data-banco="${y}"]`);
        tocar(`[data-banco="${x}"].primario`);
        for(const id of [x,y]){
          validar(actualLibro.id.startsWith(id),'Taller equivocado');
          ver('.encargoReto');
          poner(actualLibro.solucion);
          validar(victoria&&partida.ganados.includes(actualLibro.id),'No se registró el acierto');
          ver('.ganaste b');
          tocar('#avanzarReto')
        }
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
        tocar(`[data-eleccion="${op.id}"]`);
        validar(partida.decisiones[cap.id]===op.id,'Elección sin guardar');
        validar(ver('.textoEscena').textContent.includes('Cuaderno de Santiago'),'Falta la pista hacia el siguiente capítulo');
        const texto=ver('#respuestaLibro').textContent;
        validar(texto.includes(op.replica)&&texto.includes(op.efecto),'Falta respuesta o consecuencia');
        ver('#avanzarHistoria');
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
      validar(pagina.textContent.includes('papel al viento')&&pagina.textContent.includes('patio de la escuela'),'No se reflejó la señal o el destino');
      validar(ver('.radioFirma').textContent.includes('Vanessa y Santiago'),'Faltan las firmas');
      actual.estreno='Radio · papel al viento y patio de la escuela'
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
