'use strict';
// node verify-chapters.cjs <bundle.html> <report.json>
// Focus on the narrative here. Complete activities using the author's reference
// solution. Separate tests exercise the controls of each board.
const {ejecutar:run}=require('./verify-missions-train.cjs');
async function traverseChapters(){
  const results=[];
  let current;
  function validate(ok,text){if(!ok)throw Error(text)}
  function see(selector){
    const el=document.querySelector(selector);
    validate(el?.checkVisibility({checkVisibilityCSS:true,checkOpacity:true}),'Falta '+selector);
    const r=el.getBoundingClientRect();
    const y=Math.ceil(r.bottom+scrollY);
    current.maxY=Math.max(current.maxY,y);
    validate(r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth+1&&y<=innerHeight,'Fuera de pantalla '+selector+' '+y);
    current.controles++;
    return el
  }
  function tap(selector){
    const element=see(selector);
    validate(!element.disabled,'Inactivo '+selector);
    element.click();current.acciones++
  }
  function sheetCard(id){
    current={id,controles:0,acciones:0,maxY:0,escenas:[],ok:false};
    results.push(current)
  }
  const drawings=new Map();
  function illustration(cap,op){
    const svg=see('.historiaVisual>.escenaCapitulo');
    const id=op?.id||cap.id;
    validate(svg.dataset.capitulo===cap.id&&svg.dataset.opcion===(op?.id||''),'Escena equivocada en '+id);
    const name=cap.titulo+(op?' · '+op.boton:'');
    validate(svg.getAttribute('aria-label')===name&&svg.querySelector('title')?.textContent===name,'Falta identificar la escena '+id);
    const theme=svg.querySelector('.temaCapitulo');
    validate(theme,'Falta la ilustración de '+id);
    // Exclude backgrounds, off-frame tracks and metadata from the illustration check.
    const frame=svg.getBoundingClientRect();
    const figures=[...theme.querySelectorAll('rect,path,circle,ellipse,polygon,text')].filter(n=>n.checkVisibility({checkVisibilityCSS:true,checkOpacity:true}))
      .map(n=>n.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0&&r.left>=frame.left-1&&r.top>=frame.top-1&&r.right<=frame.right+1&&r.bottom<=frame.bottom+1);
    validate(figures.length>=3,'Faltan figuras visibles en '+id);
    const width=Math.round(Math.max(...figures.map(r=>r.right))-Math.min(...figures.map(r=>r.left)));
    const height=Math.round(Math.max(...figures.map(r=>r.bottom))-Math.min(...figures.map(r=>r.top)));
    validate(width>=frame.height*.5&&height>=frame.height*.25,'Ilustración demasiado pequeña en '+id);
    const prior=drawings.get(theme.innerHTML);
    validate(!prior||prior===id,'Mismo dibujo para '+prior+' y '+id);
    drawings.set(theme.innerHTML,id);
    current.escenas.push({id,figuras:figures.length,ancho:width,alto:height})
  }
  try{
    for(const [i,cap] of chaptersBook.entries()){
      const q=book.elecciones[cap.id];
      sheetCard(cap.id+'-A');
      if(i===0){
        if(parent.bookVoiceState())tap('#vozLibro');
        validate(!parent.bookVoiceState(),'No se silenció la voz');

        tap('#irObra');
        tap(story==='tren'?'.radioCabina .radioTitulo button':'[data-mural=continuar]');
        see('.portadaLibro')
      }
      validate(see('.portadaLibro h1').textContent===cap.titulo,'Capítulo equivocado');
      validate(see('.textoEscena').textContent.includes('Santiago'),'Falta su idea');
      see('#dialogoLibro p');
      illustration(cap);
      if(q.bancos.length){
        const [x,y]=q.bancos;
        see(`[data-banco="${y}"]`);
        tap(`[data-banco="${x}"].primario`);
        for(const id of [x,y]){
          validate(currentBook.id===challengeChapter(id),'Encargo equivocado para '+cap.id);
          see('.encargoReto');
          setValue(currentBook.solucion);
          validate(victory&&gameSave.ganados.includes(currentBook.id),'No se registró el acierto');
          see('.ganaste b');
          see('.ganaste '+(id.startsWith('R')?'.muestraSonido button':id.startsWith('L')?'.muestraFrase':'.muestraDibujo svg'));
          tap('#avanzarReto')
        }
      }
      if(q.bancos.length){
        validate(see('.misDosPiezas').children.length===2,'Falta un trabajo del taller');
        validate(see('#dialogoLibro p').textContent===cap.regreso[1]&&see('#dialogoLibro [data-personaje]').dataset.personaje===cap.regreso[0],'Falta la voz de regreso');
        if(cap.id==='CI04')validate(!document.querySelector('.gotaTaza'),'La taza reparada sigue goteando');
        if(story==='tren'){tap('.muestraSonido button');validate(document.querySelector('.muestraSonido .sonando'),'El ritmo no arrancó')}
      }
      if(cap.id==='CI12'){
        tap('#rumboLibro .primario');
        tap('[data-mural="tipo"][data-v="flor"]');
        const sheet=see('#muralHoja'),r=sheet.getBoundingClientRect();
        const op={clientX:r.left+80,clientY:r.top+80,button:0,pointerId:1,bubbles:true};
        sheet.dispatchEvent(new PointerEvent('pointerdown',op));
        sheet.dispatchEvent(new PointerEvent('pointerup',op));
        validate(muralReady(),'Falta la flor');
        tap('[data-mural="cerrar"]')
      }
      for(const [k,op] of q.opciones.entries()){
        if(k)sheetCard(op.id);
        if(q.bancos.length){
          const before=gameSave.decisiones[cap.id];
          see(`[data-eleccion="${op.id}"]`).dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'}));
          illustration(cap,op);
          validate(gameSave.decisiones[cap.id]===before,'La vista previa modificó la partida');
        }else illustration(cap);
        tap(`[data-eleccion="${op.id}"]`);
        validate(gameSave.decisiones[cap.id]===op.id,'Elección sin guardar');
        illustration(cap,op);
        validate(see('.textoEscena').textContent.includes('Cuaderno de Santiago'),'Falta la pista hacia el siguiente capítulo');
        const text=see('#respuestaLibro').textContent;
        validate(see('#dialogoLibro p').textContent===op.replica&&text.includes(op.efecto),'Falta respuesta o consecuencia');
        validate(see('#dialogoLibro [data-personaje]').dataset.personaje===op.voz,'Retrato distinto de la voz');
        validate(document.getElementById('rumboLibro').hidden,'La instrucción anterior sigue visible');
        validate(text.includes('Elegiste')&&text.includes(op.boton),'No se identifica la elección '+op.id);
        const localAdvance=see('#avanzarHistoria');
        if(i!==11)validate(localAdvance.textContent.includes('Continuar'),'Falta Continuar en '+op.id);
        if(!k)tap('.resultadoDecision .linea button:last-child');
        else tap('#avanzarHistoria');
        current.ok=true
      }
    }
    current.ok=false;
    validate(summaryBook().capitulos===12&&summaryBook().retos===20,'Avance incorrecto');
    if(story==='tren'){
      see('#radioCierre');see('.radioBtns .primario');
      validate(!document.querySelector('.radioLibroAbierto'),'La despedida se adelantó');
      tap('#radioDesenlace');
      const limit=performance.now()+12000;
      while(!document.querySelector('.radioLibroAbierto')&&performance.now()<limit){
        await new Promise(solve=>setTimeout(solve,50))
      }
      validate(see('#radioEstado').textContent==='Fin de la función','No terminó la función');
      const pageData=see('.radioLibroAbierto');
      see('.radioAbrazo');see('.radioBrote .radioArbol');
      validate(pageData.textContent.includes('hoja de papel')&&pageData.textContent.includes('patio de la escuela'),'No se reflejó la señal o el destino');
      validate(see('.radioFirma').textContent.includes('Vanessa y Santiago'),'Faltan las firmas');
      current.estreno='Radio · hoja de papel y patio de la escuela'
    }else{
      see('.muralPie');see('.muralGaleria');
      for(const mode of ['CI12-B','CI12-A']){
        if(mode==='CI12-A')tap('[data-mural="modo"][data-v="CI12-A"]');
        const returnTrip=see('.muralRegreso');
        validate(returnTrip.querySelectorAll('.muralCarrera .perroHistoria').length===2,'Faltan los dos perros del mural');
        see('.muralCarrera');see('.muralRegreso [aria-label="Gabriela"]');
        validate(returnTrip.textContent.includes('bandera de rombos')&&returnTrip.textContent.includes('Santiago'),'Falta el regreso por la señal elegida');
        validate(returnTrip.textContent.includes(mode==='CI12-A'?'Gabriela abre el álbum':'Gabriela sigue con el dedo'),'Falta el cierre de '+mode);
        see('.muralPie')
      }
      current.estreno='Mural · calle y álbum'
    }
    tap('#irGuion');
    validate(see('.portadaLibro h1').textContent===chaptersBook[11].titulo,'No regresó al último capítulo');
    see('#avanzarHistoria');
    tap('.barraLibro>button:first-child');
    const lab=parent.document.getElementById('lab');
    validate(parent.document.getElementById('game').hidden&&!lab.inert&&lab.checkVisibility(),'No volvió al laboratorio');
    current.regreso='Mi misión y laboratorio';
    current.ok=true
  }catch(error){current.error=error.message}
  return results
}
run(traverseChapters,['tren','tinta'],96).catch(e=>{console.error(e);process.exitCode=1});
