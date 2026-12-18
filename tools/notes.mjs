const stories={
 causal:[
  ['The missing receipt','Imagine a ₹450 order. The payment service records the charge, then the connection drops before checkout receives the receipt. The customer sees a spinner. The order service sees a timeout. Only the payment service knows that the money moved.'],
  ['Keep the uncertainty visible','In CausalOTel, the order service records progress in SQL. A timeout leaves a durable record to investigate. The service checks the payment outcome and can leave the order pending for reconciliation if it cannot confirm what happened.'],
  ['Trace the order','Stock reserved → payment requested → response lost → status check. A confirmed charge lets checkout continue. An inconclusive lookup keeps the order under review.'],
  ['Why make someone wait?','A pending order creates work for the operator. It also gives the customer a single order to refer to. Marking it failed too early could encourage a second purchase while the first charge still stands.'],
  ['What would you test?','Drop the response after a successful charge, then restart the order service before the status check. Verify that the original order can still be found, that no second charge is requested and that reconciliation can resolve it.']
 ],
 nuro:[
  ['One query, several answers','NuroSearch distributes documents by hashing their IDs. A search term gives the Flask coordinator no clue which worker holds the best result. It sends the query to several workers in parallel and merges the candidates that come back.'],
  ['Try a ranking by hand','Suppose a smaller distance means a closer match. Worker A returns 0.12 and 0.31. Worker B returns 0.08 and 0.27. Worker C returns 0.19. With all three responses, the closest matches are B, A and C.'],
  ['If worker B times out','All workers → 0.08, 0.12, 0.19. Without B → 0.12, 0.19, 0.31. The list still contains three matches, but the best one has disappeared.'],
  ['Show coverage alongside rank','A full-looking page can hide missing data. A useful search interface tells the reader how many workers answered and offers a retry. Coverage describes how much of the system replied. It cannot tell us how many relevant documents went missing.'],
  ['Can a longer timeout fix ranking?','It can help when a slow worker eventually responds. If that worker stays offline, waiting only adds latency. A useful test varies the delay on the worker containing the closest match and checks both the ranking and coverage.']
 ],
 reader:[
  ['A small interruption','You finish paragraph twelve on the bus. The network drops. When you reopen the article, the title loads and the page starts at the beginning. The article survived the outage. Your place in the article did not.'],
  ['Split the work','Minimal Reader uses a service worker to keep a local edition of essays, art and the latest news brief. The browser separately remembers reading positions, bookmarks and highlights. Opening an essay brings those two pieces together.'],
  ['Try a change of screen size','Read three paragraphs → increase the font size → reopen the article. The same pixel offset now points to different words. A paragraph reference gives the layout a better place to resume.'],
  ['Where this breaks','The first visit needs a connection to fetch the article. A stored edition can fall behind the online copy. Clearing site data can remove both the local edition and the saved position.'],
  ['What if the author inserts a paragraph?','A numeric index can drift. One improvement would be to match a short fragment of the last paragraph against the revised article, using the old index only when no match is found.']
 ]
}
const escape=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function notePage(note,next,font){
 const {id,slug,title,intro,topic}=note
 const url='https://prathamesh-jadhav.juicyguild1.chatgpt.site/notes/'+slug
 const cover='/topics/'+id+'.webp'
 const image=new URL(cover,url).href
 const schema={image,'@context':'https://schema.org','@type':'Article',headline:title,description:intro,author:{'@type':'Person',name:'Prathamesh Jadhav'},mainEntityOfPage:url}
 const parts=stories[id]
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${escape(title)} | Prathamesh Jadhav</title><meta name="description" content="${escape(intro)}">
 <link rel="canonical" href="${url}"><link rel="icon" href="/pj.svg">
 <meta property="og:image" content="${image}">
 <meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(intro)}"><meta property="og:type" content="article"><meta property="og:url" content="${url}">
 <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
 <script>let theme;try{theme=localStorage.getItem('pj-theme')}catch{}if(theme==='dark'||(!theme&&matchMedia('(prefers-color-scheme:dark)').matches))document.documentElement.className='dark'</script>
 <style>
 @font-face{font-family:Mona;src:url('${font}');font-weight:200 900;font-display:swap}
 :root{--ink:#0d0c22;--paper:white;--dim:#5a5869;--soft:#faf6f9;--rule:#ecebf0}
 .dark{--ink:#faf9fb;--paper:#141418;--dim:#ccc9d3;--soft:#26232d;--rule:#35343d;color-scheme:dark}
 body{margin:auto;width:min(88%,710px);background:var(--paper);color:var(--ink);font:17px/1.7 Mona,system-ui}
 nav,footer{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:18px;padding:24px 0;font-size:14px;font-weight:620}
 nav{border-bottom:1px solid var(--rule);margin-bottom:clamp(42px,7vw,86px)}
 a{color:inherit;text-decoration:none}a:hover{text-decoration:underline;text-underline-offset:5px}a:focus-visible,summary:focus-visible{outline:3px solid #ea4c89;outline-offset:5px}
 h1{font-size:clamp(36px,6vw,56px);line-height:1.08;letter-spacing:-.041em;margin:14px 0;text-wrap:balance}
 h2{font-size:23px;line-height:1.25;letter-spacing:-.025em;margin:36px 0 10px}p{margin:0;color:var(--dim)}
 small{font-size:13px;font-weight:630}.lead{font-size:21px;line-height:1.45;margin:18px 0 24px}main img{display:block;width:100%;height:auto;border-radius:18px;margin-bottom:38px}
 aside,details{background:var(--soft);padding:22px 26px;border-radius:16px;margin:30px 0}
 aside{border-left:4px solid #ea4c89}aside h2{margin-top:0;font-size:18px}summary{cursor:pointer;font-weight:620}details p{margin-top:12px}
 footer{border-top:1px solid var(--rule);margin:40px 0 56px}footer a:first-child{background:var(--ink);color:var(--paper);padding:12px 20px;border-radius:50px}
 @media(prefers-reduced-motion:no-preference){
  @view-transition{navigation:auto}
  ::view-transition-old(root){animation:depart .24s ease-in both}
  ::view-transition-new(root){animation:arrive .48s cubic-bezier(.2,.73,.23,1) both}
  @keyframes depart{to{opacity:0;transform:translateY(-8px)}}
  @keyframes arrive{from{opacity:0;transform:translateY(18px)}}
  @supports(animation-timeline:scroll()){
   body:before{content:'';position:fixed;inset:0 0 auto;height:3px;background:#ea4c89;transform-origin:left;animation:read linear both;animation-timeline:scroll(root)}
   @keyframes read{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  }
 }
 @media print{main img,nav,footer{display:none}body{color:black;background:white;--dim:black}}
 </style></head>
 <body><nav><a href="/">← Prathamesh Jadhav</a><a href="/#notes">All notes</a></nav><main>
 <small>${escape(topic)} · Engineering notes</small><h1>${escape(title)}</h1><p class="lead">${escape(intro)}</p>
 <img src="${cover}" alt="" width="864" height="432" decoding="async">
 ${parts.map(([heading,copy],i)=>i===4?`<details><summary>${escape(heading)}</summary><p>${escape(copy)}</p></details>`:`<${i===2?'aside':'section'}><h2>${escape(heading)}</h2><p>${escape(copy)}</p></${i===2?'aside':'section'}>`).join('')}
 </main><footer><a href="/?project=${id}#projects">Explore project ↗</a><a href="/notes/${next.slug}">Next · ${escape(next.title)} →</a></footer></body></html>`
}
