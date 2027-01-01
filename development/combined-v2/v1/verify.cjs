const s=require('sharp'),fs=require('fs'),hash=b=>require('crypto').createHash('sha256').update(b).digest('hex')
process.chdir(__dirname)
;(async()=>{let rows=['pose,changed,minY,maxY,RGBA_SHA256'],t=0
for(let p of fs.readdirSync('before').filter(f=>f.endsWith('.png'))){
let a=await s('before/'+p).ensureAlpha().raw().toBuffer(),b=await s('after/'+p).ensureAlpha().raw().toBuffer(),r=await s('before/'+p).composite([{input:'overlay/'+p}]).raw().toBuffer()
if(!b.equals(r))throw Error(p)
let n=0,lo=620,hi=0;for(let i=0;i<b.length;i+=4)if(a.readUInt32LE(i)!=b.readUInt32LE(i)){let y=Math.floor(i/7360)%620;lo=Math.min(lo,y);hi=Math.max(hi,y);n++}
t+=n;rows.push([p,n,lo,hi,hash(b)].join(','))}
if(rows.length!=17)throw Error('count')
console.log(t);fs.writeFileSync('verify.csv',rows.join('\n')+'\n')})()
