const run=require("../simulation.cjs"),fs=require("fs")
eval(fs.readFileSync('build/audit-river-balance.cjs','utf8').split('for(const k of (process')[0].slice(fs.readFileSync('build/audit-river-balance.cjs','utf8').indexOf("run(`")))
run(`
mock(2,17,8)
const m=runArea.boss
execute(6)
for(let i=0;i<162;i++){step(1);if(hero.hide>time)assert(!runArea.warning);assert(!hazards.length)}
assert.equal(hero.hp,hero.max)
riverPursue()
let castCount=0
for(let i=0;i<280;i++){
 const prev=runArea.warning
 step(1)
 if(!prev&&runArea.warning)castCount++
 assert(!hazards.some(a=>a.source===m))
}
assert(castCount>0);console.log('hide',castCount)
console.log('finish',act());assert(runArea.won)
`)
for(const dt of [1/60,1/30,.08]){
 run("step=n=>{for(let i=0;i<n;i++){advance("+dt*1000+");update("+dt+")}}")
 const code=fs.readFileSync('build/audit-river-balance.cjs','utf8').split('function act')[1].split('`)')[0]
 run('function frameAct'+code.replace('count<2400','count<'+Math.ceil(130/dt)).replace('count%6','count%'+Math.round(.3/dt)))
 for(const k of [5,11,15,17])for(const j of [0,1,2]){
  run('mock('+j+','+k+','+(k===5?7:9)+',0)')
  console.log('dt',dt,run('frameAct()'))
 }
}
