const sharp = require('sharp')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const keys = require('./keys.json')
const changes = require('./changes.json')

async function main() {
  const output = process.argv[2]
  assert(output, '出力先に新しいフォルダー名を指定してください')
  assert.equal(new Set(keys.map(k => k.id)).size, 168)
  assert.equal(keys.length, 168)
  fs.mkdirSync(output)
  for (const {id} of keys) {
    assert(/^[a-z0-9-]+$/i.test(id))
    const file = id + '.png'
    const target = path.join(output, file)
    const source = folder => path.join(__dirname, folder, file)
    await sharp(source('before')).composite([{input: source('overlay')}]).png().toFile(target)
    const read = f => sharp(f).ensureAlpha().raw().toBuffer()
    const [original, expected, actual] = await Promise.all([source('before'), source('art'), target].map(read))
    assert(actual.equals(expected), id)
    const points = new Set(changes.find(c => c.id === id).pts.map(([x,y]) => y*460+x))
    for (let j = 0; j < actual.length; j += 4) {
      if (actual.readUInt32BE(j) !== original.readUInt32BE(j)) assert(points.delete(j/4), id)
    }
    assert.equal(points.size, 0, id)
  }
  console.log(keys.length + '枚の再合成と変更座標の照合が完了しました')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
