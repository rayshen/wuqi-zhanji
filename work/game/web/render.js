'use strict'
const $=id=>document.getElementById(id),cv=$('world'),c=cv.getContext('2d'),images={}
let width=960,cx=0,cy=0,scale=1,toastEnd=0
const suits=[['plate_boots','plate_greaves','plate_gauntlets','plate_cuirass','plate_helm'],...['','_alt1'].map(s=>['mage_boots','mage_skirt','mage_sleeves','mage_vest','mage_hood'].map(n=>n+s))]
function layers(j,tier,dir){
 let parts=suits[j].slice(),weapon=[['shortsword','longsword','greatsword','zweihander'],['rod','staff','greatstaff','greatstaff'],['shortsword','rod','longsword','greatsword']][j][tier]
 parts.splice([0,0,5,5,5,3,0,0][dir],0,weapon);return parts
}
function sprite(ctx,id,kind,t,dir,x,y,size){
 let data=atlas[id],seq=data[kind]||data.stance
 const f=seq.frames[Math.floor(t*seq.frames.length)%seq.frames.length][dir]
 if(!f||f[2]<2)return
 const [u,v,w,h,ox,oy]=f,[a,b]=data.ratio
 ctx.drawImage(images[id],u*a,v*b,w*a,h*b,Math.round(x-ox*size),Math.round(y-oy*size),Math.ceil(w*size),Math.ceil(h*size))
}
function txt(str,x,y,color='#fff4d4',size=14,align='center'){
 c.font='bold '+size+'px Arial,"PingFang SC",sans-serif';c.textAlign=align;c.lineWidth=2.6;c.strokeStyle='#170e0be6';c.strokeText(str,x,y);c.fillStyle=color;c.fillText(str,x,y)
}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function ellipse(x,y,w,h,color,stroke='#0000',lw=1){
 c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill();c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()
}
function beam(x,y,col,r=18,h=115){
 const g=c.createLinearGradient(0,y-h,0,y)
 g.addColorStop(0,col+'00');g.addColorStop(1,col+'da')
 c.save();c.globalCompositeOperation='lighter'
 for(let i=1;i<=4;i++){c.globalAlpha=.13;rect(x-r*i/4,y-h,r*i/2,h,g)}c.globalAlpha=1;rect(x-1.5,y-h,3,h,g);ellipse(x,y,r*1.4,r*.44,col+'50',col)
 for(let i=0;i<9;i++)rect(x+Math.cos(i*2.7+time)*r*.64,y-(time*46+i*23)%h,2,2,col)
 c.restore()
}
function drawActor(a){
 const x=a.x,y=a.y,alive=a.hp>0
 if(!alive&&time-a.dead>1.4)return
 const size=a.boss?.68:a===hero||a===bot?.46:a.model==='goblin'?.5:.385
 ellipse(x,y+2,a.boss?38:20,a.boss?14:8,'#10080569')
 if(a===target&&alive)ellipse(x,y,30,12,'#b3201040',a===bot&&!a.enemy?'#ffd148':'#ff4521',2)
 if(a.boss&&alive)ellipse(x,y,46,19,'#ff4a001e','#ef602a',1.5)
 let action='stance',t=time*1.25%1
 if(!alive){action='die';t=Math.min(.999,(time-a.dead)/.73)}
 else if(time-a.strike<.4){action=a.action;t=(time-a.strike)/.4}
 else if(a.walk>time){action='run';t=time*1.85%1}
 const models=typeof a.model==='string'?[a.model]:layers(a.model,a.gear[0]?.tier||0,a.dir)
 if(a.hurt>time)c.filter='brightness(170%)'
 for(let model of models)sprite(c,model,action,t,a.dir,x,y,size)
 c.filter='none'
 if(!alive)return
 if(a.def>time)sprite(c,'shield','power',time%1,0,x,y,.43)
 const top=y-(a.boss?128:a.model==='goblin'?53:78),w=a.boss?96:48
 rect(x-w/2-1,top-1,w+2,6,'#160b08');rect(x-w/2,top,w*a.hp/a.max,4,'#ee3025')
 const col=a===hero?'#ffffff':a===bot&&!a.enemy?'#66f7ed':a.boss?'#ffbe34':'#f9ded1'
 txt(a.name+(a.ally?' [队]':''),x,top-5,col,14)
 if(a===hero)txt(Math.ceil(a.hp)+'/'+a.max,x,top+16,'#fff',11)
}
function drawWorld(){
 const x=width/2
 cx=clamp(hero.x-x,0,W-width);cy=clamp(hero.y-288,0,H-540)
 c.save();c.translate(-Math.round(cx),-Math.round(cy))
 c.drawImage(images.maps,field?629:2,2,623,623,0,0,W,H)
 if(!field){
  ellipse(750,350,222,97,'#fff08b09','#ffe69499',2)
  ellipse(750,350,228,101,'#ffe58506','#ffefbe80')
  beam(578,328,'#66e5ff',27)
  txt('传送石',578,280,'#89fcff',16)
  txt('古墓入口',578,300,'#fff19a')
 }
 for(let d of drops){
   const {x,y,g}=d
   if(g.tier>=2)beam(x,y,colors[g.tier])
   c.drawImage(images.icons,g.icon%6*209,Math.floor(g.icon/6)*209,209,209,x-12,y-20,24,24)
 }
 for(let a of [...mobs,bot,hero].sort((a,b)=>a.y-b.y))if(a.y>cy-8&&a.y<cy+700)drawActor(a)
 for(let d of drops)txt(d.g.n,d.x,d.y+18,colors[d.g.tier],15)
 if(goal)ellipse(goal.x,goal.y,12,5,'#ffcb3920','#ffeb82',2)
 for(let f of fx){
   let u=(time-f.t)/f.life
   if(f.str)txt(f.str,f.x,f.y-u*51,f.color,18)
   else sprite(c,f.type,'power',u,f.dir,f.x,f.y,f.type==='thunderstrike'?.55:.65)
 }
 c.restore()
}
function chrome(){
 let x=width/2
 rect(0,0,width,24,'#16120dbf');rect(0,24,width,1,'#bf9e69')
 txt('金币 '+hero.gold,20,17,'#ffda67',14,'left');txt(jobs[job]+'  '+hero.lv+'级',145,17,'#fff2b7')
 txt(field?'危险区':'安全区',width-57,17,field?'#ff834b':'#70fc80')
 const mx=width-106
 c.drawImage(images.maps,field?629:2,2,623,623,mx,26,104,83);rect(mx,26,104,83,'#0002')
 for(let a of [...mobs,bot,hero])if(a.hp)ellipse(mx+a.x*104/W,26+a.y*83/H,a.boss?4:2.5,a.boss?4:2.5,a===hero?'white':a===bot?'cyan':'#fb3920','#361510')
 txt(field?'荒石古墓':'龙沙城',width-55,122,'#ffdd80',15)
 if(target&&target.hp){
  rect(x-106,1,212,37,'#18100adc');rect(x-98,25,196,7,'#4a100e');rect(x-98,25,196*target.hp/target.max,7,'#c61a0f')
  txt(target.name+'   '+target.hp+'/'+target.max+(target===bot?'　查看':' '),x,18,'#ffe076',14)
 }
 const jx=119,jy=407
 ellipse(jx,jy,61,61,'#23171138','#f6deae65',2);ellipse(jx+move.x*39,jy+move.y*39,28,28,'#30201488','#e3c389aa',2)
 rect(0,511,width,29,'#211e1bf2');rect(0,510,width,2,'#a39075')
 let bx=x-203
 ellipse(bx,465,49,49,'#161310','#413324',5);ellipse(bx,465,45,45,'#110d0b','#b8a079',3)
 c.save();ellipse(bx,465,40,40,'#170e0c');c.clip()
 for(let i=0;i<2;i++){
  let g=c.createRadialGradient(bx+(i?14:-14),454,3,bx,465,44)
  g.addColorStop(0,i?'#549afa':'#ff4740');g.addColorStop(.55,i?'#1532b8':'#d80300');g.addColorStop(1,i?'#01051b':'#390000')
  const value=i?hero.mp/180:hero.hp/hero.max
  rect(bx-40+40*i,505-80*value,40,81,g)
 }
 rect(bx-1,423,2,85,'#190e0b');ellipse(bx-16,449,8,5,'#ffffffad');c.restore()
 txt(Math.ceil(hero.hp)+'/'+hero.max+'    '+Math.floor(hero.mp)+'/180',bx,530,'#ffe2c1',13)
 rect(x-133,428,268,81,'#140f0bcc')
 logs.slice(-4).forEach(([t,col],n)=>txt(t,x-128,446+n*18,col,13,'left'))
 txt((field?'荒石古墓':'龙沙城')+'  '+Math.round(hero.x/5)+':'+Math.round(hero.y/5),14,531,'#dacbae',14,'left')
 txt('经验  '+hero.xp%100+' / 100',x+10,530,'#ffe7b6',14)
 rect(x+89,520,x-108,10,'#0c0905');rect(x+89,520,(x-108)*(hero.xp%100)/100,10,'#5f9c2f')
}
function render(){drawWorld();chrome()}
