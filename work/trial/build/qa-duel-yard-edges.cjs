const run=require('../simulation.cjs')
run(`
let learn=0;function panel(){}
for(let j=0;j<3;j++){
 hero=null;saves={};start(j);enterYard()
 console.log('job',j,'hot',hero.hot,hero.hot.map(hasSpell))
 const i=manuals[j][0];request(i)
 console.log('signature',skillSets[j][i][0],view,learn,hasSpell(i))
 closePanel()
 practiceButton('soloDemo')
 const c=yardCenter(1)
 navigate(c);step(250)
 console.log('walk',runArea.round,coords(c),coords(hero),tiles(hero,c),!!goal)
 toggleAuto();step(100);console.log('auto',auto,attacking,target?.name,runArea.hits,hero.hp)
 practiceButton('duelDemo');step(100);console.log('duelDemo',auto,attacking,target?.name,runArea.hits,hero.hp)
 toggleAuto();lockOn(mobs.find(m=>m.arena===1&&m.boss),false);toggleAuto();step(150)
 console.log('manual target',auto,attacking,target?.name,runArea.hits,hero.hp,hero.max,target?.hp,target?.strike,time)
 leaveYard()
}
{
 fresh(0,280,8);enterYard();practiceButton('soloDemo')
 const centre=yardCenter(0)
 navigate(atDir(centre,[0,1]));step(100)
 const dummy=mobs.find(m=>m.name==='演武刀客')
 console.log('dummy',coords(hero),coords(dummy.home),coords(dummy),tiles(hero,dummy))
 practiceButton('duelDemo');step(80)
 const stuck=coords(dummy.home)
 if(!occupied(dummy.home,hero))navigate(dummy.home)
 step(90);visitArena(0);console.log('after',stuck,coords(dummy.home),coords(dummy))
}
`)
