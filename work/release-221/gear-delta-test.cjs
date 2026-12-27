const run=require('./simulation.cjs')
run(`
function expectSwap(e){
 hero.bag=[e]
 const before=sheetValues(hero),json=JSON.stringify(hero)
 const prediction=sheetValues(previewGear(e))
 assert.equal(JSON.stringify(hero),json)
 gearEvents=[]
 equip(e)
 assert.deepEqual(sheetValues(hero),prediction)
 assert.deepEqual(gearEvents,[gearDifference(before,prediction)])
 return Object.fromEntries(gearEvents[0].map(x=>[x.name,x.amount]))
}
for(let j=0;j<3;j++){
 fresh(j,230,3)
 hero.hp-=200
 hero.gear[2].house=hero.gear[6].house=1;statLine(hero)
 const hp=hero.hp,max=hero.max,name=attrNames[j]
 const gain=expectSwap({...item(1,9,22),soul:2,house:1})
 assert.equal(gain['气血上限'],hero.max-max)
 assert(gain['气血上限']>0&&gain[name+'上限']>0&&gain[name+'下限']>0)
 assert.equal(hero.hp,hp);assert.equal(hero.families[1],3)
 hero.hp=hero.max
 const loss=expectSwap(hero.bag[0])
 assert.equal(loss['气血上限'],-gain['气血上限'])
 assert.equal(hero.hp,max)
 expectSwap({...item(0,5,12),style:1})
 const trade=expectSwap({...item(0,5,12),style:0})
 assert(trade[name+'下限']<0&&trade[name+'上限']>0)
 hero.gear[16].ring=5;statLine(hero)
 expectSwap({...item(0,7,10),luck:6,style:4})
 assert.equal(hero.luck,9)
 assert.equal(expectSwap({...item(0,7,10),luck:7,style:4})['幸运'],undefined)
 assert.equal(gearEvents[0].length,0)
 const converted={...item(0,11,23),origin:(j+1)%3}
 const change=expectSwap(converted)
 assert(change[name+'上限']>0&&hero.gear[0]===converted)
 kit(3);hero.bag=fullGear(11);hero.bag[16].ring=3
 const old=sheetValues(hero);gearEvents=[];wearBest()
 assert.deepEqual(gearEvents,[gearDifference(old,sheetValues(hero))])
 assert.equal(gearEvents[0].filter(x=>x.name==='气血上限').length,1)
 assert(gearEvents[0].some(x=>x.name==='吸血'&&x.unit==='%'))
 kit(9);hero.gold=1e6
 hero.gear[1].dur=3;hero.gear[9].dur=6;hero.wearStep=0
 const intact=sheetValues(hero);gearEvents=[];damageWear(hero)
 const broken=sheetValues(hero)
 assert(broken['气血上限']<intact['气血上限'])
 assert.deepEqual(gearEvents,[gearDifference(intact,broken)])
 gearEvents=[];repairGear(true,true)
 assert.deepEqual(sheetValues(hero),intact)
 assert.deepEqual(gearEvents,[gearDifference(broken,intact)])
 hero.gear[0].dur=1;hero.gear[0].trialEdge={win:true,delta:0}
 gearEvents=[];weaponContact(hero,{mob:true},swing(hero))
 assert.equal(hero.gear[0].dur,0)
 assert.equal(hero.gear[0].edge,1)
 assert.deepEqual(gearEvents,[gearDifference(intact,sheetValues(hero))])
}
console.log('All classes: preview, HP limits, set bonus, mixed signs, cap, PK loot swaps, bulk, double break, repair and last hit passed')
`)
