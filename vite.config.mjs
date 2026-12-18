import {projectAPI} from './projectApi.mjs'
import {notePage} from './tools/notes.mjs'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {contact} from './contact.mjs'
export default {
 server:{host:'0.0.0.0',allowedHosts:['terminal.local']},
 plugins:[react(),tailwind(),{name:'local-inquiries',configureServer(server){
  server.middlewares.use('/api/projects',async(req,res,next)=>{
   try{
    const {projects}=await server.ssrLoadModule('/src/projects.ts')
    const response=projectAPI(new Request('http://localhost'+req.url,{method:req.method}),projects)
    res.writeHead(response.status,Object.fromEntries(response.headers))
    res.end(await response.text())
   }catch(error){next(error)}
  })
  const icons=JSON.parse(readFileSync('tools/icons.json','utf8'))
  for(const [k,data] of Object.entries(icons)){
   server.middlewares.use('/app-'+k+'.png',(_req,res)=>{
    res.setHeader('Content-Type','image/png')
    res.end(Buffer.from(data,'base64'))
   })
  }
  server.middlewares.use("/notes" ,async(req,res,next)=>{
   const {notes}=await server.ssrLoadModule("/src/noteIndex.ts")
   const i=notes.findIndex(n=>n.slug===req.url.split("?")[0].split("/")[1])
   if(i<0)return next()
   res.setHeader("Content-Type","text/html; charset=utf-8")
   res.end(notePage(notes[i],notes[(i+1)%notes.length],"/node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-standard-normal.woff2"))
  })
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
