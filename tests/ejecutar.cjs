'use strict';
const {readdirSync}=require('node:fs'), {execFileSync}=require('node:child_process'), path=require('node:path');
const raiz=path.resolve(__dirname,'..');
const suites=['tests/casos.cjs','tests/cobertura.cjs','tests/pruebas-carreras.cjs','tests/pruebas-limites.cjs','tests/test-guardado.cjs'];
suites.push('tests/respaldo.cjs','tests/publicador.cjs','tests/publicar-portatil.cjs');
for(const file of readdirSync(path.join(raiz,'src'),{recursive:true})){
 if(/^(?:test-|pruebas[.-]).*cjs$/.test(path.basename(file)))suites.push(path.join('src',file))
}
for(const file of suites){
 console.log('Probando',file);
 execFileSync(process.execPath,[file],{windowsHide:true,stdio:'inherit',cwd:raiz})
}
console.log(suites.length,'pruebas completadas');
