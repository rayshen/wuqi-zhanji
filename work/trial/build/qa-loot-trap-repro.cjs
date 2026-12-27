const run=require('../simulation.cjs')
run(`
function clickRoute(i){
 const p=field.points[i];navigate(p,p)
 for(let n=0;n<1200&&!view&&goal&&hero.hp;n++)step(1)
}
fresh(0,138,3)
travel(7,0)
hero.rules.detour=true
const f=field.snares,a=f.find(p=>coords(p)==='112 · 47')||f.at(-1)
console.log('start',coords(hero),'trap UI',field.points.indexOf(a),coords(a),'other points',f.map(p=>coords(p)))
clickRoute(field.points.indexOf(a))
console.log('end',coords(hero),'triggered',f.filter(p=>p.spent).map(p=>coords(p)),hero.gold,hero.frags,'log',logs.filter(s=>s[0].includes('险路')))
hero=null;saves={};start(0)
const z=29,n=15
for(let k=0;k<n;k++){
 askPortal(z);for(let t=0;t<200&&!portalHere();t++)step(1)
 requestTransfer(z)
 if(zone.id!==z)break
 const site=field.snares.slice().sort((a,b)=>tiles(hero,a)-tiles(hero,b))[0]
 clickRoute(field.points.indexOf(site))
 if(!hero.hp){console.log('died',k);break}
 drink(3)
}
console.log('fresh low level no gear deaths check map',z,'time',time.toFixed(2),'gold',hero.gold,'frags',hero.frags,'kills',hero.kills,'lv',hero.lv,'red',hero.pots[0])
`)
