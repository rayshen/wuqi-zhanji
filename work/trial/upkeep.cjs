const run=require('./simulation.cjs')
run(`
console.log('地图,角色,到首领用时,总秒,金币净增,武器损耗,单件特修,全身普修,全身特修,全身特修占比,武器持久上限')
for(const j of [0,1,2])for(const id of [1,8,30,33,37,45,47,51,52,53]){
 reset();const z=zones[id];fresh(j,z.lv,z.t)
 hero.roaming=false;stars().mask=4095;hero.rules.detour=true
 for(const i of manuals[j])hero.known[i]=true
 travel(id)
 const gold=hero.gold,w=hero.gear[0],before=durability(w)
 navigate(point('hall'),point('hall'))
 for(let i=0;i<1300&&goal&&!view&&hero.hp;i++)step(1)
 if(view==='passage'){crossPassage();navigate(point('quarry'),point('quarry'))}
 const boss=mobs.find(m=>m.boss),startTime=time
 for(let i=0;i<2400&&boss?.hp&&hero.hp;i++)step(1)
 if(!boss||boss.hp||!hero.hp){console.log(z.name,jobs[j],'未通关');continue}
 step(11)
 const q=repairPlan(true,true).gold,net=hero.gold-gold
 console.log([z.name,jobs[j],startTime.toFixed(1),time.toFixed(1),net,(before-durability(w))/100,repairQuote(w,true),repairPlan(true,false).gold,q,(q/net*100).toFixed(1),itemMax(w)].join(','))
}
`)
