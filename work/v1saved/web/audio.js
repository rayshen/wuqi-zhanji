let sound
document.addEventListener('pointerdown',()=>{
 try{
   if(!sound)sound=new AudioContext()
   if(sound.state==='suspended')sound.resume()
 }catch{}
},{passive:true})
function cue(kind){
 if(hero&&!hero.pref.sound||!sound||sound.state!=='running')return
 const [from,to,dur,vol]=({hit:[145,45,.09,.048],cast:[430,105,.18,.035],gear:[1380,1660,.12,.036],drop:[960,2400,.26,.042]})[kind]
 const t=sound.currentTime,osc=sound.createOscillator(),gain=sound.createGain()
 osc.type=kind==='hit'?'triangle':'sine'
 osc.frequency.setValueAtTime(from,t);osc.frequency.exponentialRampToValueAtTime(to,t+dur)
 gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(vol,t+.008);gain.gain.exponentialRampToValueAtTime(.0001,t+dur)
 osc.connect(gain).connect(sound.destination);osc.start();osc.stop(t+dur)
}
