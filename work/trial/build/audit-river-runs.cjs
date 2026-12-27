const run=require("../simulation.cjs"),fs=require("fs")
eval(fs.readFileSync('build/audit-river-balance.cjs','utf8').split('for(const k of (process')[0].slice(fs.readFileSync('build/audit-river-balance.cjs','utf8').indexOf("run(`")))
run(`
function lazy(){
 riverPursue()
 for(let i=0;i<2200&&hero.hp&&!runArea.won&&!runArea.failed;i++){
  if(view)closePanel()
  if(!auto&&i%15===0)riverPursue()
  step(1)
 }
 return [runArea.won,time.toFixed(1),hero.hp,hero.max,runArea.boss?.hp,50-hero.pots[0],runArea.phase,runArea.miss]
}
`)
let k=+process.argv[2],n=+process.argv[3]||8
for(const gear of (process.argv[4]? [+process.argv[4]]:k===5?[7,8,9,10]:[8,10,11]))for(const j of [0,1,2]){
 let wins=0,mis=0,total=0,hp=0,pots=0
 for(let count=0;count<n;count++){
   run('mock('+j+','+k+','+gear+','+count%2+')')
   const [w,t,h,m,b,p,r,x]=run('lazy()')
   wins+=+!!w;mis+=x;total+=+t;hp+=h/m;pots+=p
 }
 console.log('mode,gear,job,wins,total,miss,secs,hp,pots',k,gear,j,wins,n,(mis/n).toFixed(1),(total/n).toFixed(1),(hp/n).toFixed(2),(pots/n).toFixed(1))
}
