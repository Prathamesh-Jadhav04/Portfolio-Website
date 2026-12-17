import {readPair} from './discovery'
import Share from './Share'
import {useEffect,useRef,useState} from 'react'
import {Award,BookOpen,CalendarDays,Check,ChevronDown,Columns2,Github,GraduationCap,Layers,Network,SquareCode} from 'lucide-react'
import {featured,type Project} from './Catalog'
import {projects} from './projects'
import {external,github} from './links'
import Architecture from './Architecture'
import Calendar from './Calendar'
import {evidence} from './Studies'

const sections=[
 ['skills','Skill matrix',Layers],['architecture','Architecture',Network],['compare','Compare',Columns2],
 ['contributions','GitHub heatmap',CalendarDays],['certifications','Training',Award]
] as const
const getProject=(id:string)=>projects.find(p=>p.id===id)!
const designs=featured.map(getProject)
const choices=[...designs,...projects.filter(p=>!featured.includes(p.id)).sort((a,b)=>a.name.localeCompare(b.name))]
const projectHref=(id:string)=>'/?project='+id+'#projects'
const sourceHref=(path:string)=>path.startsWith('https:')?path:github+'/'+path
const groups=[
 ['Languages',['Java','Python','JavaScript','TypeScript','C#','C++']],
 ['Web',['Spring Boot','React','Next.js','ASP.NET Core MVC','Node.js','Express','Flask']],
 ['Data',['SQL','MongoDB','Supabase','EF Core','HNSW']],
 ['Testing & tools',['Selenium','TestNG','OpenTelemetry','Service workers','GitHub Actions']]
] as const

