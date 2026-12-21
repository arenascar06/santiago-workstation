function seeIntroSky(onClose){
 seeIntroStory('cielo','El cielo de bolsillo',onClose&&((complete)=>{
  parent.saveSession('cielo.intro.v1',true);
  onClose(complete)
 }))
}
