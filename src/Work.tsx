import {IconSwap} from './IconSwap'
import {SaveNotice} from './SaveNotice'
import {confirmAction,elasticStrip,updateNotices,type Notice} from './feedback'
import {usePublishing} from './publishing'
import {PanelsTopLeft as Bento} from 'lucide-react'
import {gallerySwipe} from './preferences'
import {notes} from './noteIndex'
import {keywords,parseStack,techMatch,matches,normalize} from './discovery'
import {swipeStep} from './interactions'
import ProjectTools from './ProjectTools'
import {repositoryName} from './links'
import {memo,useCallback,useState,useRef,useEffect} from 'react'
import {Star,SearchX,ArrowUpRight,ArrowRight,ArrowDown,ChevronLeft,ChevronRight,BookOpen,Bookmark,Contrast,Globe,Github,LayoutGrid,List,SlidersHorizontal,PanelsTopLeft,GraduationCap,MonitorCheck,CodeXml,Play,Pause,Moon,Sun,Minus,Plus,Search,ShoppingBag,Store,Users,HeartPulse,MessagesSquare,X, RotateCcw} from 'lucide-react'

import {external} from './links'
import {Artwork} from './Network'
import Sound from './Sound'
import Commands from './Commands'
import type {Appearance} from './appearance'
import Art from './Art'
import Skyline from './Skyline'
import {projects} from './projects'
import {catalog,featured} from './Catalog'
import {Study,Graphic,Experiment} from './Studies'
import GitHubActivity from './GitHub'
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

const primary=['reader','causal','nuro','spends','canteen','store','hospital','city'].map(id=>projects.findIndex(p=>p.id===id))
const order=[...primary,...projects.map((_,i)=>i).filter(i=>!primary.includes(i))]
const study=(i:number)=>featured.includes(projects[i]?.id)
const illustrated=(i:number)=>i<=10
const storeKey='pj-bookmarks-v1'

