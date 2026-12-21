'use strict';
// Preserve the original command and its optional output path.
process.argv.splice(2,0,'cielo');
require('./render-story.cjs');
