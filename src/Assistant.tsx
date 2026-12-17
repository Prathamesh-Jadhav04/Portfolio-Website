import {useRef,useState} from 'react'
import {ArrowUp, MessageCircle, X} from 'lucide-react'
import {projects} from './projects'
import {email,github,linkedin,resume} from './links'

type Answer={text:string,links:[string,string][]}
export function answer(input:string):Answer{
 const q=input.toLowerCase().trim().replace(/[.?!]+$/, '')
 if(/^(github|github profile|portfolio source|portfolio repository)$/.test(q))
  return {text:'Explore Prathamesh’s GitHub profile or the current portfolio source.',links:[['GitHub',github],['Portfolio source',github+'/Portfolio-Website']]}
 if(/resume|résumé|\bcv\b|recruiter/.test(q))return {text:'Review Prathamesh’s profile or download his résumé.',links:[['Download résumé',resume],['Recruiter mode','/recruiter']]}
 if(/contact|email|e-mail|hire|reach|connect|linkedin|sampark/.test(q))return {text:email,links:[['Email Prathamesh','mailto:'+email],['LinkedIn',linkedin],['Contact form','#contact']]}
 if(/education|college|stud(y|ies)|cdac|c-dac|padhai|who is|about prath/.test(q))return {text:'Prathamesh is pursuing PGCP-AC at C-DAC, MET Nashik. His focus is Java backend and full-stack development.',links:[['About Prathamesh','#about']]}
 if(/skills?|tech stack|technologies/.test(q))return {text:'Prathamesh works with Java, Spring Boot, C#, ASP.NET Core, JavaScript, Node.js and SQL.',links:[['Explore skills','#skills']]}
 const terms=[...new Set(q.match(/[a-z0-9+#.]+/g)?.filter(w=>w.length>=2&&!/^(the|and|with|for|how|what|his|can|show|me|is|in|of|to|does|you|about|project[s]?|hai|batao|uses?|using|built|system|app|ka|ke)$/.test(w))||[])]
 const matches=projects.map(p=>{
  const name=p.name.toLowerCase().split(/[^a-z0-9]+/)
  const tags=p.tags.join(' ').toLowerCase().split(/[ ,/]+/)
  return {p,score:terms.reduce((n,t)=>n+(name.includes(t)?4:tags.includes(t)?2:p.copy.toLowerCase().split(/\W+/).includes(t)?1:0),0)}
 }).filter(x=>x.score).sort((a,b)=>b.score-a.score)
 const best=matches[0]
 if(best&&best.score>(matches[1]?.score??0)){
  const {p}=best
  return {text:p.name+' · '+p.stage+' — '+p.copy+' '+p.how,links:[...(p.demo?[[ 'Live demo',p.demo] as [string,string]]:[]),...(p.repo?[[ 'Repository',p.repo] as [string,string]]:[]),['All projects','#projects']]}
 }
 if(best||(/projects?/.test(q)&&!terms.length)||/^(portfolio|work samples|all projects|list projects|my projects)$/.test(q)){
  const list=best?matches.slice(0,3).map(m=>m.p):projects.slice(0,3)
  return {text:list.map(p=>p.name+' ('+p.stage+')').join(' · ')+'. Ask about a project by name for details.',links:[['Browse projects','#projects'],['GitHub',github]]}
 }
 return {text:'I couldn’t match that to the portfolio. Try a project name, skill, education, résumé or contact.',links:[]}
}
export function Assistant(){
 const dialog=useRef<HTMLDialogElement>(null)
 const [query,setQuery]=useState('')
 const [result,setResult]=useState<Answer>()
 function ask(q:string){setQuery(q);setResult(answer(q))}
 return <><button className="askLink" onClick={()=>dialog.current?.showModal()}><MessageCircle/>Ask about Prathamesh</button>
 <dialog ref={dialog} className="askBox" aria-labelledby="askTitle">
 <div><strong id="askTitle">Portfolio assistant</strong><button className="icon" aria-label="Close assistant" onClick={()=>dialog.current?.close()}><X/></button></div>
 <p>Search this portfolio. Questions stay on your device.</p>
 <form onSubmit={e=>{e.preventDefault();if(query.trim())ask(query)}}>
 <input aria-label="Question" placeholder="Which projects use Java?" value={query} maxLength={180} onChange={e=>setQuery(e.target.value)}/>
 <button className="icon" disabled={!query.trim()} aria-label="Ask"><ArrowUp/></button></form>
 <div>{['Projects','Skills','Résumé','Contact'].map(q=><button key={q} onClick={()=>ask(q)}>{q}</button>)}</div>
 <section aria-live="polite">{result&&<><p>{result.text}</p>{result.links.map(([label,url])=><a key={label} href={url} onClick={()=>dialog.current?.close()}>{label}</a>)}</>}</section>
 </dialog></>
}
