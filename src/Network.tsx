import {useEffect,useRef,useState,type ImgHTMLAttributes} from 'react'
import {ImageOff,Wifi,WifiOff} from 'lucide-react'

export function useConnection(){
 const [online,setOnline]=useState(true)
 useEffect(()=>{
  const sync=()=>setOnline(navigator.onLine)
  sync()
  window.addEventListener('online',sync)
  window.addEventListener('offline',sync)
  return ()=>{window.removeEventListener('online',sync);window.removeEventListener('offline',sync)}
 },[])
 return online
}

export function NetworkNotice({online}:{online:boolean}){
 const [visible,show]=useState(false)
 useEffect(()=>{
  if(!online){show(true);return}
  const timer=setTimeout(()=>show(false),3000)
  return ()=>clearTimeout(timer)
 },[online])
 return <div role="status" className="networkNotice">{visible&&<span>
  {online?<><Wifi/>Back online</>:<><WifiOff/>Offline · Viewing loaded content</>}
 </span>}</div>
}

// Keep the final image geometry through loading, failures and reconnects.
export function Artwork({src,alt,...rest}:ImgHTMLAttributes<HTMLImageElement>){
 const ref=useRef<HTMLImageElement>(null)
 const [mode,setMode]=useState<'loading'|'ready'|'error'>('loading')
 const [attempt,retry]=useState(0)
 useEffect(()=>{
  const image=ref.current
  setMode(!image?.complete?'loading':image.naturalWidth?'ready':'error')
 },[src,attempt])
 useEffect(()=>{
  if(mode!=='error')return
  const reload=()=>{setMode('loading');retry(n=>n+1)}
  window.addEventListener('online',reload)
  const timer=attempt===0&&navigator.onLine?window.setTimeout(reload,2500):undefined
  return ()=>{clearTimeout(timer);window.removeEventListener('online',reload)}
 },[mode,attempt])
 return <>
  <img {...rest} ref={ref} key={attempt} src={attempt?src+'?retry='+attempt:src} alt={alt} className={'artwork '+mode}
   onLoad={()=>setMode('ready')} onError={()=>setMode('error')}/>
  {mode!=='ready'&&<span className={'skeleton '+mode} aria-hidden="true">
    {mode==='error'&&<span><ImageOff/>Preview unavailable</span>}
  </span>}
 </>
}
