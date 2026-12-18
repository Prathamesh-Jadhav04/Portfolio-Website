import {sectionLinks} from './interactions'
import {audioSettings,volumeValue} from './preferences'
import {RecruiterBrief,SourceProof} from './RecruiterBrief'
import {usePublishing} from './publishing'
import {useState,useEffect} from 'react'
import {BookOpen, BriefcaseBusiness, CalendarDays, ChevronDown, CodeXml, Download, Github, GraduationCap, Mail, MapPin, Moon, Sun, Share2, Printer, Linkedin, MessageSquare} from 'lucide-react'
import {GitHubAvatar} from './GitHub'
import {email,linkedin,external,github,resume} from './links'
import {Graphic} from './Studies'
import {NetworkNotice} from './Network'
import type {Appearance} from './appearance'
import {projects} from './projects'
import Showcase from './Showcase'

import {MessageForm} from './Contact'
import {selected,descriptions,Highlights,PrintButton,PrintProfile,ShareProfile,Sheet} from './Hiring'

const milestones=[
 {date:'Dec 2026',name:'Minimal Reader',text:'Built an offline reader with tests for RSS feeds and backups.',url:'/?project=reader#projects',icon:BookOpen},
 {date:'Nov 2026',name:'CausalOTel',text:'Tested payment timeouts across Java checkout services.',url:'/?project=causal#projects',icon:CodeXml},
 {date:'Aug 2026 – present',name:'C-DAC · MET Nashik',text:'Post Graduate Certificate Programme in Advanced Computing (PGCP-AC).',icon:GraduationCap},
 {date:'2026',name:'B.E. in Computer Science and Engineering',text:'College of Engineering and Technology, Akola.',icon:GraduationCap}
]
function SelectedWork({full}:{full:boolean}){
 const [opened,expand]=useState(full?'spends':'causal')
 useEffect(()=>expand(full?'spends':'causal'),[full])
 const order=selected(full)
 return <section aria-labelledby="selected-title">
  <div className="cvSectionTop">
   <h2 id="selected-title">Selected projects</h2>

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
     <div><a href={'/?project='+id+'#projects'}><BookOpen/>Case study</a><a href={p.repo} {...external}><Github/>Source code</a><SourceProof id={id}/></div>
    </div>
   </article>
  })}</div>
 </section>
}

export default function Recruiter({theme,online}:{theme:Appearance;online:boolean}){
 const hiring=usePublishing().open
 const [panel,show]=useState<'share'|'contact'|null>(null)
 const [full,setFull]=useState(false)
 useEffect(()=>{
  const sync=()=>setFull(new URLSearchParams(location.search).get('role')==='full-stack')
  sync()
  window.addEventListener('popstate',sync)
  return ()=>window.removeEventListener('popstate',sync)
 },[])
 function role(value:boolean){
  const url=new URL(location.href)
  if(value)url.searchParams.set('role','full-stack')
  else url.searchParams.delete('role')
  history.replaceState(history.state,'',url)
  setFull(value)
 }
 useEffect(sectionLinks,[])
 useEffect(()=>{
  function sync(){try{audioSettings(localStorage.getItem('pj-sound')==='on',volumeValue(localStorage.getItem('pj-volume')||''))}catch{}}
  sync()
  window.addEventListener('storage',sync)
  return ()=>window.removeEventListener('storage',sync)
 },[])
 return <div className="cvPage">
  <a href="#profile" className="skip">Skip to résumé</a>
  <div className="mast"><header className="wrap">
   <a href="/" className="brand" aria-label="Prathamesh Jadhav home">Prathu<span>.</span></a>
   <nav aria-label="Portfolio mode" className="modeSwitch"><a href="/">Portfolio</a><a aria-current="page" href="/recruiter">Recruiter</a></nav>
   <div className="account">
    <button className="icon themeButton" onClick={theme.toggle} aria-label={theme.dark?'Switch to light mode':'Switch to dark mode'}><Sun/><Moon/></button>
    <PrintButton/>
    <button className="profileShare" aria-label="Share profile" title="Share profile and QR code" aria-haspopup="dialog" onClick={()=>show('share')}><Share2/><span>Share</span></button>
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
     <span className="cvStatus"><BriefcaseBusiness/>{hiring?'Open to opportunities':'Currently unavailable for new roles'}</span>
     <div className="directActions">
      <button className="btn primary" aria-haspopup="dialog" onClick={()=>show('contact')}><MessageSquare/>Get in touch</button>
      <a className="icon" href={'mailto:'+email} aria-label="Email Prathamesh" title={email}><Mail/></a>
      <a className="icon" href={linkedin} {...external} aria-label="LinkedIn profile" title="LinkedIn"><Linkedin/></a>
      <a className="icon" href={github} {...external} aria-label="GitHub profile" title="GitHub"><Github/></a>
     </div>
    </div>
   </section>
   <RecruiterBrief full={full} role={role}/>
   <nav className="cvJump" aria-label="Recruiter shortcuts">
    <a href="#highlights">Interview highlights</a><a href="#skills">Skill matrix</a><a href="#architecture">Architecture</a><a href="#compare">Compare projects</a><a href="#contributions">GitHub activity</a><a href="#certifications">Training</a>
   </nav>
   <div className="cvBody">
    <SelectedWork full={full}/>
    <section aria-labelledby="timeline-title" className="cvTimeline">
     <div className="cvSectionTop"><h2 id="timeline-title">Career timeline</h2><CalendarDays aria-hidden="true"/></div>
     <ol>{milestones.map(({name,text,url,date,icon:Icon})=><li key={name}>
      <span><Icon aria-hidden="true"/></span>
      <div><small>{date}</small><h3>{url?<a href={url}>{name}</a>:name}</h3><p>{text}</p></div>
     </li>)}</ol>
    </section>
   </div>
   <Highlights full={full}/>
   <Showcase/>
   <div className="cvEnd"><a href="/" className="btn secondary">Full portfolio</a><button type="button" className="btn secondary" onClick={()=>window.print()}><Printer/>Print profile</button><a href={resume} download className="btn primary"><Download/>Résumé PDF</a></div>
  </main>
  {panel==='share'&&<ShareProfile full={full} close={()=>show(null)}/>}
  {panel==='contact'&&<Sheet title="Get in touch" close={()=>show(null)}>
   <a className="directEmail" href={'mailto:'+email}><Mail/><span>{email.split("@")[0]}<wbr/>@{email.split("@")[1]}</span></a>
   <p className="contactIntro">Or leave a message about the role and how I can reach you.</p>
   <MessageForm online={online}/>
  </Sheet>}
  <PrintProfile full={full}/>
 </div>
}
