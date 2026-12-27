const run=require('../simulation.cjs')
const helper=require('node:fs').readFileSync(__dirname+'/qa-loot-fair-r1.cjs','utf8').split('run(`')[1].split('function exercise')[0]
run(helper+`
hero=null;saves={};start(0);beginFair(3,2)
let defeats=0,wins=0,paid=0
for(let k=0;k<31;k++){
 const before=hero.gold
 getBoxes()
 if(!runArea.result){console.log('failed',runArea.n,view,hero.hp);break}
 if(runArea.result.win)wins++
 else defeats++
 if(hero.gold>before)paid++
 if([0,1,29].includes(k))console.log(k,'time',time.toFixed(1),'wins',wins,'paid',paid,'lv',hero.lv,'xp',hero.xp,'gold',hero.gold,'tokens',hero.journey.tokens,'kills',hero.kills,'maps',hero.journey.maps,'wait',fairWait(3,2))
 if(k===29){
  const gold=hero.gold
  travel(0);hero=null;saves=JSON.parse(storage[saveKey]);start(0)
  console.log('reload same wait',fairWait(3,2),hero.gold===gold)
  beginFair(3,2)
 }else if(k<30)festivalButton('retryFair',0)
}
hero=null;saves={};start(0);beginFair(6,2)
postClick(0)
console.log('skip bridge attempt',runArea.result,runArea.progress,coords(hero))
travel(0)
let successful=0
for(let k=0;k<30;k++){
 beginFair(6,2);crossBridge()
 if(runArea.result?.win)successful++
 travel(0)
}
console.log('bridge skilled',successful,hero.gold,hero.lv,hero.xp,hero.journey.tickets)
let autopasses=0
for(let k=0;k<30;k++){
 beginFair(6,2)
 for(const ix of [1,2,3,0])postClick(ix)
 if(runArea.result?.win)autopasses++
 travel(0)
}
console.log('bridge blind order',autopasses)
for(const d of [0,1,2]){
 for(const n of [0,2,4,6]){
  reset();fresh(0,d===2?300:200,d===2?11:7)
  for(const i of manuals[job])hero.known[i]=true
  for(const b of bots.slice(0,n))join(b)
  beginFair(13,d)
  gotoCell(26,22)
  autoFight()
  console.log('guard',d,n,runArea.result?.win,runArea.casualties,runArea.result?.elapsed)
 }
}
`)
