import {useEffect,useRef,useState} from 'react'
import {CodeXml,Terminal,FileCode2,Braces,Network,Globe2,Trophy,X,ArrowUpRight,Play,RotateCcw} from 'lucide-react'
import {projects} from './projects'
import {tabs,command,type Tab} from './labData'
import {external} from './links'
import Orbit from './Orbit'
import Architecture from './Architecture'
const icons=[FileCode2,CodeXml,Braces,Network,Globe2,Trophy]
const starter=`<style>
  body {
    background: #ffeaf3;
    color: #161429;
    font: 600 16px system-ui;
    padding: 24px;
  }
  h1 { font-size: 34px; line-height: 1.1 }
  span { color: #b21d60 }
</style>
<span>Prathu / Lab</span>
<h1>Build something small.</h1>
<p>Try changing the headline.</p>`
const skillList=Array.from(new Set(projects.flatMap(p=>p.tags))).sort()
function Api(){
 const [skill,pick]=useState('Java'),[result,output]=useState('Choose a technology and send a request.'),[busy,loading]=useState(false)
 const controller=useRef<AbortController|null>(null)
 useEffect(()=>()=>controller.current?.abort(),[])
 const url='/api/projects'+(skill?'?skill='+encodeURIComponent(skill):'')
 async function send(){
  const c=new AbortController()
  controller.current=c;loading(true)
  const timer=setTimeout(()=>c.abort(),9000)
  try{
   const res=await fetch(url,{signal:c.signal,credentials:'omit',referrerPolicy:'no-referrer'})
   output(res.status+' '+res.statusText+'\n'+JSON.stringify(await res.json(),null,2))
  }catch{output('Request unavailable. Check your connection and retry.')}
  finally{clearTimeout(timer);loading(false)}
 }
 return <><h2>Project API</h2><p>Read public project data by exact technology tag.</p>
 <div className="labLine"><select value={skill} disabled={busy} aria-label="API technology" onChange={e=>{pick(e.target.value);output('Send to update the response.')}}>
 <option value="">All projects</option>{skillList.map(s=><option key={s}>{s}</option>)}</select>
 <button disabled={busy} onClick={send}><Play/>{busy?'Sending…':'Send request'}</button></div>
 <code>GET {url}</code><pre tabIndex={0} aria-label="API response">{result}</pre></>
}
function Editor({draft,edit}:{draft:string;edit:(s:string)=>void}){
 const [content,set]=useState(draft)
 useEffect(()=>{const timer=setTimeout(()=>set(draft),250);return ()=>clearTimeout(timer)},[draft])
 return <><div className="labLine"><h2>Live preview</h2><button onClick={()=>edit(starter)}><RotateCcw/>Reset example</button></div>
 <p>Edit HTML and CSS. Scripts, forms and remote resources are disabled.</p>
 <div className="labSplit"><textarea spellCheck={false} maxLength={12000} aria-label="HTML and CSS editor" value={draft} onChange={e=>edit(e.target.value)}/>
 <iframe sandbox="" title="Code preview" referrerPolicy="no-referrer" srcDoc={`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">`+content.replace(/<\/?(?:meta|base|a|area|form|iframe|object|embed|link)\b[^>]*>/gi,'')}/></div></>
}
function Profiles(){
 return <><h2>Coding profiles</h2><p>Practice accounts and challenge history.</p>
 {['LeetCode','HackerRank'].map(name=><div key={name} className="labProfile"><Trophy/><strong>{name}</strong><span>Profile coming soon</span></div>)}</>
}
function Systems(){
 const [id,set]=useState('causal')
 return <><h2>System architecture</h2>
 <select aria-label="System diagram" value={id} onChange={e=>set(e.target.value)}>{projects.filter(p=>['reader','canteen','spends','nuro','causal'].includes(p.id)).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
 <Architecture key={id} id={id}/></>
}
export default function Lab({close}:{close:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),pane=useRef<HTMLDivElement>(null),log=useRef<HTMLPreElement>(null)
 const [tab,choose]=useState<Tab>('Explorer'),[id,set]=useState('reader'),[draft,edit]=useState(starter)
 const [input,type]=useState(''),[lines,write]=useState<string[]>(['Try help, ls, open causal or find java.'])
 const [history,remember]=useState<string[]>([]),[cursor,move]=useState(0)
 const item=projects.find(p=>p.id===id)!
 useEffect(()=>{
  const el=dialog.current!
  el.showModal()
  return ()=>el.close()
 },[])
 useEffect(()=>{
  if(pane.current)pane.current.scrollTop=0
  dialog.current?.querySelector('.labNav [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})
 },[tab,id])
 useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight},[lines])
 function run(){
  const raw=input.trim()
  if(!raw)return
  const saved=[...history.slice(-29),raw]
  remember(saved);move(saved.length);type('')
  if(raw.toLowerCase()==='party'){
   write(old=>[...old.slice(-18),'$ party','✦ You found the secret command. Happy coding!'])
   const host=dialog.current
   if(host&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    host.querySelectorAll('.labSpark').forEach(node=>node.remove())
    for(let i=0;i<32;i++){
     const dot=document.createElement('i')
     dot.className='labSpark';dot.setAttribute('aria-hidden','true')
     dot.style.left=(i*37%100)+'%'
     dot.style.background=['#ea4c89','#5c79ee','#e9b741','#12b490'][i%4]
     host.append(dot)
     const fall=dot.animate([{transform:'translate(0,-16px)'},{transform:'translate('+Math.sin(i)*70+'px,100dvh) rotate(440deg)'}],{duration:1250+i%7*100,delay:i%9*46})
     fall.onfinish=()=>dot.remove()
    }
   }
   return
  }
  if(raw.toLowerCase()==='clear'){write([]);return}
  const result=command(raw)
  if(result.tab)choose(result.tab)
  if(result.id)set(result.id)
  write(old=>[...old.slice(-18),'$ '+raw,result.text])
 }
 return <dialog ref={dialog} className="lab" aria-label="Developer mode" onCancel={close}>
 <div className="labHead"><Terminal/><strong>Prathu</strong><span>/ Developer mode</span><button aria-label="Close developer mode" onClick={close}><X/></button></div>
 <div className="labNav" role="group" aria-label="Developer tools">{tabs.map((label,i)=>{
  const Icon=icons[i]
  return <button key={label} aria-pressed={tab===label} onClick={()=>choose(label)}><Icon/>{label}</button>
 })}</div>
 <div className="labPane" ref={pane}>
 {tab==='Explorer'?<>
 <div className="labLine"><h2>Project explorer</h2><small>{projects.length} projects</small></div>
 <select aria-label="Explore project" value={id} onChange={e=>set(e.target.value)}>{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
 <div className="labProject"><code>{item.id} / README.md</code><h3>{item.name}</h3><p>{item.copy}</p>
 <div>{item.tags.map(tag=><span key={tag}>{tag}</span>)}</div><strong>{item.stage}</strong><p>{item.how}</p>
 <a href={'/?project='+id+'#projects'} onClick={close}>Open project <ArrowUpRight/></a>
 {item.repo&&<a href={item.repo} {...external}>Source <ArrowUpRight/></a>}</div>
 </>:tab==='Playground'?<Editor draft={draft} edit={edit}/>:tab==='API'?<Api/>:tab==='Architecture'?<Systems/>:tab==='Activity'?<Orbit/>:<Profiles/>}
 </div>
 <div className="labTerminal"><pre role="log" aria-label="Terminal output" ref={log}>{lines.join('\n')}</pre>
 <form onSubmit={e=>{e.preventDefault();run()}}>
 <label htmlFor="labInput">prathu ~ $</label><input id="labInput" aria-label="Terminal command" placeholder="Type help" value={input} autoCapitalize="off" autoComplete="off" spellCheck={false} maxLength={100} onChange={e=>type(e.target.value)}
 onKeyDown={e=>{
  if(!['ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault()
  const index=Math.min(history.length,Math.max(0,cursor+(e.key==='ArrowUp'?-1:1)))
  move(index);type(history[index]||'')
 }}/>
 <button aria-label="Run command"><Play/></button></form></div>
 </dialog>
}
