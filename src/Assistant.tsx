import {Interview,Matcher,tr,type Lang} from './Coach'
import {Voice} from './Voice'
import {localized} from './localAnswers'
import {BriefcaseBusiness} from 'lucide-react'
import {browserModel,generate,ready} from './localModel'
import {useEffect,useRef,useState} from 'react'
import {ArrowUp, MessageCircle, X, Sparkles, RotateCcw} from 'lucide-react'
import {projects} from './projects'
import {email,github,linkedin,resume} from './links'

type Answer={text:string,links:[string,string][],project?:string,facts?:string}
type Turn={question:string,answer:Answer,summary?:string}
function projectAnswer(p:typeof projects[number],q:string):Answer{
 const stack=p.tags.join(', ')
 const detail=/tech|stack|tools|language|built with/.test(q)?stack:
  /trade.?off|decision|limitation|challenge/.test(q)?p.decision:
  /why|problem|kyu/.test(q)?p.why:p.copy+' '+p.how
 const links:[string,string][]=[['Project details','/?project='+p.id+'#projects']]
 if(p.demo)links.push(['Live demo',p.demo])
 if(p.repo)links.push(['Repository',p.repo])
 return {text:p.name+' · '+p.stage+' — '+detail,links,project:p.id,
  facts:[p.name,p.stage,stack,p.copy,p.why,p.how,p.decision].join('\n')}
}
export function answer(input:string,previous?:string,lang:Lang="en"):Answer{
 const q=input.toLowerCase().trim().replace(/[.?!]+$/, '')
 const translated=localized(q,lang,previous)
 if(translated)return translated
 if(/^(github|github profile|portfolio source|portfolio repository)$/.test(q))
  return {text:'Explore Prathamesh’s GitHub profile or the current portfolio source.',links:[['GitHub',github],['Portfolio source',github+'/Portfolio-Website']]}
 if(/resume|résumé|\bcv\b|recruiter/.test(q))return {text:'Review Prathamesh’s profile or download his résumé.',links:[['Download résumé',resume],['Recruiter mode','/recruiter']]}
 if(/contact|email|e-mail|hire|reach|connect|linkedin|sampark/.test(q))return {text:email,links:[['Email Prathamesh','mailto:'+email],['LinkedIn',linkedin],['Contact form','#contact']]}
 const named=projects.find(p=>q.includes(p.name.toLowerCase()))
 if(named)return projectAnswer(named,q)
 const prior=projects.find(p=>p.id===previous)
 if(prior&&/^(its |what |which |how |why |tell me |show |aur |iska |is it |what's )*(more|tech stack|stack|technologies|tools|trade.?offs?|limitations?|details|problem|live|built|was it built|does it work|did you build it|challenge|source|demo|repository|batao)[ ?]*$/.test(q))return projectAnswer(prior,q)
 if(/education|college|stud(y|ies)|cdac|c-dac|padhai|who is|about prath/.test(q))return {text:'Prathamesh is pursuing PGCP-AC at C-DAC, MET Nashik. His focus is Java backend and full-stack development.',links:[['About Prathamesh','#about']]}
 if(/skills?|tech stack|technologies/.test(q))return {text:'Prathamesh works with Java, Spring Boot, C#, ASP.NET Core, JavaScript, Node.js and SQL.',links:[['Explore skills','#skills']]}
 const terms=[...new Set(q.match(/[a-z0-9+#.]+/g)?.filter(w=>w.length>=2&&!/^(the|and|with|for|how|what|his|can|show|me|is|in|of|to|does|you|about|project[s]?|hai|batao|uses?|using|built|system|app|ka|ke)$/.test(w))||[])]
 const matches=projects.map(p=>{
  const name=p.name.toLowerCase().split(/[^a-z0-9]+/)
  const tags=p.tags.join(' ').toLowerCase().split(/[ ,/]+/)
  return {p,score:terms.reduce((n,t)=>n+(name.includes(t)?4:tags.includes(t)?2:p.copy.toLowerCase().split(/\W+/).includes(t)?1:0),0)}
 }).filter(x=>x.score).sort((a,b)=>b.score-a.score)
 const best=matches[0]
 if(best&&!(matches.length>1&&/\bprojects\b/.test(q))&&best.score>(matches[1]?.score??0)){
  return projectAnswer(best.p,q)
 }
 if(best||(/projects?/.test(q)&&!terms.length)||/^(portfolio|work samples|all projects|list projects|my projects)$/.test(q)){
  const tagged=matches.filter(({p})=>p.tags.some(tag=>terms.includes(tag.toLowerCase())))
  const list=best?(tagged.length?tagged:matches).slice(0,8).map(m=>m.p):projects.slice(0,3)
  return {text:list.map(p=>p.name+' ('+p.stage+')').join(' · ')+'. Ask about a project by name for details.',links:list.map(p=>[p.name,'/?project='+p.id+'#projects']),facts:list.map(p=>[p.name,p.stage,p.tags.join(', '),p.copy].join(' · ')).join('\n')}
 }
 return {text:'I couldn’t match that to the portfolio. Try a project name, skill, education, résumé or contact.',links:[]}
}
export function Assistant(){
 const dialog=useRef<HTMLDialogElement>(null)
 const feed=useRef<HTMLElement>(null)
 const task=useRef<AbortController|null>(null)
 const [query,setQuery]=useState('')
 const [turns,setTurns]=useState<Turn[]>([])
 const [available,setAvailable]=useState(false)
 const [busy,setBusy]=useState(false)
 const [notice,setNotice]=useState('')
 const [lang,language]=useState<Lang>('en')
 const [mode,select]=useState(0)
 const [open,show]=useState(false)
 const t=tr.bind(null,lang)
 const last=turns.at(-1)
 function close(){dialog.current?.close()}
 function launch(tab:number){
  select(tab);show(true)
  dialog.current?.showModal()
  void ready(browserModel()).then(setAvailable)
 }
 useEffect(()=>{if(open&&dialog.current)dialog.current.scrollTop=0},[mode,open])
 useEffect(()=>()=>task.current?.abort(),[])
 useEffect(()=>{if(feed.current)feed.current.scrollTop=feed.current.scrollHeight},[turns,busy,notice])
 function cancel(){
  task.current?.abort()
  task.current=null
  setBusy(false)
  setNotice('')
 }
 function clear(){cancel();setTurns([]);setQuery('')}
 function ask(input:string){
  const question=input.trim()
  if(!question)return
  cancel()
  setTurns(t=>[...t.slice(-7),{question,answer:answer(question,t.at(-1)?.answer.project,lang)}])
  setQuery('')
 }
 async function summarize(){
  const model=browserModel()
  if(!last?.answer.facts||!model||task.current)return
  const ctrl=new AbortController()
  task.current=ctrl
  setBusy(true)
  setNotice('')
  const timer=setTimeout(()=>{if(task.current===ctrl){cancel();setNotice('AI timed out. Showing portfolio details.')}},15000)
  try{
   const summary=await generate(model,last.question,last.answer.facts,ctrl.signal)
   if(task.current!==ctrl)return
   if(summary)setTurns(t=>t.map(v=>v===last?{...v,summary}:v))
   else setNotice('No AI summary available. Showing portfolio details.')
  }catch{if(task.current===ctrl)setNotice('AI unavailable. Showing portfolio details.')}
  finally{clearTimeout(timer);if(task.current===ctrl){task.current=null;setBusy(false)}}
 }
 return <><div className="assistantEntry">
 <button className="askLink" aria-haspopup="dialog" onClick={()=>launch(0)}><MessageCircle/>Ask about Prathamesh</button>
 <button className="askLink" aria-haspopup="dialog" onClick={()=>launch(1)}><BriefcaseBusiness/>Match a role</button></div>
 <dialog ref={dialog} className="askBox" aria-labelledby="askTitle" lang={lang} onClose={()=>{clear();show(false);select(0)}}>
 <div className="assistantHead"><strong id="askTitle">{t('Portfolio assistant','पोर्टफोलियो सहायक','पोर्टफोलिओ सहाय्यक')}</strong>
 <select aria-label="Language" value={lang} onChange={e=>{clear();language(e.target.value as Lang)}}>
 <option value="en">English</option><option value="hi">हिन्दी</option><option value="mr">मराठी</option></select>
 {last&&mode===0&&<button className="icon" onClick={clear} aria-label="Clear conversation"><RotateCcw/></button>}
 <button className="icon" aria-label="Close assistant" onClick={close}><X/></button></div>
 <div className="coachTabs" role="group" aria-label="Assistant tools">
 {[t('Ask','पूछें','विचारा'),t('Job match','जॉब मैच','नोकरी'),t('Interview','इंटरव्यू','मुलाखत')].map((label,i)=><button key={label} aria-pressed={mode===i} onClick={()=>{cancel();select(i)}}>{label}</button>)}
 </div>
 {open&&<><div hidden={mode!==1}><Matcher lang={lang} close={close}/></div><div hidden={mode!==2}><Interview ai={available&&mode===2} lang={lang} close={close}/></div></>}
 {mode===0&&<>
 <small>{available&&lang==='en'?'On-device AI available · ':''}{t('Conversation clears when closed','बंद करने पर बातचीत मिट जाएगी','बंद केल्यावर संवाद मिटेल')}</small>
 <section ref={feed} className="askFeed" role="log" aria-label="Conversation">
 {!last&&<p>{t('Explore '+projects.length+' projects, ask about a technology or find my résumé.','प्रोजेक्ट, तकनीक, शिक्षा या संपर्क के बारे में पूछें।','प्रकल्प, तंत्रज्ञान, शिक्षण किंवा संपर्क यांबद्दल विचारा.')}</p>}
 {turns.map((v,i)=><div key={i} className="askTurn">
  <p>{v.question}</p>
  {v.summary?<><small>On-device AI · Check details below</small><p>{v.summary}</p>
  <details><summary>Portfolio details</summary><p>{v.answer.text}</p></details></>:<p>{v.answer.text}</p>}
  {v.answer.links.map(([label,url])=><a key={url} href={url} onClick={()=>dialog.current?.close()}>{label}</a>)}
 </div>)}
 {notice&&<p role="status">{notice}</p>}
 </section>
 <div className="askOptions">
 {available&&last?.answer.facts&&!last.summary&&<button onClick={busy?cancel:summarize}><Sparkles/>{busy?'Stop AI':'AI summary'}</button>}
 {(lang==='hi'?(last?.answer.project?['तकनीक','डेमो','प्रोजेक्ट']:['प्रोजेक्ट','कौशल','शिक्षा','संपर्क']):lang==='mr'?(last?.answer.project?['तंत्रज्ञान','डेमो','प्रकल्प']:['प्रकल्प','कौशल्ये','शिक्षण','संपर्क']):last?.answer.project?['Tech stack','Trade-offs','Projects']:['Projects','Skills','Résumé','Contact']).map(q=><button key={q} onClick={()=>ask(q)}>{q}</button>)}</div>
 {open&&<Voice lang={lang} reply={last?.summary??last?.answer.text} fill={setQuery}/>}
 <form onSubmit={e=>{e.preventDefault();ask(query)}}>
 <input aria-label="Question" placeholder={t(last?'Ask a follow-up…':'Which projects use Java?','जावा प्रोजेक्ट दिखाओ','जावा प्रकल्प दाखवा')} value={query} maxLength={180} onChange={e=>setQuery(e.target.value)}/>
 <button className="icon" disabled={!query.trim()} aria-label="Send question"><ArrowUp/></button></form>
 </>}
 </dialog></>
}
