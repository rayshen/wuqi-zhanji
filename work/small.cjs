const sharp=require('sharp'),fs=require('fs')
;(async()=>{for(const n of process.argv.slice(2)){
 const p='work/art02/'+n+'.png'
 if(fs.existsSync(p)){
 const f=sharp(p),{width,height,channels}=await f.metadata()
 console.log(n,width,height,channels)
 await f.resize(420).flatten({background:'#534e49'}).jpeg({quality:85}).toFile('work/'+n+'_small.jpg')
 }
}})()
