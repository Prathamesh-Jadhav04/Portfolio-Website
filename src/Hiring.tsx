import {useEffect,useRef,useState,type ReactNode} from 'react'
import {BookOpen,Check,ChevronDown,Copy,Download,FileText,Github,LockKeyhole,MessagesSquare,Printer,Share2,X} from 'lucide-react'
import {email,linkedin,external,github,resume} from './links'
import {projects} from './projects'
import {evidence} from './Studies'

const profile='https://prathamesh-jadhav.juicyguild1.chatgpt.site/recruiter'
const profileURL=(full:boolean)=>profile+(full?'?role=full-stack':'')
const qrURL=(full:boolean)=>full?'/recruiter-full-stack.png':'/recruiter.png'
export const selected=(full:boolean)=>full?['spends','reader','causal','nuro']:['causal','nuro','spends','reader']
export const descriptions:Record<string,string>={
 causal:'I built an order service that records checkout progress in SQL. If a payment times out, it checks the result before proceeding. An unresolved payment stays pending for review.',
 nuro:'I built a Flask coordinator that sends a query to multiple workers at once. It merges the responses and ranks the results by distance. Tests cover distributed queries.',
 spends:'I built an expense dashboard with two ways to save data. Guests keep transactions in their browser. Signed-in users load their records from Supabase, filtered by account ID.',
 reader:'I built a reader that saves the last paragraph, bookmarks and highlights on the device. A service worker caches essays and the latest news brief for offline reading.'
}
const prompts:Record<string,[string,string,string]>={
 causal:['Payment recovery','What happens if a payment times out after the customer has been charged?',
 'A lost response leaves the outcome uncertain. I check the payment service for a recorded charge before continuing. If the answer is still unclear, I keep the order pending for reconciliation. The customer waits longer, but the system avoids blindly charging them again.'],
 nuro:['Search coverage','What happens to a ranked search when one worker goes offline?',
 'The coordinator can rank only the candidates it receives. I query workers in parallel, merge their results and return the closest matches by distance. A missing worker may hold the best result, so I look at worker coverage before treating a partial ranking as complete.'],
 spends:['Data storage','How does the same dashboard work for guests and signed-in users?',
 'I keep the storage decision inside a React hook. Guests read and write browser storage. A signed-in session loads account-specific records from Supabase in parallel. Both paths supply the same views, but a guest cannot recover a local budget on another device.'],
 reader:['Offline access','What can a reader still do after losing their connection?',
 'After the first successful load, the service worker can serve cached essays and the last news brief. The browser remembers the reading position and highlights. I can reopen a saved essay on a train, but fresh headlines and uncached links still need a connection.']
}
export function Highlights({full}:{full:boolean}){
 return <section className="interviews" id="highlights" aria-labelledby="highlights-title">
  <div className="cvSectionTop"><h2 id="highlights-title">Interview highlights</h2><MessagesSquare aria-hidden="true"/></div>
  <div className="interviewList">{selected(full).map(id=>{
   const [topic,question,answer]=prompts[id]
   const p=projects.find(item=>item.id===id)!
   const [label,path]=evidence[id].refs[0]
   return <details key={id}>
    <summary><span>{topic}</span><strong>{question}</strong><ChevronDown aria-hidden="true"/></summary>
    <div><p>{answer}</p><div className="proofLinks">
     <a href={'/?project='+id+'#projects'}><BookOpen/>{p.name} case study</a>
     <a {...external} href={github+'/'+path}><Github/>{label}</a>
    </div></div>
   </details>
  })}</div>
 </section>
}
export function Sheet({title,close,children}:{title:string;close:()=>void;children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  const el=ref.current!
  el.showModal()
  return ()=>el.close()
 },[])
 return <dialog className="hiringSheet" aria-labelledby="sheet-title" ref={ref} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===ref.current)close()}}>
  <div>
   <div className="sheetTitle"><h2 id="sheet-title">{title}</h2><button className="icon" type="button" onClick={close} aria-label="Close dialog"><X/></button></div>
   {children}
  </div>
 </dialog>
}
export function ShareProfile({full,close}:{full:boolean;close:()=>void}){
 const url=profileURL(full)
 const field=useRef<HTMLInputElement>(null)
 const [message,notify]=useState('')
 const [systemShare,setSystemShare]=useState(false)
 const [file,setFile]=useState<File|null>(null)
 useEffect(()=>{
  if(!navigator.share)return
  setSystemShare(true)
  if(!navigator.canShare)return
  const c=new AbortController()
  fetch(resume,{signal:c.signal}).then(async response=>{
   if(!response.ok||!response.headers.get('content-type')?.startsWith('application/pdf'))return
   const pdf=new File([await response.blob()],resume.slice(1),{type:'application/pdf'})
   if(!c.signal.aborted&&navigator.canShare({files:[pdf]}))setFile(pdf)
  }).catch(()=>{})
  return ()=>c.abort()
 },[])
 async function copy(){
  try{await navigator.clipboard.writeText(url);notify('Profile link copied')}
  catch{field.current?.focus();field.current?.select();notify('Link selected. Use Copy on your device.')}
 }
 async function share(pdf?:File){
  try{await navigator.share(pdf?{files:[pdf],title:'Prathamesh Jadhav — Résumé'}:{url,title:'Prathamesh Jadhav — Developer profile'})}
  catch(e){if((e as Error).name!=='AbortError')notify(pdf?'Download the PDF to share it manually.':'Copy the link to share it manually.')}
 }
 return <Sheet title="Share profile" close={close}>
  <div className="shareQR">
   <img width="184" height="184" src={qrURL(full)} alt="QR code for the selected recruiter profile"/>
   <div><h3>{full?'Full-stack':'Backend'} profile</h3>
    <p>Scan to open this project order on another device.</p>
    <a download={'Prathamesh-Jadhav-'+(full?'Full-Stack':'Backend')+'-QR.png'} href={qrURL(full)}><Download/>Download QR</a></div>
  </div>
  <div className="copyProfile">
   <input aria-label="Recruiter profile link" ref={field} value={url} onFocus={e=>e.currentTarget.select()} readOnly/>
   <button type="button" className="btn primary" onClick={copy}>{message==='Profile link copied'?<Check/>:<Copy/>}Copy link</button>
  </div>
  <div className="shareNotice"><LockKeyhole/><p>This profile is private. The link and QR code keep the same access settings. Anyone you send the PDF to can read it.</p></div>
  <div className="shareActions">
   {systemShare&&<button type="button" className="btn secondary" onClick={()=>share()}><Share2/>Share link</button>}
   {file?<button type="button" className="btn primary" onClick={()=>share(file)}><FileText/>Share PDF</button>:<a className="btn primary" download href={resume}><Download/>Download PDF</a>}
  </div>
  <p className="copyStatus" role="status">{message}</p>
 </Sheet>
}
export function PrintButton(){
 return <button type="button" className="icon printAction" aria-label="Print profile" title="Print profile" onClick={()=>window.print()}><Printer/></button>
}
export function PrintProfile({full=false}:{full?:boolean}){
 return <div className="printProfile">
  <div className="printName">
   <img src={qrURL(full)} alt="Recruiter profile QR" width="88" height="88"/>
   <strong>Prathamesh Jadhav</strong>
   <p>Java backend and full-stack developer · Nashik, India</p>
   <p><a href={'mailto:'+email}>{email}</a></p>
   <a href={github}>github.com/Prathamesh-Jadhav04</a> · <a href={linkedin}>linkedin.com/in/prathamesh-jadhav04</a>
  </div>
  <h2>Selected projects</h2>
  {selected(full).map(id=>{
   const p=projects.find(item=>item.id===id)!
   return <div key={id}><h3><a href={p.repo}>{p.name}</a> <span>· {p.tags.join(' · ')}</span></h3><p>{descriptions[id]}</p></div>
  })}
  <h2>Technical skills</h2>
  <p>Java, Python, C++, C#, JavaScript, TypeScript, SQL, Spring Boot, Flask, React, Next.js, Node.js, Express, ASP.NET Core MVC, Entity Framework Core, MongoDB, Supabase, Selenium, TestNG, GitHub Actions and OpenTelemetry.</p>
  <h2>Education</h2>
  <p><b>C-DAC · MET Nashik</b> · PGCP-AC in Advanced Computing, August 2026 batch · In progress</p>
  <p><b>College of Engineering and Technology, Akola</b> · B.E. in Computer Science and Engineering, 2026</p>
  <div className="printAddress">Recruiter profile · <a href={profileURL(full)}>{profileURL(full)}</a></div>
 </div>
}
