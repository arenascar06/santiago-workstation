'use strict';
const {readdirSync}=require('node:fs'), {execFileSync}=require('node:child_process'), path=require('node:path');
const root=path.resolve(__dirname,'..');
const suites=['tests/wardrobe-progress.cjs','tests/space-routes.cjs','tests/test-localized-voices.cjs','tests/cases.cjs','tests/coverage.cjs','tests/test-races.cjs','tests/test-limits.cjs','tests/test-save.cjs'];
suites.push('tests/backup.cjs','tests/publisher.cjs','tests/publish-portable.cjs');
for(const file of readdirSync(path.join(root,'src'),{recursive:true})){
 if(path.basename(file)!=='test-player.cjs'&&/^test[.-].*cjs$/.test(path.basename(file)))suites.push(path.join('src',file))
}
for(const file of suites){
 console.log('Running',file);
 execFileSync(process.execPath,[file],{windowsHide:true,stdio:'inherit',cwd:root})
}
console.log(suites.length,'test suites passed');
