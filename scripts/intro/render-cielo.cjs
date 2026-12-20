'use strict';
// Conserva el comando anterior y su ruta de salida opcional.
process.argv.splice(2,0,'cielo');
require('./render-historia.cjs');
