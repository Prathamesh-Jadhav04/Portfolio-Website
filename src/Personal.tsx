import {useEffect,useRef,useState} from 'react'
import {MousePointer2,Check,Palette,Volume2,VolumeX,Expand,ZoomIn,ZoomOut,X,MapPin,ArrowUpRight} from 'lucide-react'
import {colors,colorFrom,audioSettings,volumeValue,chime,greeting,type Color} from './preferences'
import {projects} from './projects'
import {featured} from './Catalog'
import {github,external} from './links'
import type {Appearance} from './appearance'
function store(key:string,value:string){
 try{localStorage.setItem(key,value)}catch{}
}
function read(key:string){
 try{return localStorage.getItem(key)||''}catch{return ''}
}
export function Personal({theme}:{theme:Appearance}){
 const box=useRef<HTMLDialogElement>(null)
 const [color,set]=useState<Color>('Rose'),[sound,enable]=useState(false),[name,edit]=useState(''),[hello,greet]=useState('')
 const [volume,adjust]=useState(35)
 const [cursor,setCursor]=useState(true)
 function toggleCursor(on:boolean){
  setCursor(on)
  store('pj-cursor',on?'on':'off')
  window.dispatchEvent(new CustomEvent('pj-cursor',{detail:on}))
 }
 function accent(next:Color){document.documentElement.dataset.accent=next;set(next)}
 useEffect(()=>{
  function sync(){const v=volumeValue(read("pj-volume"));adjust(v);audioSettings(read("pj-sound")==="on",v);setCursor(read('pj-cursor')!=='off');accent(colorFrom(read('pj-accent')));enable(read('pj-sound')==='on');edit(read('pj-visitor').slice(0,24))}
  function open(){greet(greeting(new Date().getHours()));box.current?.showModal()}
  sync()
  window.addEventListener('storage',sync)
  window.addEventListener('personalize',open)
  return ()=>{window.removeEventListener('storage',sync);window.removeEventListener('personalize',open)}
 },[])
 useEffect(()=>{
  if(!sound)return
  function click(e:MouseEvent){
   if(e.isTrusted&&e.target instanceof Element&&e.target.closest('.bookmark,.mast nav a,.skillPicker button,.scopes button,.layout button,.launchLab,.swatches button,.projectTools button'))chime()
  }
  document.addEventListener('click',click)
  return ()=>document.removeEventListener('click',click)
 },[sound])
 return <>
 <button className="icon customize" aria-label="Personalize portfolio" title="Personalize portfolio" aria-haspopup="dialog" onClick={()=>window.dispatchEvent(new Event('personalize'))}><Palette/></button>
 <dialog ref={box} className="preferences" aria-labelledby="prefLabel">
 <div className="prefTitle"><h2 id="prefLabel">Personalize</h2><button className="icon" aria-label="Close preferences" onClick={()=>box.current?.close()}><X/></button></div>
 <p>{hello}{name.trim()?', '+name.trim():''}. Choose how the portfolio looks and sounds.</p>
 <fieldset><legend>Appearance</legend><div className="modes">
 {['Device','Light','Dark'].map((label,i)=><button key={label} aria-pressed={i===0?!theme.manual:theme.manual&&theme.dark===(i===2)} onClick={()=>{
  if(!i)theme.reset()
  else theme.choose(i===2?'dark':'light')
 }}>{label}</button>)}</div></fieldset>
 <fieldset><legend>Accent color</legend><div className="swatches">{colors.map(c=><button key={c} data-swatch={c} aria-pressed={color===c} onClick={()=>{accent(c);store('pj-accent',c)}}><i>{color===c&&<Check/>}</i>{c}</button>)}</div></fieldset>
 <label className="visitor">First name for your greeting
 <input placeholder="Optional" maxLength={24} autoComplete="off" value={name} onChange={e=>{edit(e.target.value);store('pj-visitor',e.target.value)}}/></label>
 <button className="soundToggle cursorToggle" role="switch" aria-checked={cursor} onClick={()=>toggleCursor(!cursor)}><MousePointer2/>Custom cursor<span>{cursor?'On':'Off'}</span></button>
 <button className="soundToggle" role="switch" aria-checked={sound} onClick={()=>{audioSettings(!sound,volume);if(!sound)chime(true);store('pj-sound',sound?'off':'on');enable(!sound)}}>{sound?<Volume2/>:<VolumeX/>}Interface sounds<span>{sound?'On':'Off'}</span></button>
 <div className="volumeRow"><label htmlFor="pj-volume">Volume · {volume}%</label>
 <input type="range" id="pj-volume" min="0" max="100" value={volume} onChange={e=>{const v=volumeValue(e.target.value);adjust(v);audioSettings(sound,v);store('pj-volume',String(v))}}/>
 <button type="button" disabled={!sound||!volume} onClick={()=>chime(true)}>Test splash</button></div>
 <small>Preferences stay in this browser when storage is available.</small>
 <div className="prefTitle"><button onClick={()=>{accent('Rose');toggleCursor(true);audioSettings(false,35);adjust(35);store('pj-volume','35');enable(false);edit('');store('pj-accent','Rose');store('pj-sound','off');store('pj-visitor','');theme.reset()}}>Reset defaults</button>
 <button className="btn primary" onClick={()=>box.current?.close()}>Done</button></div>
 </dialog></>
}
export function Greeting(){
 const [name,set]=useState('')
 useEffect(()=>{
  const sync=()=>set(read('pj-visitor').trim().slice(0,24))
  sync()
  window.addEventListener('storage',sync)
  document.addEventListener('close',sync,true)
  return ()=>{window.removeEventListener('storage',sync);document.removeEventListener('close',sync,true)}
 },[])
 return name?<p className="hello">{greeting(new Date().getHours())}, {name}.</p>:null
}
function Counter({count}:{count:number}){
 return <b className="reels"><span className="sr-only">{count}</span>
  {String(count).split('').map((n,i)=><span key={i} aria-hidden="true">
   <span style={{animationDelay:i*45+'ms'}}>{[3,2,1,0].map(offset=>
    <span key={offset}>{(Number(n)+10-offset)%10}</span>)}</span>
  </span>)}
 </b>
}
export function Profile(){
 const box=useRef<HTMLDialogElement>(null)
 const [open,show]=useState(false),[zoom,change]=useState(false)
 function close(){box.current?.close()}
 return <>
 <button className="profileOpen" aria-haspopup="dialog" aria-label="View profile card" onClick={()=>{show(true);box.current?.showModal()}}><Expand/><span>View profile</span></button>
 <dialog ref={box} className="portrait" aria-label="Prathamesh Jadhav profile" onClose={()=>{show(false);change(false)}}>
 {open&&<>
 <button className="icon portraitClose" aria-label="Close profile" onClick={close}><X/></button>
 <button className="portraitImage" aria-pressed={zoom} aria-label="Zoom portrait" onClick={()=>change(!zoom)}><img width="1254" height="1254" src="/prathu-hd.webp" alt="Prathamesh’s illustrated avatar"/>{zoom?<ZoomOut/>:<ZoomIn/>}</button>
 <div className="portraitCopy"><h2>Prathamesh Jadhav</h2><p><MapPin/> Nashik, India · Software developer</p>
 <div className="portraitStats"><a href="#projects" onClick={close}><Counter count={projects.length}/>Projects</a><a href="/?scope=Case+studies#projects" onClick={close}><Counter count={featured.length}/>Case studies</a></div>
 <a className="btn primary" href={github} {...external}>GitHub profile <ArrowUpRight/></a>
 </div></>}
 </dialog></>
}
