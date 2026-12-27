const sharp=require('sharp')
;(async()=>{for(let n of process.argv.slice(2)){
let {data,info:{width:w,height:h}}=await sharp('work/art02/'+n+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true})
let alpha=Array(16).fill(0),xx=Array(w).fill(0),yy=Array(h).fill(0)
for(let i=0;i<w*h;i++){let a=data[i*4+3];alpha[a>>4]++;if(a>190){xx[i%w]++;yy[Math.floor(i/w)]++}}
let cuts=(r,k)=>{let l=[]; for(let i=1;i<k;i++){let m=Math.round(i*r.length/k),d=Math.floor(.22*r.length/k),min=Math.min(...r.slice(m-d,m+d));l.push([m,r.indexOf(min,m-d),r.lastIndexOf(min,m+d-1),min])}return l}
let b=!['warrior','mage','taoist'].includes(n)
console.log(n,w,h,alpha.map(x=>Math.round(x/w/h*1000)),cuts(xx,b?5:6),cuts(yy,b?4:5))
}})()
