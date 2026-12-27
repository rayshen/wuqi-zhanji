// Run the same deterministic game simulations as the 2.2.2 release.
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const fs=require('node:fs')
process.chdir(__dirname)
const cases=fs.readFileSync('suite.txt','utf8').trim().split('\n')
const dir='build/logic'
fs.mkdirSync(dir,{recursive:true})
let next=0
async function worker(){
 while(next<cases.length){
  const test=cases[next++],log=fs.openSync(dir+'/'+test.split(' ')[0]+'.txt','w')
  try{
   const child=spawn(process.execPath,test.split(' '),{stdio:['ignore',log,log],timeout:300000})
   const [exit,signal]=await once(child,'exit')
   console.log(test,exit??signal)
   if(exit!==0)process.exitCode=1
  }finally{fs.closeSync(log)}
 }
}
Promise.all(Array.from({length:4},worker)).catch(e=>{console.error(e);process.exitCode=1})

