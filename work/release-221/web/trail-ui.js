'use strict'
const trailRules={
 twins:['先斩定宝','日魂藏戒，月魄藏镯。先死的那只决定这趟掉什么。','余下一只会暴怒，先压血线，四秒内双杀得上品。'],
 brood:['斩首或围猎','直取首领可截断援兵。围猎要守住三波，再斩首领。','伏兵每名两颗玄晶。二波前斩首，或围猎二十秒内全清得上品。'],
 seal:['引敌破印','镇碑卫铁甲护身，减伤 66%。开战后点金圈，或走到圈后引卫破甲。','引敌成功得上品，本图首领镇印解除五分钟。'],
 duel:['挑一人问剑','铁衣收剑时退到两格，游剑移形前抢占蓝圈。','铁衣十三秒、游剑十二秒内胜出得上品。破招可卸甲。'],
 tide:['毒潭走位','毒蛟扎根不动，吐息前扭头蓄力。绕开绿扇，残血时扇面更宽。','全程避开吐息得上品。可点右上角接着打。'],
 forge:['地火淬兵','地魁蓄力时离开刺阵。击杀后，踏蓝砧铸甲，踏金砧铸盾。','必得一块黑铁。避开全部地刺得上品和两块高纯黑铁。']
}
const trailBrief=z=>{
 const [name,kind]=trailSites[z.id],left=trailLeft(z)
 const affix=z.land>=3?' · '+tides[trailTide(z)]:''
 if(kind==='duel'){
  const pair=[0,1].map(i=>traits[trailChoice(z,i).style].split(' ')[0]).join(' / ')
  return (left?left+'秒后':'问剑')+' · '+pair+affix
 }
 return name+' · '+(left?left+'秒后':trailRules[kind][0])+affix
}
function trailButtons(){
 const r=trailRecord()
 return btn('trailToggle',r.paused?'启用定向':'暂停定向')+
  (!r.paused&&r.mark.tide!=null?btn('trailAffix',r.mark.selectable?'切换潮纹':r.freeTide?'锁定潮纹':'随机潮纹'):'')
}
function markText(z=zone){
 return trailMark(z)?(trailRecord(z).paused?'暂停 · ':'首件 → ')+trailPart(trailMark(z))+(trailMark(z).tide==null?'':' · '+(trailRecord(z).freeTide?'随机潮纹':tides[trailMark(z).tide])):''
}
function annexText(z=zone){
 const reward={iron:'高纯黑铁',jewel:'极品戒镯',vault:'破除 65% 镇印 · 5 分钟'}
 return (reward[z.kind]||rings[(z.id-1)%6]+'特戒 · 残卷')+(wildType(z.id)?' · 密道通野巢':' · 密道通殿')
}
function trailHud(t){
 const left=trailLeft(),name=t.site.name
 if(t.active)return `<b>${name} · ${t.cooling?'选砧':!auto?'续战':'交战中'}</b><br>${trailHint(t)} ›`
 if(t.cleared&&left)return `<b>寻路 · 追击首领　›</b><br>${markText()||zone.boss}`
 if(left)return `<b>${name} · ${left} 秒</b><br>${markText()||'查看其他路线'}　›`
 return `<b>${name}　·　${trailLoot(zone)}</b><br>${trailRules[t.kind][0]} · 点此寻路　›`
}
function trailPanel(){
 const t=field.trail,[title,play,win]=trailRules[t.kind],tier=normalFirstTier(zone)
 const prize=mark=>ico(iconOf(item(mark.s,tier,18)))+trailPart(mark)
 if(t.cooling)return shell('地火未熄','选砧后自动走到对应位置',`<div class="pane center"><h3>一炉只够铸一件</h3><p>蓝砧铸衣甲　·　金砧铸盾牌</p></div><div class="foot">${btn('anvil0','踏蓝砧 · 衣甲')+btn('anvil1','踏金砧 · 盾牌','primary')}</div>`,true)
 const [a,b]=[0,1].map(n=>trailChoice(zone,n))
 const labels={
  twins:['先攻日魂 · 戒指','先攻月魄 · 手镯'],
  brood:['斩首 · '+partName(a.s),'围猎 · '+partName(b.s)],
  seal:['挑战镇碑卫'],
  duel:['铁衣 · '+trailPart(a),'游剑 · '+trailPart(b)],
  forge:['迎战地魁'],tide:['迎战毒蛟']
 }[t.kind]
 const hint=trailMark()?'将替换本图未用的'+trailPart(trailMark())+'定向。':'仅本图生效，不叠加。'
 shell(t.site.name,title+'　·　'+coords(t.site),`<div class="pane center">
 <div class="trailPrize">${prize(a)}${a.s!==b.s||a.style!==b.style?'<span>或</span>'+prize(b):''}</div>
 ${t.kind==='duel'?'<p class="cyan">'+traits[a.style]+'　/　'+traits[b.style]+'</p>':''}
 <p>${play}</p><p class="green">${win}</p>
 <hr><p class="gold">当场掉一件${dropTierName(zone,tier)}装备 · 上品满极品${zone.land>=3?' · '+tides[trailTide(zone)]:''}</p>
 <p>下次本图首领首件同部位，可在${field.wild?'小地图':'殿前'}暂停。${zone.land>=3?'<br>上品定同种潮纹，'+(t.kind==='duel'?'破招可改选，':'')+'须首件出潮纹。':''}</p>
 <small>${hint} 退离十三格重置，再战间隔 150 秒。</small></div>
 <div class="foot">${btn('cancel','离开')+labels.map((v,i)=>btn('trailStart'+i,v,i===labels.length-1?'primary main':'')).join('')}</div>`,true)
}
function tapTrail(p){
 const t=field.trail
 if(!t)return false
 if(!t.active&&Math.abs(t.site.x-p.x)<32&&p.y<t.site.y+14&&p.y>t.site.y-95){
  pathToTrail();return true
 }
 if(t.active&&t.cooling){
  const a=t.anvils.find(a=>Math.abs(p.x-a.x)<50&&p.y>=a.y-88&&p.y<=a.y+25)
  if(a){navigate(a,null,true);return true}
 }
 if(t.active&&t.shadow&&!t.counter&&dist(t.shadow,p)<52){
  t.intercept=true;navigate(t.shadow,null,true);return true
 }
 if(t.active&&t.plate&&!t.broken&&dist(t.plate,p)<42){lureTrail(t);return true}
 return false
}
function drawTrail(p){
 const {x,y}=p,t=field.trail
 const hue={duel:'#ffb34f',twins:'#8af7ff',seal:'#ffda56',tide:'#9afa78',forge:'#ff7332',brood:'#ee93ff'}[t.kind]
 if(t.active){
  if(t.cooling)for(const [i,a] of t.anvils.entries()){
   const c=i?'#ffcd42':'#51eaff'
   rune(a.x,a.y,58,c);sparks(a.x,a.y,c,16,83,34)
   iconDraw(iconOf(item(i?12:1,10,18)),a.x,a.y-33,45)
   textAt(i?'金砧 · 铸盾':'蓝砧 · 铸甲',a.x,a.y-72,c,17,true)
  }
  if(t.shadow&&!t.counter){
   const a=t.shadow
   rune(a.x,a.y,60,'#63eaff')
   textAt('截剑 '+Math.max(0,t.blink-time).toFixed(1)+'秒',a.x,a.y-35,'#9beaff',16,true)
  }
  if(t.plate&&!t.broken){
   const a=t.plate
   rune(a.x,a.y,66,hue);sparks(a.x,a.y,hue,14,35,54)
   textAt('引卫入阵',a.x,a.y-43,hue,17,true)
  }
  return
 }
 const cleared=t.cleared&&trailLeft(),closed=trailLeft()&&!cleared,c=closed?'#aaa599':cleared?'#ffb843':hue
 rune(x,y,56,c)
 const bob=Math.sin(clock*2.8)*4
 if(!closed){glow(x,y-47,51,c,.45);sparks(x,y,c,16,90,47)}
 if(cleared){
  prop('sites',9,x,y+5,108,98)
 }else{
  const double=t.kind==='twins'||t.kind==='forge'
  for(let i=0;i<=(double?1:0);i++){
   const a=trailChoice(zone,i)
   const dx=double?(i?23:-23):0
   iconDraw(iconOf(item(a.s,normalFirstTier(zone),18)),x+dx,y-49+(i?-bob:bob),double?44:58)
  }
 }
 textAt(cleared?'寻路 · 首领':p.name,x,y-siteHeight(p),c,17,true)
}
