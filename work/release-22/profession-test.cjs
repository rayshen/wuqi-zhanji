const run=require('./simulation.cjs')
run(`
for(let j=0;j<3;j++){
 fresh(j,300,5)
 const other=(j+1)%3
 for(const s of slots.keys()){
  const old=hero.gear[s],base=item(s,10,22)
  assert(!('role' in base))
  const a={...base,plus:4,dur:778,house:2,origin:other}
  assert.equal(titleOf(a,j),titleOf({...a,origin:j},j))
  assert.equal(iconOf(a,j),iconOf({...a,origin:j},j))
  const attrs=itemStats(a,j)
  if(isAttack[s]||[1,3,15].includes(s))assert(attrs[j][1]>0)
  for(const k of [1,2])if(k!==j)assert.equal(attrs[k][1],0)
  hero.bag=[a];nextUpgrade()
  assert(gearAssessment(a).auto&&upgrade===a)
  const dest=eqSlot(hero,a)
  equip(a);assert.equal(hero.gear[dest],a)
  assert.equal(a.dur,778);assert.equal(a.house,2);assert.equal(a.plus,4)
  assert.equal(a.origin,other);assert(!fuseBase(a)&&!safeScrap(a))
  hero.gear=fullGear(5);statLine(hero)
 }
 for(const house of [1,2])for(const s of [2,11,6,10]){
  const e={...item(s,3,5),house}
  assert.equal(titleOf(e),[2,11].includes(s)?'雷霆戒指':'雷霆手镯')
 }
 for(const s of [0,1,2,6]){
  hero.bag=[{...item(s,3,10),role:other},item(s,3,10),item(s,3,8)]
  const q=fusionPlan(hero.bag)
  assert(q&&q.result.role==null&&q.result.s===s&&itemStats(q.result)[j][1]>0)
 }
 hero.gear[16]=item(16,4,10);statLine(hero)
 const plain={...item(16,0,7),house:1},unique={...plain,ring:0}
 assert.equal(titleOf(plain),'玄铁灵戒')
 assert(!keepRare({e:plain})&&safeScrap(plain))
 assert(titleOf(unique).endsWith('麻痹特戒')&&keepRare({e:unique})&&!safeScrap(unique))
 for(const realm of [4,5])for(let t=8;t<=11;t++){
  const e={...item(0,t),house:1,realm}
  assert(affix(e).includes(province(e)+'套'))
  assert.equal(gearLevel(e),(realm===4?310:350)+(t-8)*10)
  assert.notEqual(titleOf(e),titleOf(forgeModel(e)))
 }
 for(const z of rankedAreas){
  const r=relics[z.id],base=item(r.s,z.t,22)
  const relic=imprint({...base,relic:z.id},z)
  assert.equal(titleOf(relic),r.name)
  assert(!/[墟敕]·[墟敕]/.test(titleOf(relic)))
  if(r.amount){
   const i=r.index<3?j:r.index
   assert(r.text);assert.equal(extras(relic),attrNames[i]+'上下限 +'+r.amount+' · '+r.text)
   assert.deepEqual(itemStats(relic)[i],itemStats({...relic,relic:null})[i].map(n=>n+r.amount))
  }
  for(const first of [true,false])for(const boss of [true,false])for(let n=0;n<40;n++){
   const e=pickGear(z,{boss},n%3,first)
   assert(e.role==null)
   if(isAttack[e.s])assert(itemStats(e)[j][1]>0)
  }
 }
 hero.gear=fullGear(7)
 Object.assign(hero.gear[0],{plus:5,edge:3,luck:4,dur:334,house:1,lock:true})
 Object.assign(hero.gear[11],{origin:other,roll:21,plus:7,relic:30})
 hero.bag=[{...item(0,6),origin:other},item(2,4),item(1,8),volumeOf(manuals[j][0])]
 hero.store=[item(5,6)]
 hero.unclaimed=[item(11,7)]
 hero.smith.order={weapon:item(0,4,25),until:Date.now()+20000,edge:{win:true}}
 bots[1].gear=fullGear(5)
 statLine(hero);const stats=JSON.stringify(hero.stats)
 persist();hero=null;saves=JSON.parse(storage[saveKey]);start(j)
 assert.equal(JSON.stringify(hero.stats),stats)
 const weapon=hero.gear[0]
 assert(weapon.lock&&weapon.dur===334&&weapon.luck===4&&weapon.plus===5&&weapon.edge===3)
 assert.equal(hero.gear[11].plus,7);assert.equal(hero.gear[11].origin,other)
 assert.equal(hero.bag[0].origin,other);assert.equal(hero.bag.length,5)
 assert.equal(hero.bag[3].origin,j);assert.equal(hero.bag[3].book,manuals[j][0])
 assert(hero.store.length===1&&hero.smith.order.weapon.roll===25)
 for(const e of [...hero.gear,...hero.bag,...hero.store,hero.smith.order.weapon,...bots[1].gear]){
  assert(!('role' in e))
 }
 assert(itemStats(hero.gear[11])[j][0]>=32)
 persist();hero=null;saves=JSON.parse(storage[saveKey]);start(j)
 assert.equal(JSON.stringify(hero.stats),stats)
 console.log(j,'all 18 slots, all 54 relics, fusion, first and repeat drops, books, PK, pending, storage, kiln and bot gear passed')
}
`)
