const sharp=require("sharp"),fs=require('fs')
const dest="work/trial/web/"
const cuts={regal:[[0,248,465,683,896,1118,1374],[0,216,421,635,854,1093]],wildking:[[0,226,463,682,913,1122,1374],[0,216,435,661,886,1125]],giants:[[0,273,558,834,1146,1402],[0,249,549,820,1122]],
 highwarrior:[[0,235,458,669,887,1099,1374],[0,215,441,662,889,1145]],
 highmage:[[0,221,452,670,902,1128,1374],[0,216,440,661,889,1145]],
 hightaoist:[[0,221,452,670,902,1128,1374],[0,220,443,664,887,1145]],
 warrior:[[0,234,464,676,900,1101,1374],[0,215,442,661,886,1145]],
 mage:[[0,223,457,678,902,1133,1374],[0,215,436,658,889,1145]],
 taoist:[[0,222,460,680,910,1128,1374],[0,219,440,664,887,1145]],
 extras:[[0,275,522,801,1137,1402],[0,289,525,798,1122]],
 dragons:[[0,267,554,834,1145,1402],[0,255,533,801,1122]],
 fiends:[[0,254,550,826,1172,1402],[0,285,560,797,1122]],
 beasts:[[0,277,559,845,1148,1402],[0,274,552,849,1122]],
 voids:[[0,269,558,836,1145,1402],[0,275,530,803,1122]]
}
const book=JSON.parse(fs.readFileSync(dest+'atlas.js','utf8').slice(13))
async function main(){
for(let f of ['regal.png','wildking.png']){
let n=f.slice(0,-4),im=sharp(n==='icons'?'work/game/web/icons.png':'work/art02/'+f)
if(cuts[n]||['wings','hardware','title'].includes(n)){
const {data,info:{width:w,height:h,channels}}=await im.raw().toBuffer({resolveWithObject:true})
for(let i=3;i<data.length;i+=4)data[i]=Math.round(Math.min(255,Math.max(0,(data[i]-(n==='hardware'?181:n==='wings'?42:96))*(n==='hardware'?5:n==='wings'?1.38:2.1))))
if(cuts[n]){
const [bx,by]=cuts[n]
book[n]=by.slice(1).map((y1,r)=>{
let top=by[r],xx=new Array(w).fill(0)
for(let y=top;y<y1;y++)for(let x=0;x<w;x++)if(data[4*(y*w+x)+3]>150)xx[x]++
let ex=bx.map((x,i)=>{
 if(!i||x===w)return x
 let b=x
 for(let d=0;d<=(bx.length===6?54:22);d++)for(let t of [x+d,x-d])if(xx[t]<xx[b])b=t
 return b
})
return ex.slice(1).map((x1,c)=>{
 let x0=ex[c],a=x1,b=y1,u=0,v=0,px=0,pw=0
 for(let y=top;y<y1;y++)for(let x=x0;x<x1;x++)if(data[(y*w+x)*4+3]>184){
 a=Math.min(a,x);b=Math.min(b,y);u=Math.max(u,x);v=Math.max(v,y)
 if(y>top+.27*(y1-top)&&y<top+.67*(y1-top)){px+=x;pw++}
 }
 let center=Math.round(px/pw)
 if(bx.length===7&&c===5)center-=14
 return [a,b,u-a+1,v-b+1,center-a]
})
})
}
im=sharp(data,{raw:{width:w,height:h,channels}})
}
if(['icons','relics'].includes(n))im.resize(768)
if(['wings','hardware','title'].includes(n))im.resize(900)
await im.webp({quality:cuts[n]?91:87,alphaQuality:90,effort:5}).toFile(dest+n+'.webp')
}
fs.writeFileSync(dest+'atlas.js','const frames='+JSON.stringify(book))
}
main()
