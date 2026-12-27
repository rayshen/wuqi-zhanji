const run=require('../simulation.cjs');
run(`
for(let j=0;j<3;j++){
 fresh(j,220,7);travel(11)
 const bad={}
 for(let i=0;i<500;i++){
  let b=pick(bots)
  switch(rand(14)){
  case 0: if(!b.ally&&b.present&&b.hp){auto=false;lockOn(b,false);toggleAuto()} break
  case 1: if(b.hp)join(b);break
  case 2: if(!view&&b.present&&b.hp) {auto=false;lockOn(b,false)}break
  case 3: if(!view&&target?.bot) toggleAuto();break
  case 4: if(!view)request(rand(skillSets[job].length));closePanel();break
  case 5: if(!view&&b.present&&b.hp)duel(b);break
  case 6: if(!view){const m=nearest(mobs);if(m&&tiles(hero,m)<12){auto=false;lockOn(m,false)}}break
  case 7: if(!view){stopAttack();auto=false}break
  case 8: if(!view){pk=!pk;if(!pk&&target?.bot)stopAttack()}break
  case 9: if(!view)toggleAuto();closePanel();break
  case 10: if(!view){hero.roaming=!hero.roaming;if(!hero.roaming)for(const a of bots)if(!a.present)enterHunter(a,0,0,20+a.id*7)}break
  case 11: if(!view&&(!zone.id||rand(5)===0))travel(pick([1,24,0,29,30,10,14,4,2,9,16,23]));break
  case 12: if(!view)request(-1);closePanel();break
  case 13: if(!view&&(!zone.id||rand(5)===0))travel(pick([1,24,29,30,10,14,4,2,9,16,23]),2);break
  }
  if(view||!hero.hp)travel(0)
  step(8)
  if(autoPlayer && !(auto&&pk&&attacking&&target===autoPlayer)) bad.lock=(bad.lock||0)+1
  if(auto && target?.bot && !autoPlayer)bad.auto=(bad.auto||0)+1
  for (const v of [hero,...bots,...mobs]){
   if(v.hp&&(!v.bot||v.present)&&field.taken.get(keyOf(v))!==v) {bad.missing=(bad.missing||0)+1; if(bad.missing===1) console.log('missing', v.name,v.hp,v.present,coords(v),field.taken.get(keyOf(v))?.name)}
  }
  for (const v of field.taken.values()) if(!v.hp||v.bot&&!v.present) bad.stale=(bad.stale||0)+1
 }
 console.log(j,bad)
}
`)
