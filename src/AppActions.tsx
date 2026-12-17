import {useEffect,useState} from 'react'
import {Download,RefreshCw} from 'lucide-react'

type InstallEvent=Event&{prompt:()=>Promise<unknown>}
let pending:InstallEvent|null=null
if(typeof window!=='undefined'){
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault()
  pending=event as InstallEvent
  window.dispatchEvent(new Event('pj-install-ready'))
 })
 window.addEventListener('appinstalled',()=>{
  pending=null
  window.dispatchEvent(new Event('pj-install-ready'))
 })
}
export default function AppActions(){
 const [install,offer]=useState(false)
 const [update,show]=useState(false)
 const [warn,confirmReload]=useState(false)
 useEffect(()=>{
  function sync(){offer(!!pending&&!matchMedia('(display-mode: standalone)').matches)}
  sync()
  window.addEventListener('pj-install-ready',sync)
  const sw=navigator.serviceWorker
  let controlled=!!sw?.controller
  function changed(){
   if(controlled)show(true)
   controlled=true
  }
  sw?.addEventListener('controllerchange',changed)
  return ()=>{
   window.removeEventListener('pj-install-ready',sync)
   sw?.removeEventListener('controllerchange',changed)
  }
 },[])
 if(!install&&!update)return null
 function refresh(){
  const dirty=Array.from(document.querySelectorAll<HTMLInputElement|HTMLTextAreaElement>('form input[name=name],form input[name=email],form textarea')).some(field=>field.value)
  if(dirty&&!warn){confirmReload(true);return}
  location.reload()
 }
 return <div className="projectTools appActions">
  {install&&<button onClick={async()=>{
   const event=pending
   pending=null
   offer(false)
   try{await event?.prompt()}catch{/* Browsers may withdraw the prompt. */}
  }}><Download/>Install portfolio</button>}
  {update&&<><span role="status">{warn?'Reloading will clear your unsent contact form.':'A newer version is available.'}</span>
   <button onClick={refresh}><RefreshCw/>{warn?'Discard draft and reload':'Reload'}</button>
   <button onClick={()=>{show(false);confirmReload(false)}}>Later</button></>}
 </div>
}
