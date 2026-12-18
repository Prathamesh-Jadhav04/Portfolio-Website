import {useRef,useState} from 'react'
import {ClipboardList,Copy,Download,SearchCheck,ArrowUpRight} from 'lucide-react'
import {profileURL,selected,Sheet,prompts,descriptions} from './Hiring'
import {Matcher} from './Coach'
import {projects} from './projects'
import {evidence} from './Studies'
import {github,email,linkedin,resume,external} from './links'

const roles=['Backend','Full-stack']
const summaries=[
 'I built a Java checkout service that checks uncertain payments before retrying, and a Python search engine that ranks results from multiple workers.',
 'I built a React expense tracker with separate guest and account storage, and an offline reader that remembers the last paragraph you read.'
]
const skills=['Java · Spring Boot · SQL · Python · Flask','React · TypeScript · Next.js · Supabase · JavaScript']
const find=(id:string)=>projects.find(p=>p.id===id)!

export function RecruiterBrief({full,role}:{full:boolean;role:(full:boolean)=>void}){
 const [panel,setPanel]=useState<'match'|'brief'|null>(null)
 const [custom,setCustom]=useState<Record<number,string[]>>({})
 const index=Number(full)
 function close(){setPanel(null)}
 return <>
  <section className="roleBrief" aria-label="Role overview">
   <div>
    <div className="seg" data-tech={full} role="group" aria-label="Prioritize projects by role">
     {roles.map((label,i)=><button key={label} aria-pressed={i===index} onClick={()=>role(!!i)}>{label}</button>)}
    </div>
    <div aria-live="polite" aria-atomic="true">
     <h2>{skills[index].replaceAll(" · ","\u00a0· ")}</h2>
     <p>{summaries[index]}</p>
    </div>
   </div>
   <div className="briefActions">
    <button className="btn primary" aria-haspopup="dialog" onClick={()=>setPanel('match')}><SearchCheck/>Match a job description</button>
    <button className="btn secondary" aria-haspopup="dialog" onClick={()=>setPanel('brief')}><ClipboardList/>Build interview brief</button>
   </div>
  </section>
  {panel==='match'&&<Sheet title="Match a job description" close={close}><div className="askBox recruiterMatch"><Matcher lang="en" close={close}/></div></Sheet>}
  {panel==='brief'&&<Sheet title="Build interview brief" close={close}>
   <BriefEditor full={full} picks={custom[index]??selected(full).slice(0,2)} choose={ids=>setCustom({...custom,[index]:ids})}/>
  </Sheet>}
 </>
}
export function interviewText(full:boolean,picks:string[]){
 const index=Number(full)
 const ids=selected(full).filter(id=>picks.includes(id))
 const url=profileURL(full)
 return [
  'Prathamesh Jadhav — '+roles[index]+' interview',
  'Nashik, India · C-DAC PGCP-AC, MET Nashik (in progress)',
  skills[index],email,linkedin,url,new URL(resume,url).href,
  ...ids.map(id=>{
   const [label,path]=evidence[id].refs[0]
   return ['\n'+find(id).name,descriptions[id],'Interview question: '+prompts[id][1],label+' — '+github+'/'+path,new URL('/?project='+id+'#projects',url).href].join('\n')
  })
 ].join('\n')
}
function BriefEditor({full,picks,choose}:{full:boolean;picks:string[];choose:(picks:string[])=>void}){
 const [notice,setNotice]=useState('')
 const field=useRef<HTMLTextAreaElement>(null)
 const index=Number(full)
 const text=interviewText(full,picks)
 async function copy(){
  try{await navigator.clipboard.writeText(text);setNotice('Interview brief copied.')}
  catch{field.current?.focus();field.current?.select();setNotice('Text selected. Use Copy on your device.')}
 }
 function download(){
  const a=document.createElement('a')
  a.download='Prathamesh-Jadhav-'+roles[index]+'-interview.txt'
  a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 return <div className="briefEditor">
  <fieldset><legend>Choose projects for the {roles[index].toLowerCase()} interview.</legend>
   {selected(full).map(id=><label key={id}>
    <input type="checkbox" checked={picks.includes(id)} onChange={e=>{
     choose(e.target.checked?[...picks,id]:picks.filter(x=>x!==id))
     setNotice('')
    }}/>
    <span>{find(id).name}<small>{prompts[id][0]}</small></span>
   </label>)}
  </fieldset>
  {picks.length>0?<><textarea aria-label="Interview brief preview" ref={field} readOnly rows={6} value={text}/>
   <div className="shareActions"><button className="btn secondary" onClick={copy}><Copy/>Copy brief</button><button className="btn primary" onClick={download}><Download/>Save TXT</button></div></>:<p>Choose at least one project to create a brief.</p>}
  <p role="status">{notice}</p>
 </div>
}
export function SourceProof({id}:{id:string}){
 const [label,path]=evidence[id].refs[0]
 return <a href={github+'/'+path} {...external}><ArrowUpRight/>{label}</a>
}
