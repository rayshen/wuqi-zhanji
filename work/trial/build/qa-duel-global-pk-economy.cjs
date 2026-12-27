const run=require('../simulation.cjs')
run(`
function bringAlly(id){
 const b=bots[id]
 join(b);travel(1);join(b)
 return b
}
for(let j=0;j<3;j++){
 hero=null;saves={};start(j)
 const b=bringAlly(3)
 lockOn(b,false);toggleAuto();let n=0
 while(hero.hp&&b.hp&&auto&&n++<1400)step(1)
 console.log('newPK',j,'level',hero.lv,b.lv,'armor tier',b.gen,'victim',hero.hp,b.hp,time.toFixed(1),hero.gold,hero.pkKills)
}
for(let j=0;j<3;j++){
 fresh(j,200,6)
 const b=bringAlly(2)
 const report=[]
 for(let k=0;k<5;k++){
   if(k){travel(0);step(380);join(b);travel(1);join(b)}
   lockOn(b,false);toggleAuto();let n=0
   while(hero.hp&&b.hp&&auto&&n++<1100)step(1)
   report.push([hero.rep,b.gear.filter(Boolean).length,drops.filter(d=>d.owner).length,time.toFixed(1),hero.hp])
 }
 console.log('farm',j,report,'bag',hero.bag.map(e=>titleOf(e)))
 const staff={...item(0,8,20),origin:1}
 hero.bag.push(staff);equip(staff)
 console.log('mage staff',j,titleOf(staff),itemStats(staff))
}
for(let j=0;j<3;j++){
 fresh(j,300,11)
 const e=hero.gear[0],old=hero.atk
 e.edge=7;statLine(hero)
 console.log('7 refines',j,old,hero.atk,'delta '+(hero.atk/old*100-100).toFixed(3)+'%')
}
`)
