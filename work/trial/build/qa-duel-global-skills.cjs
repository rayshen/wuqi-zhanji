const run=require('../simulation.cjs')
run(`
function testpk(j,i,tap){
 fresh(j,210,7)
 for(const k of manuals[j])hero.known[k]=true
 hero.roaming=false;travel(1,2)
 const b=bots[1]
 b.present=true
 const p=atDir(hero,[1,0],i===0?1:2)
 relocate(b,p);b.home=p;b.wander=99;b.ready=99
 pk=true;lockOn(b,false)
 const start=b.hp,h=hero.mp
 if(tap)request(i)
 else {auto=false;goal=null;stopAttack(false);aim=i;aimAt(b)}
 step(8)
 return {delta:start-b.hp,mp:h-hero.mp,pk,atk:attacking,enemy:b.enemy}
}
for(const [j,i] of [[0,0],[0,2],[0,8],[1,1],[1,3],[1,16]]){
 console.log(j,skillSets[j][i][0], 'tap',testpk(j,i,true),'aim',testpk(j,i,false))
}
for(const [red,green]of [[1,0],[0,1],[1,2],[2,1]]){
 fresh(2,162,5);travel(9,2)
 const m=mobs.find(m=>m.boss)
 hero.pots[4]=red;hero.pots[5]=green
 auto=true;lockOn(m);const expect=poisonColor(m)
 execute(1,m)
 console.log('poison',red,green,'expected',expect,'actual',m.red>time?1:m.poison>time?2:0,'left',hero.pots.slice(4))
}
for(let j=0;j<3;j++){
 fresh(j,240,8)
 const b=bots[5];relocate(hero,cellAt(14,18));manageBoundary();lockOn(b,false);toggleAuto();step(10);drink(3);step(20)
 console.log('城外回城',coords(hero),sanctuary(hero),!!target,auto,hero.max-hero.hp)
}
for(let j=0;j<3;j++){
 fresh(j,300,11);console.log('end',j,hero.max,hero.atk,hero.stats,hero.crit,hero.drain,hero.accuracy)
}
for(let j=0;j<3;j++){
 fresh(j,200,6);beginFair(10,0);festivalButton('post0',0);step(100)
 const r=runArea,m=r.dragon
 console.log('snare entered',j,coords(hero),coords(m),m.awake,r.broken)
 toggleAuto();step(600)
 console.log('snare 30s',j,coords(hero),coords(m),m.awake,r.broken,m.hp,m.max,view)
}
`)
