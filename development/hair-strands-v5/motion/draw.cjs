const {paths,pal,order}=require('./pose.cjs'),s=require('sharp'),fs=require('fs'),poses=require('./poses.json'),heads=require('./heads.json')
const save=(f,b)=>fs.writeFileSync(f,b)
const src=p=>'base/'+p+'.png'
const img=(id,b)=>'<image id="'+id+'" width="460" height="620" xlink:href="data:image/png;base64,'+b.toString('base64')+'"/>'
const svg=(a,i,base='',fg='',scale=1)=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+460*scale+'" height="'+620*scale+'" viewBox="0 0 460 620">'+base+'<g stroke="#231d37" stroke-width="'+(i?.64:1.5)+'" stroke-linejoin="round">'+a.map(m=>'<path id="'+m.id+'" transform="'+m.t+'" fill="'+pal[m.id]+'" d="'+m.d+'"/>').join('')+'</g>'+fg+'</svg>')
const stamp=(i,input)=>({input,left:i%4*460,top:i<4?0:620})
function fore(buf,p,i){
let J=require('./joints.json')[p+'-'+i];let pixels=Buffer.alloc(460*620*4),mask=new Uint8Array(460*620),[x,y]=heads[p+'-'+i]
for(let j=0;j<460*310;j++){
let [r,g,b]=[buf[j*4],buf[j*4+1],buf[j*4+2]],Y=Math.floor(j/460)
if((r>155&&g>116&&b<110&&r-b>98)||(r>155&&g<147&&b<132&&g<b+85&&Y>y+25)||(r>165&&g>72&&g<177&&b<81&&Y>y-25))mask[j]=1
}
let seen=new Uint8Array(mask.length)
for(let z=0;z<mask.length;z++)if(mask[z]&&!seen[z]){
let q=[z];seen[z]=1
for(let n of q)for(let e of [n+1,n-1,n-460,n+460])if(!seen[e]&&mask[e]){seen[e]=1;q.push(e)}
if(q.length<80&&!(p==='lift'&&q.some(j=>buf[j*4]>184&&buf[j*4+1]>142&&buf[j*4+2]<80)))for(let n of q)mask[n]=0
}
for(let j=0;j<460*310;j++){
let r=buf[j*4],g=buf[j*4+1],b=buf[j*4+2]
if(!mask[j]&&Math.min(r,g,b)<156)for(let d of [1,-1,460,-460,461,-461,459,-459,2,-2,920,-920])if(mask[j+d]===1){mask[j]=2;break}
if(!mask[j]&&j>460*8){
for(let name of ['RElbow','RWrist','RShoulder']){
let [a,b]=J[name],dx=j%460-a,dy=Math.floor(j/460)-b
if(dx*dx+dy*dy<=(name=='RWrist'?49:49)&&buf[(460*Math.round(b)+Math.round(a))*4]<100 &&(name!='Neck'||Math.floor(j/460)>y+40))mask[j]=2
}
}
if(mask[j])buf.copy(pixels,j*4,j*4,j*4+4)
}
return pixels
}
async function render(p,full){
let cells=[],maps=Object.fromEntries([...'PBLSFCXH'].map(k=>[k,[]]))
for(let i=0;i<8;i++){
let a=paths(p,i),b=await s(src(p)).extract({left:i%4*460,top:i<4?0:620,width:460,height:620}).ensureAlpha().png().toBuffer(),fg=await s(fore(await s(b).raw().toBuffer(),p,i),{raw:{width:460,height:620,channels:4}}).png().toBuffer()
let comp=[]
let srcbuf=await s(b).raw().toBuffer(),back=Buffer.alloc(srcbuf.length),[hx,hy]=heads[p+'-'+i]
for(let z=0;z<460*280;z++){
let dx=z%460-hx,dy=Math.floor(z/460)-hy
if(i!==0|| (dx/53)**2+(dy/55)**2>1)continue
let j=z*4,r=srcbuf[j],g=srcbuf[j+1],blue=srcbuf[j+2]
if((r>175&&g>120&&g<246&&blue<224&&r>g+12&&blue>105)||(Math.min(r,g,blue)<118&&Math.max(r,g,blue)-Math.min(r,g,blue)<75))srcbuf.copy(back,j,j,j+4)
}
let face=await s(back,{raw:{width:460,height:620,channels:4}}).png().toBuffer()

for(let k of order(i)){
let c=await s(svg(a.filter(m=>m.k==k),i,'','',2)).resize(460).png().toBuffer()
comp.push({input:c});maps[k].push(stamp(i,c));if(k=="P"){maps.H.push(stamp(i,face));comp.push({input:face})}
}
maps.X.push(stamp(i,fg));comp.push({input:fg})
let c=await s(b).composite(comp).png().toBuffer()
cells.push(stamp(i,c))
save('frames/'+p+'-'+i+'.png',c)
if(full)save('svg/'+p+'-'+i+'.svg',svg(a,i,img('body',b),img('foreground',fg),2).toString().replace('<path id="'+a[8].id+'"','</g>'+img('face',face)+'<g stroke="#231d37" stroke-width="'+(i?.64:1.5)+'" stroke-linejoin="round"><path id="'+a[8].id+'"'))
}
const sheet=arr=>({toFile:async f=>{let out=Buffer.alloc(1840*1240*4);for(let {input,left,top} of arr){let raw=await s(input).ensureAlpha().raw().toBuffer();for(let r=0;r<620;r++)raw.copy(out,((top+r)*1840+left)*4,r*1840,(r+1)*1840)}await s(out,{raw:{width:1840,height:1240,channels:4}}).png().toFile(f)}})
await sheet(cells).toFile('art/'+p+'.png')
if(full)for(let k in maps)await sheet(maps[k]).toFile('layers/'+p+'-'+k+'.png')
}
;(async()=>{for(let p of process.argv.length>2?process.argv.slice(2):poses)await render(p,true)})()
