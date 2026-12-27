const run=require('./simulation.cjs')
run(`
function panel(){}
function mock(j,k,t,br=0){
 const z=zones[k+37]
 fresh(j,k>=13?400:z.lv,t||Math.max(3,z.t-1))
 hero.pots=[50,40,0,150,40,40];hero.known[manuals[j][0]]=true
 const s=tale();s.chapter=5;s.kings=[1,1];s.choices=[1,1,1];setDefaultMarks(3)
 const v=voyage();v.step=k;v.picks={4:br,10:br,16:br}
 if(k>=13)stars().mask=4095
 assert(startRiver(k))
}
function act(){
 const r=runArea,{mode,order}=r.c

 for(let count=0;count<4000&&!r.won&&!r.failed&&hero.hp;count++){
  if(view==='dial'){const i=r.angles.findIndex(a=>a!==0);turnDial(i)}
  else if(view==='local')closePanel()
  else if(view)break

  if(count%6===0){
   let warning=r.judgment||r.bolt||r.warning
   if(warning){
    const good=p=>r.judgment?!r.boss.king?tiles(p,warning)<=1:tiles(p,warning)>2:r.warning?!warning.cells.some(a=>tiles(a,p)===0):tiles(p,warning)>2
    if(good(hero)){stopAttack();goal=null;auto=false}
    else if(!goal){
     const opts=[]
     for(let d=1;d<=6;d++)for(const dir of dirs){const p=atDir(hero,dir,d);if(good(p)&&route(hero,p))opts.push(p)}
     if(opts.length)navigate(opts[0],null,true)
    }
   }else if(r.boss&&r.boss.riverShield&&r.open){
    if(!goal&&(mode==='tide'||r.hold===0))riverSeek(r.progress)
   }else if(r.boss||mode==='guard'){
    if(!auto||!target?.hp||r.units.some(m=>m.keeper&&m.hp)&&target?.king!=null||target?.covered)riverPursue()
   }else{
    if(!goal&&!auto&&!view){
     if(order)riverSeek(order[r.progress])
     if(mode==='mirror')riverSeek(1)
     if(mode==='choice'||mode==='clock')riverSeek(0)
     if(mode==='rescue'||mode==='storm')riverSeek(r.progress)
    }
   }
  }
  step(1)
 }

 assert(r.won,'stalled or died: '+[job,r.k,r.c.mode,hero.hp,coords(hero),r.progress,r.miss])
 if(r.k===17)assert(r.evaded>=2&&r.phase===2&&!r.boss.knot)
 console.log(jobs[job],r.k,r.c.mode,hero.gear[0].t,'time',time.toFixed(1),'hp',hero.hp,'miss',r.miss,'evaded',r.evaded)
}
function load(){ hero=null;saves=JSON.parse(storage[saveKey]);start(job) }
function solveOlder(k,p){
 const lv=inquiryLevel[k]
 if(hero.lv<lv)grantLevels(lv-hero.lv)
 if(k>0){kit([0,2,4,6,6][k]);hero.known[manuals[job][0]]=true}
 assert(beginTale(k));taleTarget(p)
 const r=runArea
 for(let i=0;i<2200&&!view&&hero.hp&&!r.won;i++){
  if(i%12===0&&!goal&&(!auto||!target?.hp||r.units.some(t=>t.keeper&&t.hp)&&target?.king!=null))taleTarget(p)
  step(1)
 }
 console.log('old',job,k,hero.lv,hero.hp,r.won,time.toFixed(1),r.boss?.hp)
 if(!r.won)throw Error('blocked '+k)
 travel(0);load()
}
function play(j){
 hero=null;saves={};start(j)
 tale().chapter=1;setDefaultMarks(3)
 for(const k of [0,1,2,3,4])solveOlder(k,(k+j)%2)
 assert.equal(voyage().step,0);assert.equal(tale().chapter,5)
 
 for(const [k,c] of journeyLine.entries()){
  if(k===13){
   assert(!startRiver(k));assert.equal(signsKnown(),0)
   for(let i=0;i<12;i++){
    travel(37+i)
    const p=point('letter')
    navigate(p,p)
    for(let count=0;count<900&&hero.hp&&goal&&!view;count++)step(1)
    if(view!=='letter')throw Error('no letter in '+zone.id)
    assert(takeLetter());assert.equal(!!buySign(i),i%3===2);travel(0);load()
   }
  }
  if(k===13){assert(!startRiver(k));hero.lv=400;assert.equal(signsKnown(),4);assert(!startRiver(k));for(let q=0;q<12;q++)if(q%3!==2)giveSign(q)}
  const z=zones[c.id]
  if(hero.lv<z.lv){
   assert(!startRiver(k))
   grantLevels(z.lv-hero.lv)
  }
  kit(z.t-1)
  hero.pots=[40,35,0,150,45,45]
  let won=false
  for(let attempt=0;attempt<3&&!won;attempt++){
   assert(startRiver(k))
   act()
   won=runArea.won
   travel(0);load()
  }
  if(!won)throw Error('blocked '+k)
  assert.equal(voyage().step,k+1)
  assert(!startRiver(k+2))
  if(k<17){chooseVerdict(0);assert.equal(tale().chapter,5)}
 }
 assert.equal(hero.lv,400)
 assert.equal(voyage().letters,4095)
 assert.equal(hero.bag.filter(e=>e.realm===5).length,1)
 chooseVerdict(2);assert.equal(tale().chapter,5)
 solveOlder(0,1-j%2);solveOlder(1,j%2)
 chooseVerdict(2);assert.equal(tale().chapter,5);ascent().future=true;chooseVerdict(2);load();assert.equal(tale().chapter,6)
 assert.equal(tale().ending,2);console.log('chain passed',j)
}
for(let j=0;j<3;j++){play(j);for(const k of [4,5,10,11,15,16,17]){mock(j,k,0,1);act()}}
`)
