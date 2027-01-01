const {model,pal}=require('./fit.cjs'),heads=require('./heads.json'),poses=require('./poses.json'),fs=require('fs')
const front=require('./front.json').A
const order=i=>i?'PBLSFC':'PCBLFS'
const modes={bend:[0,19,29,24,0,-24,-28,-18],bow:[0,31,43,34,0,-31,-45,-29],greet:[-12,-14,-12,-9,0,11,12,14],shiftL:[-6,3,1,1,1,0,-3,-4],shiftR:[-2,-4,0,1,0,0,-1,-5],waveB:[-2,0,1,0,0,1,1,-2]}
function paths(p,i){
let [x,y]=heads[p+'-'+i],[u,v]=heads['idle-8-'+i],ang=modes[p]?.[i]||0
const dip=p=='bow'?1:p=='bend'?.6:0,side=[0,1,1,1,0,-1,-1,-1][i],sway=[2,4,3,8,-9,1,0,3,-7,9,2,5,-1,-5,13][poses.indexOf(p)]*Math.cos(i*Math.PI/4)
let A=i?model(i):front.map(m=>({...m,t:''}))
let root=i?[[0],[199,31],[208,32],[210,32],[214,33],[252,32],[256,32],[261,31]][i]:[258,23]
let shift=0,scale=1
if(!i&&dip){scale=1+dip*.28;shift=15*dip}
if(i==4&&dip){scale=1-dip*.21;shift=-8*dip}
if((i==1||i==7)&&dip){scale=1+dip*.09;shift=5*dip}
if((i==3||i==5)&&dip){scale=1-dip*.08;shift=-4*dip}
return A.map(m=>{
let k=m.id[0]=='t'?'C':m.id[0],T='translate('+x+' '+(y+shift)+') rotate('+ang+') scale(1 '+scale+') translate('+(-u)+' '+(-v)+') '
if(k=='P'){
let raw=require('./measure.json')[p+'-'+i],amount=sway*.65+dip*side*5+Math.min(12,Math.max(-12,raw.dx*.46)),off=(i<=4&&i?-1:1),l=(+m.id.slice(1)-4.5)
if(!i)amount=Math.max(amount,4-ang*1.3);let shear=amount/125+off*l*.0018*Math.abs(sway)
T+='translate('+root.join(' ')+') rotate('+(-ang*.68)+') matrix(1 0 '+shear+' '+((1+.1*dip+Math.min(.095,Math.max(-.035,(raw.end-raw.top-125)*.0011)))/scale)+' 0 0) translate('+(-root[0])+' '+(-root[1])+') '
}
if(k=='L')T+='translate('+u+' '+(v-15)+') skewX('+(sway*.22+side*dip*12)+') translate('+(-u)+' '+(15-v)+') '
return {...m,k,t:T+(i?'translate(105 0) '+m.t:'translate(150 0) scale(.375)')}
})
}
module.exports={paths,pal,order}
