const run=require('../simulation.cjs')
run(`
function completeFast(which, limit){
 hero=null;saves={};start(0)
 beginFair(which,2)
 let count=0,tBoss=0
 while(hero.lv<300&&count<limit){
  if(which===3){
   const hint=fairHint()
   const ix=hint.includes('东')?hint.includes('北')&&hint.includes('29')?3:2:hint.includes('西')?hint.includes('北')&&hint.includes('29')?1:0:4
   assert.equal(ix,runArea.real,hint)
   festivalButton('post'+ix,ix)
  }else{
   if(which===6)festivalButton('post0',0)
  }
  for(let i=0;i<1600&&!runArea.result;i++)step(1)
  assert(runArea.result,which+' not done')
  assert(runArea.result.win)
  count++
  if(count===5||count===30||hero.lv===300)console.log(which,'rounds',count,'elapsed',Math.round(time*100)/100,'lv',hero.lv,'kills',hero.kills,'gold',hero.gold,'tokens',hero.journey.tokens,'maps',hero.journey.maps,'tickets',hero.journey.tickets)
  festivalButton('retryFair',0)
 }
}
completeFast(3,300)
completeFast(6,30)
`)
