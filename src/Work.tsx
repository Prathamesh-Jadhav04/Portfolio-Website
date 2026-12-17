import {useState,useRef,useEffect} from 'react'
import {ArrowUpRight,ArrowRight,ArrowDown,ChevronLeft,ChevronRight,BookOpen,Bookmark,Contrast,Globe,Github,LayoutGrid,List,SlidersHorizontal,PanelsTopLeft,GraduationCap,MonitorCheck,CodeXml,Play,Pause,Moon,Sun,Minus,Plus,Search,ShoppingBag,Store,Users,HeartPulse,MessagesSquare,X, RotateCcw} from 'lucide-react'

import {external} from './links'
import {Artwork} from './Network'
import Sound from './Sound'
import Commands from './Commands'
import type {Appearance} from './appearance'
import Art from './Art'
import Skyline from './Skyline'
import {catalog,featured,type Project} from './Catalog'
import {Study,Graphic,Experiment} from './Studies'
import GitHubActivity from './GitHub'
const projects:Project[]=[
 {id:'reader',name:'Minimal Reader',icon:BookOpen,stage:'Web app',copy:'A reading app that remembers your place, even when your connection drops.',tags:['JavaScript','RSS','Service workers'],
 why:'I wanted to finish an essay on a patchy connection without scrolling back to find the last paragraph.',
 how:'A service worker caches the essays, artwork and latest news brief after the first visit. The browser stores reading positions, highlights and bookmarks. A separate worker collects headlines from RSS feeds.',
 decision:'A cached edition stays readable through a dead zone. Its headlines can be older than the online edition until the next successful refresh.',
 repo:'https://github.com/Prathamesh-Jadhav04/minimal-content-reader',demo:'https://prathu-minimal-reader.juicyguild1.chatgpt.site/'},
 {id:'canteen',name:'Smart Canteen System',icon:Store,stage:'Planning',copy:'A campus menu where students can check what’s available before walking to the counter.',tags:['React','Spring Boot','PostgreSQL'],
 why:'A short break leaves little time to stand in line, especially when a dish has already sold out.',
 how:'I mapped two views of the same menu. Staff update availability and students filter dishes before choosing where to eat. The first milestone covers accounts, menu search and staff controls.',
 decision:'Starting with availability gives students a useful answer before the payment and pickup flows are ready. The repository documents the plan. The menu below is an interactive concept.',
 repo:'https://github.com/SmartCanteenSystem/SmartCanteenSystem'},
 {id:'store',name:'Online Shopping Management System',icon:ShoppingBag,stage:'Course project',copy:'A storefront with customer accounts, products and order history.',tags:['ASP.NET Core MVC','EF Core','SQL'],
 why:'A customer can order several products, and each product can belong to many orders.',
 how:'I modelled customers, categories, products and orders. An order detail joins each product to its order. Registration checks user input and duplicate emails.',
 decision:'Keeping order lines separate makes it possible to track the quantity of each product in a purchase.'},
 {id:'employees',name:'Employee Management System',icon:Users,stage:'Course project',copy:'A searchable employee directory with validated profile editing.',tags:['C#','ASP.NET Core MVC','EF Core'],
 why:'Finding and updating a single record should be straightforward as a directory grows.',
 how:'I built strongly typed Razor views for listing, adding and editing employees. Query strings carry search terms. Data annotations validate contact and employment information.',
 decision:'EF Core migrations track the database structure, and a confirmation message tells the user when an edit succeeds.'},
 {id:'hospital',name:'Hospital Management System',icon:HeartPulse,stage:'Course project',copy:'An exploration of patient and staff records in a hospital.',tags:['Data modelling','Coursework'],
 why:'Hospital staff need a consistent way to look up information across departments.',
 how:'This assignment explores how patient records and staff responsibilities fit together. The example demonstrates a simple way to narrow a list by department.',
 decision:'This is a coursework illustration using fictional records. The scope is administrative, with no clinical decision-making.'},
 {id:'emotion',name:'Emotion Exchange Management System',icon:MessagesSquare,stage:'Course project',copy:'A place to explore how accounts and mood entries connect.',tags:['C#','ASP.NET Core MVC','EF Core'],
 why:'A mood entry needs a clear author, even when the same person writes many entries.',
 how:'I explored how registration, sign-in and a one-to-many database relationship could connect people to entries.',
 decision:'The example below keeps the selection in memory and clears it when you close the project.'},
 {id:'city',name:'Pixel City Portfolio',icon:CodeXml,stage:'Web app',copy:'An earlier version of this portfolio with a hand-coded cityscape.',tags:['React','TypeScript','Canvas','JavaScript'],
 why:'I wanted visitors to explore a city at night while still being able to read about my work.',
 how:'I drew the skyline, buildings and rooftop character on a reusable pixel grid. The scene animates a train, a scarf and the night sky independently.',
 decision:'Static layers are drawn once. Animation stops when the scene leaves the screen. Try switching to daylight or turning on the ambient sound.'},
 {id:'automation',name:'Browser Automation',icon:MonitorCheck,stage:'Practice',copy:'Testing login forms, tabs and alerts in a browser.',tags:['Java','Selenium','TestNG'],
 why:'Manually repeating the same steps in two browsers makes it easy to miss a change.',
 how:'I used Java and Selenium WebDriver to interact with practice forms, alerts and browser tabs. TestNG parameters separate the test inputs from the test methods.',
 decision:'Try a small input check here. It runs locally in this page. The original Selenium exercises run separately in Java.'}
,...catalog
]
function Reader(){
 const [saved,save]=useState(false),[dark,theme]=useState(false),[large,size]=useState(false)
 return <div className={'demo reader '+(dark?'ink':'')}>
  <div className="toolbar"><span><BookOpen/>Reader</span><div>
   <button aria-label="Larger text" aria-pressed={large} onClick={()=>size(!large)}>Aa</button>
   <button aria-label="Reading contrast" aria-pressed={dark} onClick={()=>theme(!dark)}><Contrast/></button>
   <button aria-label="Save passage" aria-pressed={saved} onClick={()=>save(!saved)}><Bookmark fill={saved?'currentColor':'none'}/></button>
  </div></div>
  <div className="paper"><small aria-live="polite">{saved?'SAMPLE BOOKMARKED':'FIELD NOTES'}</small>
  <strong>Before the city wakes</strong>
  <p style={{fontSize:large?'1.21rem':'1rem'}}>The first sound on my street is a kettle. By the time the buses arrive, the tea stall has already served half the neighbourhood.</p></div>
 </div>
}
function Canteen(){
 const menu=[['Poha','₹30'],['Masala dosa','₹55'],['Cutting chai','₹15']]
 const [staff,mode]=useState(false),[stock,setStock]=useState([true,false,true])
 return <div className="demo menu">
  <div className="toolbar"><span><Store/>Canteen</span><div>{['Student','Staff'].map((v,i)=><button key={v} aria-pressed={staff===!!i} onClick={()=>mode(!!i)}>{v}</button>)}</div></div>
  <div className="menuBody"><small>{staff?'UPDATE AVAILABILITY':'BREAKFAST MENU'}</small>
  {menu.map(([item,price],i)=><div className="dish" key={item}><strong>{item}</strong><span>{price}</span>
   {staff?<button role="switch" aria-checked={stock[i]} aria-label={item+' availability'} onClick={()=>setStock(stock.map((v,j)=>i===j?!v:v))}>{stock[i]?'In stock':'Sold out'}</button>:<span className={stock[i]?'available':''}>{stock[i]?'Available':'Sold out'}</span>}</div>)}
  </div>
 </div>
}
function PixelScene(){
 const [day,toggle]=useState(false),[paused,pause]=useState(true)
 return <div><div className="cityPreview"><Skyline day={day} paused={paused}/></div><div className="sample"><button onClick={()=>toggle(!day)}>{day?<Moon/>:<Sun/>}{day?'Night':'Day'}</button>
 <button onClick={()=>pause(!paused)}>{paused?<Play/>:<Pause/>}{paused?'Play':'Pause'}</button><Sound/></div></div>
}
function ExampleCheck(){
 const [value,setValue]=useState(''),[result,show]=useState('')
 return <form className="exampleCheck" noValidate onSubmit={e=>{e.preventDefault();show(e.currentTarget.checkValidity()?'Pass · Valid email format':'Fail · Enter a name and domain separated by @.')}}>
 <label>Test an email field<input type="email" name="sample" autoComplete="off" required placeholder="mira@example.com" value={value} onChange={e=>{show('');setValue(e.target.value)}}/></label>
 <button className="btn primary">Run check</button> <span role="status">{result}</span></form>
}
function Sample({id}:{id:string}){
 const [qty,setQty]=useState(1),[filter,setFilter]=useState(''),[mood,setMood]=useState('')
 if(['causal','nuro','spends'].includes(id))return <Experiment id={id}/>
 if(id==='city')return <PixelScene/>
 if(id==='automation')return <ExampleCheck/>
 if(id==='reader')return <Reader/>
 if(id==='canteen')return <Canteen/>
 if(id==='store')return <div className="sample"><span>Notebook · ₹80 each</span><button aria-label="Remove one" disabled={!qty} onClick={()=>setQty(qty-1)}><Minus/></button><span>{qty}</span><button aria-label="Add one" onClick={()=>setQty(qty+1)}><Plus/></button><strong aria-live="polite">Total ₹{80*qty}</strong></div>
 if(id==='emotion')return <div className="sample">{['Curious','Excited','Calm','Tired'].map(m=><button key={m} aria-pressed={m===mood} onClick={()=>setMood(m)}>{m}</button>)}<button aria-label="Clear selection" onClick={()=>setMood('')}><RotateCcw/></button>{mood&&<span role="status">Selected · {mood}</span>}</div>
 const staff=id==='employees'
 const rows=(staff?['Mira Sen · Software developer','Arun Roy · Designer','Nila Das · QA engineer']:['Riya Patil · Reception','Tara Bose · Radiology','Rohan Shah · Reception']).filter(v=>v.toLowerCase().includes(filter.trim().toLowerCase()))
 return <div className="records"><label><Search/><input type="search" autoComplete="off" name="exampleFilter" value={filter} onChange={e=>setFilter(e.target.value)} aria-label="Filter sample records" placeholder={staff?'Search by name or role':'Search by name or department'}/></label><div aria-live="polite">{rows.length?rows.map(row=><div key={row}>{row}</div>):'No matching records'}</div></div>
}
const titles=['Minimal Reader','Smart Canteen','Online Shopping','Employee Directory','Hospital Manager','Emotion Exchange','Pixel City','Browser Automation',...catalog.map(p=>p.name)]
const tabs=[['All projects',LayoutGrid],['Web apps',PanelsTopLeft],['Coursework',GraduationCap],['Saved',Bookmark],['Case studies',BookOpen]] as const
const keywords=['JavaScript','React','.NET','Java','SQL','Python','Selenium','Spring Boot']
const primary=[0,8,9,10,1,2,4,6]
const order=[...primary,...projects.map((_,i)=>i).filter(i=>!primary.includes(i))]
const study=(i:number)=>featured.includes(projects[i]?.id)
const illustrated=(i:number)=>i<=10
const storeKey='pj-bookmarks-v1'

