const s=require('sharp'),fs=require('fs'),read=f=>fs.readFileSync(f,'utf8').trim()
const csv=read('colors.csv'),colors=Object.fromEntries(csv.split('\n').slice(1).map(t=>t.split(',')))
const A=read('locks.txt').split('\n').map(t=>{let [id,...d]=t.split(' '); return {id,c:colors[id],d:d.join(' ')}})
fs.writeFileSync('paths.json',JSON.stringify({A}))
const svg=(arr,base='')=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1840" height="2480">'+base+'<g transform="translate(600 0) scale(1.5)" stroke="#221e37" stroke-width="1.5" stroke-linejoin="round">'+arr.map(v=>'<path id="'+v.id+'" fill="'+v.c+'" d="'+v.d+'"/>').join('')+'</g></svg>')
fs.writeFileSync('Front.svg',svg(A,'<image width="1840" height="2480" xlink:href="data:image/png;base64,'+fs.readFileSync('base.png').toString('base64')+'"/>'))
;(async()=>{
let slots=[]
for(let k of 'PCBLFS'){
let p='layers/'+k+'.png'
await s(svg(A.filter(v=>v.id.startsWith(k)||k=='C'&&v.id=='tie-base'))).png().toFile(p);slots.push({input:p})}
await s('base.png').resize(1840).composite(slots).png().toFile('after.png')
await s('after.png').extract({left:600,top:0,width:720,height:752}).toFile('crop.png')
await s('base.png').composite([{input:await s(svg(A)).resize(460).png().toBuffer()}]).png().toFile('front460.png')
if(process.argv[2]) for(let v of A)await s(svg([v])).png().toFile('individual/'+v.id+'.png')
})()
