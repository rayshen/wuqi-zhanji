const run=require('../simulation.cjs')
run(`
fresh(0,240,7);enterYard();practiceButton('soloDemo');hero.accuracy=1
let matrix=0
for(const [k,d] of dirs.entries()){
 visitArena(0);const [near,far,flank]=mobs.filter(m=>m.arena===0&&!m.boss)
 for(const m of [near,far,flank])m.stun=time+5
 relocate(near,atDir(hero,d));relocate(far,atDir(hero,d,2));relocate(flank,atDir(hero,dirs[(k+2)%8]))
 if(tiles(hero,far)!==2||!second(hero,far))throw Error('setup')
 cd.fill(0);hero.autoSword=[false,false,true]
 lockOn(far,false);toggleAuto();step(5);stopAttack();auto=false
 if(!(near.hp===9998&&far.hp===9998&&flank.hp===9999))throw Error('pierce '+[k,near.hp,far.hp,flank.hp,coords(hero)])
 cd.fill(0);hero.autoSword=[false,true,false];hero.ready=0
 lockOn(near,false);toggleAuto();step(5);stopAttack();auto=false
 if(!(near.hp===9997&&far.hp===9998&&flank.hp===9998))throw Error('halfmoon '+[k,near.hp,far.hp,flank.hp,coords(hero)])
 cd.fill(0);hero.autoSword=[true,false,false];hero.ready=0
 lockOn(near,false);toggleAuto();step(5);stopAttack();auto=false
 if(!(near.hp===9996&&far.hp===9998&&flank.hp===9998&&!hero.fire&&cd[1]>time))throw Error('fire '+[k,near.hp,far.hp,flank.hp,coords(hero)])
 matrix++
}
console.log('八方向自动刺杀、半月与烈火',matrix)
`)