function Cover({i}:{i:number}){
 if(i>=8)return <Graphic id={projects[i].id}/>
 if(i===6)return <span className="crop"><Skyline paused day={false}/></span>
 if(i===7)return <span className="checkArt" aria-hidden="true"><span className="terminal"><span className="dots">● ● ●</span><b>Browser tests</b><span>✓ &nbsp;Login form</span><span>✓ &nbsp;Window handling</span><span>✓ &nbsp;Alert dialog</span></span></span>
 return <span className={'crop art'+i}><Artwork alt="" loading="lazy" src="/shots.webp" width="1536" height="1024"/></span>
}
const initial={query:'',scope:0,list:false,alpha:false,current:-1}
function readURL(){
 const params=new URLSearchParams(location.search)
 return {query:params.get('q')||'',scope:Math.max(0,tabs.findIndex(t=>t[0]===params.get('scope'))),list:params.get('view')==='list',alpha:params.get('sort')==='title',current:projects.findIndex(p=>p.id===params.get('project'))}
}
const categories=[
 ['Food & dining',1,'#ffe0c3'],['Reading',0,'#ceefdf'],['E-commerce',2,'#cfeaff'],
 ['Healthcare',4,'#e0d9ff'],['Workplace',3,'#ffdae1'],['Journaling',5,'#ffe9a6']
] as const
export function Projects({intro,children,theme,commands,dismiss}:{
 intro:(openCity:()=>void)=>React.ReactNode
 children:React.ReactNode;theme:Appearance;commands:boolean;dismiss:()=>void
}){
 const [view,setView]=useState(initial),[filters,showFilters]=useState(false)
 const [saved,save]=useState<string[]>([]),[message,notify]=useState('')
 const [expanded,expand]=useState(false)
 const [lastChanged,markChange]=useState('')
 useEffect(()=>{
  if(!message)return
  const timer=window.setTimeout(()=>notify(''),4500)
  return ()=>clearTimeout(timer)
 },[message,lastChanged])
 const {query,scope,list,alpha,current}=view
 const dialog=useRef<HTMLDialogElement>(null)
 const project=projects[current]
 const full=study(current)
 const hasDemo=illustrated(current)
 const search=useRef<HTMLInputElement>(null)
 const trigger=useRef<HTMLButtonElement>(null)
 function update(changes:Partial<typeof initial>,push=false){
  const next={...view,...changes}
  const u=new URL(location.href)
  const values={q:next.query,scope:next.scope?tabs[next.scope][0]:'',view:next.list?'list':'',sort:next.alpha?'title':'',project:projects[next.current]?.id||''}
  for(const [k,v] of Object.entries(values)){if(v)u.searchParams.set(k,v);else u.searchParams.delete(k)}
  if(push)history.pushState({gallery:true},'',u)
  else history.replaceState(history.state,'',u)
  setView(next)
 }
 useEffect(()=>{
  const sync=()=>setView(readURL())
  sync()
  try{const entries=JSON.parse(localStorage.getItem(storeKey)||'[]');if(Array.isArray(entries))save(entries.filter(id=>projects.some(p=>p.id===id)))}catch{}
  window.addEventListener('popstate',sync)
  return ()=>window.removeEventListener('popstate',sync)
 },[])
 useEffect(()=>{
  if(!project){dialog.current?.close();return}
  if(!dialog.current?.open)dialog.current?.showModal()
  dialog.current?.scrollTo({top:0,behavior:'instant'})
  dialog.current?.querySelector<HTMLElement>('#project-title')?.focus({preventScroll:true})
 },[project])
 function close(){
  if(history.state?.gallery)history.back()
  else update({current:-1})
 }
 function navigate(section:string){
  const gallery=['saved','projects','studies'].includes(section)
  const id=gallery?'projects':section
  dialog.current?.close()
  const url=new URL(location.href)
  url.searchParams.delete('project')
  if(gallery){
   url.searchParams.delete('q')
   if(section==='saved'||section==='studies')url.searchParams.set('scope',section==='saved'?'Saved':'Case studies')
   else url.searchParams.delete('scope')
  }
  url.hash=id
  if(project)history.replaceState(null,'',url)
  else if(location.href!==url.href)history.pushState(null,'',url)
  setView(readURL())
  requestAnimationFrame(()=>{
   const node=document.getElementById(id)
   if(!node)return
   node.tabIndex=-1
   node.focus({preventScroll:true})
   node.scrollIntoView({block:'start'})
  })
 }
 function bookmark(id:string,undo=false){
  const already=saved.includes(id)
  const next=already?saved.filter(k=>k!==id):[...saved,id]
  save(next)
  markChange(id)
  try{
   localStorage.setItem(storeKey,JSON.stringify(next))
   notify(undo?'':already?'Removed from saved projects':'Saved on this device')
  }
  catch{notify('Browser storage is unavailable. Changes last until you refresh.')}
 }
 const filtered=order.filter(i=>{
  const p=projects[i]
  if(scope===1&&![0,1,2,6,8,9].includes(i)&&!p.web)return false
  if(scope===2&&![2,3,4,5,7].includes(i)&&!['Course project','Training starter'].includes(p.stage))return false
  if(scope===3&&!saved.includes(p.id))return false
  if(scope===4&&!study(i))return false
  const content=[p.name,titles[i],p.copy,p.repo?.split('/').pop(),p.stage,...p.tags,p.id==='canteen'?'Java':''].join(' ').toLowerCase()
  return query.trim().toLowerCase().split(/\s+/).every(word=>word==='java'?/(^| )java( |$)/.test(content):content.includes(word))
 })
 if(alpha)filtered.sort((a,b)=>titles[a].localeCompare(titles[b]))
 function clear(){update({query:'',scope:0});search.current?.focus({preventScroll:true})}
 const overview=scope===0&&!query.trim()&&!alpha&&!list
 const visible=overview&&!expanded?primary:filtered
 const cycle=filtered.includes(current)?filtered:order
 function step(delta:number){
  if(cycle.length<2)return
  update({current:cycle[(cycle.indexOf(current)+delta+cycle.length)%cycle.length]})
 }
 return <>
 {intro(()=>update({...initial,current:projects.findIndex(p=>p.id==='city')},true))}
 <section className="wrap projects" aria-label="Project gallery" id="projects">
  <h2 className="sr-only">Project gallery</h2>
  <div className="browse">
   <div className="scopes" role="group" aria-label="Browse projects">{[0,4,1,2,3].map(i=>{const [name,Icon]=tabs[i];return <button key={name} aria-pressed={scope===i} onClick={()=>update({scope:i})}><Icon aria-hidden="true"/>{name}{i===3&&saved.length>0?' ('+saved.length+')':''}</button>})}</div>
   <button className="filter" aria-label="Filters" ref={trigger} aria-expanded={filters} aria-controls="view-options" onClick={()=>showFilters(!filters)}><SlidersHorizontal/><span>Filters</span></button>
  </div>
  <div id="view-options" hidden={!filters}>
   <div className="options">
    <label>Sort by <select value={alpha?'title':'featured'} onChange={e=>update({alpha:e.target.value==='title'})}><option value="featured">Featured</option><option value="title">Name A–Z</option></select></label>
    <div className="layout"><button aria-pressed={!list} onClick={()=>update({list:false})} aria-label="Grid view"><LayoutGrid/></button><button aria-label="List view" aria-pressed={list} onClick={()=>update({list:true})}><List/></button></div>
    <button onClick={()=>{update(initial);showFilters(false);trigger.current?.focus()}}>Reset</button>
   </div>
  </div>
  <form className="search" role="search" onSubmit={e=>{e.preventDefault();document.getElementById('results')?.focus({preventScroll:true});document.getElementById('projects')?.scrollIntoView()}}>
   <input ref={search} name="q" aria-label="Search projects and technologies" placeholder="Search projects or skills…" autoComplete="off" value={query} onChange={e=>update({query:e.target.value})}/>
   {query&&<button type="button" className="icon" aria-label="Clear search" onClick={()=>{update({query:''});search.current?.focus()}}><X/></button>}
   <button className="searchSubmit icon" aria-label="Search"><Search/></button>
  </form>
  <div className="popular"><b>Popular</b>{keywords.map(k=><button key={k} aria-pressed={query===k} onClick={()=>update({query:query===k?'':k})}>{k}</button>)}</div>
  <div className="saveFeedback" aria-live="polite">{message&&<div><Bookmark fill="currentColor"/>{message}<button onClick={()=>bookmark(lastChanged,true)}>Undo</button></div>}</div>
  <div className="galleryTitle"><h2>{overview&&!expanded?'Featured projects':tabs[scope][0]}</h2><span role="status">{visible.length===filtered.length?filtered.length+' '+(filtered.length===1?'project':'projects'):visible.length+' of '+filtered.length}</span></div>
  <div id="results" tabIndex={-1} className={list?'results list':'results'}>
   {visible.map(i=>{
    const p=projects[i],starred=saved.includes(p.id),Icon=p.icon
    return <article key={p.id} className={!illustrated(i)?'repoCard':undefined}>
     <button className="shot" aria-haspopup="dialog" onClick={()=>update({current:i},true)} aria-label={'View '+p.name}>
      {illustrated(i)&&<span className="thumb"><Cover i={i}/><span className="peek" aria-hidden="true">{study(i)?'Case study':'View project'} <ArrowUpRight/></span></span>}
      <span className="meta"><span className={'symbol symbol'+(i%8)}><Icon aria-hidden="true"/></span><strong>{titles[i]}</strong>{illustrated(i)&&<small>{i===1?'Concept':study(i)?'Case study':p.stage==='Course project'?'Course':p.stage==='Web app'?'Web':'Practice'}</small>}</span>
      {(list||!illustrated(i))&&<span className="summary">{p.copy}</span>}
      {!illustrated(i)&&<span className="repoTags">{p.tags.slice(0,2).join(' · ')}<ArrowUpRight/></span>}
     </button>
     <button className="bookmark icon" aria-label={'Save '+p.name} aria-pressed={starred} onClick={()=>bookmark(p.id)}><Bookmark fill={starred?'currentColor':'none'}/></button>
    </article>
   })}
  </div>
  {overview&&<div className="expandProjects"><button className="btn primary" aria-expanded={expanded} aria-controls="results" onClick={()=>{
   if(expanded)document.getElementById('projects')?.scrollIntoView()
   expand(!expanded)
  }}>{expanded?'Show featured projects':'Show all '+projects.length+' projects'}<ArrowDown/></button></div>}
  {!filtered.length&&<div className="empty"><h3>{scope===3&&!saved.length?'No saved projects yet':'No projects match your search'}</h3>
   <p>{scope===3&&!saved.length?'Use the bookmark beside a project to save it on this device.':'Try another keyword or clear your filters.'}</p><button className="btn primary" onClick={()=>{clear();expand(true)}}>Show all projects</button></div>}
  <dialog ref={dialog} className="projectDialog" aria-labelledby="project-title"
   onKeyDown={e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!(e.target instanceof HTMLElement)||e.target.closest('input,textarea,select,[contenteditable]'))return
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
     e.preventDefault()
     step(e.key==='ArrowRight'?1:-1)
    }
   }} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===dialog.current)close()}}>
   {project&&<div className="modal">
    <div className="modalbar">
     <span className={'symbol symbol'+current}><project.icon/></span>
     <span>{project.stage}</span>
     <div className="pager">
      <button className="icon" disabled={cycle.length<2} aria-label="Previous project" onClick={()=>step(-1)}><ChevronLeft/></button>
      <span>{cycle.indexOf(current)+1} / {cycle.length}</span>
      <button className="icon" disabled={cycle.length<2} aria-label="Next project" onClick={()=>step(1)}><ChevronRight/></button>
     </div>
     <button className="icon dismiss" aria-label="Close project" onClick={close}><X/></button>
    </div>
    <div className="details" key={project.id}>
     {full&&<div className="studyLabel">{current===1?'Concept case study':'Engineering case study'}</div>}
     <h2 id="project-title" tabIndex={-1}>{project.name}</h2>
     <div className="tags">{project.tags.map(t=><span key={t}>{t}</span>)}</div>
     {hasDemo&&<button className="demoLink" onClick={()=>{
       const el=document.getElementById('try-demo')
       el?.focus({preventScroll:true})
       el?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
     }}>{full?'Try the example':'Try the demo'} <ArrowDown/></button>}
     <h3>{full||hasDemo?'The problem':'Project brief'}</h3><p>{project.why}</p>
     <h3>Approach</h3><p>{project.how}</p>
     {full&&<Study id={project.id}/>}
     <h3>{full?'Design trade-off':'What to look for'}</h3><p>{project.decision}</p>
     {hasDemo&&<><h3 id="try-demo" tabIndex={-1}>Interactive example</h3>
     <Sample key={project.id} id={project.id}/>
     <p className="caption">{current<6||current>=8?'Cover artwork is a design concept. ':''}Changes stay in this preview.</p></>}
     <div className="links">
      {project.repo&&<a className="btn primary" href={project.repo} {...external}><Github/>View source</a>}
      {project.demo&&<a className="btn secondary" href={project.demo} {...external}><Globe/>{current===0?'Reader · Sign-in required':'Open demo'}</a>}
      {cycle.length>1&&<button className="btn secondary" aria-label="Continue to next project" onClick={()=>step(1)}>Next project <ArrowRight/></button>}
     </div>
    </div>
   </div>}
  </dialog>
 </section>
 <GitHubActivity open={name=>{
  const index=projects.findIndex(p=>p.repo?.endsWith('/'+name))
  if(index>=0)update({...initial,current:index},true)
 }}/>
 {children}
 <nav aria-label="Explore projects by category" className="wrap categories">
  {categories.map(([label,index,color],i)=><button key={label} aria-haspopup="dialog" aria-label={label+' · '+titles[index]} onClick={()=>update({...initial,current:index},true)}>
   <span style={{backgroundColor:color}}><Art index={i}/></span>{label}
  </button>)}
 </nav>
 {commands&&<Commands theme={theme} dismiss={dismiss} navigate={navigate} projects={projects}
  openProject={index=>update({...initial,current:index},!project)}/>}
 </>
}
