import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import worker from './dist/server/index.js'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('./drizzle/0000_romantic_mercury.sql','utf8'))
const DB={prepare:sql=>({bind:(...args)=>({run:()=>({meta:db.prepare(sql).run(...args)})})})}
const serve=(path,options)=>worker.fetch(new Request('https://test.example'+path,options),{DB})
const home=await (await serve('/')).text()
assert.equal(home.match(/<article/g).length,6)
assert.match(home,/Prathamesh/)
assert.match(home,/Technical skills/)
for(const [,url] of home.matchAll(/(?:src|href)="(\/[^"]+)"/g)){
 const response=await serve(url); assert.equal(response.status,200,url)
 assert.ok((await response.arrayBuffer()).byteLength>40)
}
const pdf=await serve('/Prathamesh-Jadhav-Resume.pdf')
assert.match(pdf.headers.get('Content-Disposition'),/attachment/)
assert.ok((await pdf.text()).startsWith('%PDF-'))
assert.equal((await serve('/api/contact')).status,405)
const post=async(extra)=> (await serve('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Zoya',email:'zoya@example.com',message:"I'd like to know more.",...extra})})).status
for(const invalid of [{name:'  '},{email:'zoya'},{message:' '},{message:'z'.repeat(2401)},{website:'bot'}])assert.equal(await post(invalid),400)
for(let i=0;i<3;i++)assert.equal(await post(),201)
assert.equal(await post(),429)
assert.equal(db.prepare('select count(*) as n from inquiries').get().n,3)
assert.equal(db.prepare('select message from inquiries limit 1').get().message,"I'd like to know more.")
console.log('Passed: HTML, project count, asset requests, PDF download, form checks, database writes, throttling.')
