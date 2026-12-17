// The installed worker contains only a build-time digest of public project copy.
// Never cache live pages, credentials, the PDF, form data, or a server denial.
const digest=/* PUBLIC_DIGEST */[]
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const cards=digest.map(({name,copy,tags})=>'<article><h3>'+escapeText(name)+'</h3><p>'+escapeText(copy)+'</p><small>'+escapeText(tags.join(' · '))+'</small></article>').join('')
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET'||request.mode!=='navigate')return
 const url=new URL(request.url)
 if(url.origin!==self.location.origin||!['/','/index.html','/recruiter','/recruiter/'].includes(url.pathname))return
 event.respondWith(fetch(request).catch(()=>new Response(offline,{
  headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}
 })))
})
const offline=`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Offline · Portfolio</title>
<script>
let dark=matchMedia('(prefers-color-scheme: dark)').matches
try{const saved=localStorage.getItem('pj-theme');if(saved)dark=saved==='dark'}catch{}
if(dark)document.documentElement.className='dark'
</script>
<style>
*{box-sizing:border-box}
:root{--bg:#fff;--ink:#0d0c22;--ghost:#eeedf2;--sub:#595667;--rose:#ffedf5}
.dark{--bg:#141418;--ink:#faf9fb;--ghost:#292932;--sub:#cac8d0;--rose:#402837;color-scheme:dark}
body{margin:0 auto;width:min(89.5%,1450px);background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,sans-serif}
header,main,section{display:flex;gap:20px;align-items:center}
header{height:92px}
i{display:block;background:var(--ghost);border-radius:99px;position:relative;overflow:hidden;width:72px;height:14px}
header i:first-child{width:108px;height:30px;margin-right:32px}
header i:last-child{width:120px;height:44px;margin-left:auto}
main{padding:32px 0 48px;justify-content:space-between;gap:6%}
article{flex:1}
aside{width:49%;aspect-ratio:1.43}
aside i,section i{width:100%;height:100%;border-radius:24px}
section{display:grid;grid-template-columns:repeat(4,1fr);gap:24px}
section i{aspect-ratio:4/3;border-radius:12px}
section i:first-child{grid-column:1/-1;aspect-ratio:auto;height:54px;border-radius:99px}
svg{padding:14px;border-radius:99px;background:var(--rose);color:#ea4c89;width:56px;height:56px}
h1{font-size:clamp(32px,4vw,52px);letter-spacing:-.035em;margin:12px 0;line-height:1.17}
p{color:var(--sub);max-width:38ch;margin:0 0 24px}
button{cursor:pointer;font:650 14px system-ui;min-height:50px;padding:0 26px;border-radius:99px;background:var(--ink);color:var(--bg);border:none}
button:focus-visible{outline:3px solid #ea4c89;outline-offset:4px}
@media(prefers-reduced-motion:no-preference){i:after{content:'';position:absolute;inset:0;background:var(--bg);animation:pulse 1.65s ease-in-out infinite alternate}}
@keyframes pulse{from{opacity:0}to{opacity:.5}}
@media(max-width:760px){header{height:72px}header i:not(:first-child,:last-child){display:none}main{display:block;padding:30px 0}aside{width:100%;margin-top:32px}section{grid-template-columns:1fr 1fr;gap:16px}}
.digest{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;padding-bottom:36px}
.digest h2{grid-column:1/-1;font-size:22px;margin:0}
.digest article{padding:22px;background:var(--ghost);border-radius:16px}
.digest h3{margin:0 0 6px}.digest p{max-width:52ch;margin-bottom:14px}.digest small{font-weight:600}
@media(max-width:650px){.digest{grid-template-columns:1fr}}

.digest label,.digest output{grid-column:1/-1}
.digest input{display:block;box-sizing:border-box;font:inherit;color:var(--ink);background:var(--ghost);border-radius:24px;padding:12px 20px;border:0;margin-top:8px;width:100%}
.digest input:focus-visible{outline:3px solid #ea4c89}
.digest output{font-size:14px}
.digest article{overflow-wrap:anywhere}
</style></head>
<body><header aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></header>
<main><article>
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m3 3 18 18M2 9a15 15 0 0 1 4-2m4-1a15 15 0 0 1 12 3M5 13a10 10 0 0 1 5-2m5 .3c1.3.3 2.8 1 4 1.7m-11 4a6 6 0 0 1 8 0m-4 4h.01"/></svg>
<h1>Connection lost.</h1>
<p>Read the saved project summaries below. The full portfolio will reopen when you reconnect.</p>
<button type="button">Try again</button>
</article><aside aria-hidden="true"><i></i></aside></main>
<section class="digest"><h2>Project library · Offline copy</h2>
<label>Search offline<input type="search" placeholder="Project or technology" autocomplete="off"></label>
<output aria-live="polite">${digest.length} projects</output>${cards}</section>
<script>
const search=document.querySelector('.digest input')
search.addEventListener('input',()=>{
 const tokens=search.value.toLowerCase().trim().split(/\\s+/)
 let total=0
 for(const card of document.querySelectorAll('.digest article')){
  const text=card.innerText||Array.from(card.children,child=>child.textContent).join(' ')
  card.hidden=!tokens.every(word=>word==='java'?/\\bjava\\b/i.test(text):text.toLowerCase().includes(word))
  if(!card.hidden)total++
 }
 document.querySelector('output').textContent=total?total+(total===1?' project':' projects'):'No matches. Try a different skill or project.'
})
</script>
<script>
function retry(){document.querySelector('button').textContent='Reconnecting…';location.reload()}
document.querySelector('button').addEventListener('click',retry)
window.addEventListener('online',retry,{once:true})
</script></body></html>`
