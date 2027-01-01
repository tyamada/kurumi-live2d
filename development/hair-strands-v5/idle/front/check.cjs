const s=require('sharp'),fs=require('fs'),{A,back}=require('./paths.json')
;(async()=>{
const read=async f=>s(f).removeAlpha().raw().toBuffer()
let orig=await read('base.png'),out=await read('front460.png')
let marks=[[230,138],[184,148],[276,148],[230,171],[166,224],[294,224],[230,234],[190,274],[270,274],[134,292],[326,292],[197,408],[263,408],[190,540],[271,540]]
function dif(x,y,w,h){let count=0;for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){let u=(j*460+i)*3;if(orig.readUIntBE(u,3)!=out.readUIntBE(u,3))count++}return count}
console.log('marks',marks.map(([x,y])=>dif(x-3,y-3,7,7)),'eyesLeft',dif(204,80,19,14),'eyesRight',dif(238,80,19,14),'between',dif(223,80,15,14),'lower',dif(0,175,460,445))
let tally={}
for(let v of A)tally[v.id]=0
let merged=await read('after.png'),keys=Object.fromEntries(A.map(m=>[parseInt(m.c.slice(1),16),m.id]))
for(let k=0;k<merged.length;k+=3){let t=keys[merged.readUIntBE(k,3)];if(t)tally[t]++}
console.log(tally)
let slots='PCBLFS'.split('').map(k=>({input:'layers/'+k+'.png'}))
let rec=await s('base.png').resize(1840).composite(slots).removeAlpha().png().toBuffer()
let z=await read(rec);console.log('max',z.reduce((m,c,j)=>Math.max(m,Math.abs(c-merged[j])),0))
})()
