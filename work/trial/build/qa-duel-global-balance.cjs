const run=require('../simulation.cjs')
run(`
let learn=0;function panel(){}
function playFair(id,difficulty,j,lv,k,hasAll=true){
 if(lv===80&&k<0){hero=null;saves={};start(j)}
 else fresh(j,lv,k)
 if(hasAll)for(const spell of manuals[j])hero.known[spell]=true
 beginFair(id,difficulty)
 const r=runArea
 const wait=f=>{for(let n=0;n<2900&&!view&&!r.result&&!f();n++)step(1)}
 const go=n=>{if(!r.result&&!view){festivalButton('post'+n,n);wait(()=>!goal)}}
 const attack=m=>{if(!view&&!r.result&&m?.hp){lockOn(m);auto=true;wait(()=>!m.hp||!target);auto=false}}
 switch(id){
 case 0:r.follow=true;auto=true;break
 case 1:[0,2,3,1,4].forEach(go);break
 case 2:[0,1,2,3].forEach(go);break
 case 3:go(r.real);break
 case 4:r.order.forEach(go);break
 case 5:[0,1,2].forEach(go);break
 case 6:go(0);break
 case 7:festivalButton('rival'+r.real,r.real);break
 case 8:attack(r.units[0]);attack(r.units[1]);break
 case 9:auto=true;break
 case 10:go(0);wait(()=>r.broken);auto=true;break
 case 11:go(j);break
 case 12:go(0);go(1);break
 case 13:auto=true;break
 case 14:for(let i=0;i<3;i++){go(i);attack(r.units[i]);if(!view&&!r.result){go(i);wait(()=>r.posts[i].used)}}break
 case 15:[0,1,2].forEach(go);break
 }
 if(!view&&!r.result)wait(()=>false)
 return [r.result?.win?'win':view==='dead'?'dead':r.result?.msg||'other',Math.round(time),hero.lv,hero.journey.tokens,hero.gold,hero.kills,r.casualties,hero.hp,coords(hero),r.progress,r.stage]
}
for(let n=0;n<16;n++){
 const b=playFair(n,2,0,80,-1,false)
 const matrix=[0,1,2].map(j=>playFair(n,0,j,200,6))
 console.log(n,contracts[n][0],'fresh80 maxDiff',b.slice(0,7).join('/'),'200 prevTier easy',matrix.map(v=>v[0]+v[1]+'-'+v[5]+'-'+v[6]).join(' '))
}
`)
