const fs=require('fs'),s=require('sharp'),{paths,pal,order}=require('./pose.cjs'),poses=require('./poses.json'),h=require('./heads.json'),assert=require('assert')
;(async()=>{
let rows=['pose,view,paths,pony,changed,maxY,edge,hand,lower,maxDiff'],ids=['pose,view,part,id,RGB'],report=[]
for(let p of poses){
let layers={}
for(let k of 'PBLSFCXH')layers[k]=await s('layers/'+p+'-'+k+'.png').ensureAlpha().raw().toBuffer()
for(let i=0;i<8;i++){
let A=paths(p,i),file='frames/'+p+'-'+i+'.png',actual=await s(file).ensureAlpha().raw().toBuffer()
let crop={left:i%4*460,top:i<4?0:620,width:460,height:620},base=await s('base/'+p+'.png').extract(crop).ensureAlpha().png().toBuffer(),b=await s(base).raw().toBuffer()
let seq=order(i).replace('P','PH')+'X',inputs=[...seq].map(k=>{let input=Buffer.alloc(460*620*4);for(let r=0;r<620;r++){let start=((crop.top+r)*1840+crop.left)*4;layers[k].copy(input,r*1840,start,start+1840)}return {input,raw:{width:460,height:620,channels:4}}})
let rec=await s(base).composite(inputs).raw().toBuffer()
let n=0,ymax=0,edge=0,hand=0,low=0
assert(actual.equals(rec));assert(new Set(A.map(m=>m.id)).size==A.length)
for(let m of A){assert(pal[m.id]);ids.push([p,i,m.k,m.id,pal[m.id]].join(','))}
assert(A.filter(m=>m.k=='P').length==8)
for(let j=0;j<b.length;j+=4)if(b.readUInt32BE(j)!=actual.readUInt32BE(j)){
let x=j/4%460,y=Math.floor(j/1840);n++;ymax=y;if(!x||!y||x==459)edge++;if(y>=275)low++;if(b[j]>184&&b[j+1]>142&&b[j+2]<80)hand++
}
rows.push([p,i,A.length,8,n,ymax,edge,hand,low,0].join(','))
if(edge+hand+low)console.log(rows.at(-1))
}
}
console.log(rows.length-1,ids.length-1);fs.writeFileSync('verify.csv',rows.join('\n'));fs.writeFileSync('ids.csv',ids.join('\n'))
})()
