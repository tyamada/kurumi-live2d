const navy='#152f42',green='#007a76',mint='#60e0c5',white='#ffffff',slate='#436275',bg='#e8f0f2'
const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`,txt=(x,y,t,size,c=navy,w=500,a='start')=>`<text x="${x}" y="${y}" font-family="Hiragino Sans,sans-serif" font-size="${size}" font-weight="${w}" text-anchor="${a}" fill="${c}">${t}</text>`
const yaw=['m15','m08','','p08','p15'],angles=['左 15°','左 8°','正面','右 8°','右 15°'],dirs=['Front','R45','R90','R135','Back','L135','L90','L45'],views=['正面','右前45°','右側面','右後45°','背面','左後45°','左側面','左前45°']
const s=require('sharp'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),src=process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(__dirname, '..'),keys=require(src+'/keys.json'),frames=[],seen=new Set()
const I='idle-8',labels={[I]:'待機',lift:'肩まで挙げる',waveA:'手振り・内',waveB:'手振り・外',raise:'右腕を上げ始める',explain:'手を差し出す',palm:'掌を返す',bend:'浅いおじぎ',bow:'深いおじぎ',shiftR:'右荷重',shiftL:'左荷重',reach:'指を伸ばす',point:'指差し',ready:'拳を構える',fist:'拳を上げる',greet:'笑顔で手を上げる'}
const actions=[
['あいさつ',['lift','waveA','waveB','waveA','lift'],[10,11,12,14,12,11,10]],
['説明',['raise','explain','palm','explain','raise'],[12,13,16,26,16,13,12]],
['お礼',['bend','bow','bend'],[13,18,33,18,13]],
['左右の重心移動',['shiftR',I,'shiftL'],[14,33,26,33,14]],
['指差し',['raise','reach','point','reach','raise'],[10,10,12,22,12,10,10]],
['ガッツポーズ',['ready','fist','ready'],[12,15,25,15,12]],
['笑顔のあいさつ',['lift','greet','lift'],[12,15,28,15,12]]]
let time=0
function add(mode,title,detail,ids,n,index,step){frames.push({mode,title,detail,ids,n,index,step,start:time});time+=n;ids.forEach(id=>seen.add(id))}
function body(mode){actions.forEach(([title,seq,counts],k)=>[I,...seq,I].forEach((p,j)=>add(mode,title,labels[p],(mode===0?[0,2,5]:views.map((_,i)=>i)).map(i=>p+'-'+i),counts[j],k,j)))}
body(0)
const face=(i,m)=>i==2?m?'mouth-'+m:I+'-0':'yaw-'+yaw[i]+(m?'-mouth-'+m:'')
for(let m of [0,50])for(let [j,i] of [2,1,0,1,2,3,4,3,2].entries())add(1,'顔の左右往復',(m?'開口 50%':'閉口')+'　／　'+angles[i],[face(i,m)],[12,20,14,13,14,17,14,17,10][j],7,i)
for(let i of [2,1,0,3,4,2])for(let [j,m] of [0,25,50,75,100,75,50,25,0].entries())add(2,'口の開閉',angles[i]+'　／　開口 '+m+'%',[face(i,m)],[8,6,6,6,10,6,6,6,6][j],8,m/25)
for(let mode of [3,4])for(let [j,m] of [0,50,100,50,0].entries())add(mode,'呼吸',['待機','吸気・中間','最大吸気','呼気・中間','待機'][j],(mode===3?[0,2]:views.map((_,i)=>i)).map(i=>m?(i?dirs[i]:'breath')+'-'+m:I+'-'+i),[13,26,27,26,13][j],9,j)
body(5)
if(seen.size!==168||keys.some(o=>!seen.has(o.id)))throw Error('coverage')
const tmp=fs.mkdtempSync(path.join(process.cwd(),'render-')),mid=(x,y,t,size,c=navy,w=600)=>txt(x,y,t,size,c,w,'middle')
async function frame(f,k){
let {mode,title,detail,ids,n,index,step,start}=f
let z=box(0,0,1920,1080,bg)+box(0,0,1920,108,navy)+box(0,0,12,108,mint)+txt(39,67,'くるみ',40,white,700)+txt(192,65,'毛束別統合原画　第2稿',26,'#b1ded5')+mid(960,69,title,43,white,700)+txt(1870,67,detail,32,mint,600,'end'),arr=[]
async function image(id,x,y,w,h,roi){let im=s(path.join(src,'art',id+'.png'));if(roi){let [left,top,width,height]=roi;im=im.extract({left,top,width,height})}arr.push({input:await im.resize(w,h,{fit:'contain',background:white}).png().toBuffer(),left:x,top:y})}
if(mode===0||mode===3){
for(let [i,id] of ids.entries()){
let w=mode?928:612,x=mode?22+i*948:22+i*632
z+=box(x,128,w,874,white,14)+mid(x+w/2,175,views[(mode?[0,2]:[0,2,5])[i]],28,green)
await image(id,x+5,187,w-10,808,mode?[110,70,240,212]:null)}
}else if(mode===1||mode===2){
z+=box(22,128,640,874,white,14)+box(682,128,1216,748,white,14)
await image(ids[0],26,132,632,865);await image(ids[0],689,135,1202,734,mode==1?[110,0,240,150]:[162,48,136,84])
let ticks=mode===1?angles:['閉口','25%','50%','75%','100%']
ticks.forEach((t,j)=>{let x=682+245*j;z+=box(x,894,236,108,j==step?green:white,11)+mid(x+118,958,t,30,j==step?white:slate)})
}else{
for(let [i,id] of ids.entries()){let x=22+i%4*472,y=122+Math.floor(i/4)*447
z+=box(x,y,458,436,white,12)+mid(x+229,y+34,views[i],23,green)
await image(id,x+4,y+41,450,391,mode==4?[108,51,244,212]:null)}}
let caption=['全身  ／  3方向','顔の向き  ／  画面基準','開口量  ／  5段階','胸・肩・袖  ／  4.20秒周期','呼吸  ／  8方向','全身  ／  8方向'][mode]
z+=txt(29,1048,caption,24,slate)+txt(1886,1048,'主要原画の切り替え　｜　補間なし',23,slate,500,'end')+box(0,1070,Math.round((start+n)*1920/time),10,green)
let svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080">'+z+'</svg>')
await s(svg).composite(arr).removeAlpha().png({compressionLevel:1}).toFile(path.join(tmp,k+'.png'))
}
;(async()=>{
let list='ffconcat version 1.0\n',csv='start_s,duration_s,mode,title,key,ids\n'
for(let [k,f] of frames.entries()){await frame(f,k);list+='file '+k+'.png\nduration '+(f.n/25).toFixed(2)+'\n';csv+=[(f.start/25).toFixed(2),(f.n/25).toFixed(2),f.mode,f.title,f.detail,f.ids.join('|')].join(',')+'\n'}
fs.writeFileSync('timing.csv',csv);fs.writeFileSync(tmp+'/list.txt',list+'file '+(frames.length-1)+'.png\n')
console.log(tmp,seen.size,time,time/25)
execFileSync('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',tmp+'/list.txt','-vf','fps=25,scale=out_color_matrix=bt709,format=yuv420p','-frames:v',String(time),'-c:v','libx264','-crf','15','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart','Kurumi-Strands-v2-168.mp4'],{stdio:'inherit'})
require('./chapters.cjs')
})().catch(error => { console.error(error); process.exitCode = 1 })
