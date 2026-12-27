const run=require('../simulation.cjs')
run(`
for(let j=0;j<3;j++){
 fresh(j,260,9)
 let old=hero.gear[0],next=item(0,10,8)
 hero.bag=[next];nextUpgrade();assert.equal(upgrade,next)
 useOil()
 console.log('OIL',j,old.luck,upgrade===next,better(next))
 if(upgrade)equip(upgrade)
 console.log('lost luck',hero.luck)
 fresh(j,260,10)
 let golden=Object.assign(item(0,9,8),{style:4})
 hero.gear[16].ring=5
 hero.gear[0].luck=4
 hero.bag=[golden];statLine(hero);let before=hero.luck
 let v=hero.stats[j],mean=(v[0]+v[1])/2+(v[1]-v[0])/2*hero.luck/9
 let tmp=hero.gear[0];hero.gear[0]={...golden,luck:4};statLine(hero);v=hero.stats[j];
 let mean2=(v[0]+v[1])/2+(v[1]-v[0])/2*hero.luck/9
 hero.gear[0]=tmp;statLine(hero)
 console.log('golden candidate',j,mean,mean2,before,safeScrap(golden))
 fresh(j,260,6);hero.gear[0].dur=0;statLine(hero)
 let sword={...item(0,6,8),style:4};hero.bag=[sword];nextUpgrade()
 hero.gold=100000;repairGear(false,true)
 console.log('repair',j,upgrade===sword,better(sword),safeScrap(sword))
 let a={...item(0,6,8),style:2},b={...item(0,6,8),style:3}
 console.log('indistinguishable', titleOf(a),titleOf(b),iconOf(a),iconOf(b), extras(a),extras(b),safeScrap(a),safeScrap(b))
 fresh(j,300,11)
 hero.gear[3]={...item(3,10,14),soul:2,lock:false};statLine(hero);let prev=hero.power
 hero.bag=[item(3,11,2)];console.log('soul',j,better(hero.bag[0]),prev)
 wearBest();console.log('decreased',hero.power,hero.power-prev)
}
`)
