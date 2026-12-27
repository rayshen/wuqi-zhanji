const run=require('../simulation.cjs')
run("update="+run("update.toString()").replace("if(events[i].at<=time)", "if(events[i]?.at<=time)"))
run(`
function sign(){
  tale().chapter=1;setDefaultMarks(3)
}
function usePath(n,c,hard=false){
 if(!beginTale(n,hard))return 'locked'
 const r=runArea,t0=time
 const attempts={}
 let calls=0
 const call=()=>{taleTarget(c);calls++}
 call()
 try{
 for(let i=0;i<2200&&!r.won&&hero.hp;i++){
  if(r.n<3&&r.choice<0&&i%8===0&&!goal&&!target?.hp)call()
  if(i%8===0&&r.boss?.hp&&(!target?.hp||r.units.some(m=>m.keeper&&m.hp)&&target?.king!=null))call()
  step(1)
 }
 }catch(e){console.log('error',job,n,hero.lv,r.won,e.message,e.stack.split('\\n').slice(0,4));return 'error'}
 const dt=(time-t0).toFixed(1)
 const verdict=[r.won?'win':hero.hp?'stall':'died',dt,'hp'+Math.round(hero.hp/hero.max*100),'calls'+calls,'fr'+Number(!!r.frenzy),'boss'+(r.boss?Math.round(r.boss.hp/r.boss.max*100):'-')].join('_')
 travel(0)
 return verdict
}
for(const [lvl,t,trained] of [[80,-1,false],[80,0,false],[180,4,true],[220,6,true],[300,10,true],[300,11,true]]){
 for(let j=0;j<3;j++){
 if(t<0){hero=null;saves={};start(j)}else fresh(j,lvl,t)
 if(trained)for(const i of manuals[j])hero.known[i]=true
 sign()
 const a=[]
 for(let n=0;n<5;n++){
  const v=usePath(n,0)
  a.push(v)
  if(!v.startsWith('win'))break
 }
 if(tale().chapter===5){for(let n=3;n<5;n++)a.push(usePath(n,0,true))}
 console.log('first',lvl,t,j,a.join(' / '),tale().chapter,sealCounts())
 }
}
`)
