'use strict';

const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {compileFunction} = require('node:vm');

// The browser engine does not export a module. Compile only the file
// from the repository and pass the validated mission data as an argument.
const filename = join(__dirname, '..', 'src', 'garage', 'engine.js');
const prepare = compileFunction(
  readFileSync(filename, 'utf8') + '\nreturn prepareAdditional;',
  [], {filename}
)();

module.exports = function check(missions) {
  for (const m of missions) {
    // The garage first looks for a solution using the starting car, then
    // tests every assembly compatible with the three required parts.
    if (!prepare(m).ejemplo) {
      throw new Error('Mission “' + m.id + '” has no vehicle configuration that can complete zone ' +
        m.zona + ' in automatic mode within the time and fuel limits.');
    }
  }
  return true;
};
