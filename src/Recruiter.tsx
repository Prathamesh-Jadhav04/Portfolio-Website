import {useState} from 'react'
import {BookOpen, BriefcaseBusiness, CalendarDays, ChevronDown, CodeXml, Download, Github, GraduationCap, Mail, MapPin, Moon, Sun, Wrench, Database, Layers} from 'lucide-react'
import {GitHubAvatar} from './GitHub'
import {external,github,resume} from './links'
import {Graphic} from './Studies'
import {NetworkNotice} from './Network'
import type {Appearance} from './appearance'
import {catalog} from './Catalog'

const reader={name:'Minimal Reader',id:'reader',repo:github+'/minimal-content-reader',tags:['JavaScript','RSS','Service workers']}
const projects=[...catalog.filter(p=>['causal','nuro','spends'].includes(p.id)),reader]
const descriptions:Record<string,string>={
 causal:'I built an order service that records checkout progress in SQL. If a payment times out, it checks the result before proceeding. An unresolved payment stays pending for review.',
 nuro:'I built a Flask coordinator that sends a query to multiple workers at once. It merges the responses and ranks the results by distance. Tests cover distributed queries.',
 spends:'I built an expense dashboard with two ways to save data. Guests keep transactions in their browser. Signed-in users load their records from Supabase, filtered by account ID.',
 reader:'I built a reader that saves the last paragraph, bookmarks and highlights on the device. A service worker caches essays and the latest news brief for offline reading.'
}
const milestones=[
 {date:'Dec 2026',name:'Minimal Reader',text:'Built an offline reader with tests for RSS feeds and backups.',url:'/?project=reader#projects',icon:BookOpen},
 {date:'Nov 2026',name:'CausalOTel',text:'Tested payment timeouts across Java checkout services.',url:'/?project=causal#projects',icon:CodeXml},
 {date:'Aug 2026 – present',name:'C-DAC · MET Nashik',text:'Post Graduate Certificate Programme in Advanced Computing (PGCP-AC).',icon:GraduationCap},
 {date:'2026',name:'B.E. in Computer Science and Engineering',text:'College of Engineering and Technology, Akola.',icon:GraduationCap}
]
export const skills=[
 {label:'Programming',icon:CodeXml,items:'Java, C++, C#, Python, JavaScript and TypeScript'},
 {label:'Web development',icon:Layers,items:'Spring Boot, React, Next.js, Node.js, Express and ASP.NET Core MVC'},
 {label:'Databases',icon:Database,items:'SQL, MongoDB, Supabase and Entity Framework Core'},
 {label:'Testing & tools',icon:Wrench,items:'Selenium, TestNG, GitHub Actions and OpenTelemetry'}
]
function SelectedWork(){
 const [full,role]=useState(false)
 const [opened,expand]=useState('causal')
 const order=full?['spends','reader','causal','nuro']:['causal','nuro','spends','reader']
 return <section aria-labelledby="selected-title">
  <div className="cvSectionTop">
   <h2 id="selected-title">Selected projects</h2>
   <div role="group" aria-label="Prioritize projects by role" className="seg" data-tech={full}>
    {['Backend','Full-stack'].map((label,i)=><button key={label} aria-pressed={full===!!i} onClick={()=>{role(!!i);expand(i?'spends':'causal')}}>{label}</button>)}
   </div>
  </div>
  <div className="cvProjects">{order.map(id=>{
   const p=projects.find(item=>item.id===id)!
   const visible=opened===id
   return <article key={id}>
    <h3><button aria-controls={'summary-'+id} aria-expanded={visible} onClick={()=>expand(visible?'':id)}>
     <span className="cvCover" aria-hidden="true">{id==='reader'?<span className="crop art0"><img src="/shots.webp" alt="" width="1536" height="1024"/></span>:<Graphic id={id}/>}</span>
     <span>{p.name}<small>{p.tags.filter(t=>t!=='React'||id!=='causal').join(' · ')}</small></span>
     <ChevronDown aria-hidden="true"/>
    </button></h3>
    <div hidden={!visible} className="cvDescription" id={'summary-'+id}>
     <p>{descriptions[id]}</p>
     <div><a href={'/?project='+id+'#projects'}><BookOpen/>Case study</a><a href={p.repo} {...external}><Github/>Source code</a></div>
    </div>
   </article>
  })}</div>
 </section>
}

export default function Recruiter({theme,online}:{theme:Appearance;online:boolean}){
 return <div className="cvPage">
  <a href="#profile" className="skip">Skip to résumé</a>
  <div className="mast"><header className="wrap">
   <a href="/" className="brand" aria-label="Prathamesh Jadhav home">Prathu<span>.</span></a>
   <nav aria-label="Portfolio mode" className="modeSwitch"><a href="/">Portfolio</a><a aria-current="page" href="/recruiter">Recruiter</a></nav>
   <div className="account">
    <button className="icon themeButton" onClick={theme.toggle} aria-label={theme.dark?'Switch to light mode':'Switch to dark mode'}><Sun/><Moon/></button>
    <a className="btn primary" href={resume} download aria-label="Download résumé PDF"><Download/> <span>Download résumé</span><b>PDF</b></a>
   </div>
  </header></div>
  <NetworkNotice online={online}/>
  <main className="wrap" id="profile">
   <section className="cvIntro" aria-label="Candidate overview">
    <GitHubAvatar/>
    <div className="cvName">
     <h1>Prathamesh Jadhav<span>.</span></h1>
     <p>Java backend &amp; full‑stack developer</p>
     <div className="cvInfo"><span><MapPin/>Nashik, India</span><span><GraduationCap/>C-DAC · MET Nashik</span></div>
    </div>
    <div className="cvContact">
     <span className="cvStatus"><BriefcaseBusiness/>Open to opportunities</span>
     <div><a href="/#contact" className="btn primary"><Mail/>Get in touch</a><a className="btn secondary" href={github} {...external}><Github/>GitHub</a></div>
    </div>
   </section>
   <div className="cvBody">
    <SelectedWork/>
    <section aria-labelledby="timeline-title" className="cvTimeline">
     <div className="cvSectionTop"><h2 id="timeline-title">Career timeline</h2><CalendarDays aria-hidden="true"/></div>
     <ol>{milestones.map(({name,text,url,date,icon:Icon})=><li key={name}>
      <span><Icon aria-hidden="true"/></span>
      <div><small>{date}</small><h3>{url?<a href={url}>{name}</a>:name}</h3><p>{text}</p></div>
     </li>)}</ol>
    </section>
   </div>
   <section className="cvSkills" aria-label="Technical skills">
    <h2>Technical skills</h2>
    <div>{skills.map(({label,items,icon:Icon})=><div key={label}><h3><Icon/>{label}</h3><p>{items}</p></div>)}</div>
   </section>
   <div className="cvEnd"><a href="/" className="btn secondary">Full portfolio</a><a href={resume} download className="btn primary"><Download/>Résumé PDF</a></div>
  </main>
 </div>
}
