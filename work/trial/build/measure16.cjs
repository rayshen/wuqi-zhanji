const run=require(process.argv.includes('old')?'../../verify-15/simulation.cjs':'../simulation.cjs')
run(`
function make(j,lv,t){
 reset();fresh(j,lv,t)
 hero.roaming=false;hero.pref.recycle=true;hero.rules.hp=55
 hero.known[manuals[j][0]]=true
 if(lv>=150)hero.known[manuals[j][1]]=true
 for(const e of hero.gear)e.house=e.s%2?1:2
 statLine(hero);hero.hp=hero.max
 advance(700000-Date.now())
}
function earn(j,lv,t,id,l=0){
 make(j,lv,t);travel(id,l);let s=hero.max,c=mobs.length
 let before=hero.pots[0],min=hero.hp
 let total=0;auto=true
 for(let n=0;n<1200&&hero.hp&&!view;n++){
   step(1);min=Math.min(min,hero.hp)
 }
 for(let i=lv;i<hero.lv;i++)total+=needXp(i)
 console.log([jobs[j],lv,t,s,areaName(),c,hero.kills,total+hero.xp,hero.lv,before-hero.pots[0],min,Math.round(time),view||'-'].join(' '))
}
function check(j,lv,t,id,boss){
 make(j,lv,t);stars().mask=4095;hero.seals[id]=Date.now()+300000
 travel(id,2);const m=mobs.find(m=>!!m.boss===boss)
 for(const a of mobs)if(a!==m)unclaim(a)
 mobs=[m];relocate(hero,atDir(m,[1,0]));const s=hero.max
 auto=true;lockOn(m)
 for(let n=0;n<1200&&hero.hp&&m.hp&&!view;n++)step(1)
 console.log([jobs[j],lv,t,s,m.name,m.lv,m.max,m.atk,hero.atk,hero.hp>0?m.hp?'T':'win':'dead',time.toFixed(2),m.turn,m.hp,hero.hp].join(' '))
}
`)
if(process.argv.includes('old'))run(`
for(const [j,lv,t] of [[0,146,6],[0,146,4],[1,146,4],[2,146,4],[0,250,9]]){
 for(const id of (lv===146?[21,7,8,23,25]:[37,16,43]))earn(j,lv,t,id)
}
for(const j of [0,1,2])for(const [lv,t,id] of [[146,6,7],[146,6,36],[300,10,36],[300,11,36],[300,11,35]])for(const b of [false,true])check(j,lv,t,id,b)
`)
else run(`
for(const j of [0,1,2])for(const [lv,t] of [[85,0],[107,2],[146,4],[146,6],[165,5],[200,6],[235,8],[250,9],[266,9],[280,10],[292,10]]){
 make(j,lv,t);earn(j,lv,t,bestGround().id,10)
}
`)

