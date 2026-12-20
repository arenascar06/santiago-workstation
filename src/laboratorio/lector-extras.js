/* Lector de datos locales. La clave pública procede del juego, nunca de la publicación. */
(function (entorno) {
  'use strict';
  const MAX_BYTES = 32768, MAX_PAQUETE = 100, MAX_CATALOGO = 1000;
  const campos = ['id', 'titulo', 'zona', 'segundos', 'centilitros', 'cabina', 'ruedas', 'extra'];
  function exigir(ok, code, mensaje) {
    if (!ok) throw Object.assign(new Error(mensaje), {code});
  }
  function registro(x) {
    return x !== null && typeof x === 'object' && !Array.isArray(x)
      && (Object.getPrototypeOf(x) === Object.prototype || Object.getPrototypeOf(x) === null);
  }
  function forma(x, claves) {
    exigir(registro(x) && Reflect.ownKeys(x).length === claves.length
      && claves.every(k => Object.hasOwn(x,k)), 'ESQUEMA', 'El registro tiene campos incorrectos.');
  }
  function entero(n, min, max) {
    exigir(Number.isSafeInteger(n) && n >= min && n <= max, 'RANGO', 'Número fuera de los límites admitidos.');
    return n;
  }
  function validar(datos, max) {
    forma(datos,['revision','misiones']);
    const revision = entero(datos.revision,1,2147483647);
    exigir(Array.isArray(datos.misiones) && datos.misiones.length > 0 && datos.misiones.length <= max,
      'CANTIDAD','Cantidad de misiones no admitida.');
    const ids = new Set(), misiones = [];
    for (const m of datos.misiones) {
      forma(m,campos);
      exigir(typeof m.id === 'string' && m.id.length <= 48 && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(m.id),
        'ID','Identificador no válido.');
      exigir(!ids.has(m.id),'DUPLICADO','Hay dos misiones con el mismo identificador.');
      ids.add(m.id);
      exigir(typeof m.titulo === 'string' && m.titulo.length >= 1 && m.titulo.length <= 80 &&
        m.titulo.trim() === m.titulo && /^[\p{L}\p{N} .,:¿?¡!()–-]+$/u.test(m.titulo) &&
        /\p{L}/u.test(m.titulo), 'TITULO','Usa un título de texto simple.');
      misiones.push(Object.freeze({
        id:m.id, titulo:m.titulo, zona:entero(m.zona,1,6), segundos:entero(m.segundos,1,3600),
        centilitros:entero(m.centilitros,1,10000), cabina:entero(m.cabina,0,3),
        ruedas:entero(m.ruedas,0,2), extra:entero(m.extra,0,3)
      }));
    }
    return Object.freeze({revision,misiones:Object.freeze(misiones)});
  }
  function bytes(s) {
    exigir(/^[a-zA-Z0-9_-]+$/.test(s) && s.length % 4 !== 1, 'BASE64','El texto codificado no es válido.');
    const bin = atob(s.replace(/-/g,'+').replace(/_/g,'/'));
    const canonico = btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    exigir(canonico === s,'BASE64','La codificación no es canónica.');
    return Uint8Array.from(bin, c => c.charCodeAt(0));
  }
  async function leer(release, clavePublica) {
    exigir(registro(release) && release.tag_name === 'misiones-v1' && release.prerelease === true
      && release.draft === false, 'PUBLICACION','Publicación de misiones no admitida.');
    // El editor de notas puede agregar un salto de línea al final del sobre.
    const body = typeof release.body==='string' ? release.body.replace(/\r?\n$/,'') : null;
    exigir(typeof body === 'string' && body.length <= Math.ceil(MAX_BYTES * 4 / 3) + 95,
      'TAMANO','La publicación está vacía o supera el límite.');
    const partes = body.split('.');
    exigir(partes.length === 3 && partes[0] === 'TALLER1' && partes[2].length === 86,
      'SOBRE','Formato de publicación incorrecto.');
    const original = bytes(partes[1]), firma = bytes(partes[2]);
    exigir(original.length <= MAX_BYTES && firma.length === 64,'TAMANO','Tamaño incorrecto.');
    exigir(clavePublica?.type === 'public' && clavePublica.algorithm?.name === 'ECDSA'
      && clavePublica.algorithm.namedCurve === 'P-256' && clavePublica.usages?.includes('verify'),
      'CLAVE','Se necesita la clave pública de verificación P-256.');
    let verificada = false;
    try {
      verificada = await entorno.crypto.subtle.verify(
        {name:'ECDSA',hash:'SHA-256'}, clavePublica, firma, original);
    } catch { /* No se aceptan datos sin verificación. */ }
    exigir(verificada,'FIRMA','No se pudo verificar la firma de las misiones.');
    let texto, datos;
    try {
      texto = new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(original);
      datos = JSON.parse(texto);
    } catch { exigir(false,'JSON','El contenido debe ser JSON en UTF-8.'); }
    const resultado = validar(datos,MAX_PAQUETE);
    // JSON.parse conserva el último valor de cada clave. El esquema plano permite
    // detectar repeticiones contando los nombres de propiedad del documento original.
    const claves = texto.match(/"(?:[^"\\]|\\.)*"\s*:/g) || [];
    exigir(claves.length === 2 + campos.length * resultado.misiones.length,
      'DUPLICADO','Hay campos JSON repetidos.');
    return resultado;
  }
  function fusionar(anterior, paquete) {
    const entrante = validar(paquete,MAX_PAQUETE);
    if (anterior == null) return entrante;
    const previo = validar(anterior,MAX_CATALOGO);
    exigir(entrante.revision >= previo.revision, 'RETROCESO','La revisión es anterior al catálogo.');
    const lista = new Map(previo.misiones.map(m => [m.id,m]));
    for (const m of entrante.misiones) {
      const antigua = lista.get(m.id);
      if (antigua) {
        exigir(campos.every(k => antigua[k] === m[k]),'COLISION','Un identificador ya tiene otra misión.');
      } else {
        exigir(entrante.revision > previo.revision,'REVISION','Una revisión repetida contiene misiones nuevas.');
        lista.set(m.id,m);
      }
    }
    exigir(lista.size <= MAX_CATALOGO,'CANTIDAD','El catálogo está lleno.');
    return Object.freeze({revision:entrante.revision,misiones:Object.freeze([...lista.values()])});
  }
  entorno.ExtrasTaller = Object.freeze({leer,fusionar});
  if (typeof module !== 'undefined' && module.exports) module.exports = entorno.ExtrasTaller;
})(globalThis);
