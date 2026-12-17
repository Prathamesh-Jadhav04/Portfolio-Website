import {useState,useEffect,useRef,type FormEvent} from 'react'
import {Download,Github,Moon,Sun,Menu,X,Send,Check,Copy,CodeXml,Layers,Database,Wrench,Mail,Share2,MapPin,Pause,Play,Mouse,FolderOpen,Volume2,VolumeX,GraduationCap} from 'lucide-react'
import Skyline from './Skyline'
import {Projects} from './Work'
const github="https://github.com/Prathamesh-Jadhav04"
const resume="/Prathamesh-Jadhav-Resume.pdf"
const nav=['Home','Projects','About','Skills','Contact']
const skills=[
 {label:'Programming',icon:CodeXml,items:['Java','Advanced Java','C++','C#','JavaScript','Data structures & algorithms']},
 {label:'Web development',icon:Layers,items:['HTML','CSS','Node.js','Express.js','ASP.NET Core MVC']},
 {label:'Data access',icon:Database,items:['SQL','Entity Framework Core']},
 {label:'Testing & tools',icon:Wrench,items:['Selenium','TestNG','Git','GitHub']}
]
const external={target:'_blank',rel:'noopener noreferrer'}
function Clock({paused}:{paused:boolean}){
 const [time,setTime]=useState('')
 useEffect(()=>{
  const fmt=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:true})
  function update(){setTime(fmt.format(new Date()))}
  update()
  if(!paused){const id=setInterval(update,10000);return ()=>clearInterval(id)}
 },[paused])
 return <div className="clock"><MapPin/>Nashik, India <span>·</span><time>{time}</time></div>
}

function Sound(){
 const [playing,setPlaying]=useState(false)
 const stop=useRef(()=>{})
 useEffect(()=>()=>stop.current(),[])
 function toggle(){
  if(playing){stop.current();setPlaying(false);return}
  const ctx=new AudioContext();void ctx.resume()
  const output=ctx.createGain()
  output.gain.value=.05;output.connect(ctx.destination)
  let bar=0
  function chord(){
   const notes=[[48,55,62,64],[45,52,59,60],[41,48,55,57],[43,50,57,62]][bar++%4]
   notes.forEach((n,i)=>{
    const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+.02+i*.19
    o.type=i===3?'triangle':'sine'
    o.frequency.value=440*2**((n-69)/12)
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(i===3?.22:.46,t+.42)
    g.gain.exponentialRampToValueAtTime(.001,t+5.8)
    o.connect(g);g.connect(output);o.start(t);o.stop(t+6)
   })
  }
  chord();const loop=window.setInterval(chord,3800)
  stop.current=()=>{clearInterval(loop);output.gain.setTargetAtTime(0,ctx.currentTime,.045);window.setTimeout(()=>ctx.close(),250)}
  setPlaying(true)
 }
 return <button className="sound" aria-label={playing?'Turn off sound':'Turn on sound'} aria-pressed={playing} onClick={toggle}>{playing?<Volume2/>:<VolumeX/>}Sound {playing?'on':'off'}</button>
}

