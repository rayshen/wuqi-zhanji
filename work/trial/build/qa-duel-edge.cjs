const run=require('../simulation.cjs')
run(`
for (const j of [0,1,2]) {
 fresh(j,120,5);travel(1)
 const b=bots[0];pk=true;lockOn(b,false);request(-1);step(90)
 console.log('all mode',jobs[j],view,b.enemy,b.hp,b.max,attacking)
 closePanel()
}
for (const j of [0,1,2]) {
 fresh(j,120,5);travel(1)
 const b=bots[0];lockOn(b,false);toggleAuto();step(4);join(b)
 step(90)
 console.log('join',jobs[j],b.enemy,b.hp,b.max,b.ally,attacking,auto,autoPlayer===b,pk,target?.name)
}
{fresh(0,120,8);travel(1);const b=bots[0];lockOn(b,false);toggleAuto();while(b.hp&&time<30)step(1)
 console.log('killed',b.hp,hero.pkKills,b.missingUntil-Date.now(),b.hunt.id)
 travel(0);start(0);const r=bots[0];
 console.log('reload',r.hp,r.max,r.present,r.missingUntil-Date.now())
 join(r);console.log('rejoin',r.hp,r.max,r.ally,r.present,r.missingUntil-Date.now())
}
{fresh(0,120,8);travel(1);const b=bots[0];lockOn(b,false);toggleAuto();while(b.hp&&time<30)step(1)
 console.log('killed',b.hp,hero.pkKills,b.missingUntil-Date.now(),b.hunt.id)
 travel(0);hero.roaming=false;step(600);console.log('30s after in town roaming disabled',b.hp,b.max,b.present,b.missingUntil-Date.now())
 join(b);console.log('rejoin',b.hp,b.max,b.ally,b.present,b.missingUntil-Date.now())
}
{fresh(0,120,8);travel(1);const b=bots[0];lockOn(b,false);const start=coords(b)
 step(1600);console.log('freeze under target',b.hp,b.max,b.hunt.wait,b.hunt.kills,start,coords(b),time,hero.hp,b.present)
}
{fresh(0,120,8);travel(1);const b=bots[0];const start=coords(b)
 step(1600);console.log('w/o target',b.hp,b.max,b.hunt.wait,b.hunt.kills,start,coords(b),time,hero.hp,b.present)
}
`)
