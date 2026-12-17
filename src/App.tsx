import { useState,useEffect,useRef,type FormEvent } from 'react'
import { Download, Github, Moon, Sun, LayoutGrid, List, X, Globe, Send, Check, Copy, CodeXml, Layers, Database, Wrench, Mail, Share2 } from 'lucide-react'
import Skyline from './Skyline'
import Art from './Art'

const github="https://github.com/Prathamesh-Jadhav04"
const resume="/Prathamesh-Jadhav-Resume.pdf"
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

function Theme(){
 const [light,setLight]=useState(false)
 useEffect(()=>setLight(document.documentElement.classList.contains('light')),[])
 function toggle(){
  const next=document.documentElement.classList.toggle('light')
  setLight(next)
  try{localStorage.setItem('pj-pixel-theme',next?'light':'dark')}catch{}
 }
 return <button className="theme" onClick={toggle}>{light?<Moon/>:<Sun/>}{light?'Dark mode':'Light mode'}</button>
}

function Clock(){
 const [time,setTime]=useState('')
 useEffect(()=>{
  const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})
  const update=()=>setTime(fmt.format(new Date()))
  update()
  const id=window.setInterval(update,1000)
  return ()=>clearInterval(id)
 },[])
 return <span className="clock">Nashik IST <time>{time}</time><i>_</i></span>
}

function Heading({first,second}:{first:string,second:string}){
 return <h2>{first} <span>{second}</span></h2>
}

function Projects(){
 const [grid,setGrid]=useState(false)
 const [idx,setIdx]=useState(0)
 const dialog=useRef<HTMLDialogElement>(null)
 const project=projects[idx]
 return <section id="projects" className="section"><div className="wrap">
  <div className="eyebrow">— Projects</div>
  <div className="section-top">
   <Heading first="Selected" second="work."/>
   <div className="switch" role="group" aria-label="Project layout">{[List,LayoutGrid].map((Icon,i)=><button key={i} aria-label={i?'Grid view':'List view'} aria-pressed={grid===!!i} onClick={()=>setGrid(!!i)}><Icon size={19}/></button>)}</div>
  </div>
  <div className={grid?'gallery':'listing'}>
   {projects.map((p,i)=><article key={p.name}>
    <button type="button" className="project-button" onClick={()=>{setIdx(i);dialog.current?.showModal()}} aria-label={'View details for '+p.name}>
     {grid&&<div className="art"><Art index={i}/></div>}
     <div className="copy"><h3>{p.name}</h3><p>{p.info}</p></div>
     <span className="detail-label">Details <b aria-hidden="true">+</b></span>
    </button>
   </article>)}
  </div>
  <dialog ref={dialog} aria-labelledby="project-title" onClick={e=>{if(e.target===dialog.current)dialog.current?.close()}}>
   <div className="modal">
    <button className="icon close" aria-label="Close project" onClick={()=>dialog.current?.close()}><X/></button>
    <div className="art"><Art index={idx}/></div>
    <div className="p-6 sm:p-8">
     <div className="eyebrow mb-3">{project.stage}</div>
     <h2 id="project-title">{project.name}</h2>
     <p className="mt-4 mb-5">{project.description}</p>
     <div className="flex flex-wrap gap-2 mb-7">{project.tags.map(t=><span className="tag" key={t}>{t}</span>)}</div>
     <div className="flex flex-wrap gap-3">
      {project.repo&&<a className="btn primary" href={project.repo} {...external}><Github/>GitHub</a>}
      {project.demo&&<a className="btn" href={project.demo} {...external}><Globe/>Live demo</a>}
     </div>
    </div>
   </div>
  </dialog></div>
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

 return <section id="contact" className="section"><div className="wrap">
  <div className="eyebrow">— Contact</div>
  <div className="split">
   <div><Heading first="Let’s" second="talk."/>
    <p>Have a project in mind or a question about my work? Send me a message.</p>
    <div className="links">
     <a href={github} {...external}><Github/>GitHub</a>
     <button onClick={share}>{copied?<Copy/>:<Share2/>}{copied||'Share portfolio'}</button>
    </div>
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
  </div></div>
 </section>
}

export default function App(){
 useEffect(()=>{
  const sections=document.querySelectorAll('.section > .wrap, .ending > div')
  if(!('IntersectionObserver' in window))return
  const watch=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting){
    e.target.classList.add('arrive')
    watch.unobserve(e.target)
   }
  }),{rootMargin:'0px 0px -6% 0px'})
  sections.forEach(s=>watch.observe(s))
  return ()=>watch.disconnect()
 },[])
 return <>
 <a className="skip" href="#projects">Skip to projects</a>
 <main>
  <section id="home" className="hero">
   <Skyline/>
   <div className="hero-copy">
    <div className="location">Portfolio 2026 <span>—</span> Nashik, India</div>
    <h1>Prathamesh <span>Jadhav</span></h1>
    <p className="role">Software Developer</p>
    <p className="intro">I build web apps for students and readers.</p>
    <div className="actions">
     <a href="#about" className="btn primary">Enter</a>
     <a href="#contact" className="btn">Contact</a>
    </div>
   </div>
   <a className="scroll" href="#about">Scroll</a>
  </section>
  <section id="about" className="section"><div className="wrap">
   <div className="eyebrow">— About me</div>
   <Heading first="Hi, I’m" second="Prathu."/>
   <div className="about-text">
    <p>I’m Prathamesh Jadhav, a software developer studying Advanced Computing at C-DAC, MET Nashik.</p>
    <p>My projects start with everyday problems. I’m planning Smart Canteen to help students skip the lunch queue. I built Minimal Reader so I can finish an article even when the Wi-Fi drops.</p>
   </div>
   <div className="actions">
    <a href="#projects" className="btn primary">View projects</a>
    <a href={resume} className="btn" download><Download/>Résumé</a>
   </div>
   <div className="education"><span>PGCP-AC</span> MET Nashik · August 2026 batch · In progress</div>
   <div id="skills">
    <h3 className="eyebrow">Technical skills</h3>
    <div className="skills">{skills.map(({label,items,icon:Icon})=><div key={label}><h3><Icon/>{label}</h3>
     <p>{items.join(' · ')}</p></div>)}</div>
   </div>
  </div></section>
  <Projects/>
  <Contact/>
  <section className="ending">
   <Skyline finale/>
   <div>
    <div className="eyebrow">— End</div>
    <Heading first="Thanks for" second="visiting."/>
    <a className="btn primary" href="#home">Back to top</a>
   </div>
  </section>
 </main>
 <footer><div className="wrap">
  <div className="footer-main">
   <div><a className="wordmark" href="#home">Prathamesh Jadhav</a><p>Software Developer<br/>Nashik, India</p></div>
   <nav aria-label="Pages"><div className="eyebrow">Pages</div>{nav.map(n=><a key={n} href={'#'+n.toLowerCase()}>{n}</a>)}</nav>
   <div><div className="eyebrow">Connect</div><a href={github} {...external}>GitHub</a><a href={resume} download>Résumé</a><a href="#contact">Message me</a><Theme/></div>
  </div>
  <div className="endline"><span>© 2026 Prathamesh Jadhav</span><Clock/></div>
 </div></footer>
 </>
}
