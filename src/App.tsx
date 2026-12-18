import {installCursor} from './cursor'
import {Personal,Profile,Greeting} from './Personal'
import {Database,Braces,Server} from 'lucide-react'
import Lab from './Lab'
import {Terminal} from 'lucide-react'
import {pointerMotion} from './motion17'
import AppActions from './AppActions'
import Notes from './Notes'
import {progress,sectionLinks} from './interactions'
import {useEffect,useRef,useState} from 'react'
import {Check,Download,Github,Mail,Menu,X,Pause,Play,BriefcaseBusiness,Linkedin,MapPin,GraduationCap} from 'lucide-react'
import {useAppearance,type Appearance} from './appearance'
import {PanelsTopLeft,Layers,UserRound,ArrowUp,Moon,Sun,Search} from 'lucide-react'
import {NetworkNotice,useConnection} from './Network'
import Skyline from './Skyline'
import Contact from './Contact'
import {usePortfolioView} from './navigation'
import {PrintProfile} from './Hiring'
import {Assistant} from "./Assistant"
import {Projects} from './Work'
import {email,linkedin,external,github,resume} from './links'

import Recruiter from './Recruiter'
import Showcase from './Showcase'

const navigation=['Projects','Activity','About','Skills','Notes','Contact']
function Brand(){
 return <a href="#home" aria-label="Prathamesh Jadhav home" className="brand">Prathu<span>.</span></a>
}
function Header({theme,show}:{theme:Appearance,show:()=>void}){
 const [open,setOpen]=useState(false)
 const trigger=useRef<HTMLButtonElement>(null)
 const [active,setActive]=useState('')
 const [raised,setRaised]=useState(false)
 const [showTop,setShowTop]=useState(false)
 const mast=useRef<HTMLDivElement>(null)
 const top=useRef<HTMLAnchorElement>(null)
 useEffect(sectionLinks,[])
 useEffect(()=>{
  if(!open)return
  function outside(e:PointerEvent){if(!mast.current?.contains(e.target as Node))setOpen(false)}
  document.addEventListener('pointerdown',outside)
  return ()=>document.removeEventListener('pointerdown',outside)
 },[open])
 useEffect(()=>{
  const sections=navigation.map(name=>document.getElementById(name.toLowerCase()))
  let frame=0
  function update(){
   frame=0
   const marker=Math.min(240,innerHeight*.4)
   let now=''
   sections.forEach((section,i)=>{if(section&&section.getBoundingClientRect().top<=marker)now=navigation[i]})
   if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)now='Contact'
   const ratio=progress(scrollY,document.documentElement.scrollHeight-innerHeight)
   mast.current?.style.setProperty('--read',String(ratio))
   top.current?.style.setProperty('--remaining',String(100-ratio*100))
   setShowTop(scrollY>innerHeight*.78&&scrollY+innerHeight<document.documentElement.scrollHeight-130)
   setActive(now)
   setRaised(scrollY>10)
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update)}
  const observer=new ResizeObserver(schedule)
  observer.observe(document.body)
  update()
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('resize',schedule)
  return ()=>{observer.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);cancelAnimationFrame(frame)}
 },[])
 useEffect(()=>{
  const nav=document.getElementById('nav')
  if(!nav)return
  function place(){
   const item=nav?.querySelector<HTMLElement>('a[aria-current]')
   if(!nav||!item)return
   nav.style.setProperty('--nav-x',item.offsetLeft+'px')
   nav.style.setProperty('--nav-width',item.offsetWidth+'px')
  }
  const observer=new ResizeObserver(place)
  observer.observe(nav)
  place()
  return ()=>observer.disconnect()
 },[active,open])
 return <><div ref={mast} className={'mast'+(raised?' raised':'')}><header className="wrap" onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);trigger.current?.focus()}}} onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget as Node))setOpen(false)}}>
  <div onClick={()=>setOpen(false)} className="brandWrap"><Brand/></div>
  <button ref={trigger} aria-controls="nav" aria-expanded={open} aria-label="Toggle navigation" className="icon hamburger" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
  <nav aria-label="Main" id="nav" className={open?'open':''}><a className="mobileRecruit" href="/recruiter">Recruiter mode</a>{navigation.map(n=><a key={n} aria-current={active===n?'location':undefined} onClick={()=>setOpen(false)} href={'#'+n.toLowerCase()}>{n}</a>)}</nav>
  <div className="account">
   <button className="launcher" aria-label="Open command palette" aria-haspopup="dialog" aria-keyshortcuts="Control+k Meta+k" title="Search commands and projects" onClick={()=>{setOpen(false);show()}}>
    <Search aria-hidden="true"/><kbd>{theme.mac?'⌘ K':'Ctrl K'}</kbd>
   </button>
   <Personal theme={theme}/>
   <button className="icon themeButton" onClick={()=>{setOpen(false);theme.toggle()}} aria-label={theme.dark?'Switch to light mode':'Switch to dark mode'} title={theme.dark?'Light mode':'Dark mode'}>
    <Sun aria-hidden="true"/><Moon aria-hidden="true"/>
   </button>
   <a className="githubLink" href={github} {...external} aria-label="Visit GitHub profile" title="GitHub"><Github/></a>
   <a className="recruitLink" href="/recruiter" aria-label="Recruiter mode" title="Recruiter mode"><BriefcaseBusiness/><span>Recruiter mode</span></a>
   <a className="btn primary" href={resume} download><Download/>Résumé</a></div>
 </header><div className="readingLine" aria-hidden="true"/></div>
 <a ref={top} className="returnTop" href="#home" data-show={showTop} tabIndex={showTop?0:-1} aria-hidden={!showTop} aria-label="Return to top">
 <svg aria-hidden="true" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="none" pathLength="100"/></svg><ArrowUp/>
 </a></>
}