function Header({day,toggle}:{day:boolean;toggle:()=>void}){
 const [open,setOpen]=useState(false),[active,setActive]=useState('Home'),[scrolled,setScrolled]=useState(false)
 const menuButton=useRef<HTMLButtonElement>(null)
 useEffect(()=>{
  function sync(){
   setScrolled(scrollY>30)
   const value=nav.filter(n=>(document.getElementById(n.toLowerCase())?.getBoundingClientRect().top??Infinity)<innerHeight*.32).at(-1)
   setActive(scrollY+innerHeight>=document.documentElement.scrollHeight-2?'Contact':value||'Home')
  }
  function close(e:KeyboardEvent){if(e.key==='Escape'&&open){setOpen(false);menuButton.current?.focus()}}
  sync();window.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync);window.addEventListener('keydown',close)
  return ()=>{window.removeEventListener('scroll',sync);window.removeEventListener('resize',sync);window.removeEventListener('keydown',close)}
 },[open])
 return <header className={scrolled||open?'solid':''} onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget as Node))setOpen(false)}}>
  <div className="wide topbar">
   <a href="#home" aria-label="Prathamesh Jadhav home" className="brand" onClick={()=>setOpen(false)}>PJ<span>.</span></a>
   <nav className={open?'opened':''} aria-label="Main navigation" id="nav">{nav.map(n=><a key={n} href={'#'+n.toLowerCase()} aria-current={active===n?'location':undefined} onClick={()=>setOpen(false)}>{n}</a>)}</nav>
   <div className="tools">
    <a className="icon github" href={github} {...external} aria-label="GitHub profile" title="GitHub"><Github/></a>
    <button className="icon" aria-label={day?'Switch to night':'Switch to day'} title={day?'Night mode':'Day mode'} onClick={toggle}>{day?<Moon/>:<Sun/>}</button>
    <a className="btn resume" href={resume} download><Download/>Résumé</a>
    <button ref={menuButton} className="icon burger" aria-controls="nav" aria-expanded={open} aria-label="Toggle menu" onClick={()=>{setOpen(!open);if(!open)requestAnimationFrame(()=>document.querySelector<HTMLAnchorElement>("#nav a")?.focus({preventScroll:true}))}}>{open?<X/>:<Menu/>}</button>
   </div>
  </div>
  {open&&<div className="scrim" onClick={()=>setOpen(false)}/>}
 </header>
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
  <div className="eyebrow">Contact</div>
  <div className="split">
   <div><h2>Let’s talk<span>.</span></h2>
    <p>Hiring for a developer role or curious about a project? Send me a message and include the best email for a reply.</p>
    <div className="links">
     <a href={github} {...external}><Github/>GitHub</a>
     <button aria-live="polite" onClick={share}>{copied?<Copy/>:<Share2/>}{copied||'Share portfolio'}</button>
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
 const [day,setDay]=useState(false),[paused,pause]=useState(true)
 useEffect(()=>{
  const pref=matchMedia('(prefers-reduced-motion: reduce)')
  const read=()=>{
   let saved:string|null=null
   try{saved=localStorage.getItem('pj-motion')}catch{}
   pause(pref.matches||saved==='off')
  }
  read();setDay(document.documentElement.classList.contains('light'))
  pref.addEventListener('change',read)
  return ()=>pref.removeEventListener('change',read)
 },[])
 function changeDay(){
  const next=document.documentElement.classList.toggle('light')
  setDay(next)
  try{localStorage.setItem('pj-pixel-theme',next?'light':'dark')}catch{}
 }
 function changeMotion(){
  pause(!paused)
  try{localStorage.setItem('pj-motion',paused?'on':'off')}catch{}
 }
 return <>
 <a className="skip" href="#projects">Skip to projects</a>
 <Header day={day} toggle={changeDay}/>
 <main>
 <section id="home" className={paused?'hero paused':'hero'}>
  <Skyline day={day} paused={paused}/>
  <div className="hero-copy">
   <div className="role"><i/>Software Developer<i/></div>
   <h1>Prathamesh <span>Jadhav</span></h1>
   <p>I build web apps with Java, .NET and JavaScript.</p>
   <div className="actions">
    <a className="btn primary" href="#projects"><FolderOpen/>View projects</a>
    <a className="btn" href="#contact"><Mail/>Get in touch</a>
   </div>
  </div>
  <div className="wide status">
   <Clock paused={paused}/>
   <a className="scroll" href="#projects"><Mouse/>Scroll</a>
   <div className="soundbar"><Sound/><button className="icon" aria-label={paused?'Play animation':'Pause animation'} title={paused?'Play animation':'Pause animation'} onClick={changeMotion}>{paused?<Play/>:<Pause/>}</button></div>
  </div>
 </section>
 <Projects/>
 <section id="about" className="section"><div className="wrap">
  <div className="eyebrow">About me</div>
  <div className="split">
   <div><h2>Hi, I’m Prathu<span>.</span></h2>
    <p>I’m Prathamesh Jadhav, a software developer based in Nashik, India. I like working on both sides of a web app, from the database schema to the controls someone taps on a phone.</p>
    <p>Between classes, two small frustrations gave me project ideas. A lost connection led to Minimal Reader’s offline mode. A long lunch queue got me planning Smart Canteen.</p>
   </div>
   <div className="education"><GraduationCap/><h3>C-DAC · MET Nashik</h3><p>Post Graduate Certificate Programme in Advanced Computing</p><div className="label">August 2026 batch · In progress</div><a href={resume} download className="btn"><Download/>Download résumé</a></div>
  </div>
  <div id="skills">
   <h3>Technical skills</h3>
   <div className="skills">{skills.map(({label,items,icon:Icon})=><div key={label}><h4><Icon/>{label}</h4><p>{items.join(' · ')}</p></div>)}</div>
  </div>
 </div></section>
 <Contact/>
 </main>
 <div className="last-scene" aria-hidden="true"><Skyline day={day} paused={true}/></div>
 <footer><div className="wide endline">
  <a className="brand" aria-label="Back to beginning" href="#home">PJ<span>.</span></a>
  <span>© 2026 Prathamesh Jadhav</span>
  <a href="#home">Back to top</a>
 </div></footer>
 </>
}
