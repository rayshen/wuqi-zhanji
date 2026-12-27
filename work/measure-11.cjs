const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
let storage={},now=1e6,seed=65
const c={console,assert,Math:Object.create(Math),storage,
 localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},
 Date:{now:()=>now},advance:ms=>now+=ms,note:()=>{},hud:()=>{},cue:()=>{}}
c.Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
const run=s=>vm.runInNewContext(s,c)
const src=names=>names.map(n=>fs.readFileSync(__dirname+'/web/'+n+'.js','utf8')).join('\n')
storage['longsha-1.0']=JSON.stringify({0:{gear:[{s:0,t:6,roll:19,plus:3,lock:true},...Array(17).fill(null)],bag:[],gold:77777,lv:201,kills:243,pots:[51,62,3],quests:{1:{small:6,big:2,claim:true,secret:0}},pref:{simple:true}}})
run(src(['data','skills','world','game','actions','combat']))
run(`
function show(x){view=x}
function closePanel(){view=null}
function step(n){for(let i=0;i<n;i++){advance(50);update(.05)}}
start(0)
for(let n=1;n<=20;n++){
 travel(n);const a=[n,zone.name,field.w,field.h]
 for(const t of ['hall','camp','annex'])a.push(route(hero,point(t),1,false,true)?.length)
 travel(n,1);a.push(route(hero,point('elite'),1,false,true)?.length);console.log(a.join(' '))
}
`)
