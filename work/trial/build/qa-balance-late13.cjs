const run=require('../simulation.cjs')
run(`
fresh(0,300,11)
for(const [id,depth] of [[1,1],[9,1],[11,1],[17,1],[18,1],[19,1],[20,1],[20,6],[20,13]]){
  hero.depth=depth
  let high=0,mat=0,weapon=0,style=0,unique=0,total=0
  const z=zones[id],kills=5000,n=id===20?5+Math.min(3,Math.floor(depth/2)):5
  for(let k=0;k<kills;k++){
    for(let i=0;i<n;i++){
      const e=pickGear(z,{boss:true},i,false)
      total++
      if(e.t===11){high++;if(e.s===0)weapon++;if(e.style!=null)style++}
      if(fuseBase(e)&&e.t===10)mat++
    }
  }
  console.log(id,z.name,depth,'first',high/kills,'weapon',weapon/kills,'style',style/kills,'t10 materials per kill',mat/kills)
}
for(let j=0;j<3;j++){
  fresh(j,300,11)
  const e=hero.gear[0],start=hero.atk
  e.edge=7;statLine(hero)
  console.log('smith',j,start,'→',hero.atk,'delta',hero.atk-start)
}
hero=null;saves={};start(0)
let n=0
while(n++<30){
 beginFair(3,0)
 const ix=runArea.real
 festivalButton('post'+ix,ix)
 for(let k=0;k<1800&&!runArea.result;k++)step(1)
 assert(runArea.result?.win)
 travel(0)
}
console.log('30 free right answers rank 0',time,hero.lv,hero.xp,hero.gold,hero.journey.maps,hero.journey.tokens)
`)
