const fs = require('node:fs')
const path = require('node:path')
const {createHash} = require('node:crypto')
const sharp = require('sharp')
const source = path.resolve(process.argv[2] || path.join(__dirname, '..'))
const output = process.argv[3] && path.resolve(process.argv[3])
process.chdir(__dirname)

const width = 1840, height = 1240
const layers = (folder, parts, pose) => parts.map(k => ({
  input: path.join(source, folder, 'visible', pose + '_' + k + '.png')
}))
async function read(file) {
  const {data, info} = await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  if (info.width !== width || info.height !== height || info.channels !== 4) throw Error(file)
  return data
}
async function main() {
  const poses = fs.readdirSync('after').filter(f => f.endsWith('.png')).sort()
  if (poses.length !== 16) throw Error('16 sheets required')
  const rows = ['pose,angle,changed_v1,changed_v2,RGBA_diff,RGBA_SHA256']
  if (output) fs.mkdirSync(output, {recursive:true})
  for (const f of poses) {
    const p = f.slice(0,-4)
    const base = path.join(source, 'sotai-v3/poses/sheets', f)
    const stack = [
      ...layers('uniform-v43/parts', ['SH','RB','SK','SO','LO','WT'], p),
      ...layers('hair-v38', ['B','L','S','F','P','C'], p)
    ]
    const stages = []
    for (const folder of ['v1/before','v1/after','after']) {
      if (folder === 'v1/after') stack.push({input:'v1/overlay/'+f})
      if (folder === 'after') stack.push({input:'overlay/'+f})
      const png = await sharp(base).composite(stack).png().toBuffer()
      const data = await read(png)
      if (!data.equals(await read(folder+'/'+f))) throw Error('Mismatch: '+folder+'/'+f)
      stages.push(data)
      if (output && folder === 'after') fs.writeFileSync(path.join(output,f),png,{flag:'wx'})
    }
    const [a,b,c] = stages
    for (let i=0; i<8; i++) {
      const hash = createHash('sha256')
      let first=0, second=0
      for (let y=0; y<620; y++) {
        const start = ((Math.floor(i/4)*620+y)*width + (i%4)*460)*4
        hash.update(c.subarray(start,start+1840))
        for(let j=start; j<start+1840; j+=4) {
          if(a.readUInt32LE(j)!==b.readUInt32LE(j)) first++
          if(b.readUInt32LE(j)!==c.readUInt32LE(j)) second++
        }
      }
      rows.push([p,i*45,first,second,0,hash.digest('hex')].join(','))
    }
  }
  process.stdout.write(rows.join('\n')+'\n')
}
main().catch(e=>{console.error(e);process.exitCode=1})
