const run=require('../simulation.cjs')
run(`
for(let j=0;j<3;j++){
 fresh(j,240,8);for(const k of manuals[j])hero.known[k]=true;hero.roaming=false
 const m=mobs[0],b=bots[5]
 console.log('city',j,'start',coords(hero),'safe',sanctuary(),'boss',m.name,coords(m),'b5',b.present,coords(b))
 relocate(hero,cellAt(16,18));relocate(m,cellAt(16,17));m.home=square(m);field.safe=false
 lockOn(m,false);toggleAuto()
 const i=[3,5,13][j]
 request(i);step(16)
 console.log('push',j,i,'los',visibleLine(hero,m),'hero',coords(hero),'m',coords(m),'inside',sanctuary(m),'hp',m.hp)
 step(85)
 console.log('push later',j,'hero',coords(hero),'m',coords(m),'inside',sanctuary(m),'hp',m.hp,'target',target?.name,auto,attacking)
}
for(let j=0;j<3;j++){
 fresh(j,240,8);for(const k of manuals[j])hero.known[k]=true
 const b=bots[5],max=b.max
 lockOn(b,false);toggleAuto();step(5)
 assert.ok(!b.enemy&&!auto&&b.hp===max&&!pk)
 relocate(hero,cellAt(14,18));manageBoundary();lockOn(b,false);toggleAuto();step(2)
 console.log('pk city',j,coords(hero),coords(b),auto,attacking,pk)
 relocate(hero,cellAt(14,16));manageBoundary();step(15)
 console.log('city protection',j,hero.hp,hero.max,auto,attacking,pk,b.enemy,b.hp)
}
`)
