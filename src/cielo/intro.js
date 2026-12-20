function verIntroCielo(alCerrar){
 verIntroHistoria('cielo','El cielo de bolsillo',alCerrar&&((completo)=>{
  parent.saveSession('cielo.intro.v1',true);
  alCerrar(completo)
 }))
}
