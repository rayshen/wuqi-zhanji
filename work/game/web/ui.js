'use strict'
let toastTimer,joystick=null,recordX=0,recordY=0,playing=false
function toast(s){clearTimeout(toastTimer);$('toast').textContent=s;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,2000)}
function resize(){
 const w=innerWidth,h=innerHeight
 width=clamp(Math.round(w*540/h),960,1240);scale=Math.min(w/width,h/540)
 Object.assign($('stage').style,{width:width+'px',height:'540px',left:((w-width*scale)/2)+'px',top:((h-540*scale)/2)+'px',transform:'scale('+scale+')'})
 cv.width=width
 if(hero)hud()
}
function ico(id,s=0){return '<i class="ico" style="background-position:'+id%6*20+'% '+Math.floor(id/6)*20+'%;'+(s?'width:'+s+'px;height:'+s+'px;':'')+'"></i>'}
function stopInput(){held=false;move={x:0,y:0};keys={};joystick=null}
function modal(title,html,actions={},fixed=false){
 stopInput();$('veil').hidden=false
 $('panel').innerHTML='<h2>'+title+'</h2>'+(!fixed?'<button class="close" id="close">×</button>':'')+html
 if(!fixed)$('close').onclick=closePanel
 for(let [id,f] of Object.entries(actions))if($(id))$(id).onclick=f
}
function closePanel(){if(hero&&hero.hp)$('veil').hidden=true}
window.goBack=()=>{if($('veil').hidden)menu();else closePanel()}
function select(){
 const desc=['近战 · 半月群攻','远程 · 雷电冰咆哮','施毒 · 治疗续航']
 modal('龙 沙 旧 梦　·　选择职业','<div class="choices">'+jobs.map((n,i)=>'<button id="job'+i+'"><canvas width="128" height="125" id="avatar'+i+'"></canvas><br>'+n+'<small>'+desc[i]+'</small><b>'+(jobData[i]?'继续游戏':'进入龙沙城')+'</b></button>').join('')+'</div><p style="text-align:center"><small>离线试玩　·　各职业独立保存　·　'+(saveProblem?'当前环境无法存档':'开局 80 级')+'</small></p>',{},!hero)
 jobs.forEach((s,i)=>{
   let ctx=$('avatar'+i).getContext('2d')
   for(let layer of layers(i,jobData[i]?.gear?.[0]?.tier||0,6))sprite(ctx,layer,'stance',0,7,69,108,.57)
   $('job'+i).onclick=()=>{start(i);playing=true}
 })
}
function death(){modal('重伤倒地','<p>本次试玩保留身上的装备和背包。</p><footer><button id="back">回城复活</button></footer>',{back:()=>travel(false)},true)}
function home(){travel(!field)}
function clearFight(){auto=false;attacking=false;cast=-1;goal=null;held=false}
function setAuto(){
 if(!field)return toast('先点「传送」进入古墓')
 if(auto)clearFight()
 else{pk=false;aim(null);auto=true}
 hud()
}
function party(){
 if(bot.enemy)return toast('交战中，脱战后再组队')
 bot.ally=!bot.ally;pk=false;aim(null)
 log(bot.ally?'清风客：好，组上了！':'清风客已离队。','#77ffdb')
 closePanel();hud();toast(bot.ally?'清风客已加入队伍':'已解散队伍')
}
function duel(){
 if(!field)return toast('安全区不能 PK')
 if(bot.ally)return toast('请先解散队伍')
 if(!bot.hp)return toast('对方正在复活')
 pk=true;auto=false;aim(bot);closePanel();hud();attack()
}
function inspect(){
 aim(bot);auto=false;hud()
 modal('清风客　·　道士','<p>模拟玩家　　生命 '+bot.hp+' / '+bot.max+'　　'+(bot.ally?'队友':bot.enemy?'交战中':'中立')+'</p>'+bot.gear.map((g,k)=>'<div class="row gear">'+(g?ico(g.icon,41)+'<div style="color:'+colors[g.tier]+'">'+g.n+'</div>'+stat(g):slots[k]+'　未装备')+'</div>').join('')+'<footer><button id="join">'+(bot.ally?'解散队伍':'邀请组队')+'</button>'+(field&&!bot.ally?'<button id="duel">主动攻击</button>':'')+'</footer>',{join:party,duel})
}
function stat(g){return (g.slot===1||g.slot===3?'生命 +'+g.v*12:'攻击 +'+g.v)}
function bag(){
 const a=hero.bag
 modal('背包　'+a.length+'/48','<div class="grid">'+Array.from({length:Math.max(a.length,16)},(_,k)=>{let g=a[k];return g?'<button id="g'+k+'" style="border-color:'+colors[g.tier]+'">'+ico(g.icon,46)+'<span>'+(g.lock?'锁':better(g)?'↑':'')+'+'+g.v+'</span></button>':'<button disabled></button>'}).join('')+'</div><p><small>保护锁定、紫色及以上和更好的装备。点物品可穿戴或锁定。</small></p><footer><button id="rec">一键回收</button><button id="char">人物装备</button></footer>',{rec:()=>{recycle();bag()},char:equip})
 a.forEach((g,i)=>$('g'+i).onclick=()=>detail(g))
}
function detail(g){
 const old=hero.gear[g.slot]
 modal(slots[g.slot],'<div class="row">'+ico(g.icon,70)+'<div style="color:'+colors[g.tier]+'">'+g.n+'<br>'+stat(g)+'</div></div><p>已穿戴　'+(old?old.n+'　'+stat(old):'空')+'</p><footer><button id="put">穿戴</button><button id="lock">'+(g.lock?'解锁':'锁定')+'</button><button id="bagBack">背包</button></footer>',{put:()=>{wear(g);bag()},lock:()=>{g.lock=!g.lock;persist();bag()},bagBack:bag})
}
function equip(){
 modal('无名　·　'+jobs[job]+'　'+hero.lv+' 级','<p>攻击 '+hero.atk+'　生命 '+hero.max+'　击杀 '+hero.kills+'　金币 '+hero.gold+'</p>'+hero.gear.map((g,k)=>'<div class="row gear">'+slots[k]+(g?ico(g.icon,42)+'<div style="color:'+colors[g.tier]+'">'+g.n+'</div>'+stat(g):'　未装备')+'</div>').join('')+'<footer><button id="bagBack">打开背包</button></footer>',{bagBack:bag})
}
function menu(){
 modal('游戏菜单','<p>点地面或拖动左侧摇杆移动。点怪物连续攻击，技能会自动追到施法距离。传送进入古墓，北侧有统领。</p><p>点击清风客查看装备、组队。野外主动攻击才会触发 PK。点玩家键可找回他。</p><p>掉落停留片刻后附近自动拾取。回城会刷新古墓并清除地面物品。</p><p><small>键盘　WASD 移动 · 空格攻击 · 123 技能 · B 背包 · T 传送 · F 挂机</small></p><footer><button id="role">切换职业</button><button id="credits">素材署名</button><button id="resume">继续</button></footer>',{role:select,credits:()=>{modal('开放素材与许可','<pre id="license"></pre>');$('license').textContent=notice},resume:closePanel})
}
function potion(blue){
 if(blue)hero.mp=180
 else hero.hp=Math.min(hero.max,hero.hp+240)
 effect(hero,'heal');toast(blue?'法力已恢复':'生命已恢复')
}
function hud(){
 const area=$('hud');area.replaceChildren()
 function button(id,text,x,y,w,h,fn,cl=''){
   let el=document.createElement('button');el.id=id;el.className=cl;el.innerHTML=text
   Object.assign(el.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})
   el.onclick=fn;area.append(el);return el
 }
 function icon(id,name,n,x,y,r,f){
   let el=button(id,ico(n)+'<span>'+name+'</span><em></em>',x-r,y-r,r*2,r*2,f,'round')
   el.setAttribute('aria-label',name);return el
 }
 let x=width/2
 button('mode',pk?'全<br>体':'和<br>平',0,33,36,62,()=>{if(!field)return toast('安全区只能使用和平模式');pk=!pk;if(!pk&&target===bot)aim(null);hud()})
 button('menu','界<br>面',0,100,36,62,menu)
 button('team',bot.ally?'队<br>伍':'组<br>队',0,167,36,62,inspect)
 icon('gate',field?'回城':'传送',35,width-149,54,26,home)
 icon('sell','回收',23,width-209,54,26,recycle)
 icon('auto',auto?'停止':'挂机',17,width-269,54,26,setAuto)
 if(auto)$('auto').classList.add('active')
 button('map','',width-107,26,106,92,()=>toast(field?'红点是怪物，蓝点是清风客，统领在北边':'点传送石或传送按钮出城'),'hit')
 button('pickPlayer','玩家',width-62,350,55,46,inspect,'round')
 button('pickMob','怪物',width-62,454,55,46,()=>{aim(nearest(hero,mobs));if(field)attack();else toast('安全区没有怪物')},'round')
 icon('bag','背包',22,width-222,409,27,bag)
 icon('equip','角色',3,width-222,474,27,equip)
 const atk=icon('attack','普攻',34,width-116,433,52,()=>{})
 atk.onpointerdown=e=>{atk.setPointerCapture(e.pointerId);held=true;attack()}
 atk.onpointerup=atk.onpointercancel=()=>held=false
 skillSets[job].forEach(([name,n],i)=>icon('sk'+i,name,n,width-[147,80,146][i],[318,273,229][i],31,()=>attack(i)))
 ;[['红药',18,()=>potion(false)],['蓝药',19,()=>potion(true)],['随机',20,()=>{clearFight();aim(null);hero.x=330+rand(810);hero.y=290+rand(575);hud()}],['回城',21,()=>travel(false)]].forEach(([n,k,f],i)=>icon('quick'+i,n,k,x-94+i*62,394,26,f))
 button('orb','',x-247,422,90,87,menu,'hit')
 if(upgrade)button('upgrade',ico(upgrade.icon,34)+'<span style="color:'+colors[upgrade.tier]+'">'+upgrade.n+'<br>'+(upgrade.slot===1||upgrade.slot===3?'生命':'攻击')+' +'+((upgrade.v-(hero.gear[upgrade.slot]?.v||0))*(upgrade.slot===1||upgrade.slot===3?12:1))+'</span><b>穿戴 ↑</b>',x-410,235,213,58,()=>{if(upgrade)wear(upgrade)},'upgrade')
}
function coords(e){const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/scale,(e.clientY-r.top)/scale]}
function stick(e){
 const [x,y]=coords(e),dx=x-recordX,dy=y-recordY,d=Math.max(34,Math.hypot(dx,dy))
 move={x:dx/d,y:dy/d}
}
cv.onpointerdown=e=>{
 if(!playing)return
 const [x,y]=coords(e),p={x:x+cx,y:y+cy}
 if(x<217&&y>318){
   clearFight();hud();joystick=e.pointerId;cv.setPointerCapture(joystick);recordX=119;recordY=407;stick(e);return
 }
 if(target===bot&&y<43&&Math.abs(x-width/2)<110)return inspect()
 if(!field&&dist(p,{x:578,y:314})<55)return travel(true)
 const a=nearest(p,[bot,...mobs].filter(o=>Math.abs(o.x-p.x)<35&&p.y<=o.y+18&&p.y>=o.y-(o.boss?135:86)))
 if(a===bot)return inspect()
 clearFight();hud();aim(a)
 if(a)return attack()
 goal={x:clamp(p.x,126,W-126),y:clamp(p.y,field?218:245,H-134)}
}
cv.onpointermove=e=>{if(e.pointerId===joystick)stick(e)}
cv.onpointerup=cv.onpointercancel=e=>{if(e.pointerId===joystick){joystick=null;move={x:0,y:0}}}
onkeydown=e=>{
 const k=e.key.toLowerCase()
 if(k==='escape')return goBack()
 if(!hero||!$('veil').hidden||e.repeat)return
 if('wasd'.includes(k)){keys[k]=true;clearFight();hud()}
 if(k===' ')attack();if(k==='b')bag();if(k==='t')home();if(k==='f')setAuto()
 if(['1','2','3'].includes(k))attack(+k-1)
}
onkeyup=e=>keys[e.key.toLowerCase()]=false
onresize=resize;onblur=stopInput
document.addEventListener('visibilitychange',()=>{stopInput();persist()})
window.persist=persist
let last=0
function tick(now){
 let dt=Math.min(.05,(now-last)/1000);last=now
 if(playing&&$('veil').hidden){
  update(dt);render()
  cd.forEach((v,i)=>{let em=$('sk'+i).lastElementChild;em.style.display=v>time?'flex':'none';if(v>time)em.textContent=(v-time).toFixed(1)})
 }else if(!hero)c.drawImage(images.maps,1,2,623,385,0,0,width,540)
 requestAnimationFrame(tick)
}
resize()
Promise.all(['maps','icons',...Object.keys(atlas)].map(n=>new Promise((ok,bad)=>{
 const im=images[n]=new Image();im.onload=ok;im.onerror=()=>bad(n);im.src=n+(atlas[n]?'.webp':'.png')
}))).then(()=>{$('toast').hidden=true;select();requestAnimationFrame(tick)}).catch(e=>{$('toast').textContent='资源读取失败 '+e;console.error(e)})