const words=['web apps.','APIs.','interfaces.']
const intro=['Java backend and full-stack developer','Spring Boot, .NET and Node.js','C-DAC student at MET Nashik']
const stack=['React and JavaScript for browser interfaces','Java and ASP.NET Core MVC for backend services','SQL for data and Selenium for browser tests']
function Hero({openCity,dark}:{openCity:()=>void;dark:boolean}){
 const [tech,setTech]=useState(false)
 const [index,rotate]=useState(0)
 const [paused,pause]=useState(true)
 const [day,setDay]=useState(!dark)
 useEffect(()=>setDay(!dark),[dark])
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  function setPreference(){pause(media.matches)}
  setPreference();media.addEventListener('change',setPreference)
  return ()=>media.removeEventListener('change',setPreference)
 },[])
 useEffect(()=>{
  if(paused||tech)return
  const timer=setInterval(()=>{if(!document.hidden)rotate(i=>(i+1)%words.length)},4600)
  return ()=>clearInterval(timer)
 },[paused,tech])
 return <section className="wrap hero" aria-label="Introduction">
  <div className="intro"><Greeting/>
   <div className="introChoices"><div className="seg" data-tech={tech} role="group" aria-label="Introduction view">
    <button aria-pressed={!tech} onClick={()=>setTech(false)}><UserRound aria-hidden="true"/>Overview</button>
    <button aria-pressed={tech} onClick={()=>setTech(true)}><Layers aria-hidden="true"/>Tech stack</button>
   </div><button className="launchLab" aria-haspopup="dialog" onClick={()=>window.dispatchEvent(new Event('open-lab'))}><Terminal/>Developer mode</button></div>
   <h1 key={String(tech)}>{tech?<>From database<br/>to <em>browser.</em></>:<>Hi, I’m Prathamesh.<br/>I build <em key={index}>{words[index]}<svg viewBox="0 0 212 14" preserveAspectRatio="none" aria-hidden="true"><path d="M3 11Q83 -3 209 6Q99 5 7 13Z" fill="currentColor"/></svg></em></>}</h1>
   <ul className={tech?"techBullets":""} key={tech?1:0}>{(tech?stack:intro).map((t,i)=><li key={t}><span>{tech?(i===0?<Braces/>:i===1?<Server/>:<Database/>):<Check strokeWidth={3} aria-hidden="true"/>}</span>{t}</li>)}</ul>
   <div className="actions"><a className="btn primary" href={tech?'#skills':'#projects'}><span className="jump"><PanelsTopLeft aria-hidden="true"/></span>{tech?'Explore skills':'View projects'}</a>
    <a href="#contact" className="btn secondary"><Mail/>Get in touch</a></div><Assistant/>
  </div>
  <div className="heroArt">
   <img className="originalDP" aria-hidden={tech} src="/prathu-hd.webp" alt="Prathamesh’s illustrated avatar" width="1254" height="1254" fetchPriority="high"/>
   {tech&&<div className="featureCity">
    <Skyline day={day} paused={paused}/>
    <button className="icon daylight" onClick={()=>setDay(!day)} aria-label={day?'Show night scene':'Show day scene'}>{day?<Moon/>:<Sun/>}</button>
   </div>}
   <button className="icon pause" onClick={()=>pause(!paused)} aria-label={(paused?'Play ':'Pause ')+(tech?'city animation':'rotating headline')} title={paused?'Play':'Pause'}>{paused?<Play fill="currentColor"/>:<Pause fill="currentColor"/>}</button>
   {tech?<button className="credit" onClick={openCity}>Pixel City</button>:<Profile/>}
  </div>
 </section>
}
function About(){
 return <section className="wrap story" id="about">
  <div className="aboutText">
   <div><h2>About me</h2><p>I’m Prathamesh Jadhav, a 2026 Computer Science and Engineering graduate based in Nashik. I’m interested in Java backend and full-stack roles, especially work on APIs, databases and recovery from service failures.</p>
   <p>I built Minimal Reader so an essay stays available when the connection drops. In CausalOTel, I explored a harder question. How can an order service tell whether a payment went through after a timeout?</p></div>
   <div className="education"><GraduationCap/><h3>C-DAC · MET Nashik</h3><p>Post Graduate Certificate Programme in Advanced Computing</p>
    <span>August 2026 batch · In progress</span><h3>College of Engineering and Technology, Akola</h3><p>B.E. in Computer Science &amp; Engineering</p><span>Graduated in 2026</span><a href={resume} className="btn primary" download><Download/>Download résumé</a></div>
  </div>
  <Showcase/>
 </section>
}
export default function App({recruiter:initial=false}:{recruiter?:boolean}){
 const recruiter=usePortfolioView(initial)
 useEffect(installCursor,[])
 useEffect(pointerMotion,[recruiter])
 useEffect(()=>{
  if(navigator.doNotTrack==='1'||('globalPrivacyControl' in navigator&&navigator.globalPrivacyControl))return
  void fetch('/api/view?page='+(recruiter?'recruiter':'home'),{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>{})
 },[recruiter])
 const theme=useAppearance()
 const online=useConnection()
 const [lab,setLab]=useState(false)
 useEffect(()=>{
  function launch(){if(!recruiter)setLab(true)}
  window.addEventListener('open-lab',launch)
  return ()=>window.removeEventListener('open-lab',launch)
 },[recruiter])
 const [commands,setCommands]=useState(false)
 useEffect(()=>{
  if(recruiter)return
  function shortcut(event:KeyboardEvent){
   if(lab||document.querySelector('.portrait[open],.preferences[open]')||event.isComposing||event.defaultPrevented||event.altKey||event.shiftKey)return
   if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){
    event.preventDefault()
    if(!event.repeat)setCommands(open=>!open)
   }
  }
  document.addEventListener('keydown',shortcut)
  return ()=>document.removeEventListener('keydown',shortcut)
 },[recruiter,lab])
 if(recruiter)return <Recruiter theme={theme} online={online}/>
 return <div id="home">
  <a className="skip" href="#projects">Skip to projects</a>
  <Header theme={theme} show={()=>setCommands(true)}/>
  <NetworkNotice online={online}/>
  <main><Projects intro={openCity=><Hero openCity={openCity} dark={theme.dark}/>} theme={theme} commands={commands} dismiss={()=>setCommands(false)}><About/><Notes/><Contact online={online}/></Projects></main>
  <footer className="wrap">
   <AppActions/>
   <div className="footnav"><div className="footSignature"><Brand/><span>Software developer · Nashik, India</span></div><nav aria-label="Footer">{navigation.map(n=><a key={n} href={'#'+n.toLowerCase()}>{n}</a>)}</nav>
   <div className="links"><a aria-label="GitHub profile" href={github} {...external}><Github/></a><a href={linkedin} {...external} aria-label="LinkedIn profile"><Linkedin/></a><a href={'mailto:'+email} aria-label="Email Prathamesh"><Mail/></a></div></div>
   <div className="legal"><span>© 2026 Prathamesh Jadhav · Aggregate view counts only</span><span><a href="/recruiter">Recruiter profile</a> · <a href={resume} download>Résumé PDF</a></span><a href="#home" className="topLink">Back to top <ArrowUp/></a></div>
  </footer>
  {lab&&<Lab close={()=>setLab(false)}/>}
  <PrintProfile/>
 </div>
}
