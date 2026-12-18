import {notePage} from './tools/notes.mjs'
import {createHash} from 'node:crypto'
import {build} from 'esbuild'
import {readFileSync,writeFileSync,readdirSync,mkdirSync,rmSync,copyFileSync} from 'node:fs'
import {renderToString} from 'react-dom/server'
import {createElement} from 'react'
const version=JSON.parse(readFileSync('package.json','utf8')).version
await build({stdin:{contents:"export {default} from './src/App'; export {projects} from './src/projects'; export {notes} from './src/noteIndex'; export {selected} from './src/Hiring'",resolveDir:process.cwd()},bundle:true,platform:'node',packages:'external',format:'esm',outfile:'dist/ssr.mjs'})
const {default:App,projects,notes,selected}=await import('./dist/ssr.mjs')
const digest=[...new Set([...selected(false),...projects.map(p=>p.id)])].map(id=>{
 const {name,copy,tags}=projects.find(p=>p.id===id)
 return {name,copy,tags}
})
const worker=readFileSync('dist/sw.js','utf8')
writeFileSync('dist/sw.js',worker.replace('/* PUBLIC_DIGEST */[]',()=>JSON.stringify(digest)))
const font=readdirSync('dist/assets').find(file=>file.startsWith('mona-sans-')&&file.endsWith('.woff2'))
const template=readFileSync('dist/index.html','utf8').replace('<title>', '<link rel="preload" as="font" href="/assets/'+font+'" type="font/woff2" crossorigin/><title>')
function render(page,recruiter=false){
 return page.replace('<div id="root"></div>',()=>'<div id="root">'+renderToString(createElement(App,{recruiter}))+'</div>')
}
const html=render(template)
const cv=render(template.replace('Prathamesh Jadhav | Software Developer','Prathamesh Jadhav | Recruiter résumé')
 .replace(/<link rel="preload" as="image"[^>]*>/,'')
 .replaceAll('chatgpt.site/"/>','chatgpt.site/recruiter"/>')
 .replace(/<meta property="og:title"[^>]*>/,'<meta property="og:title" content="Prathamesh Jadhav | Recruiter résumé"/>')
 .replace(/<meta property="og:description"[^>]*>/,'<meta property="og:description" content="Review project code, match role requirements and build an interview brief."/>')
 .replace(/<meta name="description"[^>]*>/,'<meta name="description" content="Prathamesh Jadhav’s Java backend and full-stack projects, education, skills and downloadable résumé."/>'),true)
rmSync('dist/ssr.mjs')
const files={'/recruiter':['text/html; charset=utf-8',Buffer.from(cv).toString('base64')]}
const reviewBuild=await build({entryPoints:['src/review.ts'],format:'iife',bundle:true,minify:true,write:false})
const reviewHTML=html.replace('</head>','<meta name="robots" content="noindex"/></head>').replace('</body>',()=>'<script>'+reviewBuild.outputFiles[0].text+'</script></body>')
files['/feedback']=['text/html; charset=utf-8',Buffer.from(reviewHTML).toString('base64')]
const icons=JSON.parse(readFileSync('tools/icons.json','utf8'))
for(const [k,data] of Object.entries(icons))files['/app-'+k+'.png']=['image/png',data]
const origin='https://prathamesh-jadhav.juicyguild1.chatgpt.site'
const paths=['/','/recruiter']
notes.forEach((note,i)=>{
 const path='/notes/'+note.slug
 paths.push(path)
 const page=notePage(note,notes[(i+1)%notes.length],'/assets/'+font)
 files[path]=['text/html; charset=utf-8',Buffer.from(page).toString('base64')]
})
const sitemap='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(path=>'<url><loc>'+origin+path+'</loc></url>').join('')+'</urlset>'
files['/sitemap.xml']=['application/xml; charset=utf-8',Buffer.from(sitemap).toString('base64')]
const types={webmanifest:'application/manifest+json',txt:'text/plain; charset=utf-8',jpg:'image/jpeg',png:'image/png',webp:'image/webp',html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',woff2:'font/woff2',pdf:'application/pdf',svg:'image/svg+xml'}
for(const path of readdirSync('dist',{recursive:true})){
 const type=types[path.split('.').at(-1)]
 if(!type)continue
 const buffer=path==='index.html'?Buffer.from(html):readFileSync('dist/'+path)
 files['/'+path.replaceAll('\\','/')]=[type,buffer.toString('base64')]
}
for(const [path,asset] of Object.entries(files)){
 if(path.startsWith('/assets/')||!asset[0].startsWith('image/'))continue
 asset.push('W/"'+createHash('sha256').update(asset[1]).digest('hex').slice(0,24)+'"')
}
rmSync('dist',{recursive:true})
mkdirSync('dist/server',{recursive:true})
mkdirSync('dist/.openai')
copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
writeFileSync('dist/server/index.js','const releaseVersion='+JSON.stringify(version)+';\n'+readFileSync('projectApi.mjs','utf8').replace('export function projectAPI','function projectAPI')+'\nconst publicRows='+JSON.stringify(projects.map(({id,name,stage,tags,copy,repo,demo})=>({id,name,stage,tags,copy,repo,demo})))+';\n'+readFileSync('dashboard.mjs','utf8')+'\n'+readFileSync('contact.mjs','utf8')+'\nconst projectMeta='+JSON.stringify(Object.fromEntries(projects.map(p=>[p.id,[p.name,p.copy]])))+';\nconst assets='+JSON.stringify(files)+';\n'+readFileSync('worker.mjs','utf8'))
