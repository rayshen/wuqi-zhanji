// Boss skills have a fixed telegraph. A player can move out before impact.
function bossCast(m,v){
 const name=m.pattern[m.turn++%m.pattern.length]
 m.cool=time+(m.hp<m.max*.4?3.7:5.2);m.ready=time+1.28;m.busy=time+.98
 swing(m,v);label(m,name,'#ffdb6d',true)
 if(name==='召卫'){
  for(let i=0;i<2;i++){
   const a=spawn(i,m.x+(i?88:-88),m.y+60,false,false,true);a.awake=true;effect('rise',a,'#c875ff',.55,45)
  }
  return
 }
 if(name==='暴怒'){
  m.rage=time+5;effect('rise',m,'#fa3023',.9,106);return
 }
 const line=['吐息','毒牙','飞剑','突袭'].includes(name)
 const self=['震地','狂斩','月蚀','血祭'].includes(name)
 const multiple=['火雨','剑雨','落石','落冰','天雷'].includes(name)
 let color='#ff4523',type='flare'
 if(['冰封','落冰'].includes(name)){color='#53daff';type='ice'}
 if(['毒潭','毒牙'].includes(name)){color='#70ee42';type='venom'}
 if(['天雷','剑雨','月蚀'].includes(name)){color='#cc7aff';type='bolt'}
 const center=self||line?m:v,r=self?181:multiple?74:107
 const ang=Math.atan2(v.y-m.y,v.x-m.x)
 for(let i=0;i<(multiple?4:1);i++){
  const a=ang+i*TAU/3,d=i?149:0,life=1.04+i*.14
  const p={x:center.x+Math.cos(a)*d,y:center.y+Math.sin(a)*d,r,line,ang,len:410,width:58,color,name,t:time,life,source:m}
  hazards.push(p)
  delay(life,()=>{
   if(!m.hp||!hero.hp)return
   if(line){
    effect('line',p,color,.54,p.len,{ang,heavy:true})
    if(name==='突袭'){m.x+=Math.cos(ang)*Math.min(305,dist(v,m));m.y+=Math.sin(ang)*Math.min(305,dist(v,m));keepIn(m)}
   }else effect(type,p,color,.62,r)
   for(const b of livingTeam()){
    const x=b.x-p.x,y=b.y-p.y,forward=x*Math.cos(ang)+y*Math.sin(ang)
    if(line?forward<0||forward>p.len||Math.abs(x*Math.sin(ang)-y*Math.cos(ang))>p.width:dist(b,p)>r)continue
    const dmg=hurt(b,m.atk*(multiple?1.38:1.88),m)
    if(name==='血祭')heal(m,dmg*.9)
    if(type==='ice')b.slow=time+3
    if(type==='venom'){b.poison=time+4;for(let j=1;j<=3;j++)delay(j,()=>hurt(b,m.atk*.24,m))}
    if(name==='震地'||name==='突袭')b.stun=time+.55
   }
  })
 }
}
function mobStep(m,dt){
 if(!m.hp||m.stun>time||m.busy>time)return
 const v=nearest(livingTeam(),m)
 if(!v)return
 const d=dist(m,v)
 if(!m.awake&&d<(m.boss?217:zone.id===11?221:144))m.awake=true
 if(!m.awake||d>535){
  if(d>535)m.awake=false
  if(dist(m,m.home)>22)walk(m,m.home,dt,92,18)
  if(time-(m.lastDamage||0)>6)heal(m,dt*m.max*.035)
  return
 }
 if(m.boss&&m.cool<time&&d<355){bossCast(m,v);return}
 const ranged=[1,2,'ghost','seer','vamp'].includes(m.model)
 if(d>(ranged?202:m.boss?79:52)){walk(m,v,dt,m.boss?107:98,42);return}
 if(m.ready>time)return
 m.ready=time+(m.rage>time?.75:m.boss?1.24:1.5);swing(m,v)
 let n=m.atk*(m.rage>time?1.28:1)
 delay(.19,()=>{
  if(!m.hp||!v.hp)return
  if(ranged)fireBad(m,v,n,'#e56aff',m.model===2?'paper':'orb')
  else if(dist(m,v)<116){effect('arc',m,'#f07b45',.22,m.boss?98:58,{ang:m.face});hurt(v,n,m)}
 })
}
function fighter(b,dt){
 if(!b.hp||b.stun>time)return
 if(!b.pet&&!b.ally&&!b.enemy){
  if(b.wander<time){
   b.wander=time+3+rand(6)
   b.dest=keepIn({x:b.home.x+rand(90)-45,y:b.home.y+rand(62)-31})
  }
  if(b.dest&&dist(b,b.dest)>7)walk(b,b.dest,dt,74)
  return
 }
 const v=b.enemy?hero:target?.mob&&target.hp&&attacking?target:nearest(mobs,hero,b.pet?177:163)
 if(!v?.hp){
  const p={x:hero.x+(b.pet?44:Math.cos(b.id*2.4)*90),y:hero.y+(b.pet?50:Math.sin(b.id*2.4)*75)}
  if(dist(b,p)>28)walk(b,p,dt,234,19)
  return
 }
 const d=dist(b,v),ranged=!b.pet&&b.model!==0
 if(b.enemy&&d>540){b.enemy=false;talk(b,'这次先放过你。');if(target===b)stopAttack();return}
 if(b.enemy&&ranged&&d<78&&b.ready>time){
  walk(b,{x:2*b.x-v.x,y:2*b.y-v.y},dt,145);return
 }
 if(d>(ranged?208:65)){walk(b,v,dt,205,46);return}
 if(b.ready>time)return
 b.ready=time+(b.enemy?.93:1.18);swing(b,v)
 const specialty=!b.pet&&b.cool<time
 if(specialty){
  b.cool=time+6
  if(b.model===1)b.shield=time+2.5
  if(b.model===2){const a=b.enemy?b:hero;heal(a,a.max*.14);effect('rise',a,'#6aff82',.66,36)}
  if(b.model===0&&!v.boss)v.stun=time+.32
 }
 const base=b.enemy?b.atk*.82:b.pet?hero.atk*.57:Math.min(hero.atk*1.15,b.atk)*.56/Math.sqrt(bots.filter(a=>a.ally).length||1)
 const n=base*(specialty?1.65:1)
 delay(.2,()=>{
  if(!b.hp||!v.hp||b.bot&&!b.ally&&!b.enemy)return
  if(ranged){
   if(specialty&&b.model===1){effect('bolt',v,'#a2caff',.4,66);hurt(v,n,b)}
   else fireBad(b,v,n,b.model===2?'#ffeb60':'#ea85ff',b.model===2?'paper':'orb')
  }else if(dist(b,v)<116){effect(b.pet?'flare':'arc',b,'#ffad36',.34,84,{ang:b.face});hurt(v,n,b)}
 })
}
function separateCrowd(dt){
 const units=[...mobs,...bots.filter(b=>b.present),pet,hero].filter(o=>o?.hp>0)
 for(let i=0;i<units.length;i++){
  const a=units[i]
  for(let j=i+1;j<units.length;j++){
   const b=units[j],r=a.boss||b.boss?54:35
   if(Math.abs(a.x-b.x)>r||Math.abs(a.y-b.y)>r)continue
   const d=dist(a,b)
   if(d>=r)continue
   const f=Math.min(.45,dt*8)*(r-d)/Math.max(1,d)
   const x=(a.x-b.x||.5)*f,y=(a.y-b.y||.5)*f
   if(!a.boss){a.x+=x;a.y+=y;keepIn(a)}
   if(b!==hero&&!b.boss){b.x-=x;b.y-=y;keepIn(b)}
  }
 }
}
function update(dt){
 if(!hero||!hero.hp||view)return
 time+=dt
 for(const a of [hero,...mobs,...bots,pet])if(a)a.moving=false
 for(let i=events.length-1;i>=0;i--)if(events[i].at<=time){
  const e=events.splice(i,1)[0];e.f()
  if(!hero.hp)return
 }
 playerStep(dt)
 for(const b of bots){
  if(!b.present)continue
  if(!b.hp&&b.missingUntil<=Date.now()){
   b.missingUntil=0
   if(!b.gear.some(Boolean))b.gear=fullGear(b.gen)
   statLine(b);place(b,b.home.x,b.home.y)
  }
  fighter(b,dt)
 }
 if(pet)fighter(pet,dt)
 if(!hero.cleared)for(const m of mobs)mobStep(m,dt)
 if(zone.id)separateCrowd(dt)
 if(tickAt<=time){
  tickAt=time+.5
  heal(hero,hero.max*(time-(hero.lastDamage||0)>5?.038:.003))
  hero.mp=Math.min(hero.mpMax,hero.mp+6)
  if(hero.pref.potion){
   if(hero.hp<hero.max*.56)drink(0,false)
   if(hero.mp<hero.mpMax*.24)drink(1,false)
  }
  for(const b of bots)if(b.hp&&!b.enemy)heal(b,b.max*.012)
  for(const m of mobs.filter(m=>!m.hp&&m.respawn<=time)){
   mobs.splice(mobs.indexOf(m),1)
   if(!hero.cleared&&!m.boss&&!m.summon)spawn(m.index,m.home.x,m.home.y)
  }
  if(zone.id&&!hero.cleared&&!bossDelay(zone.id)&&!mobs.some(m=>m.hp&&m.boss&&!m.secret))spawnBoss()
  if(time>=saveAt){saveAt=time+3;persist()}
 }
 for(let i=drops.length-1;i>=0;i--){
  const d=drops[i],age=time-d.t
  if(age>100||age>(d.beam?1.6:.64)&&(dist(hero,d)<42||hero.pref.pickup&&(dist(hero,d)<390||age>3.2))&&collect(d))drops.splice(i,1)
 }
 fx=fx.filter(f=>time<f.t+f.life);hazards=hazards.filter(p=>time<p.t+p.life&&p.source.hp)
}
