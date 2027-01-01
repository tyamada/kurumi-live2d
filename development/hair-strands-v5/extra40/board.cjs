const ink='#102e43',blue='#0065c0',pink='#b12462',teal='#006e69',gold='#f8ac20',purple='#8034d2',blank='#f2f6f8';
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`,txt=(x,y,t,s=18,c=ink,b=500)=>`<text x="${x}" y="${y}" font-family="Hiragino Sans, sans-serif" font-size="${s}" fill="${c}" font-weight="${b}">${t}</text>`;
const line=(a,b,c,w=1,dash='')=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${dash||'none'}"/>`;
const dot=(a,r,c,w=1,b='white')=>`<circle cx="${a[0]}" cy="${a[1]}" r="${r}" stroke="${b}" stroke-width="${w}" fill="${c}"/>`;
const fs=require('fs'),s=require('sharp'),ps=require('./groups.json').flat(),heads=require('./heads.json'),angles=['正面','右前45°','右側面','右後45°','背面','左後45°','左側面','左前45°']
const pic=(buf,x,y,w,h)=>'<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" xlink:href="data:image/png;base64,'+buf.toString('base64')+'"/>'
const draw=async(f,w,h,z)=>s(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w+'" height="'+h+'">'+rect(0,0,w,h,blank)+z+'</svg>')).png().toFile(f+'.png')
const raws=['f0','f1','f2','g5','g6']
async function cell(j,k){
let n=j>>3,m=j%8,im=s(k==1?'raw/'+raws[n]+'.png':(k?'art/':'base/')+ps[j]+'.png')
if(k==1){let {width:w,height:h}=await im.metadata();im.extract({left:Math.round(m%4*w/4),top:Math.floor(m/4)*Math.floor(h/2),width:Math.floor(w/4),height:Math.floor(h/2)})}
else im.extract({left:100,top:0,width:260,height:220})
return im.resize(320,270,{fit:'contain',background:'white'}).png().toBuffer()}
function label(j){return j>=24?[angles[j%8],j>=32?'最大吸気':'中間吸気']:[['左15°','左8°','右8°','右15°','正面'][Math.floor(j/5)],'開口 '+(j<20?j%5:j-19)*25+'%']}
async function panel(js,f){let z=txt(20,39,'くるみ　／　毛束別原画　追加40コマ',24,ink,700)
;['素体 第3稿','ImageGen 初稿','修正後'].forEach((t,i)=>z+=txt(147+i*330,82,t,20,i===2?teal:ink,600))
for(let [r,j] of js.entries()){let y=100+r*280,[a,b]=label(j);z+=txt(16,y+117,a,19,ink,650)+txt(16,y+150,b,16,teal)
for(let k=0;k<3;k++)z+=pic(await cell(j,k),140+k*330,y,320,270)}
await draw(f,1130,110+js.length*280,z)}
;(async()=>{let z='';for(let j=0;j<40;j++)z+=pic(await cell(j,2),j%8*200,Math.floor(j/8)*170,198,168)
await draw('all40',1600,850,z)
await panel([0,19,22,30,35],'highlights')
for(let n=0;n<5;n++)await panel(Array.from({length:8},(_,i)=>8*n+i),'compare/'+raws[n])})()
