const ink='#102e43',blue='#0065c0',pink='#b12462',teal='#006e69',gold='#f8ac20',purple='#8034d2',blank='#f2f6f8';
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`,txt=(x,y,t,s=18,c=ink,b=500)=>`<text x="${x}" y="${y}" font-family="Hiragino Sans, sans-serif" font-size="${s}" fill="${c}" font-weight="${b}">${t}</text>`;
const line=(a,b,c,w=1,dash='')=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${dash||'none'}"/>`;
const dot=(a,r,c,w=1,b='white')=>`<circle cx="${a[0]}" cy="${a[1]}" r="${r}" stroke="${b}" stroke-width="${w}" fill="${c}"/>`;
const fs=require('fs'),s=require('sharp'),ps=require('./poses.json'),names=require('./names.json'),heads=require('./heads.json'),angles=['正面','右前45°','右側面','右後45°','背面','左後45°','左側面','左前45°']
const pic=(buf,x,y,w,h)=>'<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" xlink:href="data:image/png;base64,'+buf.toString('base64')+'"/>'
const draw=async(f,w,h,z)=>s(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w+'" height="'+h+'">'+rect(0,0,w,h,blank)+z+'</svg>')).png().toFile(f+'.png')
let z=txt(24,42,'くるみ　毛束別原画　／　15姿勢の全身例',26,ink,650)
ps.forEach((p,j)=>{let i=[0,7,1,3,5,6,2,5,0,4,7,1,3,6,0][j],x=14+244*(j%5),y=65+365*Math.floor(j/5)
z+=rect(x,y,236,354,'white',10)+pic(fs.readFileSync('frames/'+p+'-'+i+'.png'),x+3,y,230,310)+txt(x+9,y+335,names[p],15,ink,600)+txt(x+158,y+335,angles[i],14,teal)})
draw('gallery',1240,1160,z)
