const ink='#102e43',blue='#0065c0',pink='#b12462',teal='#006e69',gold='#f8ac20',purple='#8034d2',blank='#f2f6f8';
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`,txt=(x,y,t,s=18,c=ink,b=500)=>`<text x="${x}" y="${y}" font-family="Hiragino Sans, sans-serif" font-size="${s}" fill="${c}" font-weight="${b}">${t}</text>`;
const line=(a,b,c,w=1,dash='')=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${dash||'none'}"/>`;
const dot=(a,r,c,w=1,b='white')=>`<circle cx="${a[0]}" cy="${a[1]}" r="${r}" stroke="${b}" stroke-width="${w}" fill="${c}"/>`;
const fs=require('fs'),s=require('sharp'),names=['正面　第5案','右前45°','右側面','右後45°','背面','左後45°','左側面','左前45°']
const pic=(buf,x,y,w,h)=>'<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" xlink:href="data:image/png;base64,'+buf.toString('base64')+'"/>'
const draw=async (f,w,h,z)=>s(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w+'" height="'+h+'">'+rect(0,0,w,h,blank)+z+'</svg>')).png().toFile(f+'.png')
;(async()=>{
for(let [f,ids] of [['right',[1,2,3,4]],['left',[5,6,7]]]){
let z=rect(0,0,1480,80,ink)+txt(24,50,'くるみ　 /　正面待機からの方向展開',29,'white',650)
for(let [c,t] of ['素体　第3稿','ImageGen 初稿','修正後　毛束別原画'].entries())z+=txt(157+c*440,125,t,23,c==2?teal:ink,650)
for(let [r,i] of ids.entries()){
let y=148+r*356
z+=txt(12,y+161,names[i],22,ink,650)
for(let [c,p] of ['base/ref','raw/','art/head'].entries()){
let b=s(p+i+'.png')
if(c==1){let w=i<5?627:724,h=i<5?542:645;b=b.extract({left:0,top:0,width:w,height:h})}
z+=rect(144+c*440,y,430,345,'white')+pic(await b.resize(430,345,{fit:'contain',background:'white'}).png().toBuffer(),144+c*440,y,430,345)
}}
await draw(f,1480,148+ids.length*356,z);await s(f+'.png').resize(800).toFile(f+'-sm.png')
}
for(let body of [false,true]){
let h=body?606:338,w=384,z=rect(0,0,1600,76,ink)+txt(32,50,'くるみ　 /　待機姿勢　　毛束別原画　第5案基準　　8方向',29,'white',650)
for(let i=0;i<8;i++){let x=i%4*396+14,y=96+(i<4?0:h+60)
z+=txt(x+8,y+24,names[i],22,i?ink:teal,650)+pic(await s('art/'+(body?'':'head')+i+'.png').resize(w,h,{fit:'contain',background:'white'}).png().toBuffer(),x,y+38,w,h)}
await draw(body?'standing':'turn',1600,96+2*(h+60),z)
}
})()
