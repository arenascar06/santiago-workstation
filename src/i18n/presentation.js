// Display only. The game keeps Spanish values in its models, saved data and assets.
(() => {
 'use strict';
 const identity = text => text;
 const placeholders = /\{(\d+)\}/g;
 const words = /[\p{L}]+/gu;
 const spanishMonths = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');
 const longDate = /^(?:(lunes|martes|miércoles|jueves|viernes|sábado|domingo),?\s+)?(\d{1,2}) de ([a-z]+) de (\d{4})(?:,?\s+(\d{1,2}):(\d{2}))?$/i;

 function formatDate(text, locale) {
  const match = longDate.exec(text);
  if (!match) return;
  const [,weekday,day,name,year,hour,minute] = match;
  const month = spanishMonths.indexOf(name.toLowerCase());
  const date = new Date(+year, month, +day, +(hour || 0), +(minute || 0));
  if (month < 0 || date.getMonth() !== month || date.getDate() !== +day) return;
  const options = {day:'numeric', month:'long', year:'numeric'};
  if (weekday) options.weekday = 'long';
  if (hour) Object.assign(options, {hour:'numeric', minute:'2-digit'});
  return new Intl.DateTimeFormat(locale, options).format(date);
 }

 // Index templates once, by a literal word. Do not turn catalog entries into regular
 // expressions. Matching literal gaps is bounded even with many variable parts.
 function indexTemplates(dictionary) {
  const templates = new Map();
  for (const key of Object.keys(dictionary)) {
   if (!key.includes('{') || typeof dictionary[key] !== 'string') continue;
   const parts = key.split(placeholders);
   if (parts.length < 3 || parts.some((p,i) => i > 0 && i < parts.length-1 && i%2 === 0 && !p)) continue;
   const expected = new Set(key.match(placeholders));
   const actual = new Set(dictionary[key].match(placeholders));
   if (expected.size !== actual.size || [...expected].some(tag=>!actual.has(tag))) continue;
   const literal = key.replace(placeholders, ' ');
   const anchor = (literal.match(words) || []).sort((a,b) => b.length-a.length)[0];
   if (!anchor) continue;
   if (!templates.has(anchor)) templates.set(anchor, []);
   const counter = /\{\d+\} de \{\d+\}/i.test(key);
   templates.get(anchor).push({parts,counter,target:dictionary[key],score:literal.trim().length});
  }
  return templates;
 }

 function capture(text, parts, lookup) {
  if (!text.startsWith(parts[0]) || !text.endsWith(parts.at(-1))) return;
  const values = Object.create(null);
  let start = parts[0].length;
  for (let i=1; i<parts.length; i+=2) {
   const gap = parts[i+1];
   const end = i+2 === parts.length ? text.length-gap.length : text.indexOf(gap, start+1);
   if (end <= start) return;
   const value = text.slice(start,end);
   // A value belongs to one label. Never swallow a neighboring title or mission ID.
   if (/[·•|]/.test(value) || (/[.!?…]\s/.test(value) && !lookup(value))) return;
   const key = parts[i];
   if (Object.hasOwn(values,key) && values[key] !== value) return;
   values[key] = value;
   start = end+gap.length;
  }
  return values;
 }

 function createTranslator(locale, dictionary) {
  const templates = indexTemplates(dictionary);
  const cache = new Map();
  const lookup = text => Object.hasOwn(dictionary,text) && typeof dictionary[text] === 'string'
   ? dictionary[text] : undefined;

  function interpolate(text, depth) {
   let best, args;
   for (const word of new Set(text.match(words))) {
    const candidates = templates.get(word);
    if (!candidates) continue;
    for (const candidate of candidates) {
     if (best && best.score >= candidate.score) continue;
     // A generic counter must not match dates or titles like «El tren de papel».
     if (candidate.counter && !/\d de \d/i.test(text)) continue;
     const values = capture(text, candidate.parts, lookup);
     if (!values) continue;
     best = candidate;
     args = values;
    }
   }
   if (!best) return;
   return best.target.replace(placeholders, (_,key) => translate(args[key],depth+1));
  }

  function fragment(text, depth) {
   const normalized = text.replace(/\s+/g,' ');
   const whole = lookup(text) ?? lookup(normalized);
   if (whole !== undefined) return whole;
   if (depth >= 5 || !/[a-záéíóúñü]/i.test(text)) return text;
   if (text.includes(' de ')) {
    const date = formatDate(normalized,locale);
    if (date) return date;
   }
   // Preserve authored labels after a number, challenge ID or checklist symbol.
   const label = /^((?:[A-Z]\d+-\d+|\d+) · |\d+\. |[○✓★▷→←] )(.+)$/.exec(normalized);
   if (label && lookup(label[2]) !== undefined) return label[1] + lookup(label[2]);
   // Keep quoted narration and complete catalog sentences together, even when
   // a screen appends a separate button instruction to the same text node.
   if (text.startsWith('«') && text.endsWith('»')) return '“' + translate(text.slice(1,-1),depth+1) + '”';
   for (const boundary of normalized.matchAll(/[.!?…] /g)) {
    const end = boundary.index+1;
    const last = lookup(normalized.slice(end+1));
    if (last !== undefined) return translate(normalized.slice(0,end),depth+1) + ' ' + last;
   }
   if (templates.size) {
    const message = interpolate(normalized,depth);
    if (message !== undefined) return message;
   }
   // Composite controls, counters and sentences often share one text node.
   const pieces = text.split(/(\s*[·•|→]\s*|\r?\n+|(?<=[.!?…])\s+|[:;]\s+)/);
   if (pieces.length > 1) {
    return pieces.map((p,i) => i%2 ? p : translate(p,depth+1)).join('');
   }
   const decorated = /^([^\p{L}]*)([\s\S]*?\p{L})([^\p{L}]*)$/u.exec(text);
   if (decorated && (decorated[1] || decorated[3])) {
    const translated = translate(decorated[2],depth+1);
    if (translated !== decorated[2]) return decorated[1].replace(/[¿¡]/g,'') + translated + decorated[3];
   }
   return text;
  }

  function translate(text, depth=0) {
   if (typeof text !== 'string' || !text || text.length > 8192) return text;
   const key = text.trim();
   if (!key || /^(?:https?:|data:|blob:|file:|[A-Z]{1,5}\d{2,}(?:[-.]\w+)?$)/.test(key)) return text;
   let value = cache.get(key);
   if (value === undefined) {
    value = fragment(key,depth);
    if (!depth) {
     if (cache.size >= 2048) cache.clear();
     cache.set(key,value);
    }
   }
   if (value === key) return text;
   const start = text.indexOf(key);
   return text.slice(0,start) + value + text.slice(start+key.length);
  }
  return text => translate(text);
 }

 const observed = ['title','aria-label','aria-description','aria-valuetext','aria-roledescription',
  'alt','placeholder','aria-placeholder','label','value'];
 const ignore = 'script,style,noscript,template,[translate="no"],[data-player-text],[contenteditable]:not([contenteditable="false"])';
 const originalText = new WeakMap();
 const originalAttributes = new WeakMap();
 let observer, translate = identity, canvasInstalled = false;
 const source = (record, value) => record?.shown === value ? record.source : value;

 // Callers that identify buttons or save a photo title need the original caption.
 window.sourceText = function sourceText(node) {
  if (node.nodeType === 3) return source(originalText.get(node),node.data);
  let text = '';
  for (const child of node.childNodes) {
   if (child.nodeType === 3 || child.nodeType === 1) text += sourceText(child);
  }
  return text;
 };

 function display(text, parent) {
  // Freeform writing also appears in read-only parts of the garage, blueprints and certificates.
  if (parent.classList.contains('note') || parent.id === 'focus') return text;
  if (parent.localName === 'strong' && parent.matches('.slot > strong') &&
      parent.parentElement.querySelector('[data-act^="leer"]')) return text;
  if (parent.localName === 'b' && parent.matches('#slots .model > b') &&
      parent.parentElement.querySelector('[data-load]:not([disabled])')) return text;
  if (text.startsWith('Guardado en Mis autos · ')) return translate('Guardado en Mis autos') + text.slice('Guardado en Mis autos'.length);
  if (text.startsWith('Al guardar, el nuevo auto ocupará el lugar de «')) {
   const prefix = text.slice(0,text.indexOf('«'));
   return translate(prefix) + text.slice(prefix.length);
  }
  return translate(text);
 }

 function paintText(node) {
  const parent = node.parentElement;
  if (!parent || parent.localName === 'textarea') return;
  const value = node.data;
  if (!value || !value.trim()) return;
  const entry = originalText.get(node);
  const raw = source(entry,value);
  const shown = display(raw,parent);
  if (shown === value) return;
  // An option without an explicit value would otherwise change the submitted answer.
  if (parent.localName === 'option' && !parent.hasAttribute('value')) parent.setAttribute('value',parent.value);
  if (raw === shown) originalText.delete(node);
  else originalText.set(node,{source:raw,shown});
  node.data = shown;
 }

 function paintAttribute(element, name) {
  if (name === 'value' && !(element.localName === 'input' && /^(button|submit|reset)$/.test(element.type))) return;
  if (name === 'label' && !element.matches('optgroup,option,track')) return;
  const value = element.getAttribute(name);
  let entries = originalAttributes.get(element);
  if (value === null) { entries?.delete(name); return; }
  const raw = source(entries?.get(name),value);
  const shown = translate(raw);
  if (shown === value) return;
  if (!entries) originalAttributes.set(element,entries=new Map());
  if (raw === shown) entries.delete(name);
  else entries.set(name,{source:raw,shown});
  element.setAttribute(name,shown);
 }

 function paint(node) {
  if (node.nodeType === 3) return paintText(node);
  if (node.nodeType !== 1 || node.matches(ignore)) return;
  if (node.hasAttributes()) {
   for (const name of observed) if (node.hasAttribute(name)) paintAttribute(node,name);
  }
  if (node.localName === 'textarea') return;
  for (let child=node.firstChild; child; child=child.nextSibling) paint(child);
 }

 function refresh(changes) {
  const added = new Set();
  for (const change of changes) {
   const node = change.target;
   if (change.type === 'childList') {
    for (const child of change.addedNodes) added.add(child);
   } else if (change.type === 'attributes') {
    const previous = originalAttributes.get(node)?.get(change.attributeName);
    if (previous && node.getAttribute(change.attributeName) === previous.shown) continue;
    if (node.isConnected && !node.closest(ignore)) paintAttribute(node,change.attributeName);
   } else {
    const previous = originalText.get(node);
    if (!previous || node.data !== previous.shown) added.add(node);
   }
  }
  for (const node of added) {
   if (!node.isConnected || node.parentElement?.closest(ignore)) continue;
   let ancestor = node.parentElement;
   while (ancestor && !added.has(ancestor)) ancestor = ancestor.parentElement;
   if (!ancestor) paint(node);
  }
 }

 function installCanvas() {
  if (canvasInstalled) return;
  canvasInstalled = true;
  for (const type of [window.CanvasRenderingContext2D,window.OffscreenCanvasRenderingContext2D]) {
   if (!type) continue;
   for (const name of ['fillText','strokeText','measureText']) {
    const method = type.prototype[name];
    if (!method) continue;
    type.prototype[name] = function(text,...args) {
     return method.call(this,translate(text),...args);
    };
   }
  }
 }

 // Install in each document before the first drawing. Same-origin frames may
 // pass translate:parent.translateText to share the catalog index and cache.
 window.installTranslations = function({locale = 'es-419',dictionary = {}, translate:shared} = {}) {
  const previous = translate;
  observer?.disconnect();
  translate = locale === 'es-419' ? identity : (shared || createTranslator(locale,dictionary));
  window.translateText = translate;
  document.documentElement.lang = locale;
  if (translate !== identity || previous !== identity) paint(document.documentElement);
  if (translate !== identity) {
   installCanvas();
   observer ??= new MutationObserver(refresh);
   observer.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:observed});
  }
  return translate;
 };
})();
