import {useState} from 'react'
import {Bookmark,Check,Link2} from 'lucide-react'

export default function ProjectTools({id,marked,toggle}:{id:string,marked:boolean,toggle:()=>void}){
 const [state,set]=useState<'ready'|'copied'|'manual'>('ready')
 const url=new URL('/',location.origin)
 url.searchParams.set('project',id)
 url.hash='projects'
 async function copy(){
  try{await navigator.clipboard.writeText(url.href);set('copied')}
  catch{set('manual')}
 }
 return <>
  <div className="projectTools">
   <button aria-pressed={marked} onClick={toggle}><Bookmark fill={marked?'currentColor':'none'}/>{marked?'Saved':'Save'}</button>
   <button onClick={copy} aria-live="polite">{state==='copied'?<><Check/>Copied</>:<><Link2/>Copy link</>}</button>
  </div>
  {state==='manual'&&<input className="manualLink" readOnly aria-label="Project link to copy" value={url.href} onFocus={e=>e.target.select()} onClick={e=>e.currentTarget.select()}/>}
 </>
}
