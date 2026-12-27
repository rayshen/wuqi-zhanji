// Offline, non-destructive calibration. No production save or APK is opened.
// Uses observable grid steps, positions, hit points and screen taps. Thresholds
// and provenance are in REVIEW.md. No safeBounds or leash() as oracle.
'use strict'
const fs=require('node:fs'),path=require('node:path')
const root=fs.existsSync(path.join(__dirname,'simulation.cjs'))?__dirname:path.resolve(__dirname,'..')
const run=require(path.join(root,'simulation.cjs'))
const flags=new Set(process.argv.slice(2))

const report={checks:[],maps:Array(54)}
async function screenCheck(){
  const {chromium}=require('playwright')
  const browser=await chromium.launch({headless:true,channel:'chrome'})
  const {pathToFileURL}=require('node:url')
  const errors=[]
  report.screen=[]
  try{
    const page=await browser.newPage({hasTouch:true})
    page.on('pageerror',e=>errors.push(e.message))
    await page.route(/^https?:/,route=>route.abort())
    await page.addInitScript(()=>{
      // Freeze a real frame: targeting precision is measured separately from
      // moving-unit AI, so a missed tap is not caused by a late viewport update.
      let seed=65
      Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
      window.requestAnimationFrame=()=>0
      document.addEventListener('pointerdown',event=>{
        window.lastPointer={id:event.target.closest('button')?.id||event.target.id,x:event.clientX,y:event.clientY}
      },true)
    })
    await page.goto(pathToFileURL(path.join(root,'web/index.html')).href)
    await page.waitForSelector('#job0',{state:'attached',timeout:15000})
    for(const [width,height] of [[1080,608],[1264,560],[1252,1156]]){
      await page.setViewportSize({width,height})
      const a=await page.evaluate(()=>{
        hero=null;saves={};start(0);resize();camZone=-1;drawWorld();refresh()
        const population=field.crowd||field.visitors||(typeof crowd!=='undefined'?crowd:[])
        const players=[...new Set([...bots.filter(a=>a.present),...(Array.isArray(population)?population:[])])].filter(a=>a.hp!==0)
        const info={tiles:[+(vw/CW).toFixed(2),+(vh/CH).toFixed(2)],tilePx:[+(CW*scale).toFixed(2),+(CH*scale).toFixed(2)]}
        const size=(dx,dy)=>{
          let n=0
          while(n<90&&sanctuary(atDir(hero,[dx,dy],n)))n++
          return n-.5
        }
        info.safeCoverage=[+((size(-1,0)+size(1,0))*CW/vw).toFixed(3),+((size(0,1)+size(0,-1))*CH/vh).toFixed(3)]
        const Z=canvas.getBoundingClientRect()
        function screen(x,y){return [Z.left+(x-camX)*scale,Z.top+(y-camY)*scale]}
        function accessible(x,y){return document.elementFromPoint(...screen(x,y))===canvas}
        function projected(o){
          const pos=displayPos(o),x=pos.x,y=pos.y-unitHeight(o)*.5
          if(accessible(x,y))return {name:o.name,point:screen(x,y),act:o.act}
          if(o.npc){
            for(const offset of [22,-22]){
              if(accessible(x,y+offset))return {name:o.name,point:screen(x,y+offset),offset,act:o.act}
            }
          }
          return null
        }
        info.body=accessible(hero.x,hero.y-40)
        info.population=players.length
        const touchable=players.map(projected).filter(Boolean)
        info.touchable=touchable.length
        info.people=touchable.sort((a,b)=>a.point[0]-b.point[0])
        info.shops=npcs.map(projected).filter(Boolean)
        info.ground=[]
        for(let radius=2;radius<=6&&info.ground.length<8;radius++)for(const d of dirs){
          const p=atDir(hero,d,radius)
          if(!openAt(tx(p),ty(p))||!accessible(p.x,p.y)||info.ground.length>=8)continue
          if([...npcs,...players,...mobs].some(a=>Math.abs(p.x-a.x)<30&&p.y>a.y-85&&p.y<a.y+8))continue
          if(field.points.some(s=>Math.abs(p.x-s.x)<44&&p.y>=s.y-92&&p.y<=s.y+8))continue
          info.ground.push({where:coords(p),point:screen(p.x,p.y)})
        }
        return info
      })
      for(const [key,entries] of [['people',a.people],['shops',a.shops],['ground',a.ground]]){
        for(const candidate of entries){
          await page.evaluate(()=>{closePanel();goal=null;stopAttack();auto=false;refresh();window.lastPointer=null})
          await page.touchscreen.tap(...candidate.point)
          const after=await page.evaluate(()=>({target:target?.name,where:goal&&coords(goal),site:goal?.site?.type,npc:goal?.site?.name,view,attack:!!(attacking||pk||auto),pointer:window.lastPointer}))
          candidate.after=after
          candidate.ok=!after.attack&&(key==='people'?candidate.name===after.target:key==='shops'?candidate.name===after.npc||after.view===candidate.act||candidate.act==='map'&&after.site==='portal':candidate.where===after.where)
        }
        a[key+'Score']=[entries.filter(q=>q.ok).length,entries.length]
      }
      a.lines=await page.evaluate(()=>{
        closePanel();goal=null;stopAttack();auto=false
        const c=square(hero)
        const measure=[]
        for(const d of [[0,-1],[1,0],[0,1],[-1,0]]){
          let k=1
          while(k<90&&sanctuary(atDir(c,d,k)))k++
          const p=atDir(c,d,k-1),first=atDir(c,d,k)
          if(!openAt(tx(first),ty(first))){measure.push({blocked:true});continue}
          relocate(hero,p);manageBoundary();camZone=-1;drawWorld();refresh()
          const box=canvas.getBoundingClientRect()
          const hit=(p,height)=>document.elementFromPoint(box.left+(p.x-camX)*scale,box.top+(p.y-camY-height)*scale)
          const visible=(p,height)=>hit(p,height)===canvas
          const ready=[]
          for(let i=1;i<=8;i++){
            let side=0
            for(let delta=-1;delta<=1;delta++){
              const q=atDir(atDir(p,d,i),[-d[1],d[0]],delta)
              if(openAt(tx(q),ty(q))&&visible(q,39))side++
            }
            ready.push(side)
          }
          measure.push({blocked:false,exact:coords(hero)===coords(p),ready,me:visible(hero,40)})
        }
        return measure
      })
      report.screen.push({width,height,...a})
      const score=(m,min)=>m[1]>=min&&m[0]===m[1]
      const test=(label,pass,measured)=>report.checks.push({label:width+'×'+height+' '+label,pass,measured})
      test('本人可见，画幅可容纳近战和两侧远程',a.body&&a.tiles[0]>=18&&a.tiles[1]>=15,a.tiles)
      test('安全区至少沿一轴跨过七成画幅',Math.max(...a.safeCoverage)>=.7,a.safeCoverage)
      test('人群可单点选中',score(a.peopleScore,65),[a.peopleScore,a.touchable,a.population])
      const mistakes=[...a.people,...a.shops,...a.ground].filter(c=>c.after.attack)
      test('点选、问路和点地没有一次误攻击',mistakes.length===0,mistakes)
      test('能点开同屏服务 NPC 或前往传送阵',score(a.shopsScore,2),a.shopsScore)
      test('可见空地点按能落到指定格',score(a.groundScore,4),a.groundScore)
      test('四向临界近战格可点，各有一条四格横移视野',a.lines.every(m=>m.me&&m.ready.slice(0,4).every(v=>v>0)),a.lines.map(m=>m.ready?.join('')||'X'))
    }

  }finally{await browser.close()}
}

;(async()=>{for(let i=1;i<=3;i++){
  await screenCheck()
  console.log(i,...report.screen.map(a=>[a.width,a.peopleScore,a.people.filter(t=>!t.ok)]))
  if(report.checks.some(t=>!t.pass))process.exitCode=1
}})().catch(e=>{console.error(e);process.exitCode=1})
