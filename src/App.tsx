import { useState,useEffect,useRef,type FormEvent } from 'react'
import { MapPin, Download, Github, Linkedin, Moon, Sun, LayoutGrid, List, Menu, X, BookOpen, Globe, Send, Check, Copy, CodeXml, Layers, Database, Wrench, GraduationCap, Mail, Share2, FolderGit2 } from 'lucide-react'
import Desk from './Desk'
import Art from './Art'

const github="https://github.com/Prathamesh-Jadhav04"
const resume="/Prathamesh-Jadhav-Resume.pdf"
const linkedin:string|null=null
const nav=['Home','Projects','About','Skills','Contact']
const projects=[
 {name:'Smart Canteen System',info:'A campus ordering system in planning, with a live menu and pickup flow for short breaks.',description:'The first milestone covers two views of the same menu. Customers will browse available food while staff update dishes and stock. The public repository includes the roadmap and requirements.',tags:['React','Spring Boot','PostgreSQL'],repo:'https://github.com/SmartCanteenSystem/SmartCanteenSystem',stage:'Planning · Proposed stack'},
 {name:'Minimal Reader',info:'An offline-friendly space for essays, daily news, bookmarks and highlights.',description:'Read headlines by topic or publisher, pick up an essay at a saved paragraph and adjust the type to suit your screen. Saved reading data can be exported for backup. The hosted demo may require access.',tags:['JavaScript','RSS','PWA'],repo:github+'/minimal-content-reader',demo:'https://prathu-minimal-reader.juicyguild1.chatgpt.site/',stage:'Web application'},
 {name:'Online Shopping Management System',info:'A storefront project connecting a product catalogue, customer accounts and orders.',description:'The project models how shoppers and products relate through orders. Each order contains individual product entries, keeping the purchase history separate from the catalogue.',tags:['ASP.NET Core MVC','EF Core','SQL'],stage:'Course project'},
 {name:'Hospital Management System',info:'A healthcare coursework project focused on organizing hospital information.',description:'The project explores how a hospital can organize records across staff and patient workflows. Implementation details and a live walkthrough are pending.',tags:['Healthcare','Coursework'],stage:'Course project'},
 {name:'Employee Management System',info:'An employee directory with search, profile editing and input validation.',description:'The directory groups employee contact information, job titles and joining dates. The exercise covers form validation, database queries and the flow from listing an employee to editing a record.',tags:['C#','ASP.NET Core MVC','EF Core'],stage:'Course project'},
 {name:'Emotion Exchange Management System',info:'An experiment in using account management and relational data to model emotion sharing.',description:'This coursework explores how registration, sign-in and database relationships fit together in an application where people share emotions.',tags:['C#','ASP.NET Core MVC','EF Core'],stage:'Course project'}
]
const skills=[
 {label:'Languages & fundamentals',icon:CodeXml,items:['Java','Advanced Java','C++','C#','JavaScript','DSA']},
 {label:'Web development',icon:Layers,items:['HTML','CSS','Node.js','Express.js','ASP.NET Core MVC']},
 {label:'Data access',icon:Database,items:['SQL','EF Core']},
 {label:'Testing & tools',icon:Wrench,items:['Selenium','TestNG','Git','GitHub']}
]
const external={target:'_blank',rel:'noopener noreferrer'}
function Header(){
 const [active,setActive]=useState('Home')
 const [menu,setMenu]=useState(false)
 const [dark,setDark]=useState(false)
 useEffect(()=>{
   setDark(document.documentElement.classList.contains('dark'))
   function observe(){
    const current=nav.filter(t=>(document.getElementById(t.toLowerCase())?.getBoundingClientRect().top??Infinity)<=130)
    setActive(window.scrollY+innerHeight>=document.documentElement.scrollHeight-3?'Contact':current.at(-1)||'Home')
   }
   function close(e:KeyboardEvent){if(e.key==='Escape')setMenu(false)}
   observe();window.addEventListener('scroll',observe,{passive:true});window.addEventListener('keydown',close)
   return ()=>{window.removeEventListener('scroll',observe);window.removeEventListener('keydown',close)}
 },[])
 function toggle(){
   const next=document.documentElement.classList.toggle('dark')
   setDark(next)
   try{localStorage.setItem('pj-theme',next?'dark':'light')}catch{}
 }
 return <header><div className="wrap flex items-center justify-between">
  <a href="#home" aria-label="Prathamesh Jadhav home" onClick={()=>setMenu(false)}><img className="logo" src="/pj.svg" alt="PJ" width="48" height="36"/></a>
  <nav id="nav" aria-label="Main navigation" className={menu?'open':''}>{nav.map(n=><a key={n} href={'#'+n.toLowerCase()} aria-current={active===n?'location':undefined} onClick={()=>setMenu(false)}>{n}</a>)}</nav>
  <div className="flex gap-2 items-center">
   <a className="icon" {...external} href={github} aria-label="GitHub profile"><Github/></a>
   <div className="divider"/>
   <button className="icon" onClick={toggle} aria-label={dark?'Switch to light mode':'Switch to dark mode'}>{dark?<Sun/>:<Moon/>}</button>
   <button className="icon md:hidden!" aria-controls="nav" aria-expanded={menu} aria-label="Toggle navigation" onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
  </div>
 </div></header>
}
function Projects(){
 const [list,setList]=useState(false)
 const [idx,setIdx]=useState(0)
 const dialog=useRef<HTMLDialogElement>(null)
 const project=projects[idx]
 return <section id="projects" className="wrap section">
  <div className="flex justify-between items-center mb-8"><h2>Selected projects</h2>
   <div className="switch flex" role="group" aria-label="Project layout">{[LayoutGrid,List].map((Icon,i)=><button key={i} aria-label={i?'List view':'Grid view'} aria-pressed={list===!!i} onClick={()=>setList(!!i)}><Icon size={18}/></button>)}</div>
  </div>
  <div className={list?'listing':'gallery grid md:grid-cols-2 lg:grid-cols-3 gap-5'}>
   {projects.map((p,i)=><article key={p.name} className="card">
    <button type="button" className="project-button" onClick={()=>{setIdx(i);dialog.current?.showModal()}} aria-label={'View details for '+p.name}>
     <div className="art"><Art index={i}/></div>
     <div className="copy"><h3>{p.name}</h3><p>{p.info}</p></div>
    </button>
    <div className="project-links flex items-center gap-5">
     {p.repo&&<a href={p.repo} {...external}><Github/>GitHub</a>}
     {p.demo&&<a href={p.demo} {...external}><Globe/>Demo</a>}
     <button className="ml-auto" onClick={()=>{setIdx(i);dialog.current?.showModal()}} aria-label={p.name+' project details'}><BookOpen/>Details</button>
    </div>
   </article>)}
  </div>
  <dialog ref={dialog} aria-labelledby="project-title" onClick={e=>{if(e.target===dialog.current)dialog.current?.close()}}>
   <div className="modal">
    <button className="icon close" aria-label="Close project" onClick={()=>dialog.current?.close()}><X/></button>
    <div className="art"><Art index={idx}/></div>
    <div className="p-6 sm:p-8">
     <div className="meta mb-3">{project.stage}</div>
     <h2 id="project-title">{project.name}</h2>
     <p className="mt-4 mb-5">{project.description}</p>
     <div className="flex flex-wrap gap-2 mb-7">{project.tags.map(t=><span className="tag" key={t}>{t}</span>)}</div>
     <div className="flex flex-wrap gap-3">
      {project.repo?<a className="btn primary" href={project.repo} {...external}><Github/>GitHub</a>:<span className="missing"><FolderGit2/>Repository pending</span>}
      {project.demo?<a className="btn" href={project.demo} {...external}><Globe/>Live demo</a>:<span className="missing"><Globe/>Demo pending</span>}
     </div>
    </div>
   </div>
  </dialog>
 </section>
}
function Contact(){
 const [state,setState]=useState<'ready'|'sending'|'sent'|'error'|'limited'>('ready')
 const [copied,setCopied]=useState('')
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  const form=e.currentTarget
  if(!form.reportValidity()||state==='sending')return
  setState('sending')
  try{
   const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))})
   if(response.status===429){setState('limited');return}
   if(!response.ok||!(await response.json()).ok)throw Error()
   setState('sent');form.reset()
  }catch{setState('error')}
 }
 async function share(){
  const url=location.origin+'/'
  try{
   if(navigator.share){await navigator.share({title:document.title,url});return}
   await navigator.clipboard.writeText(url);setCopied('Link copied');setTimeout(()=>setCopied(''),3000)
  }catch(e){if((e as Error).name!=='AbortError')setCopied(url)}
 }
 return <section id="contact" className="section wrap split">
  <div><h2>Get in touch</h2><p className="mt-5 max-w-sm">Have a role in mind or a question about a project? Send me a message.</p>
   <div className="social flex flex-wrap gap-5 mt-7"><a href={github} {...external}><Github/>GitHub</a>
    {linkedin?<a href={linkedin} {...external}><Linkedin/>LinkedIn</a>:<span className="missing"><Linkedin/>LinkedIn pending</span>}
   </div>
   <button className="share mt-6" onClick={share}>{copied?<Copy/>:<Share2/>}{copied||'Share portfolio'}</button>
  </div>
  {state==='sent'?<div className="success" role="status"><Check size={28}/><h3 className="mt-3">Message received</h3><p>Thank you for getting in touch.</p><button className="btn mt-5" onClick={()=>setState('ready')}>Write another message</button></div>:
   <form onSubmit={submit} className="grid gap-5">
   <div className="grid sm:grid-cols-2 gap-5">
    <label>Name<input name="name" autoComplete="name" required pattern=".*\S.*" maxLength={90} placeholder="Your name"/></label>
    <label>Email<input name="email" autoComplete="email" type="email" required maxLength={254} placeholder="you@example.com"/></label>
   </div>
   <label>Message<textarea name="message" rows={5} required maxLength={2400} placeholder="Your message" onInput={e=>e.currentTarget.setCustomValidity(e.currentTarget.value.trim()?'':'Enter a message.')}/></label>
   <input hidden name="website" autoComplete="off" tabIndex={-1}/>
   <button className="btn primary justify-self-start" disabled={state==='sending'}>{state==='sending'?<Mail/>:<Send/>}{state==='sending'?'Sending…':'Send message'}</button>
   {state==='error'&&<p role="alert">Message could not be sent. Check your details and try again.</p>}
   {state==='limited'&&<p role="alert">Too many messages. Please try again in a few minutes.</p>}
   </form>}
 </section>
}
export default function App(){
 return <>
 <a className="skip" href="#home">Skip to content</a><Header/>
 <main>
  <section id="home" className="wrap hero">
   <div className="hero-copy">
    <div className="location flex items-center gap-2"><MapPin size={16}/>Maharashtra, India</div>
    <h1>Prathamesh<br/>Jadhav.</h1>
    <p>Software Developer &amp; IT Student</p>
    <div className="actions flex flex-wrap gap-3">
     <a href="#projects" className="btn primary"><LayoutGrid/>View projects</a>
     <a href={resume} className="btn" download><Download/>Download resume</a>
    </div>
   </div>
   <Desk/>
  </section>
  <Projects/>
  <section id="about" className="section wrap split">
   <div><h2>About me</h2><p className="mt-5">I’m Prathamesh, a software developer and IT student in Maharashtra. I’m interested in software engineering, AI and web development.</p>
   <p className="mt-3">My projects often start with an everyday question. How can students pick up lunch during a short break? How can a reader finish an essay without a connection?</p></div>
   <div className="education"><h3 className="flex items-center gap-3"><GraduationCap/>Education</h3>
    <div className="timeline"><span className="meta">August 2026 batch · In progress</span><h3>C-DAC PGCP-AC</h3><p>Post Graduate Certificate Programme in Advanced Computing</p><p className="mt-2">MET Nashik, Maharashtra</p></div>
   </div>
  </section>
  <section className="section wrap" id="skills"><h2>Technical skills</h2>
   <div className="grid md:grid-cols-2 gap-x-14 gap-y-9 mt-9">{skills.map(({label,items,icon:Icon})=><div key={label}><h3 className="flex items-center gap-3"><Icon size={21}/>{label}</h3>
   <div className="flex flex-wrap gap-2 mt-4">{items.map(t=><span key={t} className="tag">{t}</span>)}</div></div>)}</div>
  </section>
  <Contact/>
 </main>
 <footer className="wrap flex justify-between items-center"><span>© 2026 Prathamesh Jadhav</span><a href="#home">Back to top</a></footer>
 </>
}
