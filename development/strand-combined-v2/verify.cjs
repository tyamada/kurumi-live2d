const s=require('sharp'),fs=require('fs'),assert=require('assert'),keys=require('./keys.json'),raw=path=>s(path).ensureAlpha().raw().toBuffer()
;(async()=>{assert.equal(keys.length,168);let total=0,c=0;for(let {id} of keys){
let a='before/'+id+'.png',b=await raw(a),o=await raw('art/'+id+'.png'),v=await s(a).composite([{input:'overlay/'+id+'.png'}]).raw().toBuffer()
assert(o.equals(v));let n=0;for(let j=0;j<o.length;j+=4)if(o.readUInt32BE(j)!=b.readUInt32BE(j)){n++;assert(j<460*280*4)}
assert.equal(n,require('./changes.json').find(v=>v.id===id).pts.length);total+=n;c+=n>0}
console.log(keys.length,c,total)})()
