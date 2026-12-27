const run=require("../simulation.cjs"),fs=require("fs")
eval(fs.readFileSync('build/audit-river-balance.cjs','utf8').split('for(const k of (process')[0].slice(fs.readFileSync('build/audit-river-balance.cjs','utf8').indexOf("run(`")))
run(`
for(const k of [5,15,17])for(let j=0;j<3;j++){
 let n=0,miss=0,locks=0,dodge=0,max=0,err=0,stalls=0;
 for(let i=0;i<10;i++){
  mock(j,k,k===5?7:9,i%2)
  if(k===17)riverPursue();else toggleAuto()
  const r=runArea
  for(let q=0;q<(k===17?2300:1550)&&hero.hp&&!r.won&&!r.failed;q++)step(1)
  n+=Number(!!r.won);miss+=r.miss
  if(r.boss?.knot)locks++
  dodge+=r.evaded||0
  max=Math.max(max,time)
  if(!r.won&&!r.failed&&hero.hp)stalls++
  if(k===17&&r.won)err++
 }
 console.log('AFK',k,j,n,miss,locks,dodge,max.toFixed(1),stalls,err)
}
for(const k of [5,15,17])for(let j=0;j<3;j++){
 let n=0,miss=0,locks=0,dodge=0,max=0,err=0;
 for(let i=0;i<6;i++){
  mock(j,k,k===5?7:9,i%2)
  const r=runArea
  act()
  n+=Number(!!r.won);miss+=r.miss
  if(r.boss?.knot)locks++
  dodge+=r.evaded||0
  max=Math.max(max,time)
 }
 console.log('PLAY',k,j,n,miss,locks,dodge,max.toFixed(1))
}
`)
