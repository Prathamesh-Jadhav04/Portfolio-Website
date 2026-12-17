import {useEffect,useRef,useState} from 'react'
import {Check,Download,Github,Mail,Menu,X,Pause,Play,CodeXml,Layers,Database,Wrench,MapPin,GraduationCap} from 'lucide-react'
import {useAppearance,type Appearance} from './appearance'
import {Moon,Sun,Search} from 'lucide-react'
import Contact from './Contact'
import {Projects} from './Work'
import {external,github,resume} from './links'

const navigation=['Projects','About','Skills','Contact']
const skills=[
 {label:'Programming',icon:CodeXml,items:'Java, C++, C#, JavaScript and data structures'},
 {label:'Web development',icon:Layers,items:'HTML, CSS, React, Node.js, Express and ASP.NET Core MVC'},
 {label:'Databases',icon:Database,items:'SQL, relational modelling and Entity Framework Core'},
 {label:'Testing & tools',icon:Wrench,items:'Selenium, TestNG, Git and GitHub'}
]
function Brand(){
 return <a href="#home" aria-label="Prathamesh Jadhav home" className="brand">Prathu<span>.</span></a>
}
function Header({theme,show}:{theme:Appearance,show:()=>void}){
 const [open,setOpen]=useState(false)
 const trigger=useRef<HTMLButtonElement>(null)
 return <header className="wrap" onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);trigger.current?.focus()}}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setOpen(false)}}>
  <Brand/>
  <button ref={trigger} aria-controls="nav" aria-expanded={open} aria-label="Toggle navigation" className="icon hamburger" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
  <nav aria-label="Main" id="nav" className={open?'open':''}>{navigation.map(n=><a key={n} onClick={()=>setOpen(false)} href={'#'+n.toLowerCase()}>{n}</a>)}</nav>
  <div className="account">
   <button className="launcher" aria-label="Open command palette" aria-haspopup="dialog" aria-keyshortcuts="Control+k Meta+k" title="Search commands and projects" onClick={()=>{setOpen(false);show()}}>
    <Search aria-hidden="true"/><kbd>{theme.mac?'⌘ K':'Ctrl K'}</kbd>
   </button>
   <button className="icon themeButton" onClick={()=>{setOpen(false);theme.toggle()}} aria-label={theme.dark?'Switch to light mode':'Switch to dark mode'} title={theme.dark?'Light mode':'Dark mode'}>
    <Sun aria-hidden="true"/><Moon aria-hidden="true"/>
   </button>
   <a className="githubLink" href={github} {...external} aria-label="Visit GitHub profile"><Github/><span>GitHub</span></a>
   <a className="btn primary" href={resume} download><Download/>Résumé</a></div>
 </header>
}

const words=['web apps.','APIs.','interfaces.']
const intro=['Software developer based in Nashik, India','Studying Advanced Computing at C-DAC, MET Nashik','Working with Java, .NET and JavaScript']
const stack=['React and JavaScript for browser interfaces','Java and ASP.NET Core MVC for backend services','SQL for data and Selenium for browser tests']
function Hero(){
 const [tech,setTech]=useState(false)
 const [index,rotate]=useState(0)
 const [paused,pause]=useState(true)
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
  <div className="intro">
   <div className="seg" role="group" aria-label="Introduction view">
    <button aria-pressed={!tech} onClick={()=>setTech(false)}>Overview</button>
    <button aria-pressed={tech} onClick={()=>setTech(true)}>Tech stack</button>
   </div>
   <h1>{tech?<>From database<br/>to <em>browser.</em></>:<>Hi, I’m Prathamesh.<br/>I build <em key={index}>{words[index]}</em></>}</h1>
   <ul>{(tech?stack:intro).map(t=><li key={t}><span><Check strokeWidth={3} aria-hidden="true"/></span>{t}</li>)}</ul>
   <div className="actions"><a className="btn primary" href={tech?'#skills':'#projects'}>{tech?<CodeXml/>:null}{tech?'Explore skills':'View projects'}</a>
    <a href="#contact" className="btn secondary"><Mail/>Get in touch</a></div>
  </div>
  <div className="heroArt">
   <img src="/studio.webp" alt="An illustrated developer in a purple hoodie working at a laptop" width="1536" height="1024" fetchPriority="high"/>
   {!tech&&<button className="icon pause" onClick={()=>pause(!paused)} aria-label={paused?'Play rotating headline':'Pause rotating headline'} title={paused?'Play rotating headline':'Pause rotating headline'}>{paused?<Play fill="currentColor"/>:<Pause fill="currentColor"/>}</button>}
   <a className="credit" href="#about"><span className="avatar" aria-hidden="true"/>Prathamesh Jadhav</a>
  </div>
 </section>
}
function About(){
 return <section className="wrap story" id="about">
  <div className="aboutText">
   <div><h2>About me</h2><p>I’m Prathamesh Jadhav, a software developer in Nashik. I like working on both sides of a web app, from the database schema to the controls someone taps on a phone.</p>
   <p>I built Minimal Reader so an essay stays available when the connection drops. My next project, Smart Canteen, will let students check what’s in stock before joining the lunch queue.</p></div>
   <div className="education"><GraduationCap/><h3>C-DAC · MET Nashik</h3><p>Post Graduate Certificate Programme in Advanced Computing</p>
    <span>August 2026 batch · In progress</span><a href={resume} className="btn primary" download><Download/>Download résumé</a></div>
  </div>
  <div id="skills"><h2>Technical skills</h2><div className="skillGrid">
   {skills.map(({icon:Icon,label,items})=><div key={label}><Icon aria-hidden="true"/><h3>{label}</h3><p>{items}</p></div>)}
  </div></div>
 </section>
}
export default function App(){
 const theme=useAppearance()
 const [commands,setCommands]=useState(false)
 useEffect(()=>{
  function shortcut(event:KeyboardEvent){
   if(event.isComposing||event.defaultPrevented||event.altKey||event.shiftKey)return
   if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){
    event.preventDefault()
    if(!event.repeat)setCommands(open=>!open)
   }
  }
  document.addEventListener('keydown',shortcut)
  return ()=>document.removeEventListener('keydown',shortcut)
 },[])
 return <div id="home">
  <a className="skip" href="#projects">Skip to projects</a>
  <Header theme={theme} show={()=>setCommands(true)}/>
  <main><Hero/><Projects theme={theme} commands={commands} dismiss={()=>setCommands(false)}><About/><Contact/></Projects></main>
  <footer className="wrap">
   <div className="footnav"><Brand/><nav aria-label="Footer">{navigation.map(n=><a key={n} href={'#'+n.toLowerCase()}>{n}</a>)}</nav>
   <div className="links"><a aria-label="GitHub profile" href={github} {...external}><Github/></a><a href="#contact" aria-label="Message me"><Mail/></a></div></div>
   <div className="legal"><span>© 2026 Prathamesh Jadhav</span><span><MapPin/>Nashik, India</span><a href="#home">Back to top</a></div>
  </footer>
 </div>
}
