const ink='#102e43',blue='#0065c0',pink='#b12462',teal='#006e69',gold='#f8ac20',purple='#8034d2',blank='#f2f6f8';
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`,txt=(x,y,t,s=18,c=ink,b=500)=>`<text x="${x}" y="${y}" font-family="Hiragino Sans, sans-serif" font-size="${s}" fill="${c}" font-weight="${b}">${t}</text>`;
const line=(a,b,c,w=1,dash='')=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${dash||'none'}"/>`;
const dot=(a,r,c,w=1,b='white')=>`<circle cx="${a[0]}" cy="${a[1]}" r="${r}" stroke="${b}" stroke-width="${w}" fill="${c}"/>`;
const fs=require('fs'),s=require('sharp'),ps=require('./poses.json'),names=require('./names.json'),heads=require('./heads.json'),angles=['正面','右前45°','右側面','右後45°','背面','左後45°','左側面','左前45°']
const pic=(buf,x,y,w,h)=>'<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" xlink:href="data:image/png;base64,'+buf.toString('base64')+'"/>'
const draw=async(f,w,h,z)=>s(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w+'" height="'+h+'">'+rect(0,0,w,h,blank)+z+'</svg>')).png().toFile(f+'.png')
async function crop(p,i,n,w=320,h=295){
let [x,y]=heads[p+'-'+i],left=Math.min(192,Math.max(0,Math.round(x-134))),top=Math.max(0,Math.round(y-94))
let im
if(n==0)im=s('base/'+p+'.png').extract({left:i%4*460+left,top:(i<4?0:620)+top,width:268,height:247})
if(n==2)im=s('frames/'+p+'-'+i+'.png').extract({left,top,width:268,height:247})
if(n==1){let buf=await s('raw/'+p+'.png').resize(1536,1024,{fit:'fill'}).png().toBuffer()
im=s(buf).extract({left:i%4*384,top:(i<4?0:512),width:384,height:298})}
return im.resize(w,h,{fit:'contain',background:'white'}).png().toBuffer()
}
async function panel(f,title,rows,all=false){
let W=1136,H=143+rows.length*312,z=rect(0,0,W,74,ink)+txt(24,48,'くるみ　/　'+title,28,'white',650)
for(let [j,t] of ['素体　第3稿','ImageGen 初稿','修正後'].entries())z+=txt(137+j*333,118,t,21,j==2?teal:ink,650)
for(let [r,[p,i]] of rows.entries()){
let y=136+r*312
if(!all)z+=txt(12,y+114,names[p].slice(0,7),15,teal,650)+txt(12,y+138,names[p].slice(7),15,teal,650)
z+=txt(12,y+167,angles[i],18,ink,650)
for(let j=0;j<3;j++)z+=pic(await crop(p,i,j),132+333*j,y,320,295)
}
await draw(f,W,H,z)
}
;(async()=>{
await panel('highlights','主要姿勢の比較',[['waveA',2],['bow',0],['bow',6],['greet',1]])
let z=rect(0,0,1590,76,ink)+txt(20,49,'くるみ　/　毛束別原画　　15姿勢 × 8方向',30,'white',650)
angles.forEach((a,i)=>z+=txt(165+i*177,112,a,19,ink,650))
for(let [r,p] of ps.entries()){
let y=128+r*171
z+=txt(10,y+68,names[p].slice(0,8),17,ink,650)+txt(10,y+92,names[p].slice(8),17,ink,650)
for(let i=0;i<8;i++)z+=pic(await crop(p,i,2,173,162),161+i*177,y,173,162)
await panel('compare/'+p,names[p],angles.map((a,i)=>[p,i]),true)
}
await draw('all120',1590,2694,z)
})()
