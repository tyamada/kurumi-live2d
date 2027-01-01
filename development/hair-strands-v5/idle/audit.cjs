const {model,pal}=require('./fit.cjs'),s=require('sharp'),fs=require('fs'),assert=require('assert')
;(async()=>{
let report=[]
for(let i=1;i<=7;i++){
const paths=model(i)
assert(paths.filter(m=>m.id.startsWith('P')).length==8)
const im=await s('art/full'+i+'.png').ensureAlpha().raw().toBuffer()
const slots=[...'PBLSFC'].map(k=>({input:'layers/'+i+'-'+k+'.png'}))
const b=await s('base/'+i+'.png').resize(1840).composite(slots).raw().toBuffer()
assert(b.equals(im))
const byId=await s('base/'+i+'.png').resize(1840).composite(paths.map(m=>({input:'individual/'+i+'-'+m.id+'.png'}))).raw().toBuffer()
let delta=0,n=0
for(let j=0;j<im.length;j+=4){let d=Math.max(...[0,1,2].map(k=>Math.abs(im[j+k]-byId[j+k])));delta=Math.max(delta,d);if(d>8)n++}
report.push({view:i,layers_identical:true,parts_max_delta:delta,pixels_over_8:n})
}
console.table(report);fs.writeFileSync('audit.json',JSON.stringify(report,null,2))
})()
