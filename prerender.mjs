import {build} from 'esbuild'
import {readFileSync,writeFileSync,readdirSync,mkdirSync,rmSync,copyFileSync} from 'node:fs'
import {renderToString} from 'react-dom/server'
import {createElement} from 'react'
await build({stdin:{contents:"export {default} from './src/App'; export {projects} from './src/projects'; export {selected} from './src/Hiring'",resolveDir:process.cwd()},bundle:true,platform:'node',packages:'external',format:'esm',outfile:'dist/ssr.mjs'})
const {default:App,projects,selected}=await import('./dist/ssr.mjs')
const digest=selected(false).map(id=>{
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
 .replace('chatgpt.site/"/>','chatgpt.site/recruiter"/>')
 .replace(/<meta name="description"[^>]*>/,'<meta name="description" content="Prathamesh Jadhav’s Java backend and full-stack projects, education, skills and downloadable résumé."/>'),true)
rmSync('dist/ssr.mjs')
const files={'/recruiter':['text/html; charset=utf-8',Buffer.from(cv).toString('base64')]}
const types={jpg:'image/jpeg',png:'image/png',webp:'image/webp',html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',woff2:'font/woff2',pdf:'application/pdf',svg:'image/svg+xml'}
for(const path of readdirSync('dist',{recursive:true})){
 const type=types[path.split('.').at(-1)]
 if(!type)continue
 const buffer=path==='index.html'?Buffer.from(html):readFileSync('dist/'+path)
 files['/'+path]=[type,buffer.toString('base64')]
}
rmSync('dist',{recursive:true})
mkdirSync('dist/server',{recursive:true})
mkdirSync('dist/.openai')
copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
writeFileSync('dist/server/index.js',readFileSync('dashboard.mjs','utf8')+'\n'+readFileSync('contact.mjs','utf8')+'\nconst assets='+JSON.stringify(files)+';\n'+readFileSync('worker.mjs','utf8'))
