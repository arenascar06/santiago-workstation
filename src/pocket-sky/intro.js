function seeIntroSky(onClose){
 const title={'en-US':'A Pocketful of Sky','pt-BR':'O Céu de Bolso'}[parent.workshopLocale]||'El cielo de bolsillo';
 seeIntroStory('cielo',title,onClose&&((complete)=>{
  parent.saveSession('cielo.intro.v1',true);
  onClose(complete)
 }))
}
