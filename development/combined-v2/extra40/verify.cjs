const fs=require('fs'),s=require('sharp'),names=require('./names.json'),keys=['SH','RB','SK','SO','LO','WT','B','L','S','F','P','C'],read=f=>s(f+'.png').removeAlpha().raw().toBuffer(),W=460
const path = require('node:path')
const output = process.argv[2] && path.resolve(process.argv[2])
process.chdir(__dirname)
if (new Set(names.map(([id]) => id)).size !== 40 || names.length !== 40) throw Error('Expected 40 unique frames')
if (output) fs.mkdirSync(output, {recursive:true})
;(async()=>{let rows=['id,direction,layerMismatch,fixedMismatch,footMismatch,mouthMismatch,changedVsDraft'],joints=['id,marker,expectedRise,exactPatch,visible'],fail=0
for(let [id,d]of names){
let [a,b,o,rough]=await Promise.all(['reference/'+d,'base/'+id,'art/'+id,'draft/'+id].map(read))
let merged=await s('base/'+id+'.png').composite(keys.map(k=>({input:'visible/'+id+'_'+k+'.png'}))).raw().toBuffer()
if (merged.length !== W*620*4 || [a,b,o,rough].some(buf=>buf.length!==W*620*3)) throw Error(id)
if (output) {
  const png = await s(merged,{raw:{width:W,height:620,channels:4}}).png().toBuffer()
  fs.writeFileSync(path.join(output,id+'.png'),png,{flag:'wx'})
}
let breath=d!='Front'||id.startsWith('breath'),yaw=id.startsWith('yaw'),v=[0,0,0,0,0]
for(let j=0;j<460*620;j++){
let x=j%460,y=Math.floor(j/460),t=j*3,u=o.readUIntBE(t,3)
if(u!==merged.readUIntBE(j*4,3))v[0]++
if(u!==rough.readUIntBE(t,3))v[4]++
if(u!==a.readUIntBE(t,3)){
if(breath?y<122||y>214||x<104||x>356:yaw?y<17||y>=132||x<183||x>277:y<102||y>118||x<219||x>241)v[1]++
if(y>=510)v[2]++}
if(!breath&&y>=102&&y<=117&&x>=217&&x<=243&&u!==b.readUIntBE(t,3))v[3]++
}
if(breath){
let level=Number(id.split('-').pop())
for(let l of fs.readFileSync('markers.csv','utf8').trim().split(/\r?\n/).slice(1)){
let [dir,lv,k,X,Y,g,h,U,V]=l.split(',');if(dir!=d||+lv!==level)continue
let dy=Math.round(Y-V),x=Math.round(X),y=Math.round(Y),hit=false,eq=true
for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
let t=((y+i)*W+x+j)*3
if(a[t]<70&&a[t+1]<70&&a[t+2]>a[t]+55)hit=true
if(a.readUIntBE(t,3)!=o.readUIntBE(t-dy*W*3,3))eq=false}
joints.push([id,k,dy,+eq,+hit].join(','))
}}
rows.push([id,d,...v].join(','));fail+=v[0]+v[1]+v[2]+v[3]}
fs.writeFileSync('verify.csv',rows.join('\n')+'\n');fs.writeFileSync('joint.csv',joints.join('\n')+'\n');console.log('errors',fail);if(fail)process.exitCode=1
})()
