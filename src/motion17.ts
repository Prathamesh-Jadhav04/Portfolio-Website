// The preview arrow follows the pointer within the thumbnail.
const clamp=(n:number,limit:number)=>Math.max(-limit,Math.min(limit,n))
export function magneticOffset(x:number,y:number,width:number,height:number){
 return [clamp((x-width/2)*.085,6),clamp((y-height/2)*.15,3)]
}
export function arrowOffset(x:number,y:number,width:number,height:number){
 const edge=(n:number,size:number)=>Math.min(Math.max(26,n),Math.max(26,size-26))
 return [edge(x+19,width)-(width-33),edge(y-19,height)-33]
}
export function pointerMotion(){
 const fine=matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
 const selector='.actions .btn,.account .btn,.education .btn,.expandProjects .btn,.cvContact .btn,.cvEnd .btn,.results:not(.list) .shot .thumb'
 let current:HTMLElement|null=null,rect:DOMRect|undefined,frame=0,x=0,y=0
 function reset(){
  if(frame)cancelAnimationFrame(frame)
  frame=0
  if(!current)return
  current.style.removeProperty('--mx')
  current.style.removeProperty('--my')
  current.removeAttribute('data-follow')
  current=null
  rect=undefined
 }
 function paint(){
  frame=0
  if(!current||!current.isConnected)return reset()
  rect??=current.getBoundingClientRect()
  const arrow=current.classList.contains('thumb')
  const [dx,dy]=(arrow?arrowOffset:magneticOffset)(x-rect.left,y-rect.top,rect.width,rect.height)
  current.style.setProperty('--mx',dx.toFixed(2)+'px')
  current.style.setProperty('--my',dy.toFixed(2)+'px')
  if(!current.hasAttribute('data-follow'))current.dataset.follow=''
 }
 function track(e:PointerEvent){
  if(e.pointerType!=='mouse'||e.buttons||!(e.target instanceof Element))return reset()
  const target=current?.contains(e.target)?current:e.target.closest<HTMLElement>(selector)
  if(target!==current){reset();current=target}
  if(!current)return
  x=e.clientX;y=e.clientY
  if(!frame)frame=requestAnimationFrame(paint)
 }
 function leave(e:PointerEvent){
  if(current&&(!(e.relatedTarget instanceof Node)||!current.contains(e.relatedTarget)))reset()
 }
 function connect(){
  reset()
  document.removeEventListener('pointermove',track)
  document.removeEventListener('pointerout',leave)
  if(fine.matches){
   document.addEventListener('pointermove',track,{passive:true})
   document.addEventListener('pointerout',leave)
  }
 }
 const events=['blur','resize','scroll','keydown','pagehide']
 events.forEach(name=>window.addEventListener(name,reset,true))
 fine.addEventListener('change',connect)
 connect()
 return ()=>{
  reset()
  fine.removeEventListener('change',connect)
  document.removeEventListener('pointermove',track)
  document.removeEventListener('pointerout',leave)
  events.forEach(name=>window.removeEventListener(name,reset,true))
 }
}
