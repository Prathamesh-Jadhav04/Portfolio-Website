// Build checks are deterministic. The live probe is opt-in for networked CI.
import {build} from 'esbuild'
import {pathToFileURL} from 'node:url'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import worker from '../dist/server/index.js'

const base='https://portfolio.example'
const temp=await mkdtemp(join(tmpdir(),'portfolio-links-'))
async function readCatalog(){
 const outfile=join(temp,'audit.mjs')
 try{
  await build({stdin:{contents:"export {projects} from './src/projects'; export {evidence} from './src/Studies'; export {github} from './src/links'",resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile})
  return await import(pathToFileURL(outfile))
 }finally{await rm(temp,{recursive:true,force:true})}
}
const {projects,evidence,github}=await readCatalog()
const urls=new Set()
const pages=new Map()
const ids=new Set(projects.map(p=>p.id))
if(ids.size!==projects.length)throw Error('Duplicate project ID')
for(const path of ['/','/recruiter','/404.html']){
 const res=await worker.fetch(new Request(base+path),{})
 if(res.status!==(path==='/404.html'?404:200))throw Error(path)
 const html=await res.text()
 pages.set(path,html)
 for(const [,link] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  if(link.startsWith('mailto:'))continue
  urls.add(new URL(link.replaceAll('&amp;','&'),base+path).href)
 }
}
for(const p of projects){
 urls.add(base+'/?project='+p.id+'#projects')
 for(const url of [p.repo,p.demo])if(url)urls.add(url)
}
for(const [id,entry] of Object.entries(evidence)){
 if(!ids.has(id))throw Error('Unknown case study '+id)
 for(const [,path] of entry.refs)urls.add(path.startsWith('https:')?path:github+'/'+path)
}
const external=new Set()
const allowed=['github.com','avatars.githubusercontent.com','www.linkedin.com','huggingface.co','prathu-minimal-reader.juicyguild1.chatgpt.site','spendtracks.vercel.app','movie-anime-recommandation.streamlit.app','maintex.streamlit.app']
let broken=0,unknown=0
for(const href of urls){
 const url=new URL(href)
 if(url.protocol!=='https:'||url.username||url.password)throw Error('Invalid target '+href)
 if(url.origin!==base){
  if(url.hostname==='prathamesh-jadhav.juicyguild1.chatgpt.site')continue
  if(!allowed.includes(url.host))throw Error('Review external destination '+url.host)
  url.hash=''
  external.add(url.href)
  continue
 }
 const id=url.searchParams.get('project')
 if(id&&!ids.has(id))throw Error('Unknown project '+id)
 if(url.hash&&!pages.get(url.pathname)?.includes('id="'+url.hash.slice(1)+'"'))throw Error('Missing anchor '+href)
 if(!pages.has(url.pathname)){
  const res=await worker.fetch(new Request(href,{method:'HEAD'}),{})
  if(!res.ok)throw Error('Missing asset '+href)
 }
}
console.log('Validated '+urls.size+' unique references including '+ids.size+' projects. '+external.size+' external destinations.')
if(process.argv.includes('--live')){
 const queue=[...external]
 async function check(){
  while(queue.length){
   const url=queue.shift()
   let status
   try{
    for(const method of ['HEAD','GET']){
     const r=await fetch(url,{method,signal:AbortSignal.timeout(8500),redirect:'manual'})
     status=r.status
     await r.body?.cancel()
     if(r.ok||status>=300&&status<400||status===429)break
    }
   }catch{status=0}
   if(status===404||status===410){broken++;console.error('BROKEN',status,url)}
   else if(!status||status>=300){unknown++;console.warn('UNVERIFIED',status||'network',url)}
  }
 }
 await Promise.all(Array.from({length:3},check))
 console.log('Broken:',broken,'Unverified:',unknown,'Available:',external.size-broken-unknown)
 if(broken)process.exitCode=1
 else if(unknown)process.exitCode=2
}
