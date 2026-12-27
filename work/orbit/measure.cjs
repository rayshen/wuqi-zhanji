const run=require('./simulation.cjs')
run(`
fresh();hero.lv=400;stars().mask=4095
for(let n=1;n<zones.length;n++){
 travel(n);const a=[n,zone.name,field.w,field.h]
 for(const t of ['hall','camp','annex'])a.push(route(hero,point(t),1,false,true)?.length)
 travel(n,1);a.push(route(hero,point('elite'),1,false,true)?.length);console.log(a.join(' '))
}
`)
