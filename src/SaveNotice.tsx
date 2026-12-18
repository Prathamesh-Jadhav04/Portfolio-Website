import {useEffect,useRef,useState} from 'react'
import {Check,BookmarkMinus,X} from 'lucide-react'
import {swipeStep} from './interactions'
import type {Notice} from './feedback'

export function SaveNotice({item,title,undo,remove}:{item:Notice;title:string;undo:()=>void;remove:(serial:number)=>void}){
 const [hover,setHover]=useState(false)
 const [focused,setFocused]=useState(false)
 const [exit,leave]=useState<number|null>(null)
 const start=useRef<{x:number;y:number;t:number}|null>(null)
 useEffect(()=>{
  if(exit!==null){
   const timer=setTimeout(()=>remove(item.serial),matchMedia('(prefers-reduced-motion: reduce)').matches?0:185)
   return ()=>clearTimeout(timer)
  }
  if(hover||focused)return
  const timer=setTimeout(()=>leave(0),5500)
  return ()=>clearTimeout(timer)
 },[hover,focused,exit,item.serial,remove])
 return <div className="noticeSlot" data-exit={exit} inert={exit!==null}
  onPointerEnter={e=>setHover(e.pointerType==="mouse")} onPointerLeave={()=>setHover(false)}
  onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
  onTouchStart={e=>{
   const p=e.touches[0]
   start.current=e.touches.length===1&&p.clientX>24&&p.clientX<innerWidth-24?{x:p.clientX,y:p.clientY,t:e.timeStamp}:null
  }}
  onTouchCancel={()=>{start.current=null}}
  onTouchEnd={e=>{
   const a=start.current,p=e.changedTouches[0]
   start.current=null
   if(!a||!p||e.touches.length)return
   const step=swipeStep(p.clientX-a.x,p.clientY-a.y,e.timeStamp-a.t)
   if(step)leave(-step)
  }}>
  <div><div className="noticePill">
   {item.added?<Check aria-hidden="true"/>:<BookmarkMinus aria-hidden="true"/>}
   <span role="status"><strong>{title}</strong>{item.text}</span>
   <button aria-label={'Undo change to '+title} onClick={undo}>Undo</button>
   <button aria-label={'Dismiss notification for '+title} onClick={()=>leave(0)}><X size={16}/></button>
  </div></div>
 </div>
}
