const s=require('sharp'),poses=require('./poses.json'),fs=require('fs')
;(async()=>{let obj={},out=[]
for(let [r,p] of poses.entries()){
let {data,info:{width:w,height:h}}=await s('raw/'+p+'.png').resize(1536,1024,{fit:'fill'}).removeAlpha().raw().toBuffer({resolveWithObject:true})
for(let i=0;i<8;i++){
let blue=[],g=[],x0=i%4*384,y0=i<4?0:512
for(let y=0;y<267;y++)for(let x=0;x<384;x++){
let j=((y0+y)*w+x0+x)*3,R=data[j],G=data[j+1],B=data[j+2]
if(y<(p=='bow'?254:p=='greet'?193:162)&&G>R+14&&G>B+32&&G>75)g.push([x,y])
if(y<133&&B>R+64&&B>G+38&&B>130)blue.push([x,y])
}
let avg=(a,d)=>a.reduce((n,v)=>n+v[d],0)/a.length
let quant=q=>g[Math.floor(g.length*q)][1],top=quant(.01),end=quant(.98),high=g.filter(v=>v[1]<top+(end-top)*.31),low=g.filter(v=>v[1]>top+(end-top)*.7)
obj[p+'-'+i]={cx:Math.round(avg(blue,0)),cy:Math.round(avg(blue,1)),top,end,dx:Math.round(avg(low,0)-avg(high,0)),pixels:g.length}
}
console.log(p,Array.from({length:8},(_,i)=>obj[p+'-'+i].dx).join(','))
out.push({input:await s('raw/'+p+'.png').resize(320).png().toBuffer(),left:r%3*320,top:Math.floor(r/3)*218})
}
fs.writeFileSync('measure.json',JSON.stringify(obj,null,2))
await s({create:{width:960,height:1090,channels:3,background:'white'}}).composite(out).png().toFile('raw-check.png')})()
