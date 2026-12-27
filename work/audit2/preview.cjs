const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs'),assert=require('node:assert/strict')
async function preview(){
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const [width,height] of [[1366,884],[390,844],[852,393],[1252,1156]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:width<1300})
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 await p.goto(pathToFileURL('../../outputs/2.0-review/Wuqi-2.0-离线手册.html').href)
 await p.evaluate(()=>Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode()})))
 const check=await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelectorAll('article section').length,document.querySelectorAll('table').length,document.images.length])
 assert.deepEqual(check,[width,21,94,8])
 if(width===1366||width===390)await p.screenshot({path:'cover'+width+'.jpg',quality:83})
 if(width<=1000)await p.click('#tocToggle')
 await p.click('nav a[href="#ch19"]')
 await p.waitForFunction(()=>location.hash==='#ch19')
 if(width===1366)await p.screenshot({path:'table.jpg',quality:82})
 await p.fill('#q','沈砚舟')
 await p.waitForSelector('mark.current')
 const hits=await p.locator('mark').count()
 assert(hits>4);await p.click('#next');assert.ok((await p.innerText('#count')).startsWith('2 /'))
 await p.fill('#q','无极开天')
 await p.waitForFunction(()=>document.querySelector('mark.current')?.textContent==='无极开天')
 await p.fill('#q','')
 await p.waitForFunction(()=>!document.querySelector('mark'))
 await p.click('#ask')
 assert.equal(await p.inputValue('textarea'),fs.readFileSync('prompt.txt','utf8'))
 await p.click('#dismiss')
 assert.deepEqual(errors,[])
 console.log({width,hits,check,errors})
 await p.close()
 }
 }finally{await b.close()}
}
preview().catch(e=>{console.error(e);process.exitCode=1})
