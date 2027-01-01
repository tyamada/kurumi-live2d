const s=require('sharp'),fs=require('fs'),dir=__dirname+'/../',[poses,angles]=require('vm').runInNewContext(fs.readFileSync(dir+'v1/labels.js','utf8')+';labels'),navy='#162d40',teal='#007a77',muted='#4c6574',bg='#eaf1f2',white='#ffffff',num=x=>String(x).padStart(2,'0')
let box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`,txt=(x,y,t,size,c=navy,w=500,a='start')=>`<text x="${x}" y="${y}" font-family="Hiragino Sans,sans-serif" font-size="${size}" font-weight="${w}" text-anchor="${a}" fill="${c}">${t}</text>`
function page(title,subtitle,tag,n){
return box(0,0,1920,1080,bg)+box(0,0,1920,108,navy)+box(0,0,14,108,'#42d4b9')+txt(40,68,'くるみ',44,white,700)+txt(202,65,'統合原画  第2稿',29,'#a8ded5')+txt(740,70,title,44,white,700)+txt(1868,67,subtitle,32,white,500,'end')+box(0,1072,1920*n/144,8,teal)+txt(462,66,tag,26,'#a8ded5')}
async function render(svg,arr,i){let input=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080">'+svg+'</svg>');await s(input).composite(arr).flatten({background:white}).png({compressionLevel:2}).toFile(frames+'/'+String(i).padStart(3,'0')+'.png')}
async function crop(p,i,x,y,w,h,width,left,top,stage='after',kernel='lanczos3'){
let input=await s(dir+stage+'/'+p+'.png').extract({left:460*(i%4)+x,top:620*(i>>2)+y,width:w,height:h}).resize(width,Math.round(h*width/w),{kernel}).png().toBuffer()
return {input,left,top}}

const path = require('node:path')
const {execFileSync} = require('node:child_process')
const output = path.resolve(process.argv[2] || 'Kurumi-Combined-v2-preview.mp4')
if (fs.existsSync(output)) throw Error('Output already exists: '+output)
const frames = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'kurumi-frames-'))
async function main() {

for(let [j,[p,name]] of Object.entries(poses).entries()){
for(let i=0;i<8;i++){
let count=j*8+i
let svg=page(name,angles[i]+'     /     '+String(count+1).padStart(3,'0')+'  of  128','姿勢  '+num(j+1)+' / 16',count+1)+box(24,125,690,930,white,14)+box(738,125,1158,814,white,14)+txt(774,177,'髪と制服の重なり',29,teal,600)+txt(1858,176,'肩・襟・毛先　3倍',25,muted,400,'end')
for(let k=0;k<8;k++)svg+=box(738+146*k,958,136,88,i==k?teal:white,10)+txt(806+146*k,1011,angles[k],24,i==k?white:muted,600,'middle')
let arr=await Promise.all([crop(p,i,0,0,460,620,690,24,125),crop(p,i,40,35,380,248,1140,747,189)])
await render(svg,arr,count)
}}
for(let [j,[p,i,x,y,note]] of [['waveA',5,244,216,'毛先の白い縁から、シャツの輪郭を復元'],['shiftR',2,211,146,'肩と髪の間に、素体の陰影を復元']].entries()){
let svg=page(poses[p]+'　'+angles[i],'1画素の補正　'+(j+1)+' / 2','第1稿との比較',136+8*j),arr=[]
for(let k=0;k<2;k++){
let left=33+944*k
svg+=box(left,140,910,795,white,14)+txt(left+455,205,k?'第2稿　修正後':'第1稿　修正前',36,k?teal:navy,600,'middle')
arr.push(await crop(p,i,x-13,y-10,27,21,864,left+23,235,k?'after':'v1/after','nearest'))
}
svg+=txt(960,1014,note+'　（各画像の中央・32倍）',33,navy,600,'middle')
await render(svg,arr,128+8*j)
for(let k=1;k<8;k++)fs.linkSync(frames+'/'+(128+8*j)+'.png',frames+'/'+(128+8*j+k)+'.png')
}

execFileSync('ffmpeg', [
  '-n', '-v', 'error', '-framerate', '4/3', '-i', path.join(frames,'%03d.png'),
  '-vf', 'fps=24,scale=out_color_matrix=bt709,format=yuv420p',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '13', '-g', '18',
  '-movflags', '+faststart', '-an', output
], {stdio:'inherit'})
console.log(output)
}
main().catch(err => { console.error(err); process.exitCode=1 })
  .finally(() => fs.rmSync(frames, {recursive:true,force:true}))
