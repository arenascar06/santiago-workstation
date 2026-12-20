'use strict';

const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {compileFunction} = require('node:vm');

// El motor del navegador no exporta un módulo. Solo se compila el archivo del
// repositorio. Los datos validados de cada misión se pasan como argumento.
const filename = join(__dirname, '..', 'src', 'garaje', 'motor.js');
const preparar = compileFunction(
  readFileSync(filename, 'utf8') + '\nreturn prepararAdicional;',
  [], {filename}
)();

module.exports = function comprobar(misiones) {
  for (const m of misiones) {
    // Garaje busca primero una solución sobre el auto de partida y luego
    // prueba todos los montajes compatibles con las tres piezas exigidas.
    if (!preparar(m).ejemplo) {
      throw new Error('La misión «' + m.id + '» no tiene un montaje que supere la zona ' +
        m.zona + ' en automático dentro de los límites de tiempo y combustible.');
    }
  }
  return true;
};
