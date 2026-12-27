const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1080,height:608},hasTouch:true})
 await p.addInitScript(()=>{let seed=65;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);requestAnimationFrame=()=>0})
 await p.goto('file://'+process.cwd()+'/web/index.html');await p.waitForSelector('#job0',{state:'attached'})
 console.log(await p.evaluate(()=>{
  start(0);resize();camZone=-1;drawWorld();refresh()
  const a=[]
  for(let radius=2;radius<=6&&a.length<8;radius++)for(const d of dirs){
   const q=atDir(hero,d,radius)
   const x=q.x-camX,y=q.y-camY
   if(!openAt(tx(q),ty(q))||document.elementFromPoint(x,y)!==canvas||a.length>=8)continue
   if([...npcs,...bots.filter(b=>b.present),...mobs].some(a=>Math.abs(q.x-a.x)<30&&q.y>a.y-85&&q.y<a.y+8))continue
   if(field.points.some(s=>Math.abs(q.x-s.x)<44&&q.y>=s.y-92&&q.y<=s.y+8))continue
   closePanel();goal=null;stopAttack();auto=false;refresh()
   canvas.onpointerdown({clientX:Math.round(x),clientY:Math.round(y)})
   a.push([x,y,coords(q),goal&&coords(goal),target?.name,healthBounds.filter(v=>Math.abs(q.x-v.x)<v.w/2&&Math.abs(q.y-v.y+8)<11).map(v=>[v.o.name,q.x-v.x,q.y-v.y+8]).flat()])
  }
  return a
 }))
 }finally{await b.close()}
})()
