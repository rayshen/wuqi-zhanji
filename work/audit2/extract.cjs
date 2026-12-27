const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const r=path.resolve('../verify-20-final')
const run=require(r+'/simulation.cjs')
const read=f=>fs.readFileSync(r+'/web/'+f+'.js','utf8')
const out={}
for(const k of ['jobs','tiers','slots','isAttack','weights','schools','traits','rings','ringInfo','names','heavenlyArms','mantle','colors','zones','lore','lands','districtTypes','skillSets','manuals','libraries','manualPity','swordOptions','supplies','bundleSize','prices','thrones','cases','endings','chapterNames','inquiryLevel','sealSlots','schoolsOfWar','crownNames','riverVolumes','journeyLine','lampLetters','oracles','gates','gateTactics','lodges','fixedLords','boons','waves','bows','contracts','exchanges','marches','tideRules','breeds','beastParts','beastRanks','treasures','altars','sigils','sigilText','highGear','lineageLv','relics','trailSites','groundNames','townStreets','townPopulation','players','challengers','arenas','festivalsNow','shortcutChoices','smithGoods','stockKinds','tides','reliefs','wildInfo','annexes','elites','frontierMoves','bodySizes','difficultyNames','echoMoves'])out[k]=run(k)
out.letters=Function('return '+read('chronicle-ui').split('const chapterLetters=')[1].split('function announceChapter')[0])()
out.maps=run(`
fresh(0,400,11);stars().mask=4095;hero.roaming=false
const auditMaps=[]
const xyAudit=p=>p?[tx(p),ty(p)]:[]
for(let id=0;id<=54;id++){
 let z=zones[id],a={id,name:z.name,land:lands[z.land],lv:z.lv,rank:z.rank,kind:z.kind||'',lore:lore[id],areas:[]}
 if(id)Object.assign(a,{wild:wildType(id),star:starHall(id),geo:reliefOf(id)?.[0],rare:rareRate(z),first:dropTierName(z,normalFirstTier(z)),high:dropTierName(z,ceiling(z)),common:[1,0].map(j=>dropTierName(z,ordinaryTier(z,j))),chance:fieldGearChance(z),relic:relics[id].name,desc:relicText(relics[id],0),relicRate:relicChance(z),pity:mercy(z),divine:divineChance(id),cd:bossSeconds(z),annex:annexes[id],elite:elites[id],den:bossHall(z),trail:trailSites[id]?trailLoot(z):'',adds:z.adds.map((m,i)=>lore[id]?.[i+1]||mobNames[m]),skill:z.pattern,book:libraries.findIndex(xs=>xs.includes(id)),xp:bountyXp(z)})
 for(const l of (!id?[0]:[0,1,2,...(id===1?[3]:[]),...(groundNames[id]?[10]:[])])){
  travel(id,l)
  const b=mobs.find(m=>m.boss), spot=mobs.find(m=>m.elite)
  const prof=m=>m&&({name:m.name,lv:m.lv,hp:m.max,atk:m.atk,def:m.def,res:m.res,armor:m.armor,pos:xyAudit(m),home:xyAudit(m.home),leash:leash(m),pattern:m.pattern})
  const u={layer:l,name:areaName(),w:field.w,h:field.h,open:field.floor.reduce((s,n)=>s+Number(!!n),0),entry:xyAudit(field.entry),sites:field.points.map(p=>[p.type,p.name||'',...xyAudit(p)]),n:mobs.length,elite:prof(spot),boss:prof(b),foes:[...new Set(mobs.map(m=>m.name))].map(name=>prof(mobs.find(m=>m.name===name)))}
  if(b&&((!l&&wildType(id))||l===2&&!a.boss))a.boss=prof(b)
  a.areas.push(u)
 }
 auditMaps.push(a)
}
auditMaps`)
out.types=run(`Array.from({length:22},(_,idx)=>{let e=idx<12?item(0,idx,0):highModel(0,idx-12,1,0)
return {lv:gearLevel(e),title:[0,1,2].map(j=>baseTitleOf(e,j)),coat:baseTitleOf({...e,s:1}),val:value(e),forge:forgeCost(e),stats:itemStats(e,0)[0],cur:salvage(e),max:itemMax(e),parts:slots.map((s,i)=>({s:i,title:[0,1,2].map(j=>baseTitleOf({...e,s:i},j)),max:itemMax({...e,s:i}),stats:itemStats({...e,s:i},0)}))}
})`)
out.xp=run('Array.from({length:421},(_,i)=>80+i).filter(l=>l<=300||l>=400).map(l=>[l,[300,500].includes(l)?0:needXp(l)])')
out.defaults=run('defaultFilter()')
out.homes=run(`
const houseAreas=[]
for(const i of [0,1,2,3]){
 fresh(0,300,11);startLodge(i)
 houseAreas.push({title:runArea.title,n:field.points.filter(p=>p.lair!=null).map(p=>[p.lair,p.name,...xyAudit(p),p.region,p.shape]),foes:mobs.map(m=>[m.lair,m.name,m.lv,m.max,m.atk])})
}
houseAreas`)
out.scriptMap={}
for(const f of fs.readdirSync(r+'/web').filter(x=>x.endsWith('.js')&&x!=='score.js')){
 const lines=read(f.slice(0,-3)).split('\n')
 out.scriptMap[f]=lines.flatMap((ln,i)=>{let m=ln.match(/^(?:async )?(?:function|const|let) (\w+)/);return m?[[m[1],i+1]]:[]})
}
assert.equal(out.maps.length,55);assert(out.maps.slice(1).every(x=>x.boss))
fs.writeFileSync('audit.json',JSON.stringify(out,null,1))
console.log(out.maps[48].boss,out.homes.map(h=>h.n.length))
