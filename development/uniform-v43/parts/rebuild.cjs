const s=require('sharp'),fs=require('fs'),hash=b=>require('crypto').createHash('sha256').update(b).digest('hex'),raw={width:1840,height:1240,channels:3},rgb=f=>s(f).removeAlpha().raw().toBuffer(),keys=['SH','RB','SK','SO','LO','WT']
process.chdir(__dirname)
;(async()=>{
let rows=['pose,angle,RGB_diff,max_channel_diff,RGB_SHA256'],n=0
fs.mkdirSync('rebuilt',{recursive:true})
for(let f of fs.readdirSync('base').filter(f=>f.endsWith('.png'))){
let p=f.slice(0,-4),b=await rgb('base/'+f),a=Buffer.from(b),layers=[]
for(let k of keys){
let name=p+'_'+k+'.png',l=await s('visible/'+name).ensureAlpha().raw().toBuffer(),c=await rgb('art/'+name)
layers.push({input:'visible/'+name})
for(let t=0,h=0;t<a.length;t+=3,h+=4)if(l[h+3]){
if(l[h+3]!=255||a.readUIntBE(t,3)!=b.readUIntBE(t,3)||l.readUIntBE(h,3)!=c.readUIntBE(t,3)||c.readUIntBE(t,3)==b.readUIntBE(t,3))throw Error(name+' '+t)
a.writeUIntBE(c.readUIntBE(t,3),t,3)
}}
let out='rebuilt/'+f
await s('base/'+f).composite(layers).png().toFile(out)
let d=await rgb(out);if(!a.equals(d))throw Error('mask '+p)
let v=await rgb((process.argv[2]||'../art')+'/'+f)
if(v.length!==d.length)throw Error(p)
for(let i=0;i<8;i++){
let blocks=[],err=0,max=0
for(let y=0;y<620;y++){
let j=3*((620*(i>>2)+y)*1840+460*(i%4))
blocks.push(d.subarray(j,j+1380))
for(let t=j;t<j+1380;t+=3)if(d.readUIntBE(t,3)!=v.readUIntBE(t,3)){err++;for(let h=t;h<t+3;h++)max=Math.max(max,Math.abs(d[h]-v[h]))}}
rows.push([p,i*45,err,max,hash(Buffer.concat(blocks))].join(','));n+=err
}}
console.log(rows.length-1,'frames, differing pixels',n)
if(n||rows.length!==129)throw Error('verification')
fs.writeFileSync('verify.csv',rows.join('\n')+'\n')
})()
