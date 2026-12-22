// node src/i18n/test-presentation.cjs [--edge]
'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(require.resolve('./presentation.js'),'utf8');
const dictionary = {
 'Guardar':'Save', 'Abrir':'Open', 'Elige una misión':'Choose a mission', 'Hola':'Hello',
 'Hoy':'Today', 'Mi invento':'My invention', 'Cambiar':'Change', 'Atrás':'Back',
 'Ir a {0}':'Go to {0}', 'Capítulo {0} de {1}':'Chapter {0} of {1}',
 'De {0} a {1}':'To {1} from {0}', 'Has ganado {0} puntos.':'You earned {0} points.',
 'Paso {0}':'Step {0}', 'Paso {0} de {1}':'Step {0} of {1}',
 'Elige una misión · Hoy':'Choose today’s mission', 'Tu nombre':'Your name',
 'Dibujo':'Drawing', 'Guardar y salir':'Save and exit', 'Guardado en Mis autos':'Saved in My cars',
 '{0} de {1}':'{0} of {1}', '{0} DE {1}':'{0} OF {1}',
 '{0} en {1}':'{0} in {1}', 'Luces en el mural':'Lights on the mural',
 'EL CIELO DE BOLSILLO':'A POCKETFUL OF SKY', 'UNA CARTA PARA TI':'A LETTER FOR YOU',
 'EL TREN DE PAPEL':'THE PAPER TRAIN', 'LA CIUDAD DE TINTA':'THE INK CITY',
 'Escuela en el bosque':'School in the woods', '{0} · Pista {1}':'{0} · Hint {1}',
 'Pista de pruebas':'Test track', 'Sigue.':'Continue.', 'Estás en el bosque.':'You’re in the woods.',
 'Ronda {0}':'Round', 'Claro {0}':'Clear {1}',
 'A02-01':'Never translate an identifier', 'Pista (A) + {0}':'Track (A) + {0}'
};

function unit() {
 const document = {documentElement:{nodeType:1, matches:()=>false, hasAttributes:()=>false}};
 class MutationObserver {observe() {} disconnect() {}}
 class Canvas {
  fillText(...args) { this.args = args; }
  strokeText(...args) { this.args = args; }
  measureText(text) { return {width:text.length}; }
 }
 const window = {CanvasRenderingContext2D:Canvas};
 vm.runInNewContext(source,{window,document,MutationObserver});
 const t = window.installTranslations({locale:'en-US',dictionary});
 assert.equal(t,window.translateText);
 assert.equal(document.documentElement.lang,'en-US');
 for (const [input,expected] of [
  [' \tGuardar\n',' \tSave\n'],['Guardar y salir','Save and exit'],
  ['Elige una misión · Hoy','Choose today’s mission'],['Elige una   misión','Choose a mission'],
  ['Capítulo 5 de 12','Chapter 5 of 12'],['De Abrir a Guardar','To Save from Open'],
  ['Paso 4 de 10','Step 4 of 10'],['Ir a Estación 35','Go to Estación 35'],
  ['Has ganado 21 puntos. ¡Hola!','You earned 21 points. Hello!'],
  ['✓ Atrás · 2 / 3','✓ Back · 2 / 3'],['Pista (A) + 3','Track (A) + 3'],
  ['Hoy · lunes, 21 de diciembre de 2026','Today · Monday, December 21, 2026'],
  ['Dibujo · Luces en el mural · A10-01','Drawing · Lights on the mural · A10-01'],
  ['M08-07 · Pista de pruebas','M08-07 · Test track'],
  ['7. Escuela en el bosque','7. School in the woods'],
  ['✓ Escuela en el bosque','✓ School in the woods'],
  ['«Escuela en el bosque»','“School in the woods”'],
  ['Estás en el bosque. Sigue.','You’re in the woods. Continue.'],
  ['3 DE 5','3 OF 5'],
  ['EL CIELO DE BOLSILLO　·　UNA CARTA PARA TI','A POCKETFUL OF SKY　·　A LETTER FOR YOU'],
  ['VANESSA · EL TREN DE PAPEL','VANESSA · THE PAPER TRAIN'],
  ['GABRIELA · LA CIUDAD DE TINTA','GABRIELA · THE INK CITY'],
  ['3 de 5','3 of 5'],['Ronda 10','Ronda 10'],['Claro 95','Claro 95'],
  ['A02-01','A02-01'],['https://example.org/Guardar','https://example.org/Guardar'],
  ['Texto desconocido','Texto desconocido'],['toString','toString'],[17,17],[null,null]
 ]) assert.equal(t(input),expected,String(input));
 const canvas = new Canvas();
 canvas.fillText('Guardar',1,2,300);
 assert.deepEqual(canvas.args,['Save',1,2,300]);
 canvas.strokeText('Paso 3',20,40);
 assert.deepEqual(canvas.args,['Step 3',20,40]);
 assert.equal(canvas.measureText('Guardar').width,4);
 const pt = window.installTranslations({locale:'pt-BR',dictionary:{'Guardar':'Salvar'}});
 assert.equal(pt('lunes, 21 de diciembre de 2026'),'segunda-feira, 21 de dezembro de 2026');
 assert.equal(canvas.measureText('Guardar').width,6);
 // Test composed instructions against the same catalogs that ship with the game.
 for (const [locale,less,more,restore,dater] of [
  ['en-US','Pull a little less rope.','Pull a little more rope.','Restore your previous saved game?','Restore your saved game from December 22, 2026'],
  ['pt-BR','Puxe um pouco menos a corda.','Puxe um pouco mais a corda.','Restaurar a partida anterior?','Restaurar a partida salva em 22 de dezembro de 2026']
 ]) {
  const tr = window.installTranslations({locale,dictionary:require('../../locales/'+locale+'/messages.json')});
  assert.ok(tr('La caja subió 5 cm. Se pasó por 2 cm. Tira menos de la cuerda.').endsWith(less));
  assert.ok(tr('La caja subió 4 cm. Le faltaron 2 cm. Tira más de la cuerda.').endsWith(more));
  assert.equal(tr('¿Recuperar tu partida anterior?'),restore);
  assert.ok(tr('¿Recuperar tu partida del 22 de diciembre de 2026, 16:30?').startsWith(dater));
 }
 const es = window.installTranslations({locale:'es-419',dictionary});
 assert.equal(es('Guardar'),'Guardar');
 assert.equal(canvas.measureText('Guardar').width,7);
 console.log('Presentation · source strings, placeholders, dates, identifiers and canvas passed.');
}

