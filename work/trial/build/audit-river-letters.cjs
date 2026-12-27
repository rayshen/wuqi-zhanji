const run=require("../simulation.cjs")
run(`
function panel(){}
for (const j of [0,1,2]){
 fresh(j,300,10)
 hero.pots=[50,40,0,150,40,40];hero.known[manuals[j][0]]=true
 const s=tale();s.chapter=5;s.kings=[1,1];s.choices=[1,1,1];setDefaultMarks(3)
 const v=voyage();v.step=13;v.picks={4:0,10:0}
 assert.equal(startRiver(13),false)
 for (let k=0;k<12;k++){
  travel(0);travel(k+37)
  const p=point('letter')
  assert(p)
  const r=route(hero,p,1,false,true)
  assert(r?.length)
  const data=[j,zone.id,coords(p),r.length,openAt(tx(p),ty(p))]
  assert(!takeLetter())
  navigate(p,p)
  for(let i=0;i<1000&&hero.hp&&goal&&!view;i++)step(1)
  console.log([...data,tiles(p,hero),hero.hp,hero.max,view].join(','))
  if(view!=='letter')relocate(hero,p)
  assert(takeLetter())
  assert(!takeLetter())
  assert(buySign(k))
  assert.equal(stars().dust,0)
  assert.equal(signsKnown(),k+1)
  hero=null;saves=JSON.parse(storage[saveKey]);start(j)
  assert(letterKnown(k))
  travel(k+37)
  assert(!point('letter'))
  travel(0)
  assert.equal(startRiver(13),k===11)
 }
}
`)

