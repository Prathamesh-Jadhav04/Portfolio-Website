import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import worker from '../dist/server/index.js'

const {version}=JSON.parse(readFileSync('package.json','utf8'))
const origin='https://prathamesh-jadhav.juicyguild1.chatgpt.site'
const get=(path,init)=>worker.fetch(new Request(new URL(path,origin),init),{})
const health=await get('/api/health')
assert.equal(health.headers.get('Cache-Control'),'no-store')
assert.deepEqual(await health.json(),{ok:true,version})
assert.equal((await get('/api/health',{method:'POST'})).status,405)
for(const path of ['/api/admin','/api/admin/recent'])assert.equal((await get(path)).status,401)
assert.equal((await get('/api/admin/update',{method:'POST'})).status,401)
for(const path of ['/shots.webp','/prathu-hd.webp','/app-192.png']){
 const image=await get(path)
 const tag=image.headers.get('etag')
 assert.ok(tag)
 assert.equal((await get(path,{headers:{'If-None-Match':tag}})).status,304)
 assert.equal((await get(path,{headers:{'If-None-Match':'"old"'}})).status,200)
}
const sitemap=await (await get('/sitemap.xml')).text()
for(const [,link] of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)){
 assert.equal(new URL(link).origin,origin)
 const page=await get(link)
 assert.equal(page.status,200)
 const content=await page.text()
 assert.ok(content.includes('rel="canonical" href="'+link+'"'),link)
}
for(const path of ['/','/recruiter','/?project=reader']){
 const content=await (await get(path)).text()
 assert.ok(content.includes('property="og:url" content="'+origin+path+'"'),path)
}
const home=await (await get('/')).text()
assert.ok(home.includes('Custom cursor'))
const assets=new Set([...home.matchAll(/(?:href|src)="(\/assets\/[^"]+\.(?:js|css))"/g)].map(m=>m[1]))
assert.ok(assets.size>=2)
let gzip=0
for(const path of assets){
 const asset=await get(path)
 assert.equal(asset.status,200)
 assert.match(asset.headers.get('cache-control'),/immutable/)
 gzip+=gzipSync(Buffer.from(await asset.arrayBuffer())).length
}
assert.ok(gzip<200*1024,'Initial JS and CSS exceed 200 KiB gzipped')
console.log('Release '+version+' passed. Initial JS and CSS gzip estimate '+(gzip/1024).toFixed(1)+' KiB.')

const catalog=readFileSync('src/Catalog.ts','utf8')
const topics=['automation','reader',...Array.from(catalog.matchAll(/entry\('([^']+)'/g),match=>match[1])]
assert.equal(new Set(topics).size,27)
let total=0
for(const id of topics){
 const path='/topics/'+id+'.webp'
 const response=await get(path)
 assert.equal(response.status,200,path)
 assert.equal(response.headers.get('content-type'),'image/webp')
 const tag=response.headers.get('etag')
 assert.ok(tag)
 assert.equal((await get(path,{headers:{'If-None-Match':tag}})).status,304)
 const bytes=Buffer.from(await response.arrayBuffer())
 assert.equal(bytes.toString('ascii',8,12),'WEBP')
 total+=bytes.length
}
assert.ok(total<450*1024)
console.log('Passed '+topics.length+' WebP topics, '+Math.round(total/1024)+' KiB combined, with cache validation')
