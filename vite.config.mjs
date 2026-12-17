import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {contact} from './contact.mjs'
export default {
 server:{host:'0.0.0.0',allowedHosts:['terminal.local']},
 plugins:[react(),tailwind(),{name:'local-inquiries',configureServer(server){
  const db=new DatabaseSync(':memory:')
  db.exec(readFileSync('./drizzle/0000_romantic_mercury.sql','utf8'))
  server.middlewares.use('/api/view',(_req,res)=>{res.writeHead(204);res.end()})
  server.middlewares.use('/api/admin',(_req,res)=>{res.writeHead(403);res.end()})
  server.middlewares.use('/api/contact',async(req,res)=>{
   const body=[];for await(const part of req)body.push(part)
   const request=new Request('http://localhost/api/contact',{method:req.method,headers:req.headers,body:req.method==='POST'?Buffer.concat(body):undefined})
   const result=await contact(request,{prepare:sql=>({bind:(...args)=>({run:()=>({meta:db.prepare(sql).run(...args)})})})})
   res.writeHead(result.status,Object.fromEntries(result.headers));res.end(await result.text())
  })
 }}]
}
