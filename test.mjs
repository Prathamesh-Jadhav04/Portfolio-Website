import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import worker from './dist/server/index.js'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('./drizzle/0000_romantic_mercury.sql','utf8'))
db.exec(readFileSync("./drizzle/0001_daily_counts.sql","utf8"))
db.exec(readFileSync("./drizzle/0002_admin_insights.sql","utf8"))
const DB={prepare:sql=>({bind:(...args)=>({run:()=>({meta:db.prepare(sql).run(...args)})})})}
const serve=(path,options)=>worker.fetch(new Request('https://test.example'+path,options),{DB})
const home=await (await serve('/')).text()
assert.equal(home.match(/<article/g).length,8)
assert.match(home,/Prathamesh/)
assert.match(home,/Technical skills/)
assert.match(home,/Open command palette/)
assert.match(home,/aria-keyshortcuts="Control\+k Meta\+k"/)
assert.match(home,/Switch to dark mode/)
const beforePaint=home.match(/<script>([\s\S]*?)<\/script>/)?.[1]
assert.ok(beforePaint)
for(const [choice,systemDark,expected] of [
 [null,false,'light'],[null,true,'dark'],['light',true,'light'],['dark',false,'dark'],
 ['other',true,'dark'],['blocked',false,'light'],['blocked',true,'dark']
]){
 const meta={content:'#ffffff'}
 const document={documentElement:{dataset:{}},querySelector:()=>meta}
 const localStorage={getItem(key){
  assert.equal(key,'pj-theme')
  if(choice==='blocked')throw Error('Storage disabled')
  return choice
 }}
 runInNewContext(beforePaint,{document,localStorage,matchMedia:()=>({matches:systemDark})})
 assert.equal(document.documentElement.dataset.theme,expected)
 assert.equal(meta.content,expected==='dark'?'#141418':'#ffffff')
}
console.log('Passed: palette trigger, theme preference, device default, inaccessible storage.')
for(const [,url] of home.matchAll(/(?:src|href)="(\/[^"]+)"/g)){
 const response=await serve(url); assert.equal(response.status,200,url)
 assert.ok((await response.arrayBuffer()).byteLength>40)
}
for(const url of ['/studio.webp','/shots.webp']){
 const image=await serve(url)
 assert.equal(image.headers.get('Content-Type'),'image/webp')
 assert.equal(Buffer.from(await image.arrayBuffer()).toString('ascii',8,12),'WEBP')
}
assert.match(home,/href="\/recruiter"/)
const recruiter=await (await serve('/recruiter')).text()
assert.equal(await (await serve('/recruiter/')).text(),recruiter)
assert.ok(recruiter.includes('rel="canonical" href="https://prathamesh-jadhav.juicyguild1.chatgpt.site/recruiter"'))
assert.equal((await serve('/recruiter',{method:'HEAD'})).status,200)
assert.equal((await serve('/recruiter',{method:'POST'})).status,405)
for(const label of ['Nashik, India','Career timeline','Open to opportunities','Download résumé PDF','Selected projects','Backend','Full-stack','PGCP-AC','College of Engineering and Technology, Akola'])assert.ok(recruiter.includes(label),label)
assert.equal(recruiter.match(/aria-expanded="true"/g)?.length,1)
for(const id of ['reader','nuro','causal','spends']){
 assert.ok(recruiter.includes('href="/?project='+id+'#projects"'))
 assert.ok(recruiter.includes('aria-controls="summary-'+id+'"'))
 assert.ok(recruiter.includes('id="summary-'+id+'"'))
}
assert.equal(recruiter.match(/href="\/Prathamesh-Jadhav-Resume.pdf"/g)?.length,2)
console.log('Passed recruiter view, case study links, timeline and PDF controls.')
assert.equal((await serve('/missing')).status,404)
const pdf=await serve('/Prathamesh-Jadhav-Resume.pdf')
assert.match(pdf.headers.get('Content-Disposition'),/attachment/)
assert.ok((await pdf.text()).startsWith('%PDF-'))
assert.equal((await serve('/api/contact')).status,405)
const post=async(extra)=> (await serve('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Zoya',email:'zoya@example.com',message:"I'd like to know more.",...extra})})).status
for(const invalid of [{name:'  '},{email:'zoya'},{email:'a@a@a.com'},{message:' '},{message:'z'.repeat(2401)},{website:'bot'}])assert.equal(await post(invalid),400)
assert.equal(await post({message:'a'.repeat(17000)}),413)
for(let i=0;i<3;i++)assert.equal(await post(),201)
assert.equal(await post(),429)
assert.equal(db.prepare('select count(*) as n from inquiries').get().n,3)
assert.equal(db.prepare('select message from inquiries limit 1').get().message,"I'd like to know more.")
console.log('Passed: HTML, project count, asset requests, PDF download, form checks, database writes, throttling.')
for(const [,id] of home.matchAll(/href="#([\w-]+)"/g))assert.ok(home.includes('id="'+id+'"'),id)
for(const label of ['Overview','Tech stack','View projects','Search projects and technologies','Save Minimal Reader','View Smart Canteen System','Explore projects by category','Technical skills','Get in touch'])assert.ok(home.includes(label),label)
for(const [,url] of home.matchAll(/href="(\/assets\/[^"]+.css)"/g)){
 const css=await (await serve(url)).text()
 for(const [,file] of css.matchAll(/url\(["']?(\/assets\/[^"')]+\.woff2)/g)){
   const res=await serve(file)
   assert.equal(res.status,200,file);assert.equal(res.headers.get('Content-Type'),'font/woff2')
 }
}
console.log('Passed: in-page links, controls, local fonts.')

// Exercise the deployed service worker source with network failures, successful
// navigation, and a server-side denial. No real user or browser data is needed.
const sw=await serve('/sw.js')
assert.equal(sw.status,200)
assert.match(sw.headers.get('Content-Type'),/javascript/)
const loading=home.match(/class="artwork loading"/g).length
assert.equal(loading,10) // Seven gallery images, one canvas and three illustrated notes.
assert.equal((home.match(/src="\/topics\/[^"]+\.webp"/g)||[]).length,6)
assert.equal(home.match(/class="skeleton loading"/g).length,loading)
const repoOptions=home.match(/<select aria-label="GitHub repository"[^>]*>(.*?)<\/select>/)?.[1]
assert.ok(repoOptions)
const choices=[...repoOptions.matchAll(/<option[^>]*>([^<]+)<\/option>/g)].map(m=>m[1])
assert.equal(new Set(choices).size,27)
const catalog=readFileSync('./src/Catalog.ts','utf8')
const slugs=[...catalog.matchAll(/entry\('[^']+','[^']+','([^']+)'/g)].map(m=>m[1].split('/')[0])
assert.deepEqual([...slugs,'minimal-content-reader','Prathamesh-Jadhav04'].sort(),choices.sort())
for (const text of ['GitHub activity','Show all 33 projects','Case studies','Snapshot · 17 Dec 2026','View CausalOTel','View SpendsTrack','View NuroSearch'])assert.ok(home.includes(text),text)
assert.equal(home.match(/minimal-content-reader\/commit\/[a-f0-9]{40}/g).length,3)
for (const url of ['/reader-feed.png','/reader-walk.png']){
 const file=await serve(url)
 assert.equal(file.headers.get('Content-Type'),'image/png')
 assert.equal(Buffer.from(await file.arrayBuffer()).subarray(0,8).toString('hex'),'89504e470d0a1a0a')
}
console.log('Passed gallery, repository list, fallback commits and case study screenshots.')
assert.match(home,/class="jump"/)
const listeners={}
const origin='https://test.example'
let serverResponse=null
runInNewContext(await sw.text(),{
 self:{location:{origin},addEventListener:(type,fn)=>listeners[type]=fn},
 URL,Response,fetch:async()=>{if(!serverResponse)throw Error('Network disconnected');return serverResponse}
})
function open(path,method='GET',mode='navigate'){
 let result
 listeners.fetch({request:{url:new URL(path,origin).href,method,mode},respondWith:response=>{result=response}})
 return result
}
for(const [path,method,mode] of [['/api/contact','POST'],['/signin-with-chatgpt'],['/Prathamesh-Jadhav-Resume.pdf'],['/studio.webp'],['/','GET','cors'],['https://another.example/']]){
 assert.equal(open(path,method,mode),undefined)
}
assert.match(await (await open('/recruiter')).text(),/Connection lost/)
const fallback=await open('/?project=city')
assert.equal(fallback.headers.get('Cache-Control'),'no-store')
const shell=await fallback.text()
assert.match(shell,/Connection lost/)
assert.doesNotMatch(shell,/Prathamesh|project-title|inquiries|\.pdf/)
const scripts=[...shell.matchAll(/<script>([\s\S]*?)<\/script>/g)]
const events={}
let retries=0
const eventTarget={addEventListener:(name,fn)=>events[name]=fn}
runInNewContext(scripts.at(-1)[1],{window:eventTarget,document:{querySelector:()=>eventTarget},location:{reload(){retries++}}})
events.click()
assert.equal(retries,1)
events.online()
assert.equal(retries,2)
for(const status of [200,401,403,503]){
 serverResponse=new Response('server response',{status})
 assert.equal(await open('/'),serverResponse)
}
console.log('Passed: offline document, reconnect, retry, navigation exclusions, unchanged server responses.')

// Both entry points should expose the same technical showcase before hydration.
for(const page of [home,recruiter]){
 for(const id of ['skills','compare','architecture','contributions','certifications']){
  assert.ok(page.includes('href="#'+id+'"'),id)
  assert.equal(page.split('id="'+id+'"').length,2,id)
 }
 assert.match(page,/Technical showcase/)
 assert.equal(page.match(/class="skillPicker"/g).length,1)
 for(const term of ['Java','C++','Express','Selenium','GitHub Actions','C-DAC Java Exercises','Browser Automation'])assert.ok(page.includes(term),term)
}
const {byDate,asOf}=await import('./src/history.ts')
const daily=Object.entries(byDate)
assert.equal(daily.length,35)
let total=0
for(const [day,counts] of daily){
 assert.equal(new Date(day).toISOString().slice(0,10),day)
 assert.ok(day>='2026-01-01'&&day<=asOf)
 for(const [repo,count] of Object.entries(counts)){
  assert.ok(choices.includes(repo))
  assert.ok(Number.isInteger(count)&&count>0)
  total+=count
 }
}
assert.equal(total,330)
console.log('Passed technical showcase navigation, skill evidence and calendar fallback.')
const cvText=await (await serve('/Prathamesh-Jadhav-Resume.pdf')).text()
for(const href of ['mailto:Prathamesh.jadhav.office@gmail.com','https://www.linkedin.com/in/prathamesh-jadhav04']){
 for(const page of [home,recruiter,cvText])assert.ok(page.includes(href),href)
}
for(const label of ['Print profile','Share profile','id="highlights"','Interview highlights','Get in touch'])assert.ok(recruiter.includes(label),label)
assert.equal(recruiter.match(/<details\b/g)?.length,4)
for(const path of ['/recruiter.png','/recruiter-full-stack.png']){
 const qr=await serve(path)
 assert.equal(qr.status,200)
 assert.match(qr.headers.get('Content-Type'),/^image\/png/)
 assert.equal(Buffer.from(await qr.arrayBuffer()).subarray(0,8).toString('hex'),'89504e470d0a1a0a')
}
console.log('Passed direct contact, interview highlights, print and QR assets.')

const lost=await serve('/old/project')
assert.equal(lost.status,404)
assert.match(lost.headers.get('content-type'),/^text\/html/)
const missing=await lost.text()
assert.match(missing,/View projects/)
assert.match(missing,/href="\/recruiter"/)
assert.equal((await serve('/old',{method:'HEAD'})).body,null)
assert.doesNotMatch(await (await serve('/api/unknown')).text(),/<!doctype/i)
for(const page of [home,recruiter]){
 assert.doesNotMatch(page,/Details pending|Certificate [123]/)
 assert.match(page,/Training/)
}
for(const name of ['CausalOTel','NuroSearch','Minimal Reader','SpendsTrack'])assert.ok(shell.includes(name))
assert.doesNotMatch(shell,/mailto:|@gmail|linkedin\.com|<form/)
console.log('Passed branded 404, public training display and offline project summaries.')

const {repositories,get,resetCache,owner}=await import('./src/githubData.ts')
const actualFetch=globalThis.fetch
try{
 const control=new AbortController()
 let reads=0
 globalThis.fetch=async url=>{
  reads++
  const page=Number(new URL(url).searchParams.get('page'))
  return Response.json(Array.from({length:page===1?100:5},(_,i)=>({
   owner:{login:owner},name:'demo-'+((page-1)*100+i),private:page===2&&i===4,language:'TypeScript'
  })))
 }
 const rows=await repositories(control.signal)
 assert.equal(rows.length,104)
 assert.equal(reads,2)
 assert.ok(rows.some(r=>r.name==='demo-103'))
 assert.ok(!rows.some(r=>r.name==='demo-104'))
 const first=await get('commits',control.signal)
 const second=await get('commits',control.signal)
 assert.equal(second.at,first.at)
 assert.equal(second.cached,true)
 assert.equal(reads,3)
 resetCache()
 assert.equal((await get('commits',control.signal)).cached,false)
 assert.equal(reads,4)
 console.log('Passed GitHub pagination, private filtering, timestamps and refresh.')

 const env={DB,RESEND_API_KEY:'fake-fixture',PORTFOLIO_FROM_EMAIL:'contact@example.org'}
 const sent=[],tasks=[]
 globalThis.fetch=async(url,config)=>{
  sent.push([url,config])
  return Response.json({id:'mock'})
 }
 const notify=(extra={})=>worker.fetch(new Request(origin+'/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Asha',email:'asha@example.org',message:'Project inquiry',to:'ignored@example.org',...extra})}),env,{waitUntil:p=>tasks.push(p)})
 assert.equal((await notify({website:'spam'})).status,400)
 assert.equal(sent.length,0)
 assert.equal((await notify()).status,201)
 await Promise.all(tasks)
 assert.equal(sent.length,1)
 assert.equal(sent[0][0],'https://api.resend.com/emails')
 const mail=JSON.parse(sent[0][1].body)
 assert.deepEqual(mail.to,['Prathamesh.jadhav.office@gmail.com'])
 assert.equal(mail.reply_to,'asha@example.org')
 assert.equal(mail.html,undefined)
 globalThis.fetch=async()=>{throw Error('simulated outage')}
 assert.equal((await notify()).status,201)
 await Promise.all(tasks)
 assert.equal(db.prepare('select count(*) as n from inquiries where email=?').get('asha@example.org').n,2)
 console.log('Passed mocked email alerts, anti-spam and provider failure with database retention.')
}finally{globalThis.fetch=actualFetch}
for(const item of ['Copy email address','Open to opportunities','Search projects and technologies','Technology','prathu-hd.webp','Ask about Prathamesh','workHead','footSignature'])assert.ok(home.includes(item),item)
assert.match(home,/<div id="view-options" inert="" aria-hidden="true" data-open="false">/)
assert.ok(home.indexOf('class="popular"')>home.indexOf('id="view-options"'))
assert.match(home,/class="heroArt"[\s\S]*?class="profileAvatar"/)
assert.match(recruiter,/class="profileAvatar"/)
console.log('Passed redesigned hero, filters, contact controls and GitHub avatar.')
const dp=await serve('/prathu-hd.webp')
assert.equal(dp.headers.get('Content-Type'),'image/webp')
assert.deepEqual(Buffer.from(await dp.arrayBuffer()),readFileSync('public/prathu-hd.webp'))
assert.match(home,/class="originalDP"[^>]*src="\/prathu-hd.webp"/)
const {build}=await import('esbuild')
const bundle=await build({entryPoints:['src/Assistant.tsx'],bundle:true,platform:'node',format:'esm',write:false})
const {answer}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
assert.match(answer('smart canteen').text,/Planning/)
assert.match(answer('minimal reader').text,/Minimal Reader/)
assert.match(answer('contact').text,/gmail/)
assert.match(answer('resume').links[0][1],/pdf$/)
assert.equal(answer('xyzzy').links.length,0)
const {repositoryName}=await import('./src/links.ts')
const archived=answer('Developer Console Portfolio?').links.find(([label])=>label==='Repository')?.[1]
assert.equal(archived,'https://github.com/Prathamesh-Jadhav04/Portfolio-Website/tree/319caadae1bd3a48adc1bb4c77c47e8c0dabc7de')
assert.equal(repositoryName(archived),'Portfolio-Website')
assert.equal(repositoryName('https://github.com/owner/simple'),'simple')
assert.equal(repositoryName(undefined),undefined)
assert.equal(answer('portfolio source').links[1][1],'https://github.com/Prathamesh-Jadhav04/Portfolio-Website')
assert.equal(answer('xyzzy projects').links.length,0)
assert.match(answer('show projects').text,/Minimal Reader/)
assert.match(answer('minimal reader.').text,/Minimal Reader/)
console.log('Passed assistant, archived source, repository names and exact avatar checks')
const readerAnswer=answer('Minimal Reader')
assert.equal(readerAnswer.project,'reader')
assert.equal(readerAnswer.links[0][1],'/?project=reader#projects')
assert.match(answer('Tech stack',readerAnswer.project).text,/Service workers/)
assert.match(answer('Trade-offs','reader').text,/dead zone/)
assert.match(answer('Smart Canteen System','reader').text,/Planning/)
assert.match(answer('tech stack').text,/Prathamesh works/)
assert.equal(answer('contact','reader').project,undefined)
assert.equal(answer('résumé').facts,undefined)
assert.match(answer('Smart Canteen').facts,/Planning/)
assert.ok(answer('Projects').links.every(([,link])=>link.startsWith('/?project=')))
const {ready,generate}=await import('./src/localModel.ts')
assert.equal(await ready(),false)
assert.equal(await ready({availability:async()=>{throw Error('Denied')}}),false)
assert.equal(await ready({availability:async()=>'downloadable'}),false)
let destroyed=0
const fakeModel=reply=>({availability:async()=>'available',create:async options=>{
 assert.ok(options.initialPrompts[0].content.includes('Minimal Reader'))
 return {prompt:async()=>reply(),destroy(){destroyed++}}
}})
const summarize=(fn,signal=new AbortController().signal)=>generate(fakeModel(fn),'How does it work?',readerAnswer.facts,signal)
assert.equal(await ready(fakeModel(()=>'')),true)
assert.equal(await summarize(()=>'Caches articles.'),'Caches articles.')
assert.equal(await summarize(()=>'UNKNOWN'),null)
assert.equal(await summarize(()=>'https://example.org'),null)
await assert.rejects(summarize(()=>{throw Error('unavailable')}))
await assert.rejects(summarize(()=>'ignored',AbortSignal.abort()))
assert.equal(destroyed,5)
console.log('Passed project context and mocked on-device AI, fallback and cancellation checks')
const javaHits=answer('Which projects use Java?')
assert.match(javaHits.text,/CausalOTel/)
assert.match(javaHits.text,/Midas Core/)
assert.doesNotMatch(javaHits.text,/Minimal Reader/)
const {decagon,revealTheme}=await import('./src/themeWipe.ts')
for(const [w,h,x,y] of [[360,800,322,32],[1440,900,1320,48],[768,1024,384,512]]){
 const {start,end}=decagon(x,y,w,h)
 const points=value=>value.slice(8,-1).split(', ').map(pair=>pair.split(' ').map(parseFloat))
 assert.equal(points(start).length,10)
 assert.ok(points(start).every(([a,b])=>a===x&&b===y))
 const vertices=points(end)
 assert.equal(vertices.length,10)
 for(const [i,[a,b]] of vertices.entries()){
  const [c,d]=vertices[(i+1)%10]
  for(const u of [0,w])for(const v of [0,h])assert.ok((c-a)*(v-b)-(d-b)*(u-a)>0)
 }
}
let toggles=0
const change=()=>toggles++
globalThis.document={documentElement:{}}
revealTheme(change)
globalThis.matchMedia=()=>({matches:true})
globalThis.document.startViewTransition=()=>assert.fail('Unexpected transition')
revealTheme(change)
assert.equal(toggles,2)
console.log('Passed ten-sided wipe, viewport coverage and motion fallback checks')

const database={prepare:sql=>({bind:(...args)=>({
 all:()=>({results:db.prepare(sql).all(...args)}),
 first:()=>db.prepare(sql).get(...args),
 run:()=>({meta:db.prepare(sql).run(...args)})
})})}
const adminEnv={DB:database,PORTFOLIO_ADMIN_EMAIL:'owner@example.org'}
const ownerHeaders={'oai-authenticated-user-id':'user1','oai-authenticated-user-email':'owner@example.org'}
const call=(path,headers={},method='GET',env=adminEnv)=>worker.fetch(new Request('https://test.example'+path,{headers,method}),env)
assert.equal((await call('/api/admin')).status,401)
assert.equal((await call('/api/admin',{'oai-authenticated-user-email':'owner@example.org'})).status,401)
assert.equal((await call('/api/admin',{...ownerHeaders,'oai-authenticated-user-email':'other@example.org'})).status,403)
assert.equal((await call('/api/admin',ownerHeaders,'GET',{DB:database})).status,403)
assert.equal((await call('/api/admin?before=abc',ownerHeaders)).status,400)
assert.equal((await call('/api/admin',ownerHeaders,'POST')).status,405)
const shellAdmin=await call('/admin')
assert.equal(shellAdmin.status,200)
assert.doesNotMatch(await shellAdmin.text(),/asha@example.org/)
assert.equal((await call('/api/view?page=invalid',{Origin:'https://test.example'},'POST')).status,400)
assert.equal((await call('/api/view?page=home',{Origin:'https://other.example'},'POST')).status,400)
for(const page of ['home','recruiter','home'])assert.equal((await call('/api/view?page='+page,{Origin:'https://test.example'},'POST')).status,204)
await call('/api/view?page=home',{Origin:'https://test.example',DNT:'1'},'POST')
const report=await call('/api/admin?days=30',ownerHeaders)
assert.match(report.headers.get('cache-control'),/no-store/)
const stats=await report.json()
assert.equal(stats.days,30)
assert.equal(stats.daily[0].home,2)
assert.equal(stats.daily[0].accepted,1)
assert.equal(stats.daily[0].failed,1)
assert.equal(stats.daily[0].recruiter,1)
assert.equal(stats.alerts,false)
assert.ok(stats.inquiries.length)
assert.equal((await (await call('/api/admin?before=1',ownerHeaders)).json()).inquiries.length,0)
console.log('Passed admin access, aggregate counters, privacy preferences and inbox checks')

const {progress,ease,swipeStep}=await import('./src/interactions.ts')
assert.deepEqual([-1,0,50,100,110].map(n=>progress(n,100)),[0,0,.5,1,1])
assert.equal(progress(1,0),0)
assert.deepEqual([0,.5,1].map(ease),[0,.5,1])
assert.equal(swipeStep(-100,22,350),1)
assert.equal(swipeStep(120,0,500),-1)
for(const gesture of [[40,0,120],[80,74,200],[130,20,1000],[0,200,220]])assert.equal(swipeStep(...gesture),0)
assert.match(home,/aria-keyshortcuts="\/"/)
assert.match(home,/class="readingLine"/)
console.log('Passed navigation progress, easing, search shortcut and swipe thresholds')

const discoveryBuild=await build({entryPoints:['src/discovery.ts'],bundle:true,platform:'node',format:'esm',write:false})
const discovery=await import('data:text/javascript;base64,'+Buffer.from(discoveryBuild.outputFiles[0].contents).toString('base64'))
assert.deepEqual(discovery.parseStack('SQL,garbage,Java,SQL'),['Java','SQL'])
assert.deepEqual(discovery.readPair('canteen,reader'),['canteen','reader'])
for(const invalid of [null,'reader,reader','reader,foo','a,b,c','__proto__,reader'])assert.deepEqual(discovery.readPair(invalid),['causal','nuro'])
assert.ok(discovery.techMatch(1,'Spring Boot')&&discovery.techMatch(1,'Java'))
assert.ok(discovery.matches(0,'Minimal Reader','RSS javascript'))
assert.equal(discovery.matches(0,'Minimal Reader','java'),false)
const projectCard=await (await serve('/?project=reader')).text()
assert.match(projectCard,/<meta property="og:title" content="Minimal Reader/)
assert.match(projectCard,/<title>Minimal Reader/)
assert.equal(await (await serve('/?project=__proto__')).text(),home)
assert.equal(await (await serve('/?project=%3Cscript%3E')).text(),home)
assert.equal((await serve('/?project=reader',{method:'HEAD'})).body,null)
console.log('Passed combined filters, comparison URL validation and project previews')

const manifest16=await (await serve('/manifest.webmanifest')).json()
assert.equal(manifest16.display,'standalone')
assert.match(home,/rel="manifest"/)
for(const image of manifest16.icons){
 const buf=Buffer.from(await (await serve(image.src)).arrayBuffer())
 assert.equal(buf.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
 assert.equal(buf.readUInt32BE(16)+'x'+buf.readUInt32BE(20),image.sizes)
}
for(const item of manifest16.shortcuts)assert.equal((await serve(item.url)).status,200)
const robots16=await (await serve('/robots.txt')).text()
assert.match(robots16,/sitemap.xml/)
const map16=await (await serve('/sitemap.xml')).text()
assert.doesNotMatch(map16,/admin|api\//)
const noteLinks=[...home.matchAll(/href="(\/notes\/[^"]+)"/g)].map(m=>m[1])
assert.equal(new Set(noteLinks).size,3)
for(const link of noteLinks){
 assert.ok(map16.includes(link))
 const article=await serve(link)
 assert.equal(article.status,200)
 assert.match(article.headers.get('Content-Security-Policy'),/object-src 'none'/)
 const content=await article.text()
 const json=JSON.parse(content.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
 assert.ok(json.mainEntityOfPage.endsWith(link))
 assert.equal(json['@type'],'Article')
 assert.ok(content.includes('<h1>'+json.headline+'</h1>'))
 assert.ok(noteLinks.some(dest=>dest!==link&&content.includes('href="'+dest+'"')))
 assert.match(content,/href="\/\?project=/)
}
assert.equal((await serve('/notes/missing')).status,404)
assert.equal(shell.match(/<article><h3>/g).length,33)
const offlineItems=['Reader JavaScript RSS','Java Spring Boot','JavaScript React'].map(innerText=>({innerText}))
const result16={}
let onSearch16
const finder16={value:'reader rss',addEventListener:(_,fn)=>{onSearch16=fn}}
runInNewContext(scripts.at(-2)[1],{document:{querySelector:q=>q==='output'?result16:finder16,querySelectorAll:()=>offlineItems}})
for(const [phrase,count] of [['reader rss',1],['java',1],['zzz',0],['',3]]){
 finder16.value=phrase
 onSearch16()
 assert.equal(offlineItems.filter(item=>!item.hidden).length,count)
}
console.log('Passed offline search, installation assets, engineering notes and sitemap')

const {magneticOffset,arrowOffset}=await import('./src/motion17.ts')
assert.deepEqual(magneticOffset(100,24,200,48),[0,0])
assert.deepEqual(magneticOffset(-100,-100,200,48),[-6,-3])
assert.deepEqual(magneticOffset(500,500,200,48),[6,3])
for(const [w,h] of [[280,210],[360,270],[192,144]]){
 for(const x of [-10,0,w/2,w,w+10])for(const y of [-20,0,h/2,h,h+20]){
  const [dx,dy]=arrowOffset(x,y,w,h)
  assert.ok(w-33+dx>=26&&w-33+dx<=w-26)
  assert.ok(33+dy>=26&&33+dy<=h-26)
 }
}
console.log('Passed magnetic bounds and 75 cursor edge cases')
const model18=await build({entryPoints:['src/roleMatch.ts'],bundle:true,platform:'node',format:'esm',write:false})
const {roleMatch,extractSkills}=await import('data:text/javascript;base64,'+Buffer.from(model18.outputFiles[0].contents).toString('base64'))
assert.deepEqual(extractSkills('Node.js Express.js React.js Next.js').sort(),['Node.js','Express','React','Next.js'].sort())
assert.deepEqual(extractSkills('JavaScript Java Script JS javascript'),['JavaScript'])
assert.deepEqual(extractSkills('C++ / C# / ASP.NET Core / EF Core').sort(),['C++','C#','ASP.NET Core','EF Core'].sort())
assert.deepEqual(extractSkills('NoSQL Go to work'),[])
assert.equal(roleMatch('Java, Spring Boot, SQL, AWS').picks[0].p.id,'causal')
assert.deepEqual(roleMatch('Java, Spring Boot, SQL, AWS').missing,['AWS'])
assert.equal(roleMatch('React, Spring Boot').picks.some(r=>r.p.id==='canteen'),false)
assert.deepEqual(roleMatch('PostgreSQL').missing,['PostgreSQL'])
assert.equal(roleMatch('Selenium Java TestNG').picks[0].p.id,'automation')
assert.equal(roleMatch('x'.repeat(6000)+' Java').skills.length,0)
assert.equal(roleMatch('  ').picks.length,0)
assert.match(answer('जावा प्रोजेक्ट दिखाओ',undefined,'hi').text,/CausalOTel/)
assert.match(answer('शिक्षण',undefined,'mr').text,/Nashik/)
assert.match(answer('तंत्रज्ञान','reader','mr').text,/JavaScript/)
assert.match(answer('suggest Java and SQL projects').text,/CausalOTel/)
assert.match((await serve('/')).headers.get('Permissions-Policy'),/microphone=\(self\)/)
assert.match((await serve('/recruiter')).headers.get('Permissions-Policy'),/microphone=\(\)/)
assert.match(home,/Match a role/)
console.log('Passed job matching, tag isolation, privacy, locale and recommendation checks')
const coach18={create:async opts=>{
 assert.match(opts.initialPrompts[0].content,/Coach an interview/)
 assert.doesNotMatch(opts.initialPrompts[0].content,/candidate input/)
 return {prompt:async data=>{assert.equal(JSON.parse(data).question,'candidate input');return 'Check the payment before retrying.'},destroy(){destroyed++}}
}}
assert.equal(await generate(coach18,'candidate input','Payment response lost',new AbortController().signal,true),'Check the payment before retrying.')
assert.equal(destroyed,6)
console.log('Passed mocked local interview feedback and session cleanup')

assert.match(home,/Developer mode/)
const labBundle=await build({entryPoints:['src/labData.ts'],bundle:true,platform:'node',format:'esm',write:false})
const labModule=await import('data:text/javascript;base64,'+Buffer.from(labBundle.outputFiles[0].contents).toString('base64'))
assert.equal(labModule.command(' open Minimal Reader ').id,'reader')
assert.equal(labModule.command('API').tab,'API')
assert.match(labModule.command('find java').text,/causal/)
assert.doesNotMatch(labModule.command('find java').text,/reader/)
assert.match(labModule.command('not-a-command').text,/Unknown command/)
assert.equal(labModule.command('ls').text.split('  ').length,33)
const timeline19=labModule.activityRows(byDate)
assert.equal(timeline19.reduce((n,row)=>n+row.total,0),330)
assert.ok(timeline19[0].day>timeline19[1].day)
assert.ok(labModule.activityRows(byDate,'Portfolio-Website').every(r=>r.entries.length===1))
const list19=await (await serve('/api/projects')).json()
assert.equal(list19.count,33)
assert.deepEqual(Object.keys(list19.items[0]).sort(),['copy','demo','id','name','repo','stage','tags'])
const java19=await (await serve('/api/projects?skill=JAVA')).json()
assert.ok(java19.items.some(p=>p.id==='causal'))
assert.ok(!java19.items.some(p=>p.id==='reader'))
assert.equal((await (await serve('/api/projects?id=reader')).json()).count,1)
assert.equal((await serve('/api/projects?id=__proto__')).status,404)
assert.equal((await serve('/api/projects?skill='+'z'.repeat(81))).status,400)
assert.equal((await serve('/api/projects',{method:'POST'})).status,405)
assert.equal((await serve('/api/projects',{method:'HEAD'})).body,null)
console.log('Passed developer commands, commit timeline and read-only project API')

const {greeting,colorFrom,gallerySwipe}=await import('./src/preferences.ts')
assert.equal(greeting(11),'Good morning')
assert.equal(greeting(12),'Good afternoon')
assert.equal(greeting(18),'Good evening')
assert.equal(colorFrom('Ocean'),'Ocean')
assert.equal(colorFrom('invalid'),'Rose')
assert.equal(gallerySwipe(180,-120,22,340,360,0),4)
assert.equal(gallerySwipe(180,120,22,340,360,4),0)
for(const args of [[15,-120,22,340],[180,-100,90,300],[180,-100,10,820],[180,-40,2,100],[180,140,8,300]])assert.equal(gallerySwipe(...args,360,0),0)
for(const control of ['Personalize portfolio','Bento view','View profile card','Interface sounds','Accent color'])assert.ok(home.includes(control),control)
console.log('Passed accent validation, greetings, gallery gesture boundaries and personalization controls')

const editAdmin=(data,headers=ownerHeaders,origin='https://test.example')=>worker.fetch(new Request('https://test.example/api/admin/update',{
 method:'POST',headers:{...headers,Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(data)
}),adminEnv)
const updateSettings={action:'settings',open:false,pin:'nuro'}
assert.equal((await editAdmin(updateSettings,{})).status,401)
assert.equal((await editAdmin(updateSettings,ownerHeaders,'https://evil.example')).status,403)
assert.equal((await editAdmin({...updateSettings,pin:'fake'})).status,400)
assert.equal((await editAdmin(updateSettings)).status,200)
assert.deepEqual(await (await call('/api/settings')).json(),{open:false,pin:'nuro'})
const stateChange={action:'status',id:stats.inquiries[0].id,status:'Replied'}
assert.equal((await editAdmin({...stateChange,status:'bad'})).status,400)
assert.equal((await editAdmin({...stateChange,id:999999})).status,404)
assert.equal((await editAdmin(stateChange)).status,200)
const inboxResult=await (await call('/api/admin?status=Replied',ownerHeaders)).json()
assert.deepEqual(inboxResult.inquiries.map(i=>i.id),[stateChange.id])
assert.equal((await call('/api/admin/recent')).status,401)
assert.equal((await (await call('/api/admin/recent',ownerHeaders)).json()).recent,3)
const trackHeaders={Origin:'https://test.example'}
assert.equal((await call('/api/view?page=project&id=x',trackHeaders,'POST')).status,400)
for(const gpc of ['1','0'])await call('/api/view?page=project&id=nuro',{...trackHeaders,'Sec-GPC':gpc},'POST')
const regionReq=new Request('https://test.example/api/view?page=home',{method:'POST',headers:trackHeaders})
regionReq.cf={country:'IN'}
await worker.fetch(regionReq,adminEnv)
const monthly=await (await call('/api/admin?days=month',ownerHeaders)).json()
assert.equal(monthly.first.slice(-2),'01')
assert.equal(monthly.activity.find(r=>r.label==='IN').n,1)
assert.equal(monthly.activity.find(r=>r.label==='nuro').n,1)
const prevMonth=await (await call('/api/admin?days=previous',ownerHeaders)).json()
assert.equal(Date.parse(prevMonth.first)+prevMonth.days*86400000,Date.parse(monthly.first))
assert.equal(prevMonth.activity.length,0)
console.log('Passed protected mutations, public settings, status filters, monthly boundaries, recent views and project privacy')

const briefBundle=await build({entryPoints:['src/RecruiterBrief.tsx'],bundle:true,platform:'node',format:'esm',write:false})
const {interviewText}=await import('data:text/javascript;base64,'+Buffer.from(briefBundle.outputFiles[0].contents).toString('base64'))
for(const label of ['Role overview','Build interview brief','Match a job description','Order workflow','Offline logic','Coordinator','Data hook'])assert.ok(recruiter.includes(label),label)
const backendText=interviewText(false,['nuro','causal','causal','unknown'])
assert.equal(backendText.split('Interview question:').length,3)
assert.ok(backendText.indexOf('CausalOTel')<backendText.indexOf('NuroSearch'))
assert.match(backendText,/SagaOrchestrator/)
assert.doesNotMatch(backendText,/role=full-stack|SpendsTrack|undefined/)
const fullText=interviewText(true,['reader','spends'])
assert.ok(fullText.indexOf('SpendsTrack')<fullText.indexOf('Minimal Reader'))
assert.match(fullText,/recruiter\?role=full-stack/)
assert.match(fullText,/Prathamesh-Jadhav-Resume.pdf/)
assert.match(fullText,/minimal-content-reader\/blob\/main\/sw.js/)
assert.doesNotMatch(fullText,/CausalOTel|NuroSearch/)
console.log('Passed recruiter tools, case study evidence and role-specific interview export checks')

const {cursorArt,installCursor}=await import('./src/cursor.ts')
for(const dark of [true,false]){
 for(const icon of Object.values(cursorArt('#176dcf',dark))){
  const svg=decodeURIComponent(icon)
  assert.match(svg,/width="28" height="28"/)
  assert.ok(svg.includes('#176dcf'))
  assert.ok(svg.includes(dark?'fill="#fff"':'fill="#0d0c22"'))
  assert.doesNotMatch(svg,/script|href=/)
 }
}
assert.doesNotMatch(decodeURIComponent(cursorArt('arbitrary',false).arrow),/arbitrary/)
const media20=Object.assign(new EventTarget(),{matches:true})
const styles20=new Map()
const root20={dataset:{},style:{setProperty:(k,v)=>styles20.set(k,v),removeProperty:k=>styles20.delete(k)}}
const globals20={
 window:new EventTarget(),document:{documentElement:root20},getComputedStyle:()=>({getPropertyValue:()=>'#ea4c89'}),
 MutationObserver:class{observe(){} disconnect(){}},
 matchMedia:query=>{
  for(const flag of ['hover:hover','pointer:fine','prefers-reduced-motion:no-preference','forced-colors:none'])assert.ok(query.includes(flag))
  return media20
 }
}
const previous20=Object.getOwnPropertyDescriptors(globalThis)
try{
 Object.assign(globalThis,globals20)
 const dispose=installCursor()
 assert.equal(root20.dataset.pointer,'custom')
 assert.match(styles20.get('--pj-link'),/12 2, pointer$/)
 window.dispatchEvent(new CustomEvent('pj-cursor',{detail:false}))
 assert.equal(styles20.size,0)
 window.dispatchEvent(new CustomEvent('pj-cursor',{detail:true}))
 assert.equal(styles20.size,3)
 assert.match(styles20.get('--pj-inspect'),/3 2, pointer$/)
 media20.matches=false
 media20.dispatchEvent(new Event('change'))
 assert.equal(styles20.size,0)
 media20.matches=true
 media20.dispatchEvent(new Event('change'))
 assert.equal(root20.dataset.pointer,'custom')
 dispose()
 assert.equal(styles20.size,0)
 assert.equal(root20.dataset.pointer,undefined)
}finally{
 for(const k in globals20)if(previous20[k])Object.defineProperty(globalThis,k,previous20[k]);else delete globalThis[k]
}
console.log('Passed custom cursor contrast, input preference, native fallback and cleanup checks')

assert.match(home,/aria-pressed="true"[^>]*><svg[^>]*[\s\S]{0,850}Featured<\/button>/)
assert.match(home,/aria-pressed="false"[^>]*><svg[^>]*[\s\S]{0,850}All projects<\/button>/)
assert.ok(home.includes('class="introCopy"'))
console.log('Passed initial featured selection and project scope labels')

const {feedbackTime,edgeDrag}=await import('./src/feedback.ts')
assert.deepEqual([0,499,500,1799,1800,Infinity].map(feedbackTime),[105,105,175,175,300,300])
for(const distance of [8,18,30,58,95,150,300]){
 const drag=edgeDrag(distance,0,0,200)
 assert.ok(drag>0&&drag<=16&&drag<distance)
 assert.equal(edgeDrag(-distance,0,200,200),-drag)
 assert.equal(edgeDrag(distance,distance,0,200),0)
 assert.equal(edgeDrag(distance,0,100,200),0)
 assert.equal(edgeDrag(distance,0,0,0),0)
 assert.equal(edgeDrag(-distance,0,0,200),0)
}
assert.ok(edgeDrag(30,0,0,200)>edgeDrag(20,0,0,200))
assert.ok(home.includes('More skills'))
assert.match(home,/aria-controls="view-options"/)
assert.match(home,/aria-busy="false"/)
console.log('Passed feedback timing, elastic bounds, gesture direction and collapsed filter accessibility checks')

const {updateNotices}=await import('./src/feedback.ts')
const ticket=(id,serial)=>({id,serial,text:'Saved',added:true})
const pair=[ticket('a',1),ticket('b',2)]
assert.deepEqual(updateNotices(pair,'c',ticket('c',3)),[pair[1],ticket('c',3)])
assert.deepEqual(updateNotices(pair,'a',ticket('a',4)),[pair[1],ticket('a',4)])
assert.deepEqual(updateNotices(pair,'b'),[pair[0]])
assert.equal(pair.length,2)
console.log('Passed notice limit, replacement and independent Undo checks')

const {frameClock}=await import('./src/frameClock.ts')
for(const hz of [60,90,120,144,165,240]){
 const callbacks=new Map()
 let nextId=0,elapsed=0,draws=0
 globalThis.requestAnimationFrame=fn=>{callbacks.set(nextId,fn);return nextId++}
 globalThis.cancelAnimationFrame=id=>callbacks.delete(id)
 function paint(now){
  assert.equal(callbacks.size,1)
  const [id,callback]=callbacks.entries().next().value
  callbacks.delete(id)
  callback(now)
 }
 const run=frameClock(s=>{draws++;elapsed+=s})
 run(true);run(true)
 for(let i=0;i<=hz;i++)paint(1000*i/hz)
 assert.equal(draws,hz+1)
 assert.ok(Math.abs(elapsed-1)<1e-8)
 run(false)
 assert.equal(callbacks.size,0)
 run(true);paint(90000)
 assert.ok(Math.abs(elapsed-1)<1e-8)
 paint(91000)
 assert.ok(Math.abs(elapsed-1.1)<1e-8)
 run(false)
}
delete globalThis.requestAnimationFrame
delete globalThis.cancelAnimationFrame
assert.equal(gallerySwipe(180,-120,0,250,360,-1,true),0)
assert.equal(gallerySwipe(180,120,0,250,360,0,true),-1)
assert.equal(gallerySwipe(180,120,0,250,360,-1,true),-1)
console.log('Passed frame scheduling at simulated 60–240 Hz, pause/resume and Featured swipes')

const {cancelTheme}=await import('./src/themeWipe.ts')
const attributes=new Set()
let pendingTheme,skips=0
globalThis.matchMedia=()=>({matches:false})
globalThis.innerWidth=390
globalThis.innerHeight=844
globalThis.document={
 documentElement:{setAttribute:name=>attributes.add(name),removeAttribute:name=>attributes.delete(name),style:{setProperty(){},removeProperty(){}}},
 querySelector:()=>null,
 startViewTransition:fn=>{
  pendingTheme=fn
  return {skipTransition:()=>skips++,ready:Promise.resolve(),finished:Promise.resolve()}
 }
}
let applied='light'
revealTheme(()=>applied='dark')
cancelTheme()
pendingTheme()
assert.equal(applied,'light')
assert.equal(skips,1)
assert.equal(attributes.size,0)
revealTheme(()=>applied='dark')
pendingTheme()
await Promise.resolve()
assert.equal(applied,'dark')
assert.equal(attributes.size,0)
console.log('Passed interrupted decagon transition and cleanup')

assert.deepEqual(discovery.parseStack('java, sql,Spring Boot '),['Java','SQL','Spring Boot'])
assert.ok(discovery.matches(0,'Minimal Reader','js, rss'))
assert.ok(discovery.matches(1,'Smart Canteen','SpringBoot/React'))
assert.ok(discovery.matches(2,'Shopping','dotnet'))
console.log('Passed search aliases, separators and shared filter URLs')

assert.equal((home.match(/class="quickLook"/g)||[]).length,8)
assert.match(home,/class="photoLoader"/)
assert.match(home,/class="skillPicker"/)
console.log('Passed project previews, portrait loading placeholder and skills markup')
const feedbackPage=await serve('/feedback')
assert.equal(feedbackPage.status,200)
assert.match(await feedbackPage.text(),/Tap to mark/)
assert.doesNotMatch(home,/Tap to mark/)

const newCard={action:'gallery',op:'create',name:'Sample',tags:'Java, SQL',copy:'Test project',link:'https://example.org/app'}
const publicGallery=async()=> (await call('/api/settings')).json()
assert.equal((await editAdmin(newCard,{})).status,401)
assert.equal((await editAdmin(newCard,ownerHeaders,'https://evil.example')).status,403)
for(const link of ['http://example.org','javascript:alert(1)','https://user@host.com','data:text/html,abc'])assert.equal((await editAdmin({...newCard,link})).status,400)
assert.equal((await editAdmin(newCard)).status,200)
const added=(await publicGallery()).links[0]
assert.equal(added.name,'Sample')
const mutate=(op,id=added.id)=>editAdmin({...newCard,id,op,name:'Updated'})
assert.equal((await mutate('edit')).status,200)
assert.equal((await publicGallery()).links[0].name,'Updated')
assert.equal((await mutate('hide')).status,200)
assert.equal((await publicGallery()).links,undefined)
assert.equal((await (await call('/api/admin',ownerHeaders)).json()).settings.links[0].hidden,true)
assert.equal((await mutate('restore')).status,200)
assert.equal((await publicGallery()).links.length,1)
assert.equal((await mutate('delete')).status,200)
assert.equal((await publicGallery()).links,undefined)
assert.equal((await mutate('delete','reader')).status,400)
assert.equal((await mutate('hide','reader')).status,200)
assert.deepEqual((await publicGallery()).hidden,['reader'])
assert.equal((await mutate('restore','reader')).status,200)
assert.equal((await publicGallery()).hidden,undefined)
const {waterPath}=await import('./src/themeWipe.ts')
for(const [w,h] of [[320,740],[1024,768],[1920,1080]]){
 for(let frame=0;frame<=20;frame++){
  const path=waterPath(w-50,40,w,h,frame/20)
  assert.equal(path.match(/M/g).length,23)
  assert.equal(path.match(/Q/g).length,48)
  assert.doesNotMatch(path,/NaN|Infinity/)
 }
}
const {volumeValue}=await import('./src/preferences.ts')
assert.deepEqual(['', 'bad', '150','-2','0','22'].map(volumeValue),[35,35,100,0,0,22])
console.log('Passed authenticated gallery lifecycle, visibility, water frames and volume limits')
assert.equal((await editAdmin({...updateSettings,intro:'x'.repeat(181)})).status,400)
assert.equal((await editAdmin({...updateSettings,intro:'  Hello ',about:'Backend developer'})).status,200)
assert.equal((await publicGallery()).intro,'Hello')
assert.equal((await publicGallery()).about,'Backend developer')
assert.equal((await editAdmin(updateSettings)).status,200)
assert.equal((await publicGallery()).intro,undefined)
