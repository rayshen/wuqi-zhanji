const run=require('./simulation.cjs')
run(`
for(let j=0;j<3;j++){
 fresh(j,300,11)
 hero.gold=hero.frags=hero.journey.stones=100000
 const w={...item(0,8,18),plus:7,luck:7,edge:4,cap:40,dur:1500,style:4,house:1,tide:0,soul:2}
 const b={...item(0,8,25),house:2,style:1,plus:9,luck:3},c=item(0,8,9)
 const ring=item(2,8,22),bracelet=item(6,8,21),x=item(0,7,9)
 hero.bag=[w,b,c,ring,bracelet,x]
 if(!j)assert.equal(baseTitleOf(w),'魔·万劫诛仙')
 assert(!fusionPlan([w,ring,bracelet])&&!fusionPlan([w,b,x])&&!fusionPlan([w,b,b]))
 assert(!fusionPlan([w,b,c],0))
 const q=fusionPlan([w,b,c])
 assert(q&&!q.error)
 const gold=hero.gold,frags=hero.frags
 b.edge=4;assert(!fuseGear(q));delete b.edge
 assert.equal(hero.gold,gold);assert.equal(hero.frags,frags)
 const out=fuseGear(q)
 assert.equal(out.t,9);assert.equal(condition(out),'40 / 40');assert.equal(out.roll,25)
 if(!j)assert.equal(baseTitleOf(out),'帝·太虚镇世')
 for(const k of ['house','style','plus','luck','edge','tide','soul'])assert.equal(out[k],w[k])
 assert(out.lock);assert.equal(hero.bag.length,4)
 assert(hero.bag[0]===ring&&hero.bag[1]===bracelet&&hero.bag[2]===x)
 assert(!fuseGear(q))
 for(const [s,k] of [[2,11],[6,10],[1,1],[16,16]]){
  hero.bag=[item(s,5,25),item(k,5,24),item(k,5,9)]
  assert.equal(fusionPlan(hero.bag).result.s,s)
 }
 hero.bag=[0,1,0].map(style=>({...item(0,3,12),style}))
 assert(!fusionPlan(hero.bag))
 hero.bag=[10,10,9].map(t=>({...item(0,t,22),realm:5,house:1}))
 assert(!fusionPlan(hero.bag))
 hero.bag[2].t=10
 assert.equal(fusionPlan(hero.bag).result.realm,5)
 // Activate the exact sixth-piece breakpoint that blocked the 90/100 set.
 hero.bag=[]
 hero.gear.forEach((e,i)=>e.house=i<5?1:2);statLine(hero)
 for(const t of [1,2])for(let s=0;s<18;s++)hero.bag.push({...item(s,t,21),house:1})
 for(const house of [2,1])for(const s of [0,1,2])hero.bag.push({...item(s,1,1),house})
 const table=clearList(100)
 assert.equal(table.filter(r=>r.ordinary).length,42)
 const safe=recyclePlan().count
 assert(safe>13&&safe<42)
 const check=hero.bag[0]
 hero.rules.reserve=true
 assert(!recyclePlan().count)
 const locked={...item(1,2,2),lock:true},oil={...item(0,0,2),luck:2}
 const trial={...item(0,1,3),trialEdge:{}},boost={...item(5,1,2),plus:2}
 const higher={...item(2,2,23),house:2},book=volumeOf(manuals[j][0],zones[1])
 const extra=[locked,oil,trial,boost,higher,book]
 hero.bag.push(...extra);hero.store=[item(1,1,2)]
 const list=clearList(100)
 assert.equal(list.length,46)
 const take=new Set(list.filter(r=>r.ordinary).map(r=>r.e))
 assert.equal(take.size,42)
 const plan=scrapTotals(take),cash=hero.gold,ore=hero.frags
 const commit=chosen=>clearByLevel(100,chosen,JSON.stringify([...chosen]))
 const stamp=JSON.stringify([...take])
 check.plus=9;assert(!clearByLevel(100,take,stamp));check.plus=0
 for(const bad of [...extra.filter(e=>e!==oil&&e!==boost),hero.store[0],hero.gear[0]])assert(!commit(new Set([check,bad])))
 check.lock=true;assert(!commit(take));check.lock=false
 assert.equal(cash,hero.gold);assert.equal(ore,hero.frags)
 assert.equal(commit(take),42);assert(!commit(take))
 assert.equal(hero.gold,cash+plan.gold);assert.equal(hero.frags,ore+plan.frags)
 assert.deepEqual(hero.bag,extra);assert.equal(hero.store.length,1)
 const saved=JSON.stringify(hero.bag);hero=null;saves=JSON.parse(storage[saveKey]);start(j)
 assert.equal(saved,JSON.stringify(hero.bag))
 enterYard();assert(!clearList(300).length);leaveYard()
 console.log(j,'same model, inherited attributes, 42 low items, one tap',safe,'by level',take.size,'protected, atomic, reload passed')
}
`)
run(`
for(let j=0;j<3;j++){
 fresh(j,300,11)
 hero.gear.forEach((e,i)=>{e.house=i<2?2:1;e.plus=9})
 hero.gear[1].house=1;hero.gear[11].house=2;statLine(hero)
 for(const slots of [[2,11],[6,10]]){
  hero.bag=Array.from({length:20},(_,i)=>({...item(slots[i%2],1,1),house:2}))
  assert.equal(recyclePlan().count,18)
  recycle()
  assert.equal(hero.bag.length,2);assert.equal(recyclePlan().count,0)
 }
 hero.bag=[]
 const w={...item(0,8,25),luck:5,plus:4,edge:1}
 hero.rules.floor=12;hero.rules.extreme=false;hero.rules.better=false
 collect({e:w},true)
 const a=item(0,8,2),b=item(0,8,3)
 assert(secureDrop({e:a}));collect({e:a},true)
 assert(secureDrop({e:b}));collect({e:b},true)
 assert(!secureDrop({e:item(0,8,1)}))
 assert(fusionPlan(hero.bag));assert.equal(recyclePlan().count,0)
 w.roll=5
 const betterBase=item(0,8,25)
 assert(secureDrop({e:betterBase}));collect({e:betterBase},true)
 assert(hero.bag.includes(betterBase)&&recyclePlan().items.has(a));recycle()
 assert.equal(fusionPlan(hero.bag).result.roll,25)
 assert(hero.bag.includes(w)&&hero.bag.includes(b))
 hero.bag=[];hero.rules.pattern={s:5,t:8}
 for(let i=0;i<30;i++)collect({e:item(5,1,3)},true)
 assert.equal(hero.bag.length,0)
 for(let i=0;i<4;i++)collect({e:item(5,8,4)},true)
 assert.equal(hero.bag.length,3);assert.equal(recyclePlan().count,0)
 persist();hero=null;saves=JSON.parse(storage[saveKey]);start(j)
 assert.equal(hero.rules.pattern.s,5);assert.equal(recyclePlan().count,0)
 delete hero.rules.pattern;assert.equal(recyclePlan().count,3)
 console.log(j,'paired slots, tracked recipe and invested weapon passed')
}
`)