function Links({project:p}:{project:Project}){
 return <div className="proofLinks">
  <a href={projectHref(p.id)}><BookOpen/>{featured.includes(p.id)?'Case study':'Project details'}</a>
  {p.repo&&<a href={p.repo} {...external}><Github/>Repository</a>}
 </div>
}
function Matrix(){
 const [skill,choose]=useState('Java')
 const proof=useRef<HTMLDivElement>(null)
 function select(tag:string){
  choose(tag)
  requestAnimationFrame(()=>{
   const box=proof.current
   if(box&&box.getBoundingClientRect().top>innerHeight-180)box.scrollIntoView({block:'center'})
  })
 }
 const matches=choices.filter(p=>p.stage!=='Planning'&&p.stage!=='Training starter'&&(p.tags.includes(skill)||(skill==='GitHub Actions'&&p.id==='reader')))
 return <div className="matrix">
  <div className="skillPicker">
   {groups.map(([category,tags])=><div key={category}>
    <h3>{category}</h3>
    <div>{tags.map(tag=><button key={tag} aria-pressed={skill===tag} onClick={()=>select(tag)}>{tag}</button>)}</div>
   </div>)}
  </div>
  <div ref={proof} className="skillProof">
   <div role="status"><h3>{skill}</h3>{skill==='C++'?<span>Coursework</span>:<span>{matches.length} {matches.length===1?'project':'projects'}</span>}</div>
   <ul key={skill}>{skill==='C++'&&<li><GraduationCap/><div><h4>C-DAC · MET Nashik</h4><p>Programming in C++ and data structures as part of my Advanced Computing coursework.</p></div></li>}{matches.map(p=>{
    const Icon=p.icon
    return <li key={p.id}><Icon aria-hidden="true"/><div>
     <h4>{p.name}</h4>
     <p>{skill==='GitHub Actions'?'Automated tests check RSS parsing and backup validation.':p.copy}</p>
     <Links project={p}/>
    </div></li>
   })}</ul>
  </div>
 </div>
}
function Pick({label,value,onChange,entries=choices,exclude}:{label:string;value:string;onChange:(id:string)=>void;entries?:Project[];exclude?:string}){
 return <label className="projectPick">{label}<span>
  <select value={value} onChange={e=>onChange(e.target.value)}>
   {entries.map(p=><option key={p.id} value={p.id} disabled={p.id===exclude}>{p.name}</option>)}
  </select><ChevronDown aria-hidden="true"/>
 </span></label>
}
function Designs(){
 const [id,pick]=useState('causal')
 const p=getProject(id)
 return <div className="designs">
  <div>
   <Pick label="Explore a system" value={id} entries={designs} onChange={pick}/>
   <h3>{evidence[id].title}</h3>
   <p>{p.how}</p>
   <div className="proofLinks">{evidence[id].refs.map(([label,path])=><a key={label} href={sourceHref(path)} {...external}><SquareCode/>{label}</a>)}</div>
   <a href={projectHref(id)} className="btn primary">Read case study</a>
  </div>
  <Architecture key={id} id={id}/>
 </div>
}
function Comparison(){
 const [[left,right],setPair]=useState(()=>readPair(new URLSearchParams(location.search).get('pair')))
 useEffect(()=>{
  function sync(){setPair(readPair(new URLSearchParams(location.search).get('pair')))}
  window.addEventListener('popstate',sync)
  window.addEventListener('hashchange',sync)
  return ()=>{window.removeEventListener('popstate',sync);window.removeEventListener('hashchange',sync)}
 },[])
 function change(a:string,b:string){
  const u=new URL(location.href)
  u.searchParams.set('pair',[a,b].join(','))
  history.replaceState(history.state,'',u)
  setPair([a,b])
 }
 const pair=[getProject(left),getProject(right)]
 const shared=pair[0].tags.filter(t=>pair[1].tags.includes(t))
 return <div className="comparison">
  <div className="comparePick">
   <Pick label="First project" value={left} onChange={id=>change(id,right)} exclude={right}/>
   <Pick label="Second project" value={right} onChange={id=>change(left,id)} exclude={left}/>
  </div>
  <div className="projectTools">
   <button onClick={()=>change(right,left)}>Swap projects</button>
   <Share key={left+','+right} path={'/?pair='+encodeURIComponent(left+','+right)+'#compare'} label="Copy comparison" title={pair.map(p=>p.name).join(' vs ')}/>
  </div>
  <div className="compareSummary" role="status">{shared.length?'Shared technologies · '+shared.join(' · '):'No shared technology tags'}</div>
  <div className="compareContent">
   {pair.map(p=><div key={p.id}><h3>{p.name}</h3><small>{p.stage}</small><p>{p.copy}</p></div>)}
   {pair.map(p=><div key={p.id+'stack'}><h4>{p.stage==='Planning'?'Proposed stack':'Stack'}</h4><div className="stackList">{p.tags.map(tag=><span key={tag} className={shared.includes(tag)?'common':''}>{shared.includes(tag)&&<Check/>}{tag}</span>)}</div></div>)}
   {pair.map(p=><div key={p.id+'approach'}><h4>Approach</h4><p>{p.how}</p></div>)}
   {pair.map(p=><div key={p.id+'decision'}><h4>{featured.includes(p.id)?'Trade-off':'Project notes'}</h4><p>{p.decision}</p></div>)}
   {pair.map(p=><Links key={p.id+'links'} project={p}/>)}
  </div>
 </div>
}
function Credentials(){
 return <div className="credentials">
  {/* Add completed credentials here once the issuer and verification links are available. */}
  <h3>Training &amp; coursework</h3>
  <ul>
   <li><GraduationCap/><div><h4>Advanced Computing · PGCP-AC</h4><p>C-DAC at MET Nashik · August 2026 batch</p><div className="proofLinks"><a href={projectHref('cdac')}>Java coursework</a></div></div><span>In progress</span></li>
   <li><SquareCode/><div><h4>Midas Core</h4><p>J.P. Morgan on Forage · Java and Spring Boot starter project</p><div className="proofLinks"><a {...external} href={getProject('midas').repo}><Github/>Training repository</a></div></div><span>Practice</span></li>
  </ul>
 </div>
}
export default function Showcase(){
 const [active,set]=useState('skills')
 useEffect(()=>{
  function sync(){
   const id=location.hash.slice(1)
   if(sections.some(([key])=>key===id))set(id)
  }
  sync()
  const first=location.hash.slice(1)
  const frame=requestAnimationFrame(()=>{
   if(sections.some(([key])=>key===first))document.getElementById(first)?.scrollIntoView({behavior:'instant'})
  })
  window.addEventListener('hashchange',sync)
  window.addEventListener('popstate',sync)
  return ()=>{cancelAnimationFrame(frame);window.removeEventListener('hashchange',sync);window.removeEventListener('popstate',sync)}
 },[])
 return <section className="showcase" id="skills" aria-label="Technical skills">
  {sections.slice(1).map(([id])=><span className="proofAnchor" key={id} id={id}/>)}
  <h2>Technical skills</h2>
  <nav className="proofTabs" aria-label="Technical showcase">
   {sections.map(([id,label,Icon])=><a key={id} href={'#'+id} aria-current={active===id?'location':undefined} onClick={()=>set(id)}><Icon/>{label}</a>)}
  </nav>
  <div className="proofPanel" key={active}>
   {active==='skills'?<Matrix/>:active==='architecture'?<Designs/>:active==='compare'?<Comparison/>:active==='contributions'?<Calendar/>:<Credentials/>}
  </div>
 </section>
}