async function edge() {
 const {chromium} = require(process.env.PW_PATH || 'playwright');
 const browser = await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH || undefined,headless:true});
 try {
  const page = await browser.newPage({offline:true});
  const failures = [];
  page.on('pageerror',error => failures.push(error.message));
  await page.setContent('<html lang="es"><head><title>Dibujo</title></head><body>'+
   '<button id="save" aria-label="Guardar" title="Guardar" data-id="Guardar"> Guardar </button>'+
   '<label>Abrir<input id="name" placeholder="Tu nombre" value="Guardar"></label>'+
   '<input id="action" type="button" value="Guardar"><textarea placeholder="Tu nombre">Guardar</textarea>'+
   '<select><option>Guardar</option><option value="code">Abrir</option></select>'+
   '<div class="cert"><span class="note">Guardar</span></div>'+
   '<div class="slot"><strong>1 · Guardar</strong><button data-act="leer0">Abrir</button></div>'+
   '<div id="slots"><div class="model"><b>1 · Guardar</b><button data-load="0">Abrir</button></div></div>'+
   '<p translate="no"><b>Guardar</b></p><p contenteditable="true">Guardar</p>'+
   '<script id="raw" type="application/json">"Guardar"</script>'+
   '<div id="dynamic"></div><iframe></iframe></body></html>');
  await page.addScriptTag({content:source});
  await page.evaluate(dictionary=>window.installTranslations({locale:'en-US',dictionary}) && true,dictionary);
  const read = selector=>page.locator(selector).textContent();
  assert.equal(await page.title(),'Drawing');
  assert.equal(await read('#save'),' Save ');
  assert.equal(await page.locator('#save').getAttribute('title'),'Save');
  assert.equal(await page.locator('#save').getAttribute('aria-label'),'Save');
  assert.equal(await page.locator('#save').getAttribute('data-id'),'Guardar');
  assert.equal(await page.locator('#action').inputValue(),'Save');
  assert.equal(await page.locator('select').inputValue(),'Guardar');
  assert.equal(await read('select option:first-child'),'Save');
  for (const selector of ['#name','textarea']) {
   assert.equal(await page.locator(selector).getAttribute('placeholder'),'Your name');
   assert.equal(await page.locator(selector).inputValue(),'Guardar');
  }
  assert.equal(await read('#raw'),'"Guardar"');
  for (const selector of ['.note','[translate="no"]','[contenteditable]']) assert.equal(await read(selector),'Guardar');
  for (const selector of ['.slot strong','#slots b']) assert.equal(await read(selector),'1 · Guardar');
  await page.evaluate(()=>{
   const area = document.getElementById('dynamic');
   area.innerHTML = '<button aria-label="Guardar">Paso 2 de 4</button><i>Hoy</i>';
   document.querySelector('#save').firstChild.data = 'Abrir';
   document.querySelector('#save').title = 'Cambiar';
   document.querySelector('textarea').value = 'Abrir';
  });
  assert.equal(await read('#dynamic button'),'Step 2 of 4');
  assert.equal(await read('#dynamic i'),'Today');
  assert.equal(await read('#save'),'Open');
  assert.equal(await page.locator('#save').getAttribute('title'),'Change');
  assert.equal(await page.locator('#save').evaluate(button=>window.sourceText(button)),'Abrir');
  const frame = page.frames()[1];
  await frame.addScriptTag({content:source});
  await frame.evaluate(()=>{
   window.installTranslations({locale:'en-US',translate:parent.translateText});
   document.body.append('Capítulo 1 de 12');
  });
  assert.equal(await frame.locator('body').textContent(),'Chapter 1 of 12');
  await page.evaluate(()=>{ window.installTranslations({locale:'es-419'}); });
  assert.equal(await read('#save'),'Abrir');
  assert.equal(await read('#dynamic button'),'Paso 2 de 4');
  assert.equal(await page.locator('textarea').inputValue(),'Abrir');
  assert.equal(await page.locator('#action').inputValue(),'Guardar');
  assert.deepEqual(failures,[]);
  console.log('Presentation · Edge DOM, frames, labels, player text and language switching passed.');
 } finally {
  await browser.close();
 }
}

unit();
if (process.argv.includes('--edge')) edge().catch(error=>{console.error(error);process.exitCode=1});
