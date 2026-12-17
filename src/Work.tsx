import {useState,useRef,useEffect} from 'react'
import {BookOpen,Bookmark,Contrast,Globe,Github,LayoutGrid,List,Minus,Plus,Search,ShoppingBag,Store,Users,HeartPulse,MessagesSquare,X, RotateCcw} from 'lucide-react'

const external={target:'_blank',rel:'noopener noreferrer'}
const projects=[
 {id:'reader',name:'Minimal Reader',icon:BookOpen,stage:'Web app',copy:'A reading app that remembers your place, even when your connection drops.',tags:['JavaScript','RSS','Service workers'],
 why:'I wanted to finish an essay on a patchy connection without scrolling back to find the last paragraph.',
 how:'A service worker caches the essays, artwork and latest news brief after the first visit. The browser stores reading positions, highlights and bookmarks. A separate worker collects headlines from RSS feeds.',
 decision:'The reader opens saved content offline. It waits for a connection to fetch new headlines or open a publisher’s page.',
 repo:'https://github.com/Prathamesh-Jadhav04/minimal-content-reader',demo:'https://prathu-minimal-reader.juicyguild1.chatgpt.site/'},
 {id:'canteen',name:'Smart Canteen System',icon:Store,stage:'Planning',copy:'A campus menu where students can check what’s available before walking to the counter.',tags:['React','Spring Boot','PostgreSQL'],
 why:'A short break leaves little time to stand in line, especially when a dish has already sold out.',
 how:'I mapped two views of the same menu. Staff update availability and students filter dishes before choosing where to eat. The first milestone covers accounts, menu search and staff controls.',
 decision:'The repository contains the requirements and roadmap. The menu here is an interactive concept. The proposed stack pairs a Spring Boot API with React and PostgreSQL.',
 repo:'https://github.com/SmartCanteenSystem/SmartCanteenSystem'},
 {id:'store',name:'Online Shopping Management System',icon:ShoppingBag,stage:'Course project',copy:'A storefront with customer accounts, products and order history.',tags:['ASP.NET Core MVC','EF Core','SQL'],
 why:'A customer can order several products, and each product can belong to many orders.',
 how:'I modelled customers, categories, products and orders. An order detail joins each product to its order. Registration checks user input and duplicate emails.',
 decision:'Keeping order lines separate makes it possible to track the quantity of each product in a purchase.'},
 {id:'employees',name:'Employee Management System',icon:Users,stage:'Course project',copy:'A searchable employee directory with validated profile editing.',tags:['C#','ASP.NET Core MVC','EF Core'],
 why:'Finding and updating a single record should be straightforward as a directory grows.',
 how:'I built strongly typed Razor views for listing, adding and editing employees. Query strings carry search terms. Data annotations validate contact and employment information.',
 decision:'EF Core migrations track the database structure, and a confirmation message tells the user when an edit succeeds.'},
 {id:'hospital',name:'Hospital Management System',icon:HeartPulse,stage:'Course project',copy:'An exploration of patient and staff records in a hospital.',tags:['Data modelling','Coursework'],
 why:'Hospital staff need a consistent way to look up information across departments.',
 how:'This assignment explores how patient records and staff responsibilities fit together. The example demonstrates a simple way to narrow a list by department.',
 decision:'This is a coursework illustration using fictional records. The scope is administrative, with no clinical decision-making.'},
 {id:'emotion',name:'Emotion Exchange Management System',icon:MessagesSquare,stage:'Course project',copy:'A place to explore how accounts and mood entries connect.',tags:['C#','ASP.NET Core MVC','EF Core'],
 why:'A mood entry needs a clear author, even when the same person writes many entries.',
 how:'I explored how registration, sign-in and a one-to-many database relationship could connect people to entries.',
 decision:'The example below keeps the selection in memory and clears it when you close the project.'}
]
function Reader(){
 const [saved,save]=useState(false),[dark,theme]=useState(false),[large,size]=useState(false)
 return <div className={'demo reader '+(dark?'ink':'')}>
  <div className="toolbar"><span><BookOpen/>Reader</span><div>
   <button aria-label="Larger text" aria-pressed={large} onClick={()=>size(!large)}>Aa</button>
   <button aria-label="Reading contrast" aria-pressed={dark} onClick={()=>theme(!dark)}><Contrast/></button>
   <button aria-label="Save passage" aria-pressed={saved} onClick={()=>save(!saved)}><Bookmark fill={saved?'currentColor':'none'}/></button>
  </div></div>
  <div className="paper"><small aria-live="polite">{saved?'SAMPLE BOOKMARKED':'FIELD NOTES'}</small>
  <strong>Before the city wakes</strong>
  <p style={{fontSize:large?'1.21rem':'1rem'}}>The first sound on my street is a kettle. By the time the buses arrive, the tea stall has already served half the neighbourhood.</p></div>
 </div>
}
function Canteen(){
 const menu=[['Poha','₹30'],['Masala dosa','₹55'],['Cutting chai','₹15']]
 const [staff,mode]=useState(false),[stock,setStock]=useState([true,false,true])
 return <div className="demo menu">
  <div className="toolbar"><span><Store/>Canteen</span><div>{['Student','Staff'].map((v,i)=><button key={v} aria-pressed={staff===!!i} onClick={()=>mode(!!i)}>{v}</button>)}</div></div>
  <div className="menuBody"><small>{staff?'UPDATE AVAILABILITY':'BREAKFAST MENU'}</small>
  {menu.map(([item,price],i)=><div className="dish" key={item}><strong>{item}</strong><span>{price}</span>
   {staff?<button role="switch" aria-checked={stock[i]} aria-label={item+' availability'} onClick={()=>setStock(stock.map((v,j)=>i===j?!v:v))}>{stock[i]?'In stock':'Sold out'}</button>:<span className={stock[i]?'available':''}>{stock[i]?'Available':'Sold out'}</span>}</div>)}
  </div>
 </div>
}
function Sample({id}:{id:string}){
 const [qty,setQty]=useState(1),[filter,setFilter]=useState(''),[mood,setMood]=useState('')
 if(id==='reader')return <Reader/>
 if(id==='canteen')return <Canteen/>
 if(id==='store')return <div className="sample"><span>Notebook · ₹80 each</span><button aria-label="Remove one" disabled={!qty} onClick={()=>setQty(qty-1)}><Minus/></button><span>{qty}</span><button aria-label="Add one" onClick={()=>setQty(qty+1)}><Plus/></button><strong aria-live="polite">Total ₹{80*qty}</strong></div>
 if(id==='emotion')return <div className="sample">{['Curious','Excited','Calm','Tired'].map(m=><button key={m} aria-pressed={m===mood} onClick={()=>setMood(m)}>{m}</button>)}<button aria-label="Clear selection" onClick={()=>setMood('')}><RotateCcw/></button>{mood&&<span role="status">Selected · {mood}</span>}</div>
 const staff=id==='employees'
 const rows=(staff?['Mira Sen · Software developer','Arun Roy · Designer','Nila Das · QA engineer']:['Riya Patil · Reception','Tara Bose · Radiology','Rohan Shah · Reception']).filter(v=>v.toLowerCase().includes(filter.trim().toLowerCase()))
 return <div className="records"><label><Search/><input type="search" value={filter} onChange={e=>setFilter(e.target.value)} aria-label="Filter sample records" placeholder={staff?'Search by name or role':'Search by name or department'}/></label><div aria-live="polite">{rows.length?rows.map(row=><div key={row}>{row}</div>):'No matching records'}</div></div>
}
export function Projects(){
 const [grid,setGrid]=useState(false),[current,setCurrent]=useState<number|null>(null)
 const dialog=useRef<HTMLDialogElement>(null)
 const project=current===null?null:projects[current]
 useEffect(()=>{if(current!==null){dialog.current?.showModal();dialog.current?.scrollTo(0,0);dialog.current?.querySelector<HTMLElement>("#project-title")?.focus({preventScroll:true})}},[current])
 return <section id="projects" className="section"><div className="wrap">
  <div className="eyebrow">Projects</div>
  <h2>Selected work<span>.</span></h2>
  {projects.slice(0,2).map((p,i)=><article className={'feature f'+i} key={p.id}>
    <div className="summary"><div className="label">{p.stage}</div><h3>{p.name}</h3><p>{p.copy}</p>
     <div className="tags">{p.tags.map(s=><span key={s}>{s}</span>)}</div>
     <div className="links"><button className="btn" onClick={()=>setCurrent(i)} aria-label={'Read about '+p.name}>View project</button>
     <a href={p.repo} {...external} aria-label={p.name+' on GitHub'}><Github/>GitHub</a></div>
    </div>
    <div className="showcase"><Sample id={p.id}/><div className="caption">{i?'Menu concept · Switch to Staff to change stock':'Reading sample · Try the type and theme controls'}</div></div>
   </article>)}
  <div className="subhead"><h3>Course projects</h3>
   <div className="switch" role="group" aria-label="Project layout">{[List,LayoutGrid].map((Icon,i)=><button key={i} aria-label={i?'Grid view':'List view'} aria-pressed={grid===!!i} onClick={()=>setGrid(!!i)}><Icon/></button>)}</div>
  </div>
  <div className={grid?'gallery':'listing'}>
   {projects.slice(2).map(({name,icon:Icon,copy},i)=><article key={name}>
    <button className="project-button" onClick={()=>setCurrent(i+2)} aria-label={'View details for '+name}>
     <Icon/><span><strong>{name}</strong><span>{copy}</span></span><Plus/>
    </button>
   </article>)}
  </div>
  <dialog ref={dialog} aria-labelledby="project-title" onClose={()=>setCurrent(null)} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
   {project&&<div className="modal">
    <div className="modalbar"><div className="label">{project.stage}</div><button className="icon" aria-label="Close project" onClick={()=>dialog.current?.close()}><X/></button></div>
    <div className="details">
    <h3 id="project-title" tabIndex={-1}>{project.name}</h3>
    <div className="tags">{project.tags.map(t=><span key={t}>{t}</span>)}</div>
    <h4>The problem</h4><p>{project.why}</p>
    <h4>Approach</h4><p>{project.how}</p><p>{project.decision}</p>
    <h4>Interactive example</h4>
    <Sample key={project.id} id={project.id}/>
    <p className="caption">Sample data · Changes stay in this preview.</p>
    <div className="links">
     {project.repo&&<a className="btn primary" href={project.repo} {...external}><Github/>GitHub</a>}
     {project.demo&&<a className="btn" href={project.demo} {...external}><Globe/>Reader · Sign-in required</a>}
     <button onClick={()=>setCurrent((current!+1)%projects.length)}>Next project</button>
    </div>
    </div>
   </div>}
  </dialog>
 </div></section>
}
