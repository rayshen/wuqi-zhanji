// Plain movement inputs, with a reaction delay. Use in the isolated simulator only.
module.exports=`
function danger(p,a){
 if(!p.line)return dist(p,a)<=p.r
 const dx=a.x-p.x,dy=a.y-p.y,l=dx*Math.cos(p.ang)+dy*Math.sin(p.ang)
 return l>=0&&l<=p.len&&Math.abs(dx*Math.sin(p.ang)-dy*Math.cos(p.ang))<=p.width
}
function avoid(m){
 const alerts=hazards.filter(p=>p.source===m&&time-p.t>=.24)
 if(!alerts.length){move={x:0,y:0};if(!attacking){lockOn(m);auto=true}return}
 if(!alerts.some(p=>danger(p,hero))){move={x:0,y:0};stopAttack(false);auto=false;return}
 if(hero.arrival>time)return
 const next=dirs.map((d,i)=>({i,d,p:atDir(hero,d)}))
  .filter(a=>stepOK(tx(hero),ty(hero),...a.d)&&!occupied(a.p,hero)&&!field.points.some(s=>isPassage(s)&&tiles(s,a.p)<=1))
  .map(a=>({...a,risk:alerts.reduce((n,p)=>n+Number(danger(p,a.p))*2+Number(danger(p,atDir(a.p,a.d))),0)}))
  .sort((a,b)=>a.risk-b.risk||tiles(a.p,m)-tiles(b.p,m))[0]
 if(next)move={x:next.d[0],y:next.d[1],dir:next.i}
}
`