const Cover=memo(function Cover({i}:{i:number}){
 if(i===6)return <span className="crop"><Skyline paused day={false}/></span>
 if(i>6)return <Graphic id={projects[i].id}/>
 return <span className={'crop art'+i}><Artwork alt="" loading="lazy" decoding="async" src="/shots.webp" width="1536" height="1024"/></span>
})
const initial={expanded:false,stack:[] as string[],query:'',scope:0,bento:false,list:false,alpha:false,current:-1}
function readURL(){
 const params=new URLSearchParams(location.search)
 return {expanded:params.get("all")==="1",stack:parseStack(params.get('stack')),query:params.get('q')||'',scope:Math.max(0,tabs.findIndex(t=>t[0]===params.get('scope'))),bento:params.get('view')==='bento',list:params.get('view')==='list',alpha:params.get('sort')==='title',current:projects.findIndex(p=>p.id===params.get('project'))}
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
 const strip=useRef<HTMLDivElement>(null)
 const [advanced,more]=useState(false)
 useEffect(()=>{if(strip.current)return elasticStrip(strip.current)},[])
 useEffect(()=>{
  if(!filters)return
  function escape(e:KeyboardEvent){
   if(e.key!=='Escape'||e.defaultPrevented||document.querySelector('dialog[open]'))return
   showFilters(false)
   trigger.current?.focus({preventScroll:true})
  }
  document.addEventListener('keydown',escape)
  return ()=>document.removeEventListener('keydown',escape)
 },[filters])
 const {expanded}=view
 const [notices,setNotices]=useState<Notice[]>([])
 const serial=useRef(0)
 const removeNotice=useCallback((key:number)=>setNotices(items=>items.filter(item=>item.serial!==key)),[])
 const [lastChanged,markChange]=useState('')
 useEffect(()=>{
  if(!message)return
  const timer=window.setTimeout(()=>notify(''),4500)
  return ()=>clearTimeout(timer)
 },[message,lastChanged])
 const {stack,query,scope,list,bento,alpha,current}=view
 const overview=!stack.length&&scope===0&&!query.trim()&&!alpha&&!list
 const featuredView=overview&&!expanded
 const dialog=useRef<HTMLDialogElement>(null)
 const closing=useRef(false)
 const project=projects[current]
 const {pin,hidden=[],links=[]}=usePublishing()
 const additions=scope===0?links.filter(p=>{
  const text=normalize([p.name,p.tags,p.copy].join(' '))
  return [...normalize(query).trim().split(/\s+/),...stack.map(k=>k.toLowerCase())].every(k=>k==='java'?/\bjava\b/.test(text):text.includes(k))
 }):[]
 if(alpha)additions.sort((a,b)=>a.name.localeCompare(b.name))
 const note=notes.find(n=>n.id===project?.id)
 const full=study(current)
 const hasDemo=illustrated(current)
 const search=useRef<HTMLInputElement>(null)
 const swipe=useRef<{x:number,y:number,time:number}|null>(null)
 const galleryStart=useRef<{x:number;y:number;time:number}|null>(null)
 const [direction,move]=useState(1)
 useEffect(()=>{
  function focusSearch(e:KeyboardEvent){
   if(e.key!=='/'||e.defaultPrevented||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]'))return
   if(e.target instanceof Element&&e.target.closest('input,textarea,select,[contenteditable],video,audio,[role=slider],[role=tablist]'))return
   e.preventDefault()
   search.current?.focus({preventScroll:true})
   document.getElementById('projects')?.scrollIntoView()
  }
  document.addEventListener('keydown',focusSearch)
  return ()=>document.removeEventListener('keydown',focusSearch)
 },[])
 useEffect(()=>{
  const bar=document.querySelector<HTMLElement>('.projects .browse')
  const selected=bar?.querySelector<HTMLElement>('button[aria-pressed=true]')
  if(!bar||!selected||bar.scrollWidth<=bar.clientWidth)return
  const delta=selected.getBoundingClientRect().left-bar.getBoundingClientRect().left+(selected.offsetWidth-bar.clientWidth)/2
  bar.scrollBy({left:delta,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 },[scope,featuredView])
 const trigger=useRef<HTMLButtonElement>(null)
 function update(changes:Partial<typeof initial>,push=false){
  const next={...view,...changes}
  const u=new URL(location.href)
  const values={all:next.expanded?'1':'',stack:next.stack.join(','),q:next.query,scope:next.scope?tabs[next.scope][0]:'',view:next.list?'list':next.bento?'bento':'',sort:next.alpha?'title':'',project:projects[next.current]?.id||''}
  for(const [k,v] of Object.entries(values)){if(v)u.searchParams.set(k,v);else u.searchParams.delete(k)}
  if(push)history.pushState({gallery:true},'',u)
  else if(u.href!==location.href)history.replaceState(history.state,'',u)
  setView(next)
 }
 useEffect(()=>{
  const sync=()=>setView(readURL())
  sync()
  function syncSaved(e?:StorageEvent){
   if(e?.key&&e.key!==storeKey)return
   try{
    const entries=JSON.parse(localStorage.getItem(storeKey)||'[]')
    if(Array.isArray(entries))save([...new Set<string>(entries.filter(id=>projects.some(p=>p.id===id)))])
    if(e){notify('');setNotices([])}
   }catch{}
  }
  syncSaved()
  window.addEventListener('storage',syncSaved)
  window.addEventListener('popstate',sync)
  return ()=>{window.removeEventListener('popstate',sync);window.removeEventListener('storage',syncSaved)}
 },[])
 useEffect(()=>{
  closing.current=false
  notify('')
  setNotices([])
  if(!project){dialog.current?.close();return}
  if(navigator.doNotTrack!=='1'&&!('globalPrivacyControl' in navigator&&navigator.globalPrivacyControl))void fetch('/api/view?page=project&id='+encodeURIComponent(project.id),{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>{})
  document.title=project.name+' | Prathamesh Jadhav'
  if(!dialog.current?.open)dialog.current?.showModal()
  dialog.current?.scrollTo({top:0,behavior:'instant'})
  dialog.current?.querySelector<HTMLElement>('#project-title')?.focus({preventScroll:true})
  return ()=>{if(location.pathname==='/')document.title='Prathamesh Jadhav | Software Developer'}
 },[project])
 function close(){
  if(history.state?.gallery){
   if(closing.current)return
   closing.current=true
   history.back()
  }
  else update({current:-1})
 }
 function navigate(section:string){
  const gallery=['saved','projects','studies'].includes(section)
  const id=gallery?'projects':section
  dialog.current?.close()
  const url=new URL(location.href)
  url.searchParams.delete('project')
  if(gallery){
   url.searchParams.delete('all')
   url.searchParams.delete('q')
   url.searchParams.delete('stack')
   if(section==='saved'||section==='studies')url.searchParams.set('scope',section==='saved'?'Saved':'Case studies')
   else url.searchParams.delete('scope')
  }
  url.hash=id
  if(project)history.replaceState(null,'',url)
  else if(location.href!==url.href)history.pushState(null,'',url)
  setView(readURL())
  window.dispatchEvent(new Event('hashchange'))
  requestAnimationFrame(()=>{
   const node=document.getElementById(id)
   if(!node)return
   node.tabIndex=-1
   node.focus({preventScroll:true})
   node.scrollIntoView({block:'start'})
  })
 }
 function bookmark(id:string,undo=false,button?:HTMLButtonElement){
  const already=saved.includes(id)
  const next=already?saved.filter(k=>k!==id):[...saved,id]
  save(next)
  let text=already?'Removed from saved projects':'Saved on this device'
  let persisted=true
  try{localStorage.setItem(storeKey,JSON.stringify(next))}
  catch{persisted=false;text='Storage unavailable. Changes last until refresh.'}
  if(persisted&&button&&!already)confirmAction(button)
  if(project){
   markChange(id)
   notify(undo&&persisted?'':text)
  }else{
   const notice=undo&&persisted?undefined:{id,serial:++serial.current,text,added:persisted&&!already}
   setNotices(items=>updateNotices(items,id,notice))
  }
 }
 const pinned=projects.findIndex(p=>p.id===pin)
 const ranked=(pinned<0?order:[pinned,...order.filter(i=>i!==pinned)]).filter(i=>!hidden.includes(projects[i].id))
 const filtered=ranked.filter(i=>{
  const p=projects[i]
  if(scope===1&&!(p.web||p.stage==='Web app'))return false
  if(scope===2&&!['Course project','Training starter','Practice'].includes(p.stage))return false
  if(scope===3&&!saved.includes(p.id))return false
  if(scope===4&&!study(i))return false
  return stack.every(tag=>techMatch(i,tag))&&matches(i,titles[i],query)
 })
 if(alpha)filtered.sort((a,b)=>titles[a].localeCompare(titles[b]))
 function toggleStack(tag:string){
  update({stack:stack.includes(tag)?stack.filter(t=>t!==tag):[...stack,tag]})
 }
 function compare(id:string){
  const other=saved.find(key=>key!==id)??(id==='causal'?'nuro':'causal')
  const url=new URL(location.href)
  url.searchParams.set('pair',[id,other].join(','))
  if(project)history.replaceState(history.state,'',url)
  else{url.hash='compare';history.pushState(null,'',url)}
  navigate('compare')
 }
 function clear(){update({expanded:true,query:'',scope:0,stack:[]});search.current?.focus({preventScroll:true})}
 const visible=overview&&!expanded?filtered.slice(0,primary.length):filtered
 const extra=featuredView?additions.slice(0,3):additions
 const total=filtered.length+additions.length,shown=visible.length+extra.length
 const cycle=filtered.includes(current)?filtered:ranked.includes(current)?ranked:[current,...ranked]
 function step(delta:number){
  if(cycle.length<2)return
  move(delta)
  update({current:cycle[(cycle.indexOf(current)+delta+cycle.length)%cycle.length]})
 }
 return <>
 {intro(()=>update({current:projects.findIndex(p=>p.id==='city')},true))}
 <section className="wrap projects" aria-label="Project gallery" id="projects">
  <div className="workHead">
  <div className="galleryTitle"><h2>{overview&&!expanded?'Featured projects':tabs[scope][0]}</h2><span role="status">{shown===total?total+' '+(total===1?'project':'projects'):shown+' of '+total}</span></div>
  <form className="search" role="search" onSubmit={e=>{e.preventDefault();document.getElementById('results')?.focus({preventScroll:true});document.getElementById('projects')?.scrollIntoView()}}>
   <input ref={search} name="q" aria-keyshortcuts="/" aria-label="Search projects and technologies" placeholder="Find projects…" enterKeyHint="search" onKeyDown={e=>{if(e.key==="Escape"&&query){e.preventDefault();update({query:""})}}} autoComplete="off" value={query} onChange={e=>update({query:e.target.value})}/>
   {query&&<button type="button" className="icon" aria-label="Clear search" onClick={()=>{update({query:''});search.current?.focus()}}><X/></button>}
   {!query&&<kbd aria-hidden="true" className="slashKey">/</kbd>}
   <button className="searchSubmit icon" aria-label="Search"><Search/></button>
  </form>
   <button className="filter" data-active={list||bento||alpha||stack.length>0} aria-label="Filters" ref={trigger} aria-expanded={filters} aria-controls="view-options" onClick={()=>showFilters(!filters)}><IconSwap active={filters}><SlidersHorizontal/><X/></IconSwap><span>Filters</span>{stack.length>0&&<b className="filterCount">{stack.length}</b>}</button>
  </div>
  <div className="browse" ref={strip}>
   <div className="scopes" role="group" aria-label="Browse projects">
    <button aria-pressed={overview&&!expanded} onClick={()=>update({...initial,bento})}><Star aria-hidden="true"/>Featured</button>
    {[0,4,1,2,3].map(i=>{const [name,Icon]=tabs[i];return <button key={name} aria-pressed={scope===i&&!(overview&&!expanded)} onClick={()=>update({scope:i,expanded:i===0||expanded})}><Icon aria-hidden="true"/>{name}{i===3&&saved.length>0?' ('+saved.length+')':''}</button>})}</div>
  </div>
  <div id="view-options" inert={!filters} aria-hidden={!filters} data-open={filters}><div className="filterBody">
  <div className="popular"><b>Match all</b>{keywords.filter((k,i)=>advanced||i<4||stack.includes(k)).map(k=><button key={k} aria-pressed={stack.includes(k)} onClick={()=>toggleStack(k)}>{k}</button>)}
   <button className="moreTech" aria-expanded={advanced} onClick={()=>more(!advanced)}>{advanced?'Fewer skills':'More skills'}</button></div>

   <div className="options">
    <label>Sort by <select value={alpha?'title':'featured'} onChange={e=>update({alpha:e.target.value==='title'})}><option value="featured">Featured</option><option value="title">Name A–Z</option></select></label>
    <div className="layout"><button aria-pressed={!list&&!bento} onClick={()=>update({list:false,bento:false})} aria-label="Grid view"><LayoutGrid/></button><button aria-label="Bento view" aria-pressed={bento} onClick={()=>update({bento:true,list:false})}><Bento/></button><button aria-label="List view" aria-pressed={list} onClick={()=>update({list:true,bento:false})}><List/></button></div>
    <button onClick={()=>{update(initial);more(false);showFilters(false);trigger.current?.focus()}}>Reset</button>
   </div>
  </div></div>
  {!filters&&stack.length>0&&<div className="stackFilter">{stack.map(tag=><button key={tag} aria-label={'Remove '+tag} onClick={()=>toggleStack(tag)}>{tag}<X/></button>)}<button onClick={()=>update({stack:[]})}>Clear technologies</button></div>}
  {scope===3&&saved.length>=2&&<div className="projectTools"><button onClick={()=>compare(saved[0])}>Compare saved projects <ArrowUpRight/></button></div>}
  <div className="saveFeedback">{!project&&notices.map(item=>
   <SaveNotice key={item.serial} item={item} title={titles[projects.findIndex(p=>p.id===item.id)]}
    undo={()=>bookmark(item.id,true)} remove={removeNotice}/>
  )}</div>
  {!!extra.length&&<div className="publishedLinks">{extra.map(item=><a key={item.id} href={item.link} {...external}>
    <span>{item.tags}</span><strong>{item.name}<ArrowUpRight aria-hidden="true"/></strong><p>{item.copy}</p>
   </a>)}</div>}
  <div id="results"  tabIndex={-1} className={list?'results list':bento?'results bento':'results'}
    onTouchStart={e=>{
     const t=e.touches[0]
     galleryStart.current=e.touches.length===1&&innerWidth<=767?{x:t.clientX,y:t.clientY,time:e.timeStamp}:null
    }}
    onTouchCancel={()=>{galleryStart.current=null}}
    onTouchEnd={e=>{
     const a=galleryStart.current,b=e.changedTouches[0]
     galleryStart.current=null
     if(!a||!b||e.touches.length)return
     const currentScope=featuredView?-1:scope
     const next=gallerySwipe(a.x,b.clientX-a.x,b.clientY-a.y,e.timeStamp-a.time,innerWidth,currentScope,overview)
     if(next===currentScope)return
     if(next===-1)update({...initial,bento})
     else update({scope:next,expanded:next===0||expanded})
     requestAnimationFrame(()=>document.getElementById('projects')?.scrollIntoView({block:'start'}))
    }}>
   {visible.map(i=>{
    const p=projects[i],starred=saved.includes(p.id),Icon=p.icon
    return <article key={p.id} data-project={p.id}>
     <button className="shot" aria-haspopup="dialog" onClick={()=>update({current:i},true)} aria-label={'View '+p.name}>
      <span className="thumb"><Cover i={i}/><span className="openShot" aria-hidden="true"><ArrowUpRight/></span>{!list&&<span className="quickLook" aria-hidden="true"><span>{p.copy}</span></span>}</span>
      <span className="meta"><span className={'symbol symbol'+(i%8)}><Icon aria-hidden="true"/></span><strong>{titles[i]}</strong>{illustrated(i)&&<small>{i===1?'Concept':study(i)?'Case study':p.stage==='Course project'?'Course':p.stage==='Web app'?'Web':'Practice'}</small>}</span>
      {!list&&<span className="cardStack">{p.tags.slice(0,3).join(" · ")}</span>}
      {list&&<span className="summary">{p.copy}</span>}
     </button>
     <button className="bookmark icon" aria-label={(starred?'Unsave ':'Save ')+p.name} aria-pressed={starred} onClick={e=>bookmark(p.id,false,e.currentTarget)}><Bookmark fill={starred?'currentColor':'none'}/></button>
    </article>
   })}
  </div>
  {overview&&(filtered.length>primary.length||additions.length>3)&&<div className="expandProjects"><button className="btn primary" aria-expanded={expanded} aria-controls="results" onClick={()=>{
   update({expanded:!expanded})
   requestAnimationFrame(()=>{
    const target=expanded?document.getElementById('projects'):document.querySelector<HTMLElement>('.publishedLinks a:nth-child(4),#results article:nth-child('+ (primary.length+1) +') .shot')
    if(!target)return
    if(expanded)trigger.current?.focus({preventScroll:true})
    else target.focus({preventScroll:true})
    target.scrollIntoView({block:expanded?'start':'nearest'})
   })
  }}>{expanded?'Show featured projects':'Show all '+total+' projects'}<ArrowDown/></button></div>}
  {!total&&<div className="empty"><span className="emptyArt">{scope===3&&!saved.length?<Bookmark/>:<SearchX/>}</span><h3>{scope===3&&!saved.length?'No saved projects yet':'No projects match your search'}</h3>
   <p>{scope===3&&!saved.length?'Use the bookmark beside a project to save it on this device.':'Try another keyword or clear your filters.'}</p><button className="btn primary" onClick={()=>{clear()}}>Show all projects</button></div>}
  <dialog ref={dialog} className="projectDialog" aria-labelledby="project-title"
   onKeyDown={e=>{
    if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!(e.target instanceof HTMLElement)||e.target.closest('input,textarea,select,[contenteditable],video,audio,[role=slider],[role=tablist]'))return
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
     e.preventDefault()
     step(e.key==='ArrowRight'?1:-1)
    }
   }} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===dialog.current)close()}}>
   {project&&<div className="modal">
    <div className="modalbar">
     <span className={'symbol symbol'+(current%8)}><project.icon/></span>
     <span>{project.stage}</span>
     <div className="pager">
      <button className="icon" disabled={cycle.length<2} aria-label="Previous project" onClick={()=>step(-1)}><ChevronLeft/></button>
      <span>{cycle.indexOf(current)+1} / {cycle.length}</span>
      <button className="icon" disabled={cycle.length<2} aria-label="Next project" onClick={()=>step(1)}><ChevronRight/></button>
     </div>
     <button className="icon dismiss" aria-label="Close project" onClick={close}><X/></button>
    </div>
    <div className="details" key={project.id} data-dir={direction}
     onTouchStart={e=>{
      const t=e.touches[0]
      const excluded=(e.target as Element).closest('input,select,textarea,button,a,canvas,pre,[contenteditable],.sample,.blueprint,.photoBar')
      swipe.current=e.touches.length===1&&!excluded&&t.clientX>24&&t.clientX<innerWidth-24?{x:t.clientX,y:t.clientY,time:e.timeStamp}:null
     }}
     onTouchCancel={()=>{swipe.current=null}}
     onTouchEnd={e=>{
      const start=swipe.current,t=e.changedTouches[0]
      swipe.current=null
      if(!start||!t||e.touches.length||window.getSelection()?.toString())return
      const delta=swipeStep(t.clientX-start.x,t.clientY-start.y,e.timeStamp-start.time)
      if(delta)step(delta)
     }}>
     {full&&<div className="studyLabel">{current===1?'Concept case study':'Engineering case study'}</div>}
     <h2 id="project-title" tabIndex={-1}>{project.name}</h2>
     <div className="tags">{project.tags.map(t=><span key={t}>{t}</span>)}</div>
     <ProjectTools title={project.name} compare={()=>compare(project.id)} id={project.id} marked={saved.includes(project.id)} toggle={button=>bookmark(project.id,false,button)}/>
     <div className="projectNotice" role="status">{lastChanged===project.id&&message&&<>{message}<button onClick={()=>bookmark(project.id,true)}>Undo</button></>}</div>
     {hasDemo&&<button className="demoLink" onClick={()=>{
       const el=document.getElementById('try-demo')
       el?.focus({preventScroll:true})
       el?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
     }}>{full?'Try the example':'Try the demo'} <ArrowDown/></button>}
     <h3>{full||hasDemo?'The problem':'Project brief'}</h3><p>{project.why}</p>
     <h3>Approach</h3><p>{project.how}</p>
     {full&&<Study id={project.id}/>}
     <h3>{full?'Design trade-off':'What to look for'}</h3><p>{project.decision}</p>
     {note&&<a className="noteLink" href={"/notes/"+note.slug}><BookOpen/> {note.title} <ArrowUpRight/></a>}
     {hasDemo&&<><h3 id="try-demo" tabIndex={-1}>Interactive example</h3>
     <Sample key={project.id} id={project.id}/>
     <p className="caption">{current!==6?'Cover artwork is a design concept. ':''}Changes stay in this preview.</p></>}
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
  const index=projects.findIndex(p=>repositoryName(p.repo)===name)
  if(index>=0)update({current:index},true)
 }}/>
 {children}
 <nav aria-label="Explore projects by category" className="wrap categories">
  {categories.map(([label,index,color],i)=><button key={label} aria-haspopup="dialog" aria-label={label+' · '+titles[index]} onClick={()=>update({current:index},true)}>
   <span style={{backgroundColor:color}}><Art index={i}/></span>{label}
  </button>)}
 </nav>
 {commands&&<Commands theme={theme} dismiss={dismiss} navigate={navigate} projects={projects}
  openProject={index=>update({current:index},!project)}/>}
 </>
}
