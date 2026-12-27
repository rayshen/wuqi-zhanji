const run=require('../simulation.cjs')
run(`
function trial(j,id,n=0,fieldRun=false){
 const z=zones[id]
 if(id===1){hero=null;saves={};start(j)}
 else{fresh(j,z.lv,Math.max(1,z.t-1));for(const k of manuals[j])hero.known[k]=true}
 for(let k=0;k<n;k++)join(bots[k])
 const initialLv=hero.lv,gold=hero.gold
 travel(id,fieldRun?0:2)
 const boss=mobs.find(m=>m.boss)
 if(boss)lockOn(boss,false)
 toggleAuto()
 let hit=0,firstHit=-1,firstKill=-1,wait=0,longest=0,health=1,lastHP=hero.hp,damage=0
 for(let i=0;i<(fieldRun?3600:1800)&&!view&&auto&&hero.hp&&(!boss||boss.hp);i++){
  step(1);if(target){hit++;wait=0;if(firstHit<0)firstHit=i*.05}else {wait++;longest=Math.max(longest,wait)}
  if(firstKill<0&&hero.kills)firstKill=time
  health=Math.min(health,hero.hp/hero.max);damage+=Math.max(0,lastHP-hero.hp);lastHP=hero.hp
 }
 const win=fieldRun?'刷':boss?.hp?hero.hp===0?'亡':'超':'胜'
 return fieldRun?[win,hero.kills,hero.lv-initialLv,Math.round(firstHit),Math.round(firstKill),Math.round(longest/20),Math.round(hit/36)+'%',hero.hp===0?'亡':''].join('/'):[win,Math.round(time),Math.round(health*100)+'%',hero.kills].join('/')
}
for(const n of [0,6])for(const id of [1,7,11,12,18,19,20,27,34]){
 const a=[]
 for(let j=0;j<3;j++)a.push(trial(j,id,n,false))
 console.log('BOSS',n,id,zones[id].name,a.join(' '))
}
for(const id of [1,6,11,12,18,19,27,34]){
 const a=[]
 for(let j=0;j<3;j++)a.push(trial(j,id,0,true))
 console.log('AFK3m',id,zones[id].name,a.join(' '))
}
`)
