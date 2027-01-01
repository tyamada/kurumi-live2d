const img=(id,b)=>'<image id="'+id+'" width="460" height="620" xlink:href="data:image/png;base64,'+b.toString('base64')+'"/>'
const svg=(a,i,base='',fg='',scale=1)=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+460*scale+'" height="'+620*scale+'" viewBox="0 0 460 620">'+base+'<g stroke="#231d37" stroke-width="'+(i?.64:1.5)+'" stroke-linejoin="round">'+a.map(m=>'<path id="'+m.id+'" transform="'+m.t+'" fill="'+pal[m.id]+'" d="'+m.d+'"/>').join('')+'</g>'+fg+'</svg>')
const s=require('sharp'),fs=require('fs'),{pal,model}=require('./fit.cjs'),front=require('./front.json').A,groups=require('./groups.json'),assert=require('assert')
let audit=['name,paths,pony,bodyDiff,mouthDiff,assemblyDiff'],ids=['name,id,color'],seen={}
async function make(p,j){
let i=j<24?0:j%8,yaw=p.startsWith('yaw')?(p[4]=='m'?-1:1)*Number(p.slice(5,7))/15:0
let a=(i?model(i):front).map(m=>{
let k=m.id=='tie-base'?'C':m.id[0],shift={P:-2,C:-2,B:0,F:6.6,S:6.6,L:5.5}[k]*yaw
let t=i?'translate(105 0) '+m.t:'translate('+shift+' 0) translate(150 0) scale(.375)'
return {...m,k,t}})
let key=i+'_'+yaw,seq=i?'PHBLSFC':'PHCBLFS',b=await s('base/'+p+'.png').ensureAlpha().png().toBuffer(),src=await s(b).raw().toBuffer(),mask=Buffer.alloc(src.length)
if(!i)for(let y=22;y<128;y++){
let xs=[];for(let x=180;x<=280;x++){let n=(460*y+x)*4;if(Math.min(src[n],src[n+1],src[n+2])<217)xs.push(x)}
if(xs.length){let lo=(460*y+xs[0])*4,hi=(460*y+xs.at(-1)+1)*4;src.copy(mask,lo,lo,hi)}
}
let h=await s(mask,{raw:{width:460,height:620,channels:4}}).png().toBuffer(),layers=[]
let edit=svg(a,i,img('body',b),'',1).toString().replace('<path id="'+a[8].id+'"','</g>'+img('face',h)+'<g stroke="#231d37" stroke-width="'+(i?.64:1.5)+'" stroke-linejoin="round"><path id="'+a[8].id+'"')
fs.writeFileSync('svg/'+p+'.svg',edit)
for(let k of seq){
let buf=k=='H'?h:await s(svg(a.filter(m=>m.k==k),i,'','',3)).resize(460).png().toBuffer()
let file='layers/'+p+'-'+k+'.png';fs.writeFileSync(file,buf);layers.push({input:buf})}
let file='art/'+p+'.png'
await s(b).composite(layers).png().toFile(file)
let out=await s(file).raw().toBuffer(),re=await s(b).composite([...seq].map(k=>({input:'layers/'+p+'-'+k+'.png'}))).raw().toBuffer()
assert(out.equals(re));assert(src.subarray(460*180*4).equals(out.subarray(460*180*4)))
if(!i)for(let y=102;y<=119;y++)assert(src.subarray((460*y+219+yaw*8|0)*4,(460*y+242+yaw*8|0)*4).equals(out.subarray((460*y+219+yaw*8|0)*4,(460*y+242+yaw*8|0)*4)))
assert(new Set(a.map(m=>m.id)).size==a.length);assert(a.filter(m=>m.k=='P').length==8)
let geometry=JSON.stringify(a);if(seen[key])assert.equal(geometry,seen[key]);seen[key]=geometry
for(let m of a){assert(pal[m.id]);ids.push([p,m.id,pal[m.id]].join(','))}
audit.push([p,a.length,8,0,i?'NA':0,0].join(','))
}
;(async()=>{for(let [j,p] of groups.flat().entries())await make(p,j);fs.writeFileSync('verify.csv',audit.join('\n')+'\n');fs.writeFileSync('ids.csv',ids.join('\n')+'\n')})()
