'use strict';
// Los informes se escriben fuera de la partida de Santiago.
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const dist=path.resolve(__dirname,'../dist'),dir=path.join(dist,'evidencia');
const html=path.join(dist,'El taller de los inventos de Santiago.html');
fs.mkdirSync(dir,{recursive:true});
for(const [nombre,prueba] of [
 ['cielo','../src/cielo/verificar-misiones.cjs'],
 ['tren','../src/historias/verificar-misiones-tren.cjs'],
 ['tinta','../src/historias/verificar-misiones-tinta.cjs'],
 ['capitulos','../src/historias/verificar-capitulos.cjs'],
 ['talleres','verificar-talleres.cjs'],
 ['vehiculos','verificar-vehiculos.cjs'],
 ['objetivos','verificar-objetivos.cjs'],
 ['relato-cielo','../src/cielo/verificar-relato.cjs'],
 ['reparto','../src/rutas/verificar-reparto.cjs'],
 ['pasos-ratones','../src/maquinas/verificar-pasos.cjs']
]){
 console.log('Revisando',nombre);
 const r=spawnSync(process.execPath,[path.resolve(__dirname,prueba),html,path.join(dir,nombre+'.json')],{windowsHide:true,stdio:'inherit'});
 if(r.error)throw r.error;
 if(r.status!==0)process.exitCode=1
}
