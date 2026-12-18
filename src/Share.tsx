import {IconSwap} from './IconSwap'
import {confirmAction} from './feedback'
import {useState,useEffect} from 'react'
import {Check,Link2,Share2} from 'lucide-react'

export default function Share({path,label,title}:{path:string;label:string;title:string}){
 const [state,set]=useState('ready')
 const [native,enable]=useState(false)
 useEffect(()=>enable(typeof navigator.share==='function'),[])
 useEffect(()=>{
  if(state!=='copied')return
  const timer=setTimeout(()=>set('ready'),2400)
  return ()=>clearTimeout(timer)
 },[state])
 const href=()=>new URL(path,location.origin).href
 async function copy(button:HTMLButtonElement){
  try{await navigator.clipboard.writeText(href());set('copied');confirmAction(button)}
  catch{set('manual')}
 }
 async function share(){
  try{await navigator.share({title,url:href()})}
  catch(err){if((err as Error).name!=='AbortError')set('manual')}
 }
 return <>
  <button type="button" onClick={e=>copy(e.currentTarget)} aria-live="polite"><IconSwap active={state==='copied'}><Link2/><Check/></IconSwap>{state==='copied'?'Copied':label}</button>
  {native&&<button type="button" onClick={share}><Share2/>Share</button>}
  {state==='manual'&&<input autoFocus className="manualLink" readOnly aria-label="Link to copy" value={href()} onFocus={e=>e.target.select()} onClick={e=>e.currentTarget.select()}/>}
 </>
}
