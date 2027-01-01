// 空の出力フォルダーで node /path/to/movie.cjs を実行。要 sharp、FFmpeg (libx264)、日本語フォント。
const s=require('sharp'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process')
const src=path.resolve(process.argv[2]||path.join(__dirname,'..')),tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'kurumi40-'))
const navy='#152f42',green='#007a76',mint='#60e0c5',white='#ffffff',slate='#436275',bg='#e8f0f2'
const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`,txt=(x,y,t,size,c=navy,w=500,a='start')=>`<text x="${x}" y="${y}" font-family="Hiragino Sans,sans-serif" font-size="${size}" font-weight="${w}" text-anchor="${a}" fill="${c}">${t}</text>`
const yaw=['m15','m08','','p08','p15'],angles=['左 15°','左 8°','正面','右 8°','右 15°'],dirs=['Front','R45','R90','R135','Back','L135','L90','L45'],views=['正面','右前45°','右側面','右後45°','背面','左後45°','左側面','左前45°']
const face=(i,m)=>i==2?m?'art/mouth-'+m:'reference/Front':'art/yaw-'+yaw[i]+(m?'-mouth-'+m:'')
const frames=[],seen=new Set(),csv=['frame,start_s,chapter,source']
function add(ch,file,tag,labels,pos,detail,count){
 const key=JSON.stringify([ch,file,tag,labels,pos,detail])
 for(let j=0;j<count;j++)frames.push(key)
 if(file.startsWith('art/'))seen.add(file.slice(4))
}
for(let m of [0,50]){
 let times=[0,12,32,46,59,73,90,104,121,131]
 for(let [k,i] of [2,1,0,1,2,3,4,3,2].entries())add(0,face(i,m),m?'開口 50%':'閉口',angles,i,'画面基準　／　'+angles[i],times[k+1]-times[k])
}
for(let i of [0,1,2,3,4]){
 for(let [j,m] of [0,25,50,75,100,75,50,25,0].entries())add(1,face(i,m),'顔の向き　'+angles[i],['閉口','25%','50%','75%','100%'],m/25,'開口量　'+m+'%',[8,6,6,6,10,6,6,6,6][j])
}
for(let i of [0,1,2,3,4,5,6,7,0]){
 for(let [k,m]of [0,50,100,50,0].entries())add(2,m?'art/'+(i?dirs[i]:'breath')+'-'+m:'reference/'+dirs[i],views[i]+'　／　4.20 秒周期',['待機','吸気','最大吸気','呼気','待機'],k,'胸・肩・袖　'+['待機','吸気中間','最大吸気','呼気中間','待機'][k],[13,26,27,26,13][k])
}
if(seen.size!==40||require(src+'/names.json').some(([id])=>!seen.has(id)))throw Error('missing key')
async function render(key,num){
 const [ch,file,tag,labels,pos,detail]=JSON.parse(key),title=['顔の左右往復','口の開閉','呼吸'][ch],input=path.join(src,file+'.png')
 const [x,y,w,h,z]=[[120,0,220,148,5],[161,48,138,92,8],[120,93,220,148,5]][ch]
 let svg=box(0,0,1920,1080,bg)+box(0,0,1920,108,navy)+box(0,0,14,108,mint)+txt(42,69,'くるみ',44,white,700)+txt(209,66,'統合原画  第2稿',30,'#b0ded8')+txt(559,66,'0'+(ch+1)+'  /  03',28,mint,600)+txt(740,70,title,45,white,700)+txt(1868,68,tag,32,white,500,'end')+box(24,125,690,930,white)+box(738,125,1158,814,white)+txt(770,177,detail,30,green,600)+txt(1866,176,'原画拡大　'+z+'倍',25,slate,400,'end')
 for(let k=0;k<5;k++)svg+=box(738+234*k,958,222,88,k===pos?green:white,12)+txt(849+234*k,1012,labels[k],28,k===pos?white:slate,600,'middle')
 const card=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080">'+svg+'</svg>')
 const full=await s(input).resize(690,930).png().toBuffer(),zoom=await s(input).extract({left:x,top:y,width:w,height:h}).resize(w*z,h*z).png().toBuffer()
 await s(card).composite([{input:full,left:24,top:125},{input:zoom,left:1317-w*z/2,top:190}]).flatten({background:white}).png({compressionLevel:2}).toFile(num)
}
;(async()=>{
 const cache=new Map()
 for(let [i,key]of frames.entries()){
 const file=path.join(tmp,String(i).padStart(4,'0')+'.png')
 if(cache.has(key))fs.linkSync(cache.get(key),file)
 else {await render(key,file);cache.set(key,file)}
 if(key!==frames[i-1])csv.push([i,(i/25).toFixed(2),JSON.parse(key)[0]+1,JSON.parse(key)[1]].join(','))
 }
 fs.writeFileSync('timing.csv',csv.join('\n')+'\n')
 console.log(frames.length,seen.size,cache.size)
 execFileSync('ffmpeg',['-n','-v','error','-framerate','25','-i',path.join(tmp,'%04d.png'),'-vf','scale=out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','veryfast','-crf','12','-g','25','-movflags','+faststart','-an','Kurumi-Extra40.mp4'],{stdio:'inherit'})
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>fs.rmSync(tmp,{recursive:true,force:true}))
