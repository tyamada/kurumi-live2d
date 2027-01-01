for(let i=1;i<=7;i++){let A=require("./fit.cjs").model(i)
for(let {id,d} of A){
let pts=[]
for(let m of d.matchAll(/([MQCL])([\d .-]+)/g)){
let a=m[2].trim().split(/ +/).map(Number),c=pts.length?[pts.at(-1)]:[]
while(a.length)c.push(a.splice(0,2))
for(let i=1;i<=80;i++){let t=i/80,p=c;while(p.length>1)p=p.slice(1).map(([x,y],i)=>[x*t+p[i][0]*(1-t),y*t+p[i][1]*(1-t)]);pts.push(p[0]);if(m[1]=='M')break}
}
pts.push(pts[0])
function side([x,y],[u,v],[a,b]){return (u-x)*(b-y)-(v-y)*(a-x)}
let issues=[]
for(let i=1;i<pts.length;i++)for(let j=i+2;j<pts.length;j++){let a=pts[i-1],b=pts[i],c=pts[j-1],d=pts[j];if(side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0)issues.push(b.map(Math.round))}
if(issues.length)console.log(i,id,issues)
}
}
