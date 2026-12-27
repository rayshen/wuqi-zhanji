const run=require('../simulation.cjs');
run(`
function isolated(j=0){
 fresh(j,130,4);for (const k of manuals[j])hero.known[k]=true;travel(1,2)
 for(const a of [...mobs,...bots])unclaim(a)
 mobs=[];bots.forEach(b=>b.present=false);relocate(hero,cellAt(15,16));hero.accuracy=1;hero.bossAt[1]=Date.now()+600000
 const b=bots[0]
 b.present=true;b.home=cellAt(17,16);relocate(b,b.home);b.hunt.id=1;b.hunt.layer=2;b.hunt.wait=90;return b
}
for(let j=0;j<3;j++){
 const b=isolated(j),old=b.gear.slice()
 lockOn(b,false);step(5);assert.ok(!attacking&&!b.enemy)
 toggleAuto();console.log('locking',j,b.name,auto,autoPlayer===b,attacking)
 for(let i=0;i<1000&&b.hp&&hero.hp;i++)step(1)
 console.log('pk end',j,hero.hp,hero.pkKills,b.hp,hero.rep,drops.length,b.gear.filter(Boolean).length,auto,autoPlayer,pk,attacking,target?.name,time)
}
for(let j=0;j<3;j++){
 const b=isolated(j);lockOn(b,false);toggleAuto();step(3);toggleAuto();step(100);
 console.log('stop',j,b.hp,b.max,b.enemy,auto,pk,attacking)
}
for(let [j,i] of [[1,6],[1,13],[2,10],[2,11]]){
 const b=isolated(j); lockOn(b,false); toggleAuto(); request(i); step(100);
 console.log('stall?',j,i,b.hp,b.max,b.enemy,auto,pk,attacking,autoPlayer===b,target===b,hero.hp)
}
{
 const b=isolated(1); lockOn(b,false);toggleAuto();auto=false; lockOn(b,false)
 console.log('reselect',b.hp,b.max,b.enemy,auto,pk,attacking,autoPlayer===b,target===b)
}
{
 const b=isolated(1); lockOn(b,false);toggleAuto();execute(14,b);join(b);let start=coords(b); step(4)
 console.log('friend push',b.hp,b.max,b.enemy,b.ally,auto,pk,attacking,autoPlayer===b,target===b,start,coords(b),b.slow,b.stun)
}
{
 const b=isolated(1); lockOn(b,false);toggleAuto();execute(15,b);join(b);const start=b.mp;step(4)
 console.log('friend mana',b.hp,b.max,b.enemy,b.ally,auto,pk,attacking,autoPlayer===b,target===b,start,b.mp)
}
`);
