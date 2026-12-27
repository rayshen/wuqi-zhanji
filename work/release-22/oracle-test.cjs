const run=require("./simulation.cjs")
run(`
function playOracle(k){
 startOracle(k)
 const r=runArea,m=r.boss,t0=time
 let last='',safesteps=0
 const go=p=>{if(!p)return;auto=false;stopAttack();goal=null;navigate(p,null,true)}
 const aim=m=>{if(target!==m||!auto||!attacking){auto=true;lockOn(m)}}
 const goSpot=(p,far,reach)=>{
  if(tiles(hero,p)>=far&&tiles(hero,p)<=reach)return
  const candidates=[]
  for(let x=-reach;x<=reach;x++)for(let y=-reach;y<=reach;y++){
   const a=atDir(p,[x,y]);if(!openAt(tx(a),ty(a))||tiles(a,p)<far||occupied(a,hero))continue
   candidates.push(a)
  }
  const best=candidates.sort((a,b)=>tiles(a,hero)-tiles(b,hero)).find(a=>route(hero,a))
  if(best)go(best)
 }
 for(let i=0;i<2650&&!r.done&&hero.hp;i++){
  if(r.broken)aim(m)
  else if(k===2&&r.mirrors)aim(r.mirrors[1])
  else if(r.marking&&k!==4){
   if(auto||target){auto=false;stopAttack()}
   if(i%8===0&&!goal){
    if(k===0||k===1&&!r.locked)goSpot(r.point,0,1)
    if(k===1&&r.locked)goSpot(r.locked,3,5)
    if(k===3&&!r.stage)goSpot(r.point,1,2)
    if(k===3&&r.stage)goSpot(r.point,5,7)
   }
  }else if(k===4){auto=false;stopAttack()}
  step(1)
 }
 const result=[r.won?'W':!hero.hp?'D':r.done?'timeout':'stall',(time-t0).toFixed(1),Math.round(m.hp/m.max*100),r.stage].join('/')
 travel(0)
 return result
}
for(let j=0;j<3;j++)for(const [lvl,t] of [[200,6],[220,6],[260,8],[300,10],[300,11]]){
 fresh(j,lvl,t)
 for(const i of manuals[j])hero.known[i]=true
 tale().chapter=3;setSeals(2)
 let out=[]
 for(let k=0;k<5;k++)out.push(playOracle(k))
 assert(out.every(a=>a.startsWith("W")));assert.equal(stars().won,31);assert.equal(stars().dust,3);assert.equal(hero.journey.stones,15);console.log(lvl,t,j,out.join(' '),stars().won,stars().dust,hero.journey.stones)
}
`)
