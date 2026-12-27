const run=require('../simulation.cjs')
run(`
for(let j=0;j<3;j++){
 fresh(j,160,7); lockOn(bots[1],false); toggleAuto(); step(15)
 assert.ok(!auto&&!pk&&!attacking&&!bots[1].enemy)
 join(bots[1]);travel(1);lockOn(bots[1],false);toggleAuto();step(10)
 assert.ok(!auto&&!pk&&!attacking&&!bots[1].enemy)
 lockOn(nearest(bots.filter(x=>x.present&&!x.ally)),false);toggleAuto();step(1);lockOn(nearest(mobs),false);step(5)
 assert.ok(!auto&&!autoPlayer&&!pk&&!attacking&&!bots[0].enemy)
 lockOn(nearest(bots.filter(x=>x.present&&!x.ally)),false);toggleAuto();move.x=1;step(24);move.x=0
 assert.ok(!auto&&!autoPlayer&&!pk&&!attacking)
 lockOn(nearest(bots.filter(x=>x.present&&!x.ally)),false);toggleAuto();travel(0);step(60)
 assert.ok(!auto&&!pk&&!attacking&&!bots[0].enemy)
 console.log('safe area, team, switch mob, manual interrupt, recall',j)
}
for(let j=0;j<3;j++){
 fresh(j,200,5);travel(1,2)
 for(const a of [...mobs,...bots])unclaim(a)
 mobs=[];bots.forEach(b=>b.present=false);relocate(hero,cellAt(15,16));hero.bossAt[1]=Date.now()+600000
 const b=bots[0];b.present=true;b.home=cellAt(22,16);relocate(b,b.home);b.hunt.id=1;b.hunt.wait=60
 for(let i=0;i<8;i++){const c=atDir(hero,dirs[i]); field.floor[keyOf(c)]=0}
 const m=spawn(1,cellAt(15,18).x,cellAt(15,18).y)
 lockOn(b,false);toggleAuto();step(50);assert.ok(!auto&&!autoPlayer&&!pk&&!attacking&&!target&&!b.enemy)
 console.log('trapped',j,auto,hero.kills,target?.name)
}
`)
