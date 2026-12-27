'use strict'
// Bonded spirits follow their owner. They do not occupy a walkable cell,
// consume a Taoist summon, or take part in duels and scripted solo trials.
const breeds=[
 ['啸风','tiger',0,'裂爪','每四击撕开护甲，目标 3 秒内多受 20% 伤害。',90,'#ffc65a'],
 ['流萤','moth',1,'星焰','每四击引发星爆，波及目标两格内的敌人。',91,'#ff7962'],
 ['青岚','azure',2,'春雨','每四击为主人和血量最低的队友恢复 10% 气血。',92,'#72ffb5'],
 ['玄甲','island',0,'护主','每四击为主人撑开 2.4 秒的护身盾，伤害减半。',93,'#60caff'],
 ['霜牙','wolf',1,'寒魄','每四击震散职业抗性 5 秒，并让敌人减速。',94,'#87efff'],
 ['赤麟','pet',2,'归元','每四击回蓝 18%，解除主人的中毒与断脉。',95,'#ff95d3']
]
const bondArts=['战士 · 第四击使开天斩回气 1 秒','法师 · 第四击使火雨回气 1 秒','道士 · 第四击使真气回气 2 秒']
const beastParts=['灵牙','护铃','魂佩'],beastRanks=['云纹','玄星','太初']
const beastKey=i=>'beast'+i
const beastName=i=>beastRanks[Math.floor(i/3)]+beastParts[i%3]
const beastBenefit=i=>['攻击 +'+[20,40,70][Math.floor(i/3)]+'%','每 4 击为主人回血 '+[3,6,10][Math.floor(i/3)]+'%','攻击间隔缩短 '+[10,20,30][Math.floor(i/3)]+'%'][i%3]
const ascent=()=>hero.journey.ascent
const companionStocks=Object.fromEntries(Array.from({length:9},(_,i)=>[beastKey(i),['宠·'+beastName(i),[109,108,113][i%3],h=>h.journey.ascent.pack,i]]))
let companions=[]
function initMarch(){
 hero.journey.ascent={breed:-1,gear:[-1,-1,-1],pack:{},wins:{},...hero.journey.ascent}
 companions=[]
}
const hasBond=()=>hero.lv>=400&&!!breeds[ascent().breed]
const bondOf=b=>b===hero?ascent().breed:b.lv>=400?b.id%6:-1
function chooseCompanion(i){
 if(hero.lv<400||runArea||!breeds[i]||ascent().breed===i)return false
 ascent().breed=i
 refreshCompanions();persist();cue('gear');return true
}
function wearCompanion(i){
 if(!hasBond()||runArea||!companionStocks[beastKey(i)]||!stockCount(beastKey(i)))return false
 const a=ascent(),old=a.gear[i%3]
 if(old===i)return false
 if(old>=0&&!canStack(beastKey(old))&&a.pack[i]>1)return note('先为换下的宝宝装备腾一格')
 a.pack[i]--;a.gear[i%3]=i
 if(old>=0)grantStock(beastKey(old))
 persist();cue('gear');return true
}
function craftCompanion(i){
 if(!hasBond()||runArea||i<0||i>=6||stockCount(beastKey(i))<3)return false
 const a=ascent()
 if(!canStack(beastKey(i+3))&&a.pack[i]>3)return note('先腾一格合成宝宝装备')
 a.pack[i]-=3;grantStock(beastKey(i+3));persist();cue('gear');return true
}
function giveBeastGear(tier,slot=rand(3)){
 const i=tier*3+slot,ok=grantStock(beastKey(i))
 log('【宝宝装备】'+beastName(i)+(ok?' 入包':' 待领'),'#7bdfff')
 label(hero,beastName(i),'#7bdfff',true)
 return beastName(i)
}
function companionLoot(m){
 if(hero.lv<400||zone.land!==5||runArea||m.summon||m.tomb)return
 if(m.boss||Math.random()<(m.elite?.35:.065))giveBeastGear(m.boss?(zone.id>=53&&rand(5)===0?2:1):0)
}
function refreshCompanions(){
 const prior=companions;companions=[]
 if(hero.lv<400||inYard()||runArea&&!inMarch())return
 for(const owner of [hero,...bots.filter(b=>b.present&&b.lv>=400)]){
  const i=bondOf(owner)
  if(!breeds[i])continue
  const prev=prior.find(a=>a.owner===owner&&a.breed===i&&a.scene===terrainSeed)
  companions.push(prev||{...unit(breeds[i][0],breeds[i][1],owner.x,owner.y),owner,breed:i,spirit:true,scene:terrainSeed,lv:400,hits:0,ready:time+.55})
 }
}
const partyScale=()=>Math.sqrt(Math.max(1,bots.filter(b=>b.ally&&b.present&&b.hp>0).length))
const bondedTeam=()=>companions.filter(a=>a.owner.hp>0&&(a.owner===hero||a.owner.present&&a.owner.ally)&&tiles(a.owner,hero)<=12)
function companionStep(){
 for(const a of companions){
  const b=a.owner
  if(!b.hp||b!==hero&&!b.present)continue
  const side=b===hero?-1:1
  a.x=b.x+side*33;a.y=b.y-14;a.face=b.face;a.dir=b.dir
  if(!zone.id||a.ready>time||b.stun>time||b.hide>time)continue
  const solo=b!==hero&&!b.ally
  if(solo&&!hunting(b))continue
  const v=solo?b.huntTarget:attacking&&target?.mob?target:nearest(mobs.filter(x=>x.awake&&tiles(b,x)<=4&&canHit(x)),b)
  if(!v?.mob||!canHit(v)||tiles(b,v)>7||!visibleLine(b,v))continue
  const i=a.breed,tint=breeds[i][6],rank=s=>b===hero?Math.floor(ascent().gear[s]/3)+1:1
  a.ready=time+1.5*(1-.1*rank(2))
  a.strike=time;a.swingTime=.34;face(a,v)
  const fourth=++a.hits%4===0
  const hit=(solo||b===hero?b.atk:Math.min(b.atk,hero.atk)/partyScale())*.4*[1,1.2,1.4,1.7][rank(0)]*(fourth?1.9:1)
  effect('orb',a,tint,.28,9,{to:v})
  delay(.28,()=>{
   if(!b.hp||!v.hp||!companions.includes(a)||b!==hero&&(!b.present||solo===b.ally)||tiles(b,v)>9||!visibleLine(b,v))return
   if(!hurt(v,hit,a,false,false,breeds[i][2]?'magic':'physical'))return
   if(!fourth)return
   if(b===hero&&job===breeds[i][2]){
    const spell=[7,16,15][job]
    if(hasSpell(spell))cd[spell]=Math.max(time,cd[spell]-(job===2?2:1))
   }
   label(a,breeds[i][3],tint)
   effect('rise',b,tint,.53,42)
   if(rank(1))heal(b,b.max*[0,.03,.06,.10][rank(1)],'护铃')
   if(i===0)v.red=time+3
   if(i===1){
    effect('flare',v,tint,.53,94)
    for(const m of mobs)if(m!==v&&m.awake&&canHit(m)&&tiles(m,v)<=2&&visibleLine(b,m))hurt(m,hit*.76,a,false,false,'magic')
   }
   if(i===2){
    heal(b,b.max*.10,'春雨')
    const other=!solo&&livingTeam().filter(x=>x!==b&&tiles(b,x)<=8).sort((x,y)=>x.hp/x.max-y.hp/y.max)[0]
    if(other)heal(other,other.max*.10,'春雨')
   }
   if(i===3)b.shield=Math.max(b.shield,time+2.4)
   if(i===4){v.openUntil=time+5;v.slow=time+3}
   if(i===5){b.mp=Math.min(b.mpMax,b.mp+Math.ceil(b.mpMax*.18));b.wound=b.poison=0}
  })
 }
}

function dodgeAlly(b){
 const danger=p=>hazards.some(a=>{
  if(time-a.t<.32||a.root)return false
  if(!a.line)return dist(p,a)<=a.r
  const x=p.x-a.x,y=p.y-a.y,d=x*Math.cos(a.ang)+y*Math.sin(a.ang)
  return d>=0&&d<=a.len&&Math.abs(x*Math.sin(a.ang)-y*Math.cos(a.ang))<=a.width
 })
 if(!danger(b))return false
 const d=dirs.find(d=>!danger(atDir(b,d,2))&&stepOK(tx(b),ty(b),...d)&&!occupied(atDir(b,d)))
 return !!d&&stepTo(b,d,240)
}
