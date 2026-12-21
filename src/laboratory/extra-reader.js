/* Local data reader. Get the public key from the game, never from the release. */
(function (environment) {
  'use strict';
  const MAX_BYTES = 32768, MAX_BUNDLE = 100, MAX_CATALOG = 1000;
  const fields = ['id', 'titulo', 'zona', 'segundos', 'centilitros', 'cabina', 'ruedas', 'extra'];
  function requireThat(ok, code, message) {
    if (!ok) throw Object.assign(new Error(message), {code});
  }
  function record(x) {
    return x !== null && typeof x === 'object' && !Array.isArray(x)
      && (Object.getPrototypeOf(x) === Object.prototype || Object.getPrototypeOf(x) === null);
  }
  function shape(x, keys) {
    requireThat(record(x) && Reflect.ownKeys(x).length === keys.length
      && keys.every(k => Object.hasOwn(x,k)), 'ESQUEMA', 'El registro tiene campos incorrectos.');
  }
  function integer(n, min, max) {
    requireThat(Number.isSafeInteger(n) && n >= min && n <= max, 'RANGO', 'Número fuera de los límites admitidos.');
    return n;
  }
  function validate(data, max) {
    shape(data,['revision','misiones']);
    const revision = integer(data.revision,1,2147483647);
    requireThat(Array.isArray(data.misiones) && data.misiones.length > 0 && data.misiones.length <= max,
      'CANTIDAD','Cantidad de misiones no admitida.');
    const ids = new Set(), missions = [];
    for (const m of data.misiones) {
      shape(m,fields);
      requireThat(typeof m.id === 'string' && m.id.length <= 48 && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(m.id),
        'ID','Identificador no válido.');
      requireThat(!ids.has(m.id),'DUPLICADO','Hay dos misiones con el mismo identificador.');
      ids.add(m.id);
      requireThat(typeof m.titulo === 'string' && m.titulo.length >= 1 && m.titulo.length <= 80 &&
        m.titulo.trim() === m.titulo && /^[\p{L}\p{N} .,:¿?¡!()–-]+$/u.test(m.titulo) &&
        /\p{L}/u.test(m.titulo), 'TITULO','Usa un título de texto simple.');
      missions.push(Object.freeze({
        id:m.id, titulo:m.titulo, zona:integer(m.zona,1,6), segundos:integer(m.segundos,1,3600),
        centilitros:integer(m.centilitros,1,10000), cabina:integer(m.cabina,0,3),
        ruedas:integer(m.ruedas,0,2), extra:integer(m.extra,0,3)
      }));
    }
    return Object.freeze({revision,misiones:Object.freeze(missions)});
  }
  function bytes(s) {
    requireThat(/^[a-zA-Z0-9_-]+$/.test(s) && s.length % 4 !== 1, 'BASE64','El texto codificado no es válido.');
    const bin = atob(s.replace(/-/g,'+').replace(/_/g,'/'));
    const canonical = btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    requireThat(canonical === s,'BASE64','La codificación no es canónica.');
    return Uint8Array.from(bin, c => c.charCodeAt(0));
  }
  async function read(release, keyPublicKey) {
    requireThat(record(release) && release.tag_name === 'misiones-v1' && release.prerelease === true
      && release.draft === false, 'PUBLICACION','Publicación de misiones no admitida.');
    // A text editor may append a newline to the envelope.
    const body = typeof release.body==='string' ? release.body.replace(/\r?\n$/,'') : null;
    requireThat(typeof body === 'string' && body.length <= Math.ceil(MAX_BYTES * 4 / 3) + 95,
      'TAMANO','La publicación está vacía o supera el límite.');
    const parts = body.split('.');
    requireThat(parts.length === 3 && parts[0] === 'TALLER1' && parts[2].length === 86,
      'SOBRE','Formato de publicación incorrecto.');
    const original = bytes(parts[1]), signature = bytes(parts[2]);
    requireThat(original.length <= MAX_BYTES && signature.length === 64,'TAMANO','Tamaño incorrecto.');
    requireThat(keyPublicKey?.type === 'public' && keyPublicKey.algorithm?.name === 'ECDSA'
      && keyPublicKey.algorithm.namedCurve === 'P-256' && keyPublicKey.usages?.includes('verify'),
      'CLAVE','Se necesita la clave pública de verificación P-256.');
    let verified = false;
    try {
      verified = await environment.crypto.subtle.verify(
        {name:'ECDSA',hash:'SHA-256'}, keyPublicKey, signature, original);
    } catch { /* Reject unverified data. */ }
    requireThat(verified,'FIRMA','No se pudo verificar la firma de las misiones.');
    let text, data;
    try {
      text = new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(original);
      data = JSON.parse(text);
    } catch { requireThat(false,'JSON','El contenido debe ser JSON en UTF-8.'); }
    const result = validate(data,MAX_BUNDLE);
    // JSON.parse keeps the last value for each key. The flat schema lets us
    // detect duplicates by counting property names in the original document.
    const keys = text.match(/"(?:[^"\\]|\\.)*"\s*:/g) || [];
    requireThat(keys.length === 2 + fields.length * result.misiones.length,
      'DUPLICADO','Hay campos JSON repetidos.');
    return result;
  }
  function merge(previous, bundle) {
    const incoming = validate(bundle,MAX_BUNDLE);
    if (previous == null) return incoming;
    const prior = validate(previous,MAX_CATALOG);
    requireThat(incoming.revision >= prior.revision, 'RETROCESO','La revisión es anterior al catálogo.');
    const itemList = new Map(prior.misiones.map(m => [m.id,m]));
    for (const m of incoming.misiones) {
      const oldEntry = itemList.get(m.id);
      if (oldEntry) {
        requireThat(fields.every(k => oldEntry[k] === m[k]),'COLISION','Un identificador ya tiene otra misión.');
      } else {
        requireThat(incoming.revision > prior.revision,'REVISION','Una revisión repetida contiene misiones nuevas.');
        itemList.set(m.id,m);
      }
    }
    requireThat(itemList.size <= MAX_CATALOG,'CANTIDAD','El catálogo está lleno.');
    return Object.freeze({revision:incoming.revision,misiones:Object.freeze([...itemList.values()])});
  }
  environment.ExtrasTaller = Object.freeze({leer:read,fusionar:merge});
  if (typeof module !== 'undefined' && module.exports) module.exports = environment.ExtrasTaller;
})(globalThis);
