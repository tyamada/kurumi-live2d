const {model,pal}=require('./fit.cjs'),s=require('sharp'),fs=require('fs')
const svg=(i,arr,base=false)=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1840" height="2480" viewBox="0 0 460 620">'+(base?'<image width="460" height="620" xlink:href="data:image/png;base64,'+fs.readFileSync('base/'+i+'.png').toString('base64')+'"/>':'')+'<g transform="translate(105 0)" stroke="#231d37" stroke-width=".64" stroke-linejoin="round">'+arr.map(({id,d,t})=>'<path id="'+id+'" transform="'+t+'" fill="'+pal[id]+'" d="'+d+'"/>').join('')+'</g></svg>')
;(async()=>{
let out=[]
for(let i=0;i<8;i++){
if(i){
let a=model(i)
fs.writeFileSync('svg/'+i+'.svg',svg(i,a,true))
await s('base/'+i+'.png').composite([{input:await s(svg(i,a)).resize(460).png().toBuffer()}]).png().toFile('art/'+i+'.png')
if(process.argv[2])for(let [id,arr] of [...'PBLSFC'].map(k=>[k,a.filter(v=>v.id[0]==k)]).concat(a.map(m=>[m.id,[m]])))await s(svg(i,arr)).png().toFile((id.length==1?'layers':'individual')+'/'+i+'-'+id+'.png')
}
let buf=await s('svg/'+i+'.svg').extract({left:420,top:0,width:1000,height:860}).resize(500).png().toBuffer()
await s(buf).toFile('art/head'+i+'.png')
out.push({input:await s(buf).resize(320).png().toBuffer(),left:i%4*320,top:i<4?0:275})
}
await s({create:{width:1280,height:550,channels:3,background:'white'}}).composite(out).png().toFile('heads.png')
})()
