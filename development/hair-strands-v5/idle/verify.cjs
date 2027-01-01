const s=require('sharp'),fs=require('fs'),{model,pal}=require('./fit.cjs')
;(async()=>{
let rows=['view,id,color,alphaPixels,visibleSolidPixels'],report=[]
for(let i=1;i<=7;i++){
let a=model(i),raw=f=>s(f).ensureAlpha().raw().toBuffer(),im=await raw('art/'+i+'.png'),base=await raw('base/'+i+'.png'),hi=await raw('svg/'+i+'.svg')
let count={},dx=0,low=0,dot=0
for(let j=0;j<hi.length;j+=4){let c=hi.readUIntBE(j,3);count[c]=(count[c]||0)+1}
for(let j=0;j<base.length;j+=4)if(im.readUInt32BE(j)!=base.readUInt32BE(j)){dx++;if(j>=460*4*170)low++;if(base[j]<68&&base[j+1]<68&&base[j+2]>85&&j>=460*4*128)dot++}
if(new Set(a.map(v=>v.id)).size!=a.length||a.some(v=>!pal[v.id]))throw Error(i)
for(let v of a){
let m=await s('individual/'+i+'-'+v.id+'.png').extractChannel('alpha').raw().toBuffer()
let vis=count[parseInt(pal[v.id].slice(1),16)]||0,px=m.reduce((n,x)=>n+(x>=128),0)
rows.push([i,v.id,pal[v.id],px,vis].join(','))
if(!px||!vis)console.log(i,v.id,px,vis)
}
let layers=[...'PBLSFC'].map(k=>({input:'layers/'+i+'-'+k+'.png'}))
let comp=await s('base/'+i+'.png').resize(1840).composite(layers).png().toBuffer()
await s(comp).toFile('art/full'+i+'.png')
let recomposed=await s('base/'+i+'.png').resize(1840).composite(layers).raw().toBuffer()
report.push({i,parts:a.length,dx,low,dot,rebuild:recomposed.equals(await raw(comp))})
}
console.table(report);fs.writeFileSync('inventory.csv',rows.join('\n'));fs.writeFileSync('verify.json',JSON.stringify(report,null,2))
})()
