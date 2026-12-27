const run=require('../simulation.cjs')
const cp=require("node:child_process"),vm=require("node:vm")
const oldSrc=['data','skills','world','expedition','siege','game','actions','combat'].map(n=>cp.execFileSync("unzip",["-p","../../outputs/1.2/Longsha-1.2-source.zip",'web/'+n+'.js'],{encoding:'utf8'})).join('\n')
for(let j=0;j<3;j++){
 let ctx={console,localStorage:{setItem(){},getItem(){}},Date,Math,note(){},hud(){},cue(){},show(){},closePanel(){}}
 const initial=vm.runInNewContext(oldSrc+'\n'+`
 start(${j});hero.gear=fullGear(6);hero.lv=210;statLine(hero)
 hero.bag=[{...item(0,6,8),origin:(job+1)%3},{...item(1,6,8),origin:(job+1)%3}]
 equip(hero.bag[0]);equip(hero.bag[0]);persist()
 JSON.stringify({saves,atk:hero.atk,job})`,ctx)
 run(`{
 const test=${initial}
 hero=null;saves=test.saves;start(test.job)
 console.log('1.2→1.3 旧版异职穿戴',hero.model,test.atk,'→',hero.atk,hero.gear.slice(0,2).map(foreignGear),hero.gear.slice(0,2).map(e=>titleOf(e)))
 }`)
}
